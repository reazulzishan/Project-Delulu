"use client";

import React from "react";
import { SiteHeader } from "@/components/reference/SiteHeader";
import { SiteFooter } from "@/components/reference/FirmsPricingTrustFooter";

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
