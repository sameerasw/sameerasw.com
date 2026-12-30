import { OPEN_PREFIX as ESSENTIALS_PREFIX } from "@/lib/essentialsLink";
import { OPEN_PREFIX as ISLAND_PREFIX } from "@/lib/islandLink";

// Island place -> Essentials feature slug, mirrors IslandLinks.kt and DeepLinks.kt
const FEATURE_OF: Record<string, string> = {
  plugins: "island",
  brief: "island-brief",
  notifications: "island-notifications",
  media: "island-media",
  pages: "island",
  placement: "island-placement",
  secondary_bubbles: "island-secondary-bubbles",
  notch: "island-notch",
  visuals: "island-visuals",
  duration: "island-duration",
  behavior: "island-behavior",
  interactions: "island-interactions",
  duo: "duo",
};

// The rest mirrors IslandSettingLinks.kt
const MAIN_ROWS: Record<string, string> = {
  show_time_battery: "time",
  show_timers: "timer",
  notif_keep_progress: "live_updates",
  brief_enabled: "brief",
  apps_section: "providers",
  provider_show_on_update: "providers",
  enabled: "enable",
};

const SHEETS: [string, string][] = [
  ["time_options_", "time"],
  ["battery_options_", "battery"],
  ["sound_mode_options_", "sound_mode"],
  ["timer_options_", "timer"],
  ["alarm_options_", "alarm"],
  ["starlink_options_", "starlink"],
  ["signal_options_", "network"],
  ["navigation_options_", "navigation"],
  ["call_options_", "calls"],
  ["caffeinate_options_", "caffeinate"],
  ["live_updates_options_", "live_updates"],
  ["status_glance_calendar_options_", "calendar"],
  ["notification_hub_options_", "notif_hub"],
  ["border_outline_options_", "border_outline"],
  ["glow_options_", "show_glow"],
  ["pulse_shadow_options_", "pulse_shadow"],
  ["shadow_options_", "shadow"],
];

const RENAMED: Record<string, string> = {
  show_notifications: "notif_show",
  keep_in_fullscreen: "hide_in_fullscreen",
  notif_peek_style: "notif_condensed_info",
  disable_interactions_in_fullscreen: "disable_interactions_in_full_screen",
  long_press_action: "action_long_press",
  slide_mode: "action_horizontal_slide",
  slide_track: "action_horizontal_slide_track",
  slide_invert_direction: "slide_mirror_direction",
  camera_gap_enabled: "camera_gap_toggle",
  border_outline_enabled: "border_outline",
  pulse_shadow_on_notification: "pulse_shadow",
  hide_when_screen_off: "show_when",
  icon_color_mode: "icon_color",
  expanded_timeout_ms: "expanded_timeout",
  live_order_picker: "live_order",
  otp_timeout_ms: "otp_timeout",
  media_show_other_actions: "media_buttons",
  outline: "outline_enabled",
  use_auto_detect: "auto_detect",
};

const VISIBILITY: [string, string][] = [
  ["_lock", "lock_mode"],
  ["_launcher", "launcher_mode"],
  ["_rotation", "rotation_mode"],
];

const decode = (part: string) => {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
};

const segments = (pathname: string, prefix: string) =>
  (pathname.startsWith(prefix) ? pathname.slice(prefix.length) : "").split("/").filter(Boolean).map(decode);

const join = (prefix: string, parts: string[]) => [prefix, ...parts.map(encodeURIComponent)].join("/");

function visibility(name: string) {
  const option = VISIBILITY.find(([suffix]) => name.endsWith(suffix));
  return option ? [name.slice(0, -option[0].length), option[1]] : [name.split("_island_")[0]];
}

function islandKeys(slug: string, keys: string[]) {
  if (keys.length !== 1 || keys[0].includes("~")) return keys.flatMap((k) => k.split("~")).filter(Boolean);
  const name = keys[0].replace(/^island_/, "").replace(/^duo_/, "").replace(/_title$/, "");
  const main = slug === "island";
  if (main) {
    if (MAIN_ROWS[name]) return [MAIN_ROWS[name]];
    if (name.startsWith("visibility_")) return visibility(name.slice("visibility_".length));
    if (name.startsWith("entry_")) return [name.slice("entry_".length)];
    if (name === "show_in_bubble") return ["timer", name];
    if (name === "devices_alerts") return ["devices", "devices_alerts_new"];
  }
  const sheet = SHEETS.find(([prefix]) => name.startsWith(prefix));
  if (sheet) {
    const option = name
      .slice(sheet[0].length)
      .replace(/^island_/, "")
      .replace(/^status_glance_/, "")
      .replace(/_picker$/, "");
    return [sheet[1], RENAMED[option] ?? option];
  }
  if (main) return [name.replace(/^show_/, "")];
  if (name.startsWith("media_button_")) return ["media_buttons"];
  return [RENAMED[name] ?? name.replace(/_picker$/, "")];
}

/** The Essentials page for an /island/open link, or null when Essentials has no such screen. */
export function essentialsPathFor(pathname: string) {
  const [place = "plugins", ...rest] = segments(pathname, ISLAND_PREFIX);
  if (place === "config") return rest.length === 1 ? join(ESSENTIALS_PREFIX, [place, ...rest]) : null;
  const feature = FEATURE_OF[place];
  if (!feature) return null;
  return join(ESSENTIALS_PREFIX, [feature, ...(place === "pages" ? [] : rest)]);
}

/** The Island page for an /essentials/open link to an Island or Duo screen. Configs are checked separately. */
export function islandPathFor(pathname: string) {
  const [first, ...keys] = segments(pathname, ESSENTIALS_PREFIX);
  if (!first) return null;
  const slug = first.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const place = Object.keys(FEATURE_OF).find((p) => FEATURE_OF[p] === slug);
  if (!place) return null;
  if (!keys.length) return join(ISLAND_PREFIX, slug === "island" ? [] : [place]);
  const path = [place, ...islandKeys(slug, keys).map((k) => k.replace(/[^A-Za-z0-9_.-]/g, "-"))];
  return join(ISLAND_PREFIX, path.slice(0, 5));
}

/** The id when an /essentials/open link imports a config. */
export function configIdFor(pathname: string) {
  const [first, id] = segments(pathname, ESSENTIALS_PREFIX);
  return first === "config" ? (id ?? null) : null;
}
