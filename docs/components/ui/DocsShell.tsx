import SidebarNav from "@/components/ui/SidebarNav";
import SiteHeader from "@/components/ui/SiteHeader";
import { FOUNDATIONS } from "@/lib/foundations";
import { getComponentDocs } from "@/lib/registry";

/** Sidebar (desktop) or picker (mobile) beside the page, shared by components and foundations. */
const DocsShell = ({ children }: { children: React.ReactNode }) => {
  const items = [
    {
      href: "/getting-started",
      title: "Getting Started",
      group: "Guides",
      kind: "Guide",
    },
    {
      href: "/changes",
      title: "Changes",
      group: "Guides",
      kind: "Guide",
    },
    ...FOUNDATIONS.map((f) => ({
      href: `/foundations/${f.slug}`,
      title: f.title,
      group: "Foundations",
      kind: "Foundation",
    })),
    ...getComponentDocs().map(({ name, title, category, platforms }) => ({
      href: `/components/${name}`,
      title,
      group: category.plural,
      kind: category.title,
      platforms,
    })),
  ];

  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:flex lg:gap-12">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto pb-10 pt-8 lg:block">
          <SidebarNav items={items} />
        </aside>

        {/* Mobile picker */}
        <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-paper/90 backdrop-blur-md sm:-mx-6 lg:hidden">
          <SidebarNav items={items} orientation="menu" />
        </div>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
};

export default DocsShell;
