"use client";

import React from "react";
import { SiteHeader } from "./SiteHeader";
import {
  CorpusMarqueeSection,
  FilmExplainedAndTrustSection,
  FilmSection,
  HeroSection,
} from "./HeroAndFilm";
import {
  CapabilitiesSection,
  CaseIntelligenceSection,
  HowItWorksSection,
  TheGapSection,
  WorkspaceTourSection,
} from "./CapabilitiesAndWorkspace";
import {
  BentoNumbersSection,
  FaqSection,
  FinalCtaSection,
  ForLawFirmsSection,
  PracticeAreasSection,
  PricingSection,
  SiteFooter,
  TestimonialsSection,
  TrustControlsSection,
} from "./FirmsPricingTrustFooter";

export function ReferenceLandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <FilmSection />
        <FilmExplainedAndTrustSection />
        <CorpusMarqueeSection />
        <TheGapSection />
        <CapabilitiesSection />
        <HowItWorksSection />
        <CaseIntelligenceSection />
        <WorkspaceTourSection />
        <ForLawFirmsSection />
        <PracticeAreasSection />
        <BentoNumbersSection />
        <TestimonialsSection />
        <PricingSection />
        <TrustControlsSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
