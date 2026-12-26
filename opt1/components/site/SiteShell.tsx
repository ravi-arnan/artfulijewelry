import { MaisonChrome } from "@/components/site/MaisonChrome";
import { MaisonFooter } from "@/components/site/MaisonFooter";
import { SkipLink } from "@/components/site/SkipLink";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="tf-maison flex min-h-screen flex-col">
      <SkipLink />
      <MaisonChrome />
      <main id="content" className="flex-1">
        {children}
      </main>
      <MaisonFooter />
    </div>
  );
}
