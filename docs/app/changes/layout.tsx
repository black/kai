import DocsShell from "@/components/ui/DocsShell";

export default function ChangesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsShell>{children}</DocsShell>;
}
