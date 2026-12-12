import fs from "node:fs";
import path from "node:path";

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
  preview: boolean;
};

export function getConfigs(): EssentialsConfig[] {
  const file = path.join(process.cwd(), "public/essentials/configs/data/index.json");
  return JSON.parse(fs.readFileSync(file, "utf8")).configs;
}
