import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Essentials - Privacy Policy",
  description: "Privacy policy for the Essentials app for Android.",
  path: "/essentials-privacy",
});

export default function EssentialsPrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
