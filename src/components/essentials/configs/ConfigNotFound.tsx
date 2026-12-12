"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STEPS = [
  { icon: "search", text: "Looking for it" },
  { icon: "photo_camera", text: "Checking the camera" },
  { icon: "battery_alert", text: "Asking the battery" },
  { icon: "notifications_off", text: "Nobody has seen it" },
];
const STEP_MS = 1700;

export default function ConfigNotFound() {
  const [step, setStep] = useState(0);
  const [id, setId] = useState("");
  const found = STEPS[step];

  useEffect(() => {
    const name = window.location.pathname.split("/").filter(Boolean)[2] ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setId(/^[\w-]+$/.test(name) ? name : "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(STEPS.length);
  }, []);

  useEffect(() => {
    if (step >= STEPS.length) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div className="ec-missing">
      <div className="ec-phone" aria-hidden="true">
        <span>4:04</span>
        <div className={`ec-island${found ? "" : " is-open"}`}>
          {found ? (
            <div key={step} className="ec-island-row">
              <span className="material-symbols-rounded">{found.icon}</span>
              {found.text}
            </div>
          ) : (
            <div className="ec-island-result">
              <span className="material-symbols-rounded">sentiment_dissatisfied</span>
              <div>
                <strong>No config here</strong>
                Only 404 dp of empty space
              </div>
            </div>
          )}
        </div>
        <span>4%</span>
      </div>

      <h1>This config slipped off the Island</h1>
      <p>
        {id ? <>There&apos;s no config called <strong>{id}</strong>. </> : "There's no config at this address. "}
        It may have been removed, or the link has a typo.
      </p>
      <div className="ec-actions">
        <Link href="/essentials/configs" className="es-btn es-btn-primary">
          <span className="material-symbols-rounded" aria-hidden="true">grid_view</span>
          Browse configs
        </Link>
        <button type="button" onClick={() => setStep(0)} disabled={Boolean(found)} className="es-btn es-btn-ghost">
          <span className="material-symbols-rounded" aria-hidden="true">search</span>
          Look again
        </button>
      </div>
    </div>
  );
}
