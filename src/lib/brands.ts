export type ShareCard = { title: string; description?: string; eyebrow: string; app: keyof typeof BRANDS };

export const BRANDS = {
  site: { name: "sameerasw.com", accent: "#48FEBD", background: "#0f1b17", logo: "logo-mini.png" },
  essentials: { name: "Essentials", accent: "#48FEBD", background: "#0f1b17", logo: "project-logos/essentials-logo.svg" },
  island: { name: "Island", accent: "#8fb4ff", background: "#10131f", logo: "project-logos/island-logo.svg" },
  airsync: { name: "AirSync", accent: "#3DDC84", background: "#0e1a13", logo: "project-logos/airsync-logo.svg" },
  overcast: { name: "Overcast", accent: "#9fd3ef", background: "#0d1a22", logo: "project-logos/overcast-logo.svg" },
  medrop: { name: "MeDrop", accent: "#48FEBD", background: "#0f1b17", logo: "project-logos/medrop-logo.svg" },
};
