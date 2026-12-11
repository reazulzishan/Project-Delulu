import { LegalSubpage } from "@/components/reference/ReferenceSubpages";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  return <LegalSubpage slug={slug} />;
}
