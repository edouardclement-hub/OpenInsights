export type AssessmentSlide = {
  image: string;
  title: string;
  description?: string;
};

export type AssessmentSlideshow = {
  slides: AssessmentSlide[];
  /**
   * The full deck the slides were rendered from. When set, the full-screen
   * toolbar offers it as a download next to the slide counter.
   */
  pdf?: { href: string; filename: string };
};

/** A second deck shown in its own section, before the Assumptions summary. */
export type CompanionDeck = AssessmentSlideshow & {
  /** Section id, the target of the Quick facts link. */
  id: string;
  heading: string;
  /** Paragraphs. Links are written [label](url). */
  intro: string[];
  downloadLabel: string;
  sidebarLabel: string;
  pdf: { href: string; filename: string };
};

/** Slides exported as page-01.png, page-02.png, ... in one public folder. */
function deckSlides(folder: string, captions: string[]): AssessmentSlide[] {
  return captions.map((title, i) => ({
    image: `${folder}/page-${String(i + 1).padStart(2, "0")}.png`,
    title,
  }));
}

const SLUG_PCS_2026 = "powering-canada-strong-from-strategy-to-action";

/**
 * Slide captions. The caption is shown with the slide number in full screen and
 * is also the slide's alt text, so it has to read as a description of the slide
 * on its own.
 */
const PCS_2026_CAPTIONS = [
  "Powering Canada Strong: From Strategy to Action",
  "About the Energy Policy Monitor",
  "What's in this assessment",
  "Key findings",
  "Most of the 2050 grid is low-carbon",
  "Emissions 1% lower by 2050",
  "Employment is higher in 2050",
  "Key assumptions",
  "Scope and uncertainty",
  "What's next",
  "How to cite this assessment",
];

const PCS_2026_NZAA_CAPTIONS = [
  "Title slide: Powering Canada Strong Through a Net-Zero Action Agenda Lens",
  "About the Energy Policy Monitor and this deck",
  "Build: 261 GW of generation capacity in 2050, with charts of annual capacity additions and household energy spending",
  "Switch: 27.5% electrification in 2050, with charts of economy-wide electrification and of electric vehicle and heat pump adoption",
  "Transform: energy productivity of $327 million per petajoule in 2050, with charts of productivity and of GDP against final energy demand",
  "Innovate: 39.9 Mt per year of carbon capture and removal in 2050, with charts of carbon capture and of oil and gas emissions intensity",
  "Appendix: methodological notes",
  "Appendix: coverage of Net-Zero Action Agenda indicators",
];

const COMPANION_DECKS: Record<string, CompanionDeck> = {
  [SLUG_PCS_2026]: {
    id: "net-zero-action-agenda",
    heading: "Results through a Net-Zero Action Agenda lens",
    intro: [
      "This companion deck organizes our published Powering Canada Strong results around the four building blocks of the federal [Net-Zero Action Agenda](https://www.canada.ca/en/environment-climate-change/services/climate-change/net-zero-action/agenda.html) (NZAA): Build, Switch, Transform and Innovate. It contains no new analysis.",
      "Viewed through the NZAA's own KPIs, Canada's current-policy and PCS trajectories move in the intended direction on most indicators, but fall short of the 2050 targets wherever explicit targets are set. In 2050, generation capacity reaches 261 GW (target: more than 310 GW) and electricity supplies 27.5% of final energy (target: about 40%). Indicators outside the models' scope are omitted.",
    ],
    downloadLabel: "Download the companion deck (PDF)",
    sidebarLabel: "View the Net-Zero Action Agenda deck",
    slides: deckSlides(`/assessments/${SLUG_PCS_2026}/slides-nzaa`, PCS_2026_NZAA_CAPTIONS),
    pdf: {
      href: `/assessments/${SLUG_PCS_2026}/EPM_Powering-Canada-Strong_NZAA-Lens_Dec2026.pdf`,
      filename: "EPM_Powering-Canada-Strong_NZAA-Lens_Dec2026.pdf",
    },
  },
};

export const ASSESSMENT_SLIDESHOWS: Record<string, AssessmentSlideshow> = {
  [SLUG_PCS_2026]: {
    slides: deckSlides(`/assessments/${SLUG_PCS_2026}/slides`, PCS_2026_CAPTIONS),
    pdf: {
      href: `/assessments/${SLUG_PCS_2026}/${SLUG_PCS_2026}-2026-11.pdf`,
      filename: "Powering Canada Strong - November 2026.pdf",
    },
  },
};

export function getAssessmentSlideshow(slug: string): AssessmentSlideshow | null {
  return ASSESSMENT_SLIDESHOWS[slug] ?? null;
}

export function getCompanionDeck(slug: string): CompanionDeck | null {
  return COMPANION_DECKS[slug] ?? null;
}
