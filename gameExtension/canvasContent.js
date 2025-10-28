// Canvas Content Script
// Fetches Canvas API data when on Canvas pages

console.log("=== Canvas Game Extension: Content script loaded ===");
console.log("URL:", window.location.href);
console.log("Hostname:", window.location.hostname);

// Use browser API for Firefox compatibility
const browserAPI = typeof browser !== "undefined" ? browser : chrome;

// Check if we're on a Canvas domain
function isCanvasDomain() {
  return window.location.hostname.includes("instructure.com");
}

// Fetch Canvas API endpoint using existing session
async function fetchCanvasData(endpoint) {
  try {
    console.log("Fetching:", endpoint);

    const response = await fetch(endpoint, {
      credentials: "include", // Include session cookies
      headers: {
        Accept: "application/json",
      },
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        console.error(
          `Authentication error (${response.status}) - session may have expired`
        );
      } else {
        console.error(`HTTP error! status: ${response.status}`);
      }
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(
      "Error fetching Canvas data:",
      error,
      "from endpoint:",
      endpoint
    );
    return null;
  }
}

// Check if user is logged in to Canvas by looking at page elements
function checkLoggedInFromPage() {
  // Check if user menu exists (indicates logged in)
  const userMenu = document.querySelector(
    '[data-menu-item-id="global_nav_profile_link"], [id="global_nav_profile_link"], .ic-app-header__menu-list, [aria-label*="Account"]'
  );
  if (userMenu) {
    console.log("Detected logged in user from page elements (user menu)");
    return true;
  }

  // Check if we're on a course page (which requires login)
  const courseUrl = window.location.pathname;
  if (courseUrl.includes("/courses/") && !courseUrl.includes("/login")) {
    console.log("Detected logged in user from course URL");
    return true;
  }

  // Check if there's a dashboard or course content (indicates logged in)
  const courseContent = document.querySelector(
    "#course_content, .course-content, .ic-Layout-contentMain, .ic-Dashboard"
  );
  if (courseContent) {
    console.log("Detected logged in user from course content");
    return true;
  }

  // Check for Canvas navigation (requires login)
  const navElements = document.querySelectorAll(
    "#global_nav, .ic-app-header__main-navigation, .menu-item"
  );
  if (navElements.length > 3) {
    console.log("Detected logged in user from navigation elements");
    return true;
  }

  // Check if cookies exist for this domain (fallback)
  if (
    document.cookie.includes("canvas_session") ||
    document.cookie.includes("_csrf_token")
  ) {
    console.log("Detected logged in user from cookies");
    return true;
  }

  return false;
}

// Check if user is logged in to Canvas
async function checkLoggedIn() {
  try {
    // First, check if the page itself indicates login
    const pageLoginCheck = checkLoggedInFromPage();
    if (pageLoginCheck) {
      console.log("Page indicates user is logged in");
    }

    // Construct absolute URL from current location
    const baseUrl = window.location.origin;
    const apiUrl = `${baseUrl}/api/v1/users/self`;

    console.log("Checking login status at:", apiUrl);

    const response = await fetch(apiUrl, {
      credentials: "include",
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    console.log("Login check response status:", response.status);

    if (response.ok) {
      const user = await response.json();
      console.log("User is logged in via API:", user.id, user.name);
      return user && user.id;
    }

    // If API check fails but page indicates login, use page check
    if (pageLoginCheck) {
      console.log(
        "API check failed but page indicates logged in, using page check"
      );
      return true;
    }

    // Log the error response body if not OK
    if (response.status !== 200) {
      try {
        const errorText = await response.text();
        console.log("Error response body:", errorText);
      } catch (e) {
        console.log("Could not read error response");
      }
    }

    console.log("User not logged in (response not OK)");
    return false;
  } catch (error) {
    console.error("Error checking login status:", error);

    // Fallback to page check
    const pageLoginCheck = checkLoggedInFromPage();
    if (pageLoginCheck) {
      console.log("API error but page indicates logged in, using page check");
      return true;
    }

    return false;
  }
}

// Fetch courses with enrollments (to get grades) - uses existing session
async function fetchCoursesWithGrades() {
  console.log(
    "=== Fetching Canvas courses with grades using existing session... ==="
  );
  console.log("Current URL:", window.location.href);

  try {
    // Fetch active courses using existing session cookies
    const baseUrl = window.location.origin;
    const coursesEndpoint = `${baseUrl}/api/v1/courses?enrollment_state=active&per_page=100&include[]=total_scores`;

    console.log("=== CALLING fetchCanvasData ===");
    const courses = await fetchCanvasData(coursesEndpoint);
    console.log("=== Courses response ===", courses);
    console.log("Is array?", Array.isArray(courses));
    console.log("Type of courses:", typeof courses);
    console.log("Courses length:", courses?.length);

    if (!courses || !Array.isArray(courses) || courses.length === 0) {
      console.log("✗ No courses found or API returned null/not an array");
      console.log("courses value:", courses);
      await browserAPI.storage.local.set({ courses: [] });
      return [];
    }

    console.log(`✓ Found ${courses.length} courses`);

    // Fetch enrollment/grade data for each course
    const coursesWithGrades = await Promise.all(
      courses.map(async (course) => {
        try {
          // Fetch enrollments to get current grade
          const enrollmentsEndpoint = `${baseUrl}/api/v1/courses/${course.id}/enrollments?type[]=StudentEnrollment&per_page=100`;
          const enrollments = await fetchCanvasData(enrollmentsEndpoint);

          let currentGrade = null;
          let totalScore = null;

          if (
            enrollments &&
            Array.isArray(enrollments) &&
            enrollments.length > 0
          ) {
            const enrollment = enrollments[0];
            currentGrade =
              enrollment.grades?.current_grade ||
              enrollment.grades?.current_score ||
              null;
            totalScore = enrollment.grades?.current_score || null;
          }

          // Fetch assignments for this course
          const assignmentsEndpoint = `${baseUrl}/api/v1/courses/${course.id}/assignments?include[]=submission&per_page=100`;
          const assignments = await fetchCanvasData(assignmentsEndpoint);

          // Format assignments with submission info (handle null case)
          let formattedAssignments = [];
          if (
            assignments &&
            Array.isArray(assignments) &&
            assignments.length > 0
          ) {
            formattedAssignments = assignments.map((assignment) => ({
              name: assignment.name,
              due_date: assignment.due_at || null,
              submission_date: assignment.submission?.submitted_at || null,
              status: assignment.submission?.workflow_state || "unsubmitted",
              score: assignment.submission?.score || null,
              points_possible: assignment.points_possible || null,
              graded:
                assignment.submission?.grade !== null &&
                assignment.submission?.grade !== undefined,
            }));
          }

          return {
            id: course.id,
            name: course.name,
            course_code: course.course_code,
            current_grade: currentGrade,
            current_score: totalScore,
            final_score: course.final_score || null,
            assignments: formattedAssignments,
          };
        } catch (error) {
          console.error(`Error fetching data for course ${course.id}:`, error);
          return {
            id: course.id,
            name: course.name,
            course_code: course.course_code,
            current_grade: null,
            current_score: null,
          };
        }
      })
    );

    console.log("Courses with grades:", coursesWithGrades);

    // Store in chrome.storage with BOTH courses and canvasLoggedIn
    await browserAPI.storage.local.set({
      courses: coursesWithGrades,
      canvasLoggedIn: true,
    });
    console.log("✓ Stored courses and canvasLoggedIn=true in storage");

    // Notify background script
    browserAPI.runtime.sendMessage({
      action: "canvasDataUpdated",
      courses: coursesWithGrades,
    });

    return coursesWithGrades;
  } catch (error) {
    console.error("Error fetching courses:", error);
    await browserAPI.storage.local.set({ courses: [], canvasLoggedIn: false });
    return [];
  }
}

// Main function - just try to fetch courses using existing session
async function initCanvasData() {
  console.log("=== initCanvasData called ===");
  console.log("Is Canvas domain?", isCanvasDomain());

  if (!isCanvasDomain()) {
    console.log("✗ Not on Canvas domain, skipping");
    return false;
  }

  console.log("✓ On Canvas domain, fetching courses with existing session...");

  try {
    // Try to fetch courses directly using existing session cookies
    console.log("Calling fetchCoursesWithGrades...");
    const courses = await fetchCoursesWithGrades();
    console.log("fetchCoursesWithGrades returned:", courses);

    if (courses && courses.length > 0) {
      console.log(`✓ Successfully fetched ${courses.length} courses`);
      // Note: canvasLoggedIn and courses are already set by fetchCoursesWithGrades
      console.log("✓ Storage already updated by fetchCoursesWithGrades");
      return true;
    } else {
      console.log(
        "✗ No courses found or API returned null - will keep checking for credentials..."
      );
      console.log("Courses was:", courses);
      await browserAPI.storage.local.set({
        canvasLoggedIn: false,
        courses: [],
      });
      return false;
    }
  } catch (error) {
    console.error("✗ ERROR fetching courses:", error);
    console.error("Error stack:", error.stack);
    await browserAPI.storage.local.set({ canvasLoggedIn: false, courses: [] });
    return false;
  }
}

// Also listen for messages from other parts of the extension
browserAPI.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Content script received message:", request);

  if (request.action === "refreshCanvasData") {
    console.log("=== Refreshing Canvas data (manual refresh) ===");
    initCanvasData().then((success) => {
      console.log("Refresh complete, success:", success);
      sendResponse({ success });
    });
    return true; // Keep message channel open for async response
  }
});

// Periodic refresh every 5 minutes if logged in
// More frequent checks (every 30 seconds) if not logged in
let checkInterval = null;
let isChecking = false;

async function startPeriodicChecks() {
  console.log("=== Canvas Game Extension: Starting periodic checks ===");
  const result = await initCanvasData();

  if (result) {
    // Successfully fetched courses, check every 5 minutes
    console.log("✓ Will check every 5 minutes");
    if (checkInterval) clearInterval(checkInterval);

    checkInterval = setInterval(async () => {
      if (isChecking) return; // Prevent overlapping checks
      if (!isCanvasDomain()) return;

      isChecking = true;
      await initCanvasData();
      isChecking = false;
    }, 5 * 60 * 1000); // 5 minutes
  } else {
    // Failed to fetch, check every 30 seconds
    console.log("✗ Will check every 30 seconds");
    if (checkInterval) clearInterval(checkInterval);

    checkInterval = setInterval(async () => {
      if (isChecking) return; // Prevent overlapping checks
      if (!isCanvasDomain()) {
        console.log("No longer on Canvas domain, stopping checks");
        if (checkInterval) {
          clearInterval(checkInterval);
          checkInterval = null;
        }
        return;
      }

      console.log("=== Periodic check: Attempting to fetch courses ===");
      isChecking = true;
      const success = await initCanvasData();
      isChecking = false;

      // If fetch succeeds, restart with 5-minute interval
      if (success && checkInterval) {
        console.log(
          "✓ Credentials now available! Switching to 5-minute interval"
        );
        clearInterval(checkInterval);
        startPeriodicChecks();
      } else {
        console.log("✗ Still no credentials, will check again in 30 seconds");
      }
    }, 30 * 1000); // 30 seconds
  }
}

// Start periodic checks
console.log("=== Starting initial check ===");
startPeriodicChecks();

// Also listen for page visibility changes to check immediately when user returns to the tab
document.addEventListener("visibilitychange", async () => {
  if (!document.hidden && isCanvasDomain()) {
    console.log("=== Page became visible, rechecking credentials ===");
    if (checkInterval) {
      clearInterval(checkInterval);
      checkInterval = null;
    }
    await startPeriodicChecks();
  }
});
