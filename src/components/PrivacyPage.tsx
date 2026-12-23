import type { ReactNode } from "react";
import Link from "next/link";
import "@/styles/common/privacy.css";

type PrivacyPageProps = {
  app: string;
  effectiveDate: string;
  intro: ReactNode;
  backHref?: string;
  backLabel?: string;
  logo?: string;
  children: ReactNode;
};

export default function PrivacyPage({
  app,
  effectiveDate,
  intro,
  backHref = "/",
  backLabel = "Home",
  logo,
  children,
}: PrivacyPageProps) {
  return (
    <main className="privacy-page">
      <Link href={backHref} className="privacy-back">
        <span className="material-symbols-rounded" aria-hidden="true">arrow_back</span>
        {backLabel}
      </Link>
      <header className="privacy-header">
        {logo && <img src={logo} alt="" width="72" height="72" />}
        <h1>
          <strong>{app}</strong> Privacy Policy
        </h1>
        <p className="privacy-intro">{intro}</p>
        <p className="privacy-date">Effective date: {effectiveDate}</p>
      </header>
      {children}
    </main>
  );
}
