export type IslandPlugin = {
  name: string;
  author: string;
  description: string;
  url: string;
  source: "play" | "github";
  logo?: string;
  symbol?: string;
  color?: string;
  // Set to true once a version built with the Island SDK update is out
  worksWithIsland: boolean;
};

const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;

export const ISLAND_PLUGINS: IslandPlugin[] = [
  {
    name: "Overcast",
    author: "sameerasw",
    description: "The weather beside your camera, with the forecast when you expand it.",
    url: play("com.sameerasw.overcast"),
    source: "play",
    logo: "/assets/img/project-logos/overcast-logo.svg",
    worksWithIsland: false,
  },
  {
    name: "AirSync",
    author: "sameerasw",
    description: "Your connected Mac and its battery, with quick actions.",
    url: play("com.sameerasw.airsync"),
    source: "play",
    logo: "/assets/img/project-logos/airsync-logo.svg",
    worksWithIsland: false,
  },
  {
    name: "Minus",
    author: "Serranoie",
    description: "An expense tracker with reminders for recurring payments.",
    url: play("com.serranoie.app.minus"),
    source: "play",
    logo: "/assets/img/project-logos/minus-logo.svg",
    color: "#2f3b35",
    worksWithIsland: false,
  },
  {
    name: "Synced",
    author: "isaacsa51",
    description: "Synced lyrics under the media player, following the song line by line.",
    url: "https://github.com/isaacsa51/Synced",
    source: "github",
    symbol: "lyrics",
    color: "#e8641b",
    worksWithIsland: false,
  },
  {
    name: "Tasker Island Integration",
    author: "Nes0x",
    description: "Anything from Tasker, such as a value in the pill or a card with buttons that run your tasks.",
    url: "https://github.com/Nes0x/TaskerIslandIntegration",
    source: "github",
    symbol: "bolt",
    color: "#5b4bd6",
    worksWithIsland: false,
  },
];
