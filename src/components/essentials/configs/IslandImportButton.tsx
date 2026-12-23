"use client";

import { useSyncExternalStore } from "react";
import { islandConfigLink } from "@/lib/islandLink";

const subscribe = () => () => {};

/** Only shown on Android, where the Island app can be installed. */
export default function IslandImportButton({ id }: { id: string }) {
  const isAndroid = useSyncExternalStore(
    subscribe,
    () => /android/i.test(navigator.userAgent),
    () => false,
  );
  if (!isAndroid) return null;

  return (
    <a href={islandConfigLink(id)} className="es-btn es-btn-primary">
      <span className="material-symbols-rounded" aria-hidden="true">install_mobile</span>
      Import in Island
    </a>
  );
}
