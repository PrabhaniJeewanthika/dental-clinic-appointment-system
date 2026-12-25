import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import type { ReactNode } from "react";
import { messages } from "@/messages";
import { currentLanguage } from "./language";
import "./globals.css";

const latin = Noto_Sans({ subsets: ["latin"], variable: "--latin" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--sinhala" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--tamil" });

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await currentLanguage()].appName };
}

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang={await currentLanguage()} className={`${latin.variable} ${sinhala.variable} ${tamil.variable}`}>
      <body>{children}</body>
    </html>
  );
}
