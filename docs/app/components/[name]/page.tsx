import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ComponentPage from "@/components/ui/ComponentPage";
import { getAllComponentDocs, getComponentDoc } from "@/lib/registry";

export function generateStaticParams() {
  // Parts are included so links to their former pages still lead somewhere.
  return getAllComponentDocs().map((doc) => ({ name: doc.name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[name]">): Promise<Metadata> {
  const { name } = await params;
  const doc = getComponentDoc(name);
  return doc
    ? { title: `${doc.title} · KAI UI`, description: doc.description }
    : {};
}

export default async function Page({
  params,
}: PageProps<"/components/[name]">) {
  const { name } = await params;
  const doc = getComponentDoc(name);
  if (!doc) notFound();
  // A part is documented on its parent's page.
  if (doc.parent) redirect(`/components/${doc.parent}#${doc.name}`);

  return <ComponentPage doc={doc} />;
}
