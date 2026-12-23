import type { Program } from "@/components/kai/program-card";
import image from "./program.png";
import funder from "./funder.png";
import owner from "./owner.png";
import partner1 from "./partner-1.png";
import partner2 from "./partner-2.png";
import partner3 from "./partner-3.png";

/** Sample data. In an app, this list comes from your API. */
export const programs: Program[] = [
  {
    id: "IGHXTY90014TUI",
    name: "Non-Communicable Disease",
    description:
      "Has everything you need to create better experiences for your patients and grow your eyecare practice.",
    image: image.src,
    dates: "25 Jun 2026 – 25 Aug 2026",
    organizers: [
      { role: "Owner", name: "Organization Name", logo: owner.src },
      { role: "Funder", name: "Organization Name", logo: funder.src },
    ],
    partners: [
      { name: "Partner One", logo: partner1.src },
      { name: "Partner Two", logo: partner2.src },
      { name: "Partner Three", logo: partner3.src },
    ],
  },
  {
    id: "EYE20260118KA",
    name: "Eye Care Screening",
    description: "Vision checks and referrals for adults over 40.",
    image: image.src,
    dates: "1 Jan 2026 – 31 Mar 2026",
    organizers: [{ role: "Owner", name: "Organization Name", logo: owner.src }],
    partners: [{ name: "Partner One", logo: partner1.src }],
  },
  {
    id: "MCH20260405TN",
    name: "Maternal and Child Health",
    description: "Home visits during pregnancy and the first year after birth.",
    dates: "5 Apr 2026 – 5 Apr 2027",
    organizers: [
      { role: "Owner", name: "Organization Name", logo: owner.src },
      { role: "Funder", name: "Organization Name", logo: funder.src },
    ],
  },
  {
    id: "ORL20260901MH",
    name: "Oral Cancer Screening",
    description: "Early detection camps run with local health workers.",
    dates: "1 Sep 2026 – 30 Nov 2026",
    partners: [
      { name: "Partner Two", logo: partner2.src },
      { name: "Partner Three", logo: partner3.src },
    ],
  },
];
