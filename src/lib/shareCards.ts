import fs from "node:fs";
import path from "node:path";
import { BRANDS, type ShareCard } from "@/lib/brands";
import { PRODUCTS } from "@/lib/docs/config";
import { flattenSections, getDocSections } from "@/lib/docs/loader";

const PAGES: Record<string, ShareCard> = {
  essentials: { app: "essentials", eyebrow: "Essentials", title: "Open in Essentials", description: "A link into the Essentials app for Android." },
  island: { app: "island", eyebrow: "Island", title: "Open in Island", description: "A link into the Island app for Android." },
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

/** Every generated preview image, keyed by its path under /og. */
export async function getShareCards(): Promise<Record<string, ShareCard>> {
  return { ...PAGES, ...(await docsCards()) };
}

export const logoFile = (app: keyof typeof BRANDS) => {
  const file = path.join(process.cwd(), "public/assets/img", BRANDS[app].logo);
  return fs.readFileSync(file);
};
