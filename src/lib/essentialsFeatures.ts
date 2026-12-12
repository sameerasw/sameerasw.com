export const CONFIG_REPO_URL = "https://github.com/sameerasw/essentials-configs";
export const SHARE_CONFIG_URL = `${CONFIG_REPO_URL}#share-yours`;

export const FEATURES: Record<string, { label: string; icon: string }> = {
  Island: { label: "Island", icon: "toast" },
  Duo: { label: "Duo", icon: "donut_large" },
  "Statusbar icons": { label: "Status bar", icon: "signal_cellular_alt" },
};

export const SECTIONS: Record<string, string> = {
  placement: "Placement",
  visuals: "Visuals",
  plugins: "Plugins",
  interactions: "Interactions",
  timing: "Timing",
  device: "Device specific",
  icons: "Icons",
  smart: "Smart switching",
  clock_battery: "Clock and battery",
  hiding: "Hiding",
};

type Device = { brand?: string; model?: string } | null;

export function deviceName(device: Device) {
  if (!device?.model) return device?.brand ?? "";
  return device.brand && !device.model.startsWith(device.brand) ? `${device.brand} ${device.model}` : device.model;
}

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" });

export const CARD_SIZE = { width: 1200, height: 630 };
