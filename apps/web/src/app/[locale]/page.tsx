import type { Metadata } from "next";
import { ReferenceLandingPage } from "@/components/reference/ReferenceLandingPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (locale === "bn") {
    return {
      title: {
        absolute: "Nothighor — প্রতিটি মামলা, প্রতিটি দলিল, একটি বুদ্ধিমান ওয়ার্কস্পেস",
      },
      description:
        "বাংলাদেশের মুহুরি, অ্যাডভোকেট ও ল চেম্বারের জন্য নির্মিত এআই-চালিত লিগ্যালটেক অপারেটিং সিস্টেম।",
      alternates: { canonical: "/bn" },
    };
  }
  return {
    title: {
      absolute: "Nothighor — Every Case. Every Document. Every Task. One Intelligent Workspace.",
    },
    description:
      "Bangladesh's LegalTech Operating System for Muhuris, Advocates and Law Chambers — with LDMS document control, daily cause lists, and Bangla Legal Document Intelligence.",
    alternates: { canonical: "/en" },
  };
}

export default function LocalizedHomePage() {
  return <ReferenceLandingPage />;
}
