export const dashboardStats = [
  { label: "Connected accounts", value: "1", detail: "Sandbox tenant ready" },
  { label: "Courses tracked", value: "128", detail: "Across active terms" },
  { label: "Users indexed", value: "4,812", detail: "Students and instructors" },
  { label: "Last sync", value: "14m", detail: "Placeholder worker status" }
];

export const courseRows = [
  ["BIO-201", "Biology II", "Spring 2027", "Published", "312"],
  ["ENG-110", "Composition", "Spring 2027", "Published", "184"],
  ["MTH-240", "Applied Statistics", "Spring 2027", "Draft", "96"],
  ["HIS-305", "Modern World History", "Fall 2026", "Archived", "141"]
];

export const userRows = [
  ["Avery Stone", "avery.stone@example.edu", "Student", "Active"],
  ["Morgan Lee", "morgan.lee@example.edu", "Teacher", "Active"],
  ["Jordan Patel", "jordan.patel@example.edu", "Student", "Pending"],
  ["Casey Nguyen", "casey.nguyen@example.edu", "Admin", "Active"]
];

export const enrollmentRows = [
  ["Avery Stone", "BIO-201", "Student", "Active"],
  ["Morgan Lee", "BIO-201", "Teacher", "Active"],
  ["Jordan Patel", "MTH-240", "Student", "Invited"],
  ["Casey Nguyen", "ENG-110", "Observer", "Active"]
];

export const syncLogRows = [
  ["Course sync", "Completed", "128 records", "2026-06-30 14:18"],
  ["User sync", "Completed", "4,812 records", "2026-06-30 14:13"],
  ["Enrollment sync", "Warning", "1 retry queued", "2026-06-30 14:08"],
  ["Canvas token check", "Completed", "Token valid", "2026-06-30 14:00"]
];
