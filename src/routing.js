export function getAppRoute(pathname, basePath) {
  if (!basePath) return pathname || "/";
  if (pathname === basePath) return "/";
  if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length) || "/";
  return pathname || "/";
}

export function getAppHref(route, basePath) {
  const normalizedRoute = route.startsWith("/") ? route : `/${route}`;
  return `${basePath}${normalizedRoute}` || "/";
}
