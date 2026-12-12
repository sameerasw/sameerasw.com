const PACKAGE = "com.sameerasw.essentials";
export const RELEASES_URL = "https://github.com/sameerasw/essentials/releases/latest";
export const OPEN_PREFIX = "/essentials/open";

export function appLink(pathname: string, isAndroid: boolean) {
  const rest = pathname.startsWith(OPEN_PREFIX) ? pathname.slice(OPEN_PREFIX.length) : "";
  const path = `open${rest.replace(/\/+$/, "")}`;
  if (!isAndroid) return `essentials://${path}`;
  const fallback = encodeURIComponent(RELEASES_URL);
  return `intent://${path}#Intent;scheme=essentials;package=${PACKAGE};S.browser_fallback_url=${fallback};end`;
}
