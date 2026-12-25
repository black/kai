import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PreviewHost from "@/components/ui/PreviewHost";
import { getAllComponentDocs, getComponentDoc } from "@/lib/registry";

/** Bare page the component docs load in their preview frame. */

export function generateStaticParams() {
  return getAllComponentDocs()
    .filter((doc) => doc.usage)
    .map((doc) => ({ name: doc.name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/preview/[name]">): Promise<Metadata> {
  const { name } = await params;
  const doc = getComponentDoc(name);
  return doc
    ? { title: `${doc.title} preview · KAI UI`, robots: { index: false } }
    : {};
}

export default async function Page({ params }: PageProps<"/preview/[name]">) {
  const { name } = await params;
  const doc = getComponentDoc(name);
  if (!doc?.usage) notFound();

  return <PreviewHost name={name} />;
}
