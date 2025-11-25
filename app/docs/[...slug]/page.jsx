import { notFound } from "next/navigation";
import DocsLayout from "@/components/docs/DocsLayout";
import {
  getDocBySlug,
  getAllDocSlugs,
  getNavigationTree,
} from "@/lib/docs/markdown";

// Generate static pages at build time
export async function generateStaticParams() {
  const slugs = getAllDocSlugs();
  return slugs.map((slug) => ({
    slug: slug.split("/"),
  }));
}

export default async function DocPage({ params }) {
  // Await params in Next.js 15+
  const resolvedParams = await params;
  const slug = resolvedParams.slug?.join("/") || "getting-started";

  const doc = getDocBySlug(slug);
  const navigationTree = getNavigationTree();

  if (!doc) {
    notFound();
  }

  return (
    <DocsLayout currentSlug={slug} doc={doc} navigationTree={navigationTree} />
  );
}
