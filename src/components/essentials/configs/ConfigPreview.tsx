import { FEATURES } from "@/lib/essentialsFeatures";
import type { EssentialsConfig } from "@/lib/essentialsConfigs";

type Props = { config: Pick<EssentialsConfig, "id" | "title" | "feature" | "preview">; large?: boolean };

export default function ConfigPreview({ config, large = false }: Props) {
  return (
    <div className={`ec-preview${large ? " ec-preview-large" : ""}`}>
      {config.preview ? (
        <img
          src={`/essentials/configs/data/${config.id}.webp`}
          alt={large ? `Preview of ${config.title}` : ""}
          loading={large ? "eager" : "lazy"}
          decoding="async"
        />
      ) : (
        <span className="material-symbols-rounded" aria-hidden="true">
          {FEATURES[config.feature].icon}
        </span>
      )}
    </div>
  );
}
