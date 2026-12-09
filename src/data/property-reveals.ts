// Property Reveals: AI before-and-after videos of a real room or building.
// Source of truth for the /property-reveals page. Prices are fixed regional
// price points like src/data/pricing.ts (no live FX).
//
// Prices, turnaround and the "pay after we check your photo" rule approved by
// Marcus on 9 Dec 2026 (from the 12 Nov revenue-ideas write-up). Payment is a
// Payment Link from the AegeanPulse business account, sent by hand after the
// photo check; no upload form until orders justify one.

import type { CurrencyCode } from "@/data/pricing";
import type { FAQ } from "@/data/faqs";
import { CONTACT_EMAIL } from "@/data/site";

export interface RevealOffer {
  id: string;
  name: string;
  detail: string;
  prices: Record<CurrencyCode, number>;
  per?: string;
}

/** Door 1: anyone with a room they want to see finished. */
export const HOMEOWNER_OFFERS: RevealOffer[] = [
  {
    id: "one-room",
    name: "One room",
    detail: "A 20-second video of your room going from how it is now to finished, plus a still of the finished room.",
    prices: { GBP: 49, EUR: 59, USD: 65 },
  },
  {
    id: "three-rooms",
    name: "Three rooms",
    detail: "The same for three rooms of one house, so you can see how it flows.",
    prices: { GBP: 95, EUR: 109, USD: 125 },
  },
];

/** Door 2: businesses that sell the "after". */
export const BUSINESS_OFFERS: RevealOffer[] = [
  {
    id: "single",
    name: "Estate agents",
    detail: "A reveal for the listing that won't shift: the dated kitchen, the house that needs everything. Labelled as a visualisation on screen throughout.",
    prices: { GBP: 195, EUR: 229, USD: 249 },
    per: "a reveal",
  },
  {
    id: "auction",
    name: "Auction houses",
    detail: "Reveals for the 5 to 10 hardest lots in each catalogue, delivered before the viewing days.",
    prices: { GBP: 1250, EUR: 1449, USD: 1599 },
    per: "for 10 a month",
  },
  {
    id: "trades",
    name: "Kitchen, loft and extension firms",
    detail: "Show a customer their own room finished before they sign. Four reveals a month for quotes in progress.",
    prices: { GBP: 495, EUR: 579, USD: 645 },
    per: "for 4 a month",
  },
];

/** The 3D option proven on the Crescent Road pilot (5 Dec 2026): priced per job. */
export const MEASURED_BUILD = {
  title: "Built to the room's real measurements",
  text: "For a listing or a project that needs more than a video: we build the room in 3D from the photos and floorplan, then render a 360° view you can look around and a walkthrough. Priced per job.",
};

export const HOMEOWNER_STEPS = [
  {
    title: "Email us a photo",
    text: "One to three photos of the room, taken in daylight from a corner so we can see most of it. Tell us what you'd like it to become, or leave it to us.",
  },
  {
    title: "We check it works",
    text: "We reply within one working day to say the photo will work and send a payment link. If it won't work, we say so and you pay nothing.",
  },
  {
    title: "Your reveal arrives",
    text: "Within three working days of payment you get the video and a still, ready to keep or share.",
  },
];

const HOMEOWNER_BODY = [
  "Hi, here's my room.",
  "",
  "Which room it is:",
  "What I'd like it to become (or \"surprise me\"):",
  "Town and country:",
  "One room or three:",
  "Can you use it in a Change Studio video if it turns out well? Yes / No",
  "",
  "(Attach 1 to 3 photos taken in daylight from a corner of the room.)",
].join("\n");

const BUSINESS_BODY = [
  "Hi,",
  "",
  "Business name:",
  "What we sell (listings, auction lots, kitchens...):",
  "Roughly how many reveals a month:",
  "A link to one property or project we'd start with:",
].join("\n");

const mailto = (subject: string, body: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const HOMEOWNER_MAILTO = mailto("Send us your room", HOMEOWNER_BODY);
export const BUSINESS_MAILTO = mailto("Property Reveals for my business", BUSINESS_BODY);

/** Proof from Change Studio, the channel the reveals are made for.
 *  Figures checked 6 Dec 2026 (CHANNEL-STATE.md, 12:19 review). */
export const CHANNEL = {
  name: "Change Studio",
  url: "https://www.youtube.com/@changestudiohq",
  topShortUrl: "https://www.youtube.com/shorts/lWFP4E8S1KI",
  example: {
    title: "Titan Ranch, Arkansas: a flooded launch control room",
    url: "https://www.youtube.com/shorts/RcIIjtUx7-k",
    before: "/images/property-reveals/titan-ranch-before.webp",
    after: "/images/property-reveals/titan-ranch-after.webp",
  },
};

export const REVEAL_FAQS: FAQ[] = [
  {
    question: "Is it a design plan or a building quote?",
    answer:
      "No. A reveal shows what the room could look like. It isn't a drawing a builder can work from, a survey or a price for the work. Use it to decide whether a room is worth doing, then get quotes.",
  },
  {
    question: "Will the room look exactly like mine?",
    answer:
      "The walls, windows and doors stay where they are in your photo, and we check that before we send it. Furniture, finishes and lighting are our suggestion. If something structural moves, tell us and we fix it.",
  },
  {
    question: "Do you post my photos anywhere?",
    answer:
      "Only if you say yes in writing. With your yes, the best reveals become Change Studio videos. Without it, your photos and your reveal stay between us.",
  },
  {
    question: "What photos work best?",
    answer:
      "Daylight, lights on, taken standing in a corner with the phone at chest height so most of the room is in frame. Clutter is fine. Very dark or very close-up photos don't work.",
  },
  {
    question: "Can an estate agent use a reveal in a listing?",
    answer:
      "Yes, as long as it is clearly labelled. Ours carry \"visualisation, not the current condition\" on screen throughout, so nobody mistakes it for how the property looks today.",
  },
  {
    question: "What if I'm not happy with it?",
    answer:
      "Tell us what's wrong and we redo it once at no charge. If the photo can't give a good result, we tell you before you pay.",
  },
];
