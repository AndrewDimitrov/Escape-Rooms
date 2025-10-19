"use client";

import React from "react";
import { usePathname } from "next/navigation";
import DocsContent from "../DocsContent";

export default function DocsPage() {
  const pathname = usePathname();
  const slug = pathname.replace("/docs/", "");
  return <DocsContent slug={slug} />;
}
