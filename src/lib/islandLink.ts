const PACKAGE = "com.sameerasw.island";
const STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

export const ISLAND_FEATURES = ["Island", "Duo"];

export const islandConfigLink = (id: string) =>
  `intent://open/config/${id}#Intent;scheme=island;package=${PACKAGE};S.browser_fallback_url=${encodeURIComponent(STORE_URL)};end`;
