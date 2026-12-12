import Link from "next/link";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import "@/styles/essentials/essentials.css";
import "@/styles/essentials/configs.css";

const SHAPES = ["", " es-bg-cookie", " es-bg-burst"];

export default function ConfigShell({
  back,
  children,
}: {
  back: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <EssentialsClient>
      <div className="essentials-page">
        {SHAPES.map((shape) => (
          <svg key={shape} className={`es-bg-flower${shape}`} viewBox="-2 -2 204 204" fill="none" aria-hidden="true">
            <path stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </svg>
        ))}
        <main className="es-wrap ec-main">
          <Link href={back.href} className="ec-back">
            <span className="material-symbols-rounded" aria-hidden="true">arrow_back</span>
            {back.label}
          </Link>
          {children}
        </main>
        <footer className="es-footer">
          <div className="es-wrap">
            <div className="es-footer-inner">
              <Link href="/essentials" className="es-footer-brand">
                <img src="/assets/img/project-logos/essentials-logo.svg" alt="" />
                <span className="es-footer-brand-name">Essentials</span>
              </Link>
              <span className="es-footer-copy">Configs are shared by the community under CC0 1.0</span>
            </div>
          </div>
        </footer>
      </div>
    </EssentialsClient>
  );
}
