import fs from "node:fs";
import path from "node:path";
import deeplinks from "@/data/deeplinks.json";
import { PRODUCTS } from "@/lib/docs/config";
import { flattenSections, getDocSections } from "@/lib/docs/loader";

export type ShareCard = { title: string; description?: string; eyebrow: string; app: keyof typeof BRANDS };

export const BRANDS = {
  site: { name: "sameerasw.com", accent: "#48FEBD", background: "#0f1b17", logo: "logo-mini.png" },
  essentials: { name: "Essentials", accent: "#48FEBD", background: "#0f1b17", logo: "project-logos/essentials-logo.svg" },
  island: { name: "Island", accent: "#8fb4ff", background: "#10131f", logo: "project-logos/island-logo.svg" },
  airsync: { name: "AirSync", accent: "#3DDC84", background: "#0e1a13", logo: "project-logos/airsync-logo.svg" },
  overcast: { name: "Overcast", accent: "#9fd3ef", background: "#0d1a22", logo: "project-logos/overcast-logo.svg" },
  medrop: { name: "MeDrop", accent: "#48FEBD", background: "#0f1b17", logo: "project-logos/medrop-logo.svg" },
};

const PAGES: Record<string, ShareCard> = {
  "essentials-privacy": { app: "essentials", eyebrow: "Essentials", title: "Privacy Policy" },
  "island-privacy": { app: "island", eyebrow: "Island", title: "Privacy Policy" },
  "island/plugins": { app: "island", eyebrow: "Island", title: "Plugins", description: "Apps and integrations that add live activities to Island." },
  "medrop-privacy": { app: "medrop", eyebrow: "MeDrop", title: "Privacy Policy" },
  "medrop-card": { app: "medrop", eyebrow: "MeDrop", title: "Contact card", description: "Save a contact shared via MeDrop." },
  "overcast-privacy": { app: "overcast", eyebrow: "Overcast", title: "Privacy Policy" },
  "overcast/globe": { app: "overcast", eyebrow: "Overcast", title: "Scene globe", description: "Weather scenes from around the world." },
  wifi: { app: "site", eyebrow: "sameerasw.com", title: "WiFi password" },
};

async function docsCards() {
  const cards: Record<string, ShareCard> = {};
  for (const product of Object.values(PRODUCTS)) {
    const sections = await getDocSections(product.id);
    if (!sections.length) continue;
    const app = product.id as keyof typeof BRANDS;
    const eyebrow = `${product.name} Docs`;
    cards[`docs/${product.id}`] = { app, eyebrow, title: "Documentation", description: product.description };
    const walk = async (items: Awaited<ReturnType<typeof getDocSections>>, parent: string) => {
      for (const item of items) {
        const route = `${parent}/${item.slug}`;
        cards[route] = { app, eyebrow, title: item.title };
        if (item.items) await walk(item.items, route);
      }
    };
    await walk(sections, `docs/${product.id}`);
    // Every section is also reachable by its slug alone, from the footer links
    for (const item of flattenSections(sections)) {
      cards[`docs/${product.id}/${item.slug}`] ??= { app, eyebrow, title: item.title };
    }
  }
  return cards;
}

type Destination = { title: string; description: string; parent?: string };

function deeplinkCards(app: "essentials" | "island") {
  const cards: Record<string, ShareCard> = {
    [app]: { app, eyebrow: BRANDS[app].name, title: `Open in ${BRANDS[app].name}`, description: `A link into the ${BRANDS[app].name} app for Android.` },
  };
  for (const [route, entry] of Object.entries(deeplinks[app] as Record<string, Destination>)) {
    const eyebrow = [BRANDS[app].name, entry.parent].filter(Boolean).join("  ·  ");
    cards[`${app}/${route}`] = { app, eyebrow, title: entry.title, description: entry.description };
  }
  return cards;
}

/** Every generated preview image, keyed by its path under /og. */
export async function getShareCards(): Promise<Record<string, ShareCard>> {
  return { ...PAGES, ...(await docsCards()), ...deeplinkCards("essentials"), ...deeplinkCards("island") };
}

export const logoFile = (app: keyof typeof BRANDS) => {
  const file = path.join(process.cwd(), "public/assets/img", BRANDS[app].logo);
  return fs.readFileSync(file);
};
