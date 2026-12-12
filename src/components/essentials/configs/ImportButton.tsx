"use client";

import { OPEN_PREFIX, appLink } from "@/lib/essentialsLink";

export default function ImportButton({ id }: { id: string }) {
  const path = `${OPEN_PREFIX}/config/${id}`;

  const openApp = (event: React.MouseEvent) => {
    if (!/android/i.test(navigator.userAgent)) return;
    event.preventDefault();
    window.location.href = appLink(path, true);
  };

  return (
    <a href={path} onClick={openApp} className="es-btn es-btn-primary">
      <span className="material-symbols-rounded" aria-hidden="true">install_mobile</span>
      Import in Essentials
    </a>
  );
}
