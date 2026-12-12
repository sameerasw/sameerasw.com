import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConfigPreview from "@/components/essentials/configs/ConfigPreview";
import ConfigShell from "@/components/essentials/configs/ConfigShell";
import ImportButton from "@/components/essentials/configs/ImportButton";
import { getConfigs } from "@/lib/essentialsConfigs";
import { CONFIG_REPO_URL, FEATURES, SECTIONS } from "@/lib/essentialsFeatures";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getConfigs().map(({ id }) => ({ id }));
}

async function findConfig({ params }: Props) {
  const { id } = await params;
  return getConfigs().find((c) => c.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const config = await findConfig(props);
  const title = `${config.title} - Essentials Configs`;
  const description = config.description || `${FEATURES[config.feature].label} config by ${config.author.login}`;
  const images = [
    config.preview
      ? `/essentials/configs/data/${config.id}.webp`
      : "/assets/img/articles/essentials/essentials-web-preview.jpeg",
  ];
  const url = `/essentials/configs/${config.id}`;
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
  const reportUrl = `${CONFIG_REPO_URL}/issues/new?template=report-config.yml&config=${config.id}`;

  return (
    <ConfigShell back={{ href: "/essentials/configs", label: "All configs" }}>
      <article className="ec-detail">
        <ConfigPreview config={config} large />
        <div className="ec-detail-body">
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
            You can choose which sections to apply in the app. If importing doesn&apos;t work, update Essentials, or
            download the file and import it from the {feature.label} help sheet.
          </p>

          <dl className="ec-facts">
            <div>
              <dt>For</dt>
              <dd>{feature.label}</dd>
            </div>
            <div>
              <dt>Changes</dt>
              <dd>{config.sections.map((s) => SECTIONS[s] ?? s).join(", ")}</dd>
            </div>
            {config.displays.length > 0 && (
              <div>
                <dt>Screens</dt>
                <dd>{config.displays.map((d) => d.replace("x", " × ").replace("@", ", ")).join("; ")}</dd>
              </div>
            )}
            <div>
              <dt>Made with</dt>
              <dd>Essentials {config.appVersionName}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd>
                {new Date(config.addedAt).toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" })}
              </dd>
            </div>
          </dl>
          <a href={reportUrl} target="_blank" rel="noopener noreferrer" className="ec-report">
            Report this config
          </a>
        </div>
      </article>
    </ConfigShell>
  );
}
