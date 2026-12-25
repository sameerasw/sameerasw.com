import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sameera's MacBook Setup",
  description:
    "A complete lookaround of my personal macOS productivity setup on the MacBook Air.",
  keywords:
    "macos, macbook, macbook air, apple silicon, apple m1, macbook m1, Sri Lanka, sameerasw, Sameera Wijerathna",
  openGraph: {
    type: "article",
    title: "Sameera's MacBook Setup",
    description:
      "A complete lookaround of my personal macOS productivity setup on the MacBook Air.",
    url: "https://sameerasw.com/macos/",
    images:
      "/assets/img/articles/macos/web-preview-macos.jpeg",
  },
  twitter: {
    card: "summary_large_image",
    site: "@sameeraswdotcom",
    creator: "@sameeraswdotcom",
    title: "Sameera's MacBook Setup",
    description:
      "A complete lookaround of my personal macOS productivity setup on the MacBook Air.",
    images:
      "/assets/img/articles/macos/web-preview-macos.jpeg",
  },
};

export { default } from "./page";
