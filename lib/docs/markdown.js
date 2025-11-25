import fs from "fs";
import path from "path";
import matter from "gray-matter";

const docsDirectory = path.join(process.cwd(), "app/content/docs");

export function getDocBySlug(slug) {
  const fullPath = path.join(docsDirectory, `${slug}.md`);

  try {
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    // Get navigation tree to find children if this is a category
    const navTree = getNavigationTree();
    const navItem = findNavItemBySlug(navTree, slug);

    return {
      slug,
      content,
      title: data.title,
      path: data.path || [data.title],
      isCategory: data.isCategory || false,
      children: navItem?.children || null,
    };
  } catch (error) {
    console.error(`Error reading ${slug}:`, error);
    return null;
  }
}

function findNavItemBySlug(navTree, slug) {
  for (const item of navTree) {
    if (item.slug === slug) return item;
    if (item.children) {
      const found = item.children.find((child) => child.slug === slug);
      if (found) return item;
    }
  }
  return null;
}

export function getAllDocSlugs() {
  const config = JSON.parse(
    fs.readFileSync(path.join(docsDirectory, "docs-config.json"), "utf8")
  );

  const slugs = [];

  config.navigation.forEach((item) => {
    slugs.push(item.slug);
    if (item.children) {
      item.children.forEach((child) => {
        slugs.push(child.slug);
      });
    }
  });

  return slugs;
}

export function getNavigationTree() {
  const config = JSON.parse(
    fs.readFileSync(path.join(docsDirectory, "docs-config.json"), "utf8")
  );

  return config.navigation;
}
