import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PFO Agent Economy", description: "Creator-owned agents, smart-contract drafts and transparent reputation" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
