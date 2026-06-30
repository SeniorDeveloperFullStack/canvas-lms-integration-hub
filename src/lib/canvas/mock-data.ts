export type MockCanvasCourse = {
  canvasId: string;
  courseCode: string;
  name: string;
  term: string;
  workflowState: string;
};

export type MockCanvasUser = {
  canvasId: string;
  name: string;
  email: string;
  role: string;
  workflowState: string;
};

export type MockCanvasEnrollment = {
  canvasId: string;
  courseCanvasId: string;
  userCanvasId: string;
  type: string;
  state: string;
};

export function generateMockCanvasCourses(): MockCanvasCourse[] {
  return [
    { canvasId: "course-201", courseCode: "BIO-201", name: "Biology II", term: "Spring 2027", workflowState: "AVAILABLE" },
    { canvasId: "course-110", courseCode: "ENG-110", name: "Composition", term: "Spring 2027", workflowState: "AVAILABLE" },
    { canvasId: "course-240", courseCode: "MTH-240", name: "Applied Statistics", term: "Spring 2027", workflowState: "UNPUBLISHED" },
    { canvasId: "course-305", courseCode: "HIS-305", name: "Modern World History", term: "Fall 2026", workflowState: "COMPLETED" },
    { canvasId: "course-180", courseCode: "CSC-180", name: "Intro to Programming", term: "Spring 2027", workflowState: "AVAILABLE" },
    { canvasId: "course-410", courseCode: "ART-410", name: "Digital Portfolio Studio", term: "Fall 2026", workflowState: "AVAILABLE" },
    { canvasId: "course-332", courseCode: "BUS-332", name: "Operations Analytics", term: "Spring 2027", workflowState: "AVAILABLE" },
    { canvasId: "course-290", courseCode: "PSY-290", name: "Learning Science", term: "Fall 2026", workflowState: "AVAILABLE" }
  ];
}

export function generateMockCanvasUsers(): MockCanvasUser[] {
  return [
    { canvasId: "user-1001", name: "Avery Stone", email: "avery.stone@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1002", name: "Morgan Lee", email: "morgan.lee@example.edu", role: "Teacher", workflowState: "ACTIVE" },
    { canvasId: "user-1003", name: "Jordan Patel", email: "jordan.patel@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1004", name: "Casey Nguyen", email: "casey.nguyen@example.edu", role: "Admin", workflowState: "ACTIVE" },
    { canvasId: "user-1005", name: "Riley Carter", email: "riley.carter@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1006", name: "Taylor Brooks", email: "taylor.brooks@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1007", name: "Jamie Rivera", email: "jamie.rivera@example.edu", role: "Teacher", workflowState: "ACTIVE" },
    { canvasId: "user-1008", name: "Quinn Davis", email: "quinn.davis@example.edu", role: "Student", workflowState: "INVITED" },
    { canvasId: "user-1009", name: "Drew Simmons", email: "drew.simmons@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1010", name: "Harper Kim", email: "harper.kim@example.edu", role: "Designer", workflowState: "ACTIVE" },
    { canvasId: "user-1011", name: "Skyler Reed", email: "skyler.reed@example.edu", role: "Observer", workflowState: "ACTIVE" },
    { canvasId: "user-1012", name: "Parker Evans", email: "parker.evans@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1013", name: "Emerson Walsh", email: "emerson.walsh@example.edu", role: "Student", workflowState: "ACTIVE" },
    { canvasId: "user-1014", name: "Reese Johnson", email: "reese.johnson@example.edu", role: "TA", workflowState: "ACTIVE" }
  ];
}

export function generateMockCanvasEnrollments(): MockCanvasEnrollment[] {
  return [
    ["enrollment-9001", "course-201", "user-1001", "STUDENT", "ACTIVE"],
    ["enrollment-9002", "course-201", "user-1002", "TEACHER", "ACTIVE"],
    ["enrollment-9003", "course-240", "user-1003", "STUDENT", "INVITED"],
    ["enrollment-9004", "course-110", "user-1001", "STUDENT", "ACTIVE"],
    ["enrollment-9005", "course-110", "user-1007", "TEACHER", "ACTIVE"],
    ["enrollment-9006", "course-180", "user-1005", "STUDENT", "ACTIVE"],
    ["enrollment-9007", "course-180", "user-1006", "STUDENT", "ACTIVE"],
    ["enrollment-9008", "course-180", "user-1002", "TEACHER", "ACTIVE"],
    ["enrollment-9009", "course-305", "user-1009", "STUDENT", "COMPLETED"],
    ["enrollment-9010", "course-305", "user-1007", "TEACHER", "COMPLETED"],
    ["enrollment-9011", "course-410", "user-1010", "DESIGNER", "ACTIVE"],
    ["enrollment-9012", "course-410", "user-1012", "STUDENT", "ACTIVE"],
    ["enrollment-9013", "course-410", "user-1008", "STUDENT", "INVITED"],
    ["enrollment-9014", "course-240", "user-1006", "STUDENT", "ACTIVE"],
    ["enrollment-9015", "course-240", "user-1002", "TEACHER", "ACTIVE"],
    ["enrollment-9016", "course-201", "user-1011", "OBSERVER", "ACTIVE"],
    ["enrollment-9017", "course-110", "user-1004", "OBSERVER", "ACTIVE"],
    ["enrollment-9018", "course-305", "user-1003", "STUDENT", "COMPLETED"],
    ["enrollment-9019", "course-180", "user-1012", "STUDENT", "ACTIVE"],
    ["enrollment-9020", "course-201", "user-1005", "STUDENT", "ACTIVE"],
    ["enrollment-9021", "course-332", "user-1013", "STUDENT", "ACTIVE"],
    ["enrollment-9022", "course-332", "user-1007", "TEACHER", "ACTIVE"],
    ["enrollment-9023", "course-290", "user-1014", "TA", "ACTIVE"],
    ["enrollment-9024", "course-290", "user-1008", "STUDENT", "INVITED"]
  ].map(([canvasId, courseCanvasId, userCanvasId, type, state]) => ({
    canvasId,
    courseCanvasId,
    userCanvasId,
    type,
    state
  }));
}
