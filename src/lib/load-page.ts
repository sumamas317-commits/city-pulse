/** Full page load on purpose: after login or logout nothing of the earlier account may stay in memory. */
export function loadPage(path: "/control" | "/login") {
  window.location.assign(path);
}
