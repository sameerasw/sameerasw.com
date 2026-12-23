export type IslandPlugin = {
  name: string;
  author: string;
  url: string;
  source: "play" | "github";
  logo?: string;
  symbol?: string;
  color?: string;
};

const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;

export const ISLAND_PLUGINS: IslandPlugin[] = [
  {
    name: "Overcast",
    author: "sameerasw",
    url: play("com.sameerasw.overcast"),
    source: "play",
    logo: "/assets/img/project-logos/overcast-logo.svg",
  },
  {
    name: "AirSync",
    author: "sameerasw",
    url: play("com.sameerasw.airsync"),
    source: "play",
    logo: "/assets/img/project-logos/airsync-logo.svg",
  },
  {
    name: "Minus",
    author: "Serranoie",
    url: play("com.serranoie.app.minus"),
    source: "play",
    logo: "/assets/img/project-logos/minus-logo.svg",
    color: "#2f3b35",
  },
  {
    name: "Synced",
    author: "isaacsa51",
    url: "https://github.com/isaacsa51/Synced",
    source: "github",
    symbol: "lyrics",
    color: "#e8641b",
  },
  {
    name: "Tasker Island Integration",
    author: "Nes0x",
    url: "https://github.com/Nes0x/TaskerIslandIntegration",
    source: "github",
    symbol: "bolt",
    color: "#5b4bd6",
  },
];
