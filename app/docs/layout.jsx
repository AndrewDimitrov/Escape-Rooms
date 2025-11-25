import { ThemeProvider } from "@/components/docs/ThemeProvider";

export default function DocsLayout({ children }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
