export const CONFIG_REPO_URL = "https://github.com/sameerasw/essentials-configs";
export const SHARE_CONFIG_URL = `${CONFIG_REPO_URL}/issues/new?template=submit-config.yml`;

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
