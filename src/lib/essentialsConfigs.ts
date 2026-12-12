import fs from "node:fs";
import path from "node:path";
import { deviceName } from "@/lib/essentialsFeatures";

export const CONFIG_DATA = path.join(process.cwd(), "public/essentials/configs/data");

export type EssentialsConfig = {
  id: string;
  title: string;
  description: string;
  author: { login: string; id: number };
  addedAt: string;
  feature: string;
  appVersionName: string;
  sections: string[];
  displays: string[];
  settings: number;
  device: { brand?: string; model?: string; android?: string; screen?: string } | null;
  preview: { width: number; height: number } | null;
  featured: boolean;
};

export type ConfigSetting = { key: string; label: string; value: string; color?: string };

const readJson = (file: string) => JSON.parse(fs.readFileSync(path.join(CONFIG_DATA, file), "utf8"));

export function getConfigs(): EssentialsConfig[] {
  return readJson("index.json").configs;
}

// A static export needs at least one page, so an empty gallery gets one that isn't found
export function getConfigParams() {
  const params = getConfigs().map(({ id }) => ({ id }));
  return params.length ? params : [{ id: "none" }];
}

const WORDS: Record<string, string> = {
  dnd: "DND",
  dmb: "DMB",
  ime: "keyboard",
  nfc: "NFC",
  otg: "OTG",
  otp: "OTP",
  sim: "SIM",
  tty: "TTY",
  volte: "VoLTE",
  vpn: "VPN",
  wifi: "Wi-Fi",
  notif: "notification",
  notifs: "notifications",
  mbps: "Mbps",
};

function words(text: string) {
  const spaced = text
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word) => WORDS[word.toLowerCase()] ?? (/^\d+[a-z]$/i.test(word) ? word : word.toLowerCase()))
    .join(" ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

const label = (key: string) =>
  words(
    key
      .replace(/_offset_x$/, "_horizontal_offset")
      .replace(/_offset_y$/, "_vertical_offset")
      .replace(/^(island|duo|icon)_/, "")
      .replace(/(?<!color)_enabled$|_(visible|v2)$/, "")
      .replace(/_(ms|dp)$/, ""),
  );

function display(key: string, value: unknown) {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (typeof value === "number") {
    if (key.endsWith("_ms")) return `${Number((value / 1000).toFixed(1))} s`;
    return String(Number(value.toFixed(2)));
  }
  if (Array.isArray(value)) return value.map((v) => words(String(v))).join(", ");
  const text = String(value);
  if (text.startsWith("{")) return words(JSON.parse(text).type);
  if (text.startsWith("#")) return text;
  return text
    .split(",")
    .map((part) => words(part.replace(/^NETWORK_/, "")))
    .join(", ");
}

/** Every setting in a config, grouped by section. */
export function getSettings({ id, sections, device }: EssentialsConfig) {
  const ownScreen = device?.screen && `${device.screen.replace("x", " × ")} screen`;
  const isOwn = (screen: string) => Boolean(ownScreen && screen.startsWith(ownScreen));
  const { data } = readJson(`${id}.json`) as { data: Record<string, { value: unknown }> };
  const sectionOf: Record<string, string> = readJson("sections.json");
  const settings = Object.entries(data)
    .map(([key, { value }]) => {
      const [name, screen, orientation] = key.split("@");
      const size = screen === "default" ? "Other screens" : screen && `${screen.replace("x", " × ")} screen`;
      const text = display(name, value);
      return {
        section: screen ? "device" : sectionOf[name],
        key,
        label: label(name),
        screen: [size, orientation].filter(Boolean).join(", "),
        value: text || "None",
        ...(/^#[0-9a-f]{6,8}$/i.test(text) && { color: text }),
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
  return sections
    .map((section) => {
      const inSection = settings.filter((s) => s.section === section);
      const screens = [...new Set(inSection.map((s) => s.screen))].sort(
        (a, b) => Number(isOwn(b)) - Number(isOwn(a)) || a.localeCompare(b),
      );
      return {
        section,
        count: inSection.length,
        screens: screens.map((screen) => ({
          screen: [isOwn(screen) && deviceName(device), screen].filter(Boolean).join(", "),
          settings: inSection.filter((s) => s.screen === screen) as ConfigSetting[],
        })),
      };
    })
    .filter((group) => group.count > 0);
}

/** The Island plugins a config turns on. */
export function getPlugins({ id, feature }: EssentialsConfig) {
  if (feature !== "Island") return [];
  const { data } = readJson(`${id}.json`) as { data: Record<string, { value: unknown }> };
  return Object.entries(data)
    .filter(([key, { value }]) => value === true && PLUGINS[key])
    .map(([key]) => PLUGINS[key])
    .sort();
}

const PLUGINS: Record<string, string> = {
  island_show_alarm: "Alarm",
  island_show_battery: "Battery",
  island_show_caffeinate: "Caffeinate",
  island_show_calendar: "Calendar",
  island_show_calls: "Calls",
  island_show_conscious_gate: "Conscious gate",
  island_show_device_state: "Device state",
  island_show_devices: "Devices",
  island_show_flashlight: "Flashlight",
  island_show_hotspot: "Hotspot",
  island_show_media: "Media",
  island_show_navigation: "Navigation",
  island_show_network: "Network",
  island_show_notifications: "Notifications",
  island_show_signal: "Signal",
  island_show_sound_mode: "Sound mode",
  island_show_starlink: "Starlink",
  island_show_time_battery: "Time",
  island_show_timers: "Timers",
  island_show_travel: "Travel",
};
