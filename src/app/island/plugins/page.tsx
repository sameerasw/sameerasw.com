import type { Metadata } from "next";
import Link from "next/link";
import BackgroundShapes from "@/components/essentials/BackgroundShapes";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import { ISLAND_PLUGINS, type IslandPlugin } from "@/lib/islandPlugins";
import "@/styles/essentials/essentials.css";
import "@/styles/essentials/configs.css";
import "@/styles/island/plugins.css";

const title = "Island Plugins";
const description = "Apps that show their own content on Island, around your front camera.";
const DOCS_URL = "https://github.com/sameerasw/essentials/blob/develop/docs/ISLAND_PROVIDERS.md";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/island/plugins" },
  openGraph: { title, description, url: "/island/plugins", type: "website" },
  twitter: { card: "summary", title, description },
};

function PluginCard({ plugin }: { plugin: IslandPlugin }) {
  return (
    <li>
      <a href={plugin.url} target="_blank" rel="noopener noreferrer" className="ec-card ip-card">
        <span className="ip-icon" style={{ background: plugin.color }}>
          {plugin.logo ? (
            <img src={plugin.logo} alt="" className={plugin.color ? "is-glyph" : undefined} />
          ) : (
            <span className="material-symbols-rounded" aria-hidden="true">{plugin.symbol}</span>
          )}
        </span>
        <h3>{plugin.name}</h3>
        <p>{plugin.description}</p>
        <span className="ec-card-meta">
          {plugin.worksWithIsland ? "Works with Island and Essentials" : "Works with Essentials, needs an update for Island"}
          <span>By {plugin.author}</span>
        </span>
      </a>
    </li>
  );
}

function PluginSection({ heading, note, source }: { heading: string; note?: string; source: IslandPlugin["source"] }) {
  return (
    <section className="ip-section">
      <h2>{heading}</h2>
      {note && <p>{note}</p>}
      <ul className="ec-grid is-ready">
        {ISLAND_PLUGINS.filter((plugin) => plugin.source === source).map((plugin) => (
          <PluginCard key={plugin.name} plugin={plugin} />
        ))}
      </ul>
    </section>
  );
}

export default function IslandPlugins() {
  return (
    <EssentialsClient>
      <div className="essentials-page ip-page">
        <BackgroundShapes />
        <main className="es-wrap ec-main">
          <Link href="/" className="ec-back">
            <span className="material-symbols-rounded" aria-hidden="true">arrow_back</span>
            Home
          </Link>
          <header className="ec-header">
            <div>
              <h1>Island plugins</h1>
              <p>{description}</p>
            </div>
            <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" className="es-btn es-btn-primary">
              <span className="material-symbols-rounded" aria-hidden="true">code</span>
              Make a plugin
            </a>
          </header>

          <PluginSection heading="On Google Play" source="play" />
          <PluginSection
            heading="From GitHub"
            note="Made by the community and installed outside Google Play. Check each project before you install it."
            source="github"
          />

          <section className="ip-section">
            <h2>Turn one on</h2>
            <ol className="ip-steps">
              <li>Install the plugin.</li>
              <li>
                In Island, scroll to <strong>Island apps</strong> and turn it on. In Essentials, it&apos;s on the Island page.
              </li>
              <li>Check the app&apos;s name and tap <strong>Allow</strong>.</li>
            </ol>
            <p>
              If you see that the app doesn&apos;t trust Island, it needs an update from its developer first.
            </p>
          </section>
        </main>
        <footer className="es-footer">
          <div className="es-wrap">
            <div className="es-footer-inner">
              <span className="es-footer-brand">
                <img src="/assets/img/project-logos/island-logo.svg" alt="" />
                <span className="es-footer-brand-name">Island</span>
              </span>
              <Link href="/island/privacy" className="es-footer-copy">Privacy policy</Link>
            </div>
          </div>
        </footer>
      </div>
    </EssentialsClient>
  );
}
