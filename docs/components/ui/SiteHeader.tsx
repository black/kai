import Link from "next/link";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import PlatformToggle from "@/components/ui/PlatformToggle";
import { latestRelease } from "@/lib/changes";
import { registryInfo } from "@/lib/registry";

/** Top bar of the docs pages. Not part of the root layout, so the bare preview pages don't get it. */
const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Link href="/getting-started" className="flex items-center gap-3">
            <Logo />
            <span className="text-[15px] whitespace-nowrap">KAI UI</span>
          </Link>
          <Link
            href="/changes"
            aria-label={`Version ${latestRelease.version}, see changes`}
            className="font-mono text-xs text-muted transition-colors hover:text-blue"
          >
            v{latestRelease.version}
          </Link>
        </div>

        <nav className="flex items-center gap-3 text-sm sm:gap-6">
          <PlatformToggle />
          {registryInfo.homepage && (
            <a
              href={registryInfo.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden transition-colors hover:text-blue sm:block"
            >
              GitHub
            </a>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;
