import { ThemeProvider } from "@/components/docs/ThemeProvider";
import { SidebarProvider } from "@/components/docs/SidebarContext";
import { getNavigationTree } from "@/lib/docs/markdown";

export default function DocsLayout({ children }) {
  const navigationTree = getNavigationTree();

  return (
    <ThemeProvider>
      <SidebarProvider navigationTree={navigationTree}>
        {children}
      </SidebarProvider>
    </ThemeProvider>
  );
}
