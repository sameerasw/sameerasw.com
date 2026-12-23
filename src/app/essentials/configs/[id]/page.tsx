import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConfigPreview from "@/components/essentials/configs/ConfigPreview";
import ConfigShell from "@/components/essentials/configs/ConfigShell";
import FeaturedBadge from "@/components/essentials/configs/FeaturedBadge";
import ImportButton from "@/components/essentials/configs/ImportButton";
import IslandImportButton from "@/components/essentials/configs/IslandImportButton";
import { getConfigParams, getConfigs, getPlugins, getSettings } from "@/lib/essentialsConfigs";
import { CARD_SIZE, CONFIG_REPO_URL, FEATURES, SECTIONS, deviceName, formatDate } from "@/lib/essentialsFeatures";
import { ISLAND_FEATURES } from "@/lib/islandLink";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export const generateStaticParams = getConfigParams;

async function findConfig({ params }: Props) {
  const { id } = await params;
  return getConfigs().find((c) => c.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const config = await findConfig(props);
  const title = `${config.title} - Essentials Configs`;
  const description = config.description || `${FEATURES[config.feature].label} config by ${config.author.login}`;
  const url = `/essentials/configs/${config.id}`;
  const images = [{ url: `${url}/card.jpg`, ...CARD_SIZE, alt: config.title }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function EssentialsConfigPage(props: Props) {
  const config = await findConfig(props);
  const feature = FEATURES[config.feature];
  const plugins = getPlugins(config);
  const device = deviceName(config.device);
  const inIsland = ISLAND_FEATURES.includes(config.feature);
  const reportUrl = `${CONFIG_REPO_URL}/issues/new?template=report-config.yml&config=${config.id}`;

  return (
    <ConfigShell back={{ href: "/essentials/configs", label: "All configs" }}>
      <article className="ec-detail">
        <ConfigPreview config={config} large />
        <div className="ec-detail-body">
          {config.featured && <FeaturedBadge />}
          <h1>{config.title}</h1>
          <a
            href={`https://github.com/${config.author.login}`}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="ec-author"
          >
            <img src={`https://avatars.githubusercontent.com/u/${config.author.id}?s=64`} alt="" />
            {config.author.login}
          </a>
          {config.description && <p className="ec-description">{config.description}</p>}

          <div className="ec-actions">
            <ImportButton id={config.id} />
            {inIsland && <IslandImportButton id={config.id} />}
            <a
              href={`/essentials/configs/data/${config.id}.json`}
              download={`${config.id}.essentials.json`}
              className="es-btn es-btn-ghost"
            >
              <span className="material-symbols-rounded" aria-hidden="true">download</span>
              Download
            </a>
          </div>
          <p className="ec-hint">
            You can choose which sections to apply in the app. If importing doesn&apos;t work, update{" "}
            {inIsland ? "the app" : "Essentials"}, or download the file and import it from the {feature.label} help sheet
            {inIsland && " in Essentials, or from Settings in Island"}.
          </p>

          {config.displays.length > 0 && (
            <p className="ec-note">
              <span className="material-symbols-rounded" aria-hidden="true">smartphone</span>
              <span>
                Some positions and sizes are set for certain screens. If yours is different, turn off Device specific
                when you import.
              </span>
            </p>
          )}

          <dl className="ec-facts">
            <div>
              <dt>For</dt>
              <dd>{feature.label}</dd>
            </div>
            <div>
              <dt>Changes</dt>
              <dd>{config.sections.map((s) => SECTIONS[s] ?? s).join(", ")}</dd>
            </div>
            <div>
              <dt>Settings</dt>
              <dd>{config.settings}</dd>
            </div>
            {device && (
              <div>
                <dt>Device</dt>
                <dd>{device}</dd>
              </div>
            )}
            {config.device?.android && (
              <div>
                <dt>Android</dt>
                <dd>{config.device.android}</dd>
              </div>
            )}
            {config.device?.screen && (
              <div>
                <dt>Screen</dt>
                <dd>{config.device.screen.replace("x", " × ")}</dd>
              </div>
            )}
            {config.displays.length > 0 && (
              <div>
                <dt>Adjusted for screens</dt>
                <dd>{config.displays.map((d) => d.replace("x", "\u00a0×\u00a0").replace("@", ", ")).join("; ")}</dd>
              </div>
            )}
            <div>
              <dt>Made with</dt>
              <dd>Essentials {config.appVersionName}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd>{formatDate(config.addedAt)}</dd>
            </div>
          </dl>
          {plugins.length > 0 && (
            <section className="ec-section">
              <h2>Plugins turned on</h2>
              <ul className="ec-plugins">
                {plugins.map((plugin) => (
                  <li key={plugin} className="es-feature-chip">{plugin}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="ec-section">
            <h2>All settings</h2>
            <div className="ec-groups">
              {getSettings(config).map(({ section, count, screens }) => (
                <details key={section}>
                  <summary>
                    {SECTIONS[section] ?? section}
                    <span>{count}</span>
                    <span className="material-symbols-rounded" aria-hidden="true">expand_more</span>
                  </summary>
                  {screens.map(({ screen, settings }) => (
                    <div key={screen}>
                      {screen && <h3>{screen}</h3>}
                      <dl>
                        {settings.map((setting) => (
                          <div key={setting.key}>
                            <dt>{setting.label}</dt>
                            <dd>
                              {setting.color && <i style={{ background: setting.color }} />}
                              {setting.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </details>
              ))}
            </div>
          </section>

          <a href={reportUrl} target="_blank" rel="noopener noreferrer" className="ec-report">
            Report this config
          </a>
        </div>
      </article>
    </ConfigShell>
  );
}
