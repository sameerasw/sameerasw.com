import ConfigNotFound from "@/components/essentials/configs/ConfigNotFound";
import ConfigShell from "@/components/essentials/configs/ConfigShell";

export default function EssentialsConfigNotFound() {
  return (
    <ConfigShell back={{ href: "/essentials/configs", label: "All configs" }}>
      <ConfigNotFound />
    </ConfigShell>
  );
}
