"use client";

import { usePathname } from "next/navigation";

export default function StickyLoveTab() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <div id="love-tab" className="love-tab">
      <a
        href="https://www.buymeacoffee.com/sameerasw"
        target="_blank"
        aria-label="Buy me a coffee"
      >
        <span className="love-icon material-symbols-rounded">favorite</span>
        <span className="love-text">Show some love</span>
      </a>
    </div>
  );
}
