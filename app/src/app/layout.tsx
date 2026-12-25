import type { Metadata } from "next";
import {
  Noto_Sans_Sinhala, Noto_Sans_Tamil, Noto_Serif_Sinhala, Noto_Serif_Tamil, Public_Sans, Source_Serif_4,
} from "next/font/google";
import type { ReactNode } from "react";
import { messages } from "@/messages";
import { currentLanguage } from "./language";
import "./globals.css";

const latin = Public_Sans({ subsets: ["latin"], variable: "--latin" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--sinhala" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--tamil" });
// Headings only.
const latinHead = Source_Serif_4({ subsets: ["latin"], variable: "--latin-head" });
const sinhalaHead = Noto_Serif_Sinhala({ subsets: ["sinhala"], variable: "--sinhala-head" });
const tamilHead = Noto_Serif_Tamil({ subsets: ["tamil"], variable: "--tamil-head" });
const fonts = [latin, sinhala, tamil, latinHead, sinhalaHead, tamilHead].map((f) => f.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await currentLanguage()].appName };
}

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang={await currentLanguage()} className={fonts}>
      <body>{children}</body>
    </html>
  );
}
