import Link from "next/link";
import BackgroundShapes from "@/components/essentials/BackgroundShapes";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import "@/styles/essentials/essentials.css";
import "@/styles/essentials/configs.css";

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
        <BackgroundShapes />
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
