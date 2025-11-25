import { parseContent } from "@/lib/docs/parseContent";
import { Breadcrumb } from "./Breadcrumb";
import { IntegrationGrid } from "./IntegrationGrid";
import { HostingProviderGrid } from "./HostingProviderGrid";

export default function DocsContent({ doc, onNavigate }) {
  const showIntegrationGrid = doc.isCategory && doc.slug === "integrations";
  const showHostingGrid = doc.isCategory && doc.slug === "add-game";

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-6 sm:py-8 md:py-12">
      <Breadcrumb path={doc.path} onNavigate={onNavigate} />

      <div className="prose prose-slate max-w-none">
        {parseContent(doc.content)}

        {showIntegrationGrid && doc.children && (
          <IntegrationGrid children={doc.children} onNavigate={onNavigate} />
        )}

        {showHostingGrid && doc.children && (
          <HostingProviderGrid
            children={doc.children}
            onNavigate={onNavigate}
          />
        )}
      </div>
    </div>
  );
}
