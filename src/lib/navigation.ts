export type NavItem = {
  name: string;
  href: string;
  marker: string;
};

export const navigation: NavItem[] = [
  { name: "Dashboard", href: "/", marker: "DB" },
  { name: "Canvas Connection", href: "/canvas-connection", marker: "CC" },
  { name: "Courses", href: "/courses", marker: "CO" },
  { name: "Users", href: "/users", marker: "US" },
  { name: "Enrollments", href: "/enrollments", marker: "EN" },
  { name: "Sync Logs", href: "/sync-logs", marker: "SL" },
  { name: "Settings", href: "/settings", marker: "ST" }
];
