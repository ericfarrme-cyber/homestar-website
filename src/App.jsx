import { useState, useEffect, useRef } from "react";

/* ─── Head length discipline ───────────────────────
   The prerendered HTML in dist/ is clamped by scripts/build-route-heads.mjs, but
   these components overwrite document.title and the description on hydration. A
   crawler that renders the page would see the unclamped value and the clamp in
   the build would count for nothing, so the same rules live on both sides. Keep
   these in sync with the copies in scripts/build-route-heads.mjs. */
const TITLE_MAX = 60, DESC_MAX = 155, DESC_HARD = 165, DESC_FLOOR = 95;
const DANGLING = /\s+(?:and|or|but|from|to|with|for|by|in|on|at|of|the|a|an|plus)$/i;

function fitTitle(t) {
  if (!t || t.length <= TITLE_MAX) return t;
  const brand = / \| HomeStar$/.test(t) ? " | HomeStar" : "";
  const base = brand ? t.slice(0, -brand.length) : t;
  const noState = base.replace(/,\s*IN/g, "");
  if (brand && noState.length + brand.length <= TITLE_MAX) return noState + brand;
  if (base.length <= TITLE_MAX) return base;
  if (noState.length <= TITLE_MAX) return noState;
  const cut = noState.slice(0, TITLE_MAX);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:\-—]+$/, "");
}

function fitDesc(d) {
  if (!d || d.length <= DESC_HARD) return d;
  const window = d.slice(0, DESC_MAX + 1);
  const stop = Math.max(window.lastIndexOf(". "), window.lastIndexOf("? "), window.lastIndexOf("! "));
  if (stop + 1 >= DESC_FLOOR) return window.slice(0, stop + 1);
  const clause = window.lastIndexOf(", ");
  let cut = clause >= 100 ? window.slice(0, clause) : window.slice(0, window.lastIndexOf(" "));
  cut = cut.replace(/[\s,;:\-—]+$/, "").replace(DANGLING, "");
  return cut.replace(/[\s,;:]+$/, "") + "…";
}

/* ─── Brand Tokens ────────────────────────────────── */
const C = {
  navy: "#1B2A4A", navyMid: "#243556", navyLight: "#2E4068", navyDark: "#111D35",
  green: "#5CB832", greenDark: "#49A023", greenLight: "#6FCC42", greenMuted: "rgba(92,184,50,0.12)",
  white: "#FFFFFF", cream: "#F7F8FA", sand: "#ECEEF2",
  gray: "#8892A4", grayDark: "#4B5563", text: "#1A1F2E",
};

/* ─── Icons (inline SVG) ──────────────────────────── */
const I = {
  phone: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>,
  mail: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>,
  pin: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  star: <svg width="16" height="16" fill="#5CB832" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  check: <svg width="18" height="18" fill="none" stroke="#5CB832" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>,
  arrow: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  menu: <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>,
  close: <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>,
  play: <svg width="40" height="40" fill="white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>,
  chevDown: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>,
  chevL: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>,
  chevR: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>,
  clock: <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>,
  bulb: <svg width="32" height="32" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M9 21h6M12 3a6 6 0 014 10.5V17H8v-3.5A6 6 0 0112 3z"/></svg>,
  calc: <svg width="32" height="32" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h4M8 18h4"/></svg>,
  cal: <svg width="32" height="32" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  shield: <svg width="32" height="32" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>,
  fb: <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>,
  ig: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/></svg>,
  gg: <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>,
};

const SVC = [
  { title: "Whole-Home & Multi-Room", tag: "One contractor for the whole project", desc: "Renovating more than one room? Most contractors hand off the trades and hope the schedules line up. We employ our own licensed plumbers and electricians — so your kitchen, bathrooms, basement and flooring run on one schedule, with one point of contact and one warranty.", color: "#5A8BC4", href: "/whole-home-renovation" },
  { title: "Bathroom Remodeling", tag: "Schluter Pro Certified", desc: "Our Schluter Pro Certified team delivers premium bathroom renovations backed by a 25-year waterproofing warranty. Walk-in showers, custom vanities, heated floors — built with materials that protect your investment for decades. More than half of every project we take on is a bathroom.", color: "#6A9FD4", href: "/bathroom-remodeling" },
  { title: "Basement Finishing", tag: "Unlock hidden potential", desc: "That unused square footage below your main floor? It's ready for a promotion. We convert unfinished basements into entertainment spaces, guest suites, home offices, and more.", color: "#8B7EC4", href: "/basement-finishing" },
  { title: "Kitchen Remodeling", tag: "Where great meals begin", desc: "The kitchen is the heart of every home. We build spaces that balance function and beauty—thoughtful layouts, quality cabinetry, and finishes that elevate your everyday routine.", color: "#D4A76A", href: "/kitchen-remodeling" },
];

const PROCESS = [
  { icon: I.bulb, step: "01", title: "Inspiration & Understanding", sub: "Getting to Know Your Vision.", text: "Every project starts with a conversation. We visit your home, walk the space with you, and take time to understand how you use it and what you'd like to change. No pressure, no sales pitch—just an honest discussion about what's possible.", bullets: ["Walk-through of your space with our team", "Discussion of your goals, style, and priorities", "Clear understanding of budget and timeline", "Expert guidance and realistic recommendations"] },
  { icon: I.calc, step: "02", title: "Design, Details & Estimate", sub: "Your Vision Takes Shape.", text: "With a clear picture of what you want, we put together a detailed plan—complete with design concepts, material options you can see in person, and a transparent, itemized estimate. No guesswork, no vague numbers.", bullets: ["Design renderings tailored to your space", "Physical material samples to compare", "Itemized estimate with clear, honest pricing", "Defined project timeline from start to finish", "Your estimate delivered in your private project portal — and it stays there for the life of the project"] },
  { icon: I.cal, step: "03", title: "Sign, Schedule & Start", sub: "Your Project, On Your Timeline.", text: "Once the plan feels right, we lock in a start date and prepare everything behind the scenes. Our crew arrives on time, respects your home, and keeps you informed every step of the way.", bullets: ["Finalize and sign your project proposal", "Confirmed start date that works for you", "Pre-project preparation checklist provided", "Consistent communication throughout the build", "Live phase status, progress photos and signed change orders in your portal"] },
];

/*
 * ── PROJECTS ──────────────────────────────────────
 * How to add your photos:
 * 1. Put images in public/images/ on GitHub
 * 2. Uncomment and update the image paths below
 * 3. Add as many images per project as you want
 * 4. Alt text helps SEO — include service + city
 */
const PROJECTS = [
  {
    title: "Travertine Primary Bath Remodel in Noblesville", slug: "travertine-primary-bath-noblesville", city: "Noblesville", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#6E6A63",
    desc: "A primary bathroom in Noblesville finished in one tile used three ways. The same travertine-look porcelain runs 12x24 across the floor and up the shower walls, then appears again as a 3-inch hex mosaic in the shower pan — 230 sq ft of it in one room. A tiled half wall carries the frameless glass and supports a drop-in soaking tub, so the tub and the shower share the window. Behind the vanity, wallpaper runs to the ceiling against a grey-stained double vanity with copper pulls and black stainless trim.",
    story: {challenge:"This was the bathroom the house came with, and it had aged exactly as its era did. Sage green walls above a cream tile floor. A dark cherry vanity under a cultured-marble top, lit by a single bar of exposed bulbs over one full-width builder mirror. A drop-in jetted tub sat in a tiled deck beneath the only window in the room, and the shower was a one-piece surround behind a framed sliding-glass enclosure. Everything worked and nothing belonged together. The homeowners wanted a room that read as one piece — and they wanted the tub and the shower to stop competing for the window.",approach:"Everything came out. The tub deck, the shower surround, the vanity, the toilet, the mirror and the light bar were demolished and hauled. Drain and supply lines were relocated for the new drop-in tub position. The shower took a new pressure-balanced anti-scald valve with a three-function diverter, a wall-mounted tub filler rough-in, and a new drain assembly with an integrated Schluter-Kerdi flange. Our licensed electricians relocated the sconce wiring for the new mirror layout, brought the outlets onto GFCI-protected 20-amp circuits, and replaced the old exhaust fan with a high-CFM quiet unit.\n\nThe half wall is the decision the whole room turns on. Rather than running the shower enclosure to the floor, we framed a knee wall that does two jobs at once: it carries the frameless glass above it and it supports the drop-in tub beside it. The tub and the shower end up sharing the window and the room still reads as one space instead of being divided into two boxes. A recessed niche was framed into the shower wall at the same time.\n\nThen the waterproofing, which is the part nobody sees and everybody relies on: Schluter Kerdi-Board on every shower wall and transition — the panel is the waterproofing, so nothing goes over it — Schluter-Ditra under the floor tile beyond it, and a bonding flange drain tying the drain into the membrane rather than sitting beside it.\n\nThe tile is one product used three ways. 106 square feet of 12x24 matte travertine-look porcelain on the floor, 109 square feet of the same tile up the shower walls, and 15 square feet of it again as a 3-inch hex mosaic in the shower pan — 230 square feet in a single bathroom. The only break is the niche, set in a 1-inch hex in gloss so that one recess catches light the rest of the room deliberately does not. Greige jolly trim finishes every outside edge.\n\nThe finishes were chosen to sit quietly against one loud move. Wallpaper runs to the ceiling on the vanity wall, roughly 64 square feet of it, and everything else defers to it: a grey-stained shaker double vanity with copper pulls, a quartz top with undermount basins, two framed mirrors with four sconces between and beside them, and Delta Bowery trim in black stainless on every faucet, valve and accessory in the room. The toilet is a comfort-height Kohler with a cleansing bidet seat.",result:"Five weeks on site, and the footprint never moved. What changed is that the room now has one idea running through it instead of four — one tile in three formats, one wall doing the talking, and a half wall that let the tub and the shower share the only window they had. All plumbing by our licensed plumbers, all electrical by our licensed electricians. The waterproofing carries Schluter's 25-year manufacturer warranty and the work carries our 1-year HomeStar workmanship warranty."},
    beforeAfter: [
      { before: "/images/couch-primary-bath-before-1.jpg", after: "/images/couch-primary-bath-after-1.jpg", alt: "Primary bathroom tub bay in Noblesville IN", label: "The drop-in jetted tub in its tiled deck under the window, replaced with a drop-in soaker on a wall-mounted filler and a tiled half wall carrying the shower glass." },
      { before: "/images/couch-primary-bath-before-2.jpg", after: "/images/couch-primary-bath-after-2.jpg", alt: "Primary bathroom vanity wall in Noblesville IN", label: "The vanity wall. A dark cherry cabinet under cultured marble, one full-width mirror and a bar of exposed bulbs, replaced with a grey-stained double vanity, quartz, two framed mirrors and wallpaper to the ceiling." },
      { before: "/images/couch-primary-bath-before-3.jpg", after: "/images/couch-primary-bath-after-3.jpg", alt: "Primary bathroom shower in Noblesville IN", label: "The shower. A one-piece surround behind framed sliding glass, replaced with frameless glass, travertine-look porcelain and a hex mosaic pan." },
    ],
    images: [
      { src: "/images/couch-primary-bath-1.jpg", alt: "Primary bathroom remodel with wallpapered vanity wall and double vanity Noblesville Indiana" },
      { src: "/images/couch-primary-bath-2.jpg", alt: "Drop-in soaking tub beside a tiled half wall and frameless glass shower Noblesville IN" },
      { src: "/images/couch-primary-bath-3.jpg", alt: "Frameless glass shower with hex mosaic pan and recessed niche Noblesville Indiana" },
      { src: "/images/couch-primary-bath-4.jpg", alt: "Recessed shower niche in gloss hex mosaic against matte travertine tile Noblesville IN" },
      { src: "/images/couch-primary-bath-5.jpg", alt: "Drop-in soaking tub under the window with wall mount filler Noblesville Indiana" },
      { src: "/images/couch-primary-bath-6.jpg", alt: "Quartz vanity top with undermount basins against a wallpapered wall Noblesville IN" },
      { src: "/images/couch-primary-bath-7.jpg", alt: "Three inch hex mosaic shower pan with centre drain Noblesville Indiana" },
      { src: "/images/couch-primary-bath-8.jpg", alt: "Walk-in shower with rain head and handheld in black stainless Noblesville IN" },
      { src: "/images/couch-primary-bath-9.jpg", alt: "Wall mounted black stainless tub filler on travertine look porcelain Noblesville Indiana" },
      { src: "/images/couch-primary-bath-10.jpg", alt: "Copper bar pulls on a grey stained shaker vanity Noblesville IN" },
      { src: "/images/couch-primary-bath-11.jpg", alt: "Black stainless widespread faucet on a quartz vanity top Noblesville Indiana" },
      { src: "/images/couch-primary-bath-12.jpg", alt: "Framed mirror and vertical sconce against wallpapered accent wall Noblesville IN" },
      { src: "/images/couch-primary-bath-13.jpg", alt: "Soaking tub and half wall seen from the vanity end Noblesville Indiana" },
      { src: "/images/couch-primary-bath-14.jpg", alt: "Travertine look porcelain shower seen from the bathroom Noblesville IN" },
    ],
  },
  {
    title: "Primary Bath with Curbless Shower in Noblesville", slug: "curbless-primary-bath-noblesville", city: "Noblesville", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#8A7458",
    desc: "A primary bathroom in Noblesville rebuilt around a curbless shower, a heated floor and a freestanding soaking tub. Botanical toile wallpaper and two gold ogee-arch mirrors sit above a stained oak double vanity with a stone top and champagne bronze widespread faucets. The shower carries 3x12 glossy porcelain in a vertical stack, a stone-topped bench and a penny-round mosaic pan that runs out flat to the bathroom floor with no curb to step over. 152 sq ft of floor tile and 165 sq ft of wall tile, all over the complete Schluter system.",
    story: {challenge:"This was the primary bath the house was built with, and it had the two things that date a bathroom faster than any finish. A drop-in jetted tub sat in a tiled deck beneath the window, holding the best light in the room and a large share of its floor for a tub nobody used. Across from the water closet, the shower was a one-piece surround behind a brass-framed enclosure with obscure glass, raised on a curb you had to step over. Between them ran a long maple vanity under green granite, a single full-width mirror and a strip of bulb lights, with dark slate-look tile underfoot and a painted fern mural on the walls. The homeowners wanted a room rather than a bathroom — and they wanted a shower you walk into instead of climb into.",approach:"Everything came out. The tub deck, the shower surround and its curb, the vanity, the toilet, the mirrors and every light fixture were demolished and hauled, and the room went back far enough to move what needed moving. Drain and supply lines were relocated for a freestanding tub on a floor-mounted filler. The shower took a new pressure-balanced anti-scald valve and a new drain assembly with an integrated Schluter-Kerdi flange. Our licensed electricians relocated the sconce wiring to suit the new mirror layout, removed the recessed cans, brought the outlets onto GFCI-protected circuits and replaced the old exhaust fan with a high-CFM quiet unit.\n\nThe curbless entry is the part that has to be right the first time, because nothing about it can be corrected later. The pan is framed and sloped to the drain so the finished mosaic lands flush with the bathroom floor, and the entire wet area — walls, transitions and the drain flange — is wrapped in Schluter-Kerdi before a single tile goes on. Beyond the shower the floor runs on Schluter DITRA-HEAT: the same uncoupling membrane, but with electric heating cable set between its studs and a thermostat on its own circuit, so all 152 square feet of porcelain is warm underfoot. A recessed niche was framed into the shower wall and a bench framed into the corner, both tiled in and capped with a stone slab.\n\nThen the tile: 152 square feet of 24x24 semi-polished porcelain across the floor, and 165 square feet of wall tile above it. The shower walls are 3x12 glossy porcelain stacked vertically with horizontal banding courses, the pan is a penny-round mosaic in a grey and white mix, and a fluted tile wainscot wraps the tub wall — the texture nobody expects to find in a traditional bathroom. The glass is a custom frameless enclosure, measured after the tile was set rather than before.\n\nThe finishes are deliberately traditional. Botanical toile wallpaper runs above the wainscot, two gold ogee-arch mirrors anchor the vanity wall, four single-light sconces hang in pairs between them, and a six-light glass semi-flush sits over the tub. The vanity is a semi-custom stained oak double, furniture-style, under a stone top with a matching sidesplash and undermount basins. Every piece of plumbing trim in the room — the widespread faucets, the floor-mounted tub filler, the shower and diverter trim, the accessories — is champagne bronze, specified as one family so nothing in the room is a near-match.",result:"The footprint barely moved and the room is unrecognizable. The window the tub deck used to block now sits behind a freestanding tub under a glass chandelier, and the shower you had to step up into is one you walk straight into — which matters now and matters more later. The floor it opens onto is heated, which is invisible in every photograph on this page and the first thing anyone notices in February. All plumbing by our licensed plumbers, all electrical by our licensed electricians. The waterproofing carries Schluter's 25-year manufacturer warranty and the work carries our 1-year HomeStar workmanship warranty."},
    beforeAfter: [
      { before: "/images/adams-primary-bath-before-1.jpg", after: "/images/adams-primary-bath-after-1.jpg", alt: "Primary bathroom tub wall in Noblesville IN", label: "The drop-in jetted tub and its tiled deck under the window, replaced with a freestanding soaking tub on a floor-mounted filler." },
      { before: "/images/adams-primary-bath-before-2.jpg", after: "/images/adams-primary-bath-after-2.jpg", alt: "Primary bathroom vanity wall in Noblesville IN", label: "The vanity wall. Maple cabinets, green granite and one full-width mirror under a strip of bulb lights, replaced with stained oak, a stone top and two arched mirrors between paired sconces." },
      { before: "/images/adams-primary-bath-before-3.jpg", after: "/images/adams-primary-bath-after-3.jpg", alt: "Primary bathroom shower in Noblesville IN", label: "The shower corner. A one-piece surround behind brass-framed obscure glass, raised on a curb, replaced with a curbless shower, a tiled bench and clear frameless glass." },
    ],
    images: [
      { src: "/images/adams-primary-bath-1.jpg", alt: "Primary bathroom remodel with freestanding soaking tub and stained oak double vanity Noblesville Indiana" },
      { src: "/images/adams-primary-bath-2.jpg", alt: "Freestanding soaking tub under glass chandelier with fluted tile wainscot Noblesville IN" },
      { src: "/images/adams-primary-bath-3.jpg", alt: "Stained oak double vanity with gold arched mirrors and botanical toile wallpaper Noblesville Indiana" },
      { src: "/images/adams-primary-bath-4.jpg", alt: "Primary bath with stone top double vanity and freestanding tub Noblesville IN" },
      { src: "/images/adams-primary-bath-5.jpg", alt: "Curbless walk-in shower with frameless glass and tiled bench Noblesville Indiana" },
      { src: "/images/adams-primary-bath-6.jpg", alt: "Walk-in shower interior with stone topped bench and vertical stacked tile Noblesville IN" },
      { src: "/images/adams-primary-bath-7.jpg", alt: "Shower wall of 3x12 glossy porcelain with rain head and handheld Noblesville Indiana" },
      { src: "/images/adams-primary-bath-8.jpg", alt: "Penny round mosaic shower floor in grey and white mix Noblesville IN" },
      { src: "/images/adams-primary-bath-9.jpg", alt: "Curbless shower entry where the mosaic pan meets the bathroom floor Noblesville Indiana" },
      { src: "/images/adams-primary-bath-10.jpg", alt: "Fluted tile wainscot detail in primary bathroom Noblesville IN" },
      { src: "/images/adams-primary-bath-11.jpg", alt: "Floor mounted champagne bronze tub filler beside freestanding tub Noblesville Indiana" },
      { src: "/images/adams-primary-bath-12.jpg", alt: "Champagne bronze widespread faucet on stone vanity top Noblesville IN" },
      { src: "/images/adams-primary-bath-13.jpg", alt: "Gold ogee arch mirror with sconces and botanical toile wallpaper Noblesville Indiana" },
      { src: "/images/adams-primary-bath-14.jpg", alt: "Stained oak double vanity cabinetry detail primary bathroom Noblesville IN" },
    ],
  },
  {
    title: "Primary Bath & Bedroom Suite Remodel in Carmel", slug: "primary-suite-remodel-carmel", city: "Carmel", service: "Bathroom Remodeling",
    cat: "Bathroom", cats: ["Whole Home"],
    color: "#7A6A58",
    desc: "A primary suite in Carmel, built to Dovetail Group's design. The bath was taken back to the framing and rebuilt around a flagstone-pattern porcelain shower with two framed niches and a floating bench lit from beneath, over a full Schluter membrane and pan. Split-face travertine runs the vanity wall. Next door, the bedroom gained a fireplace in a herringbone mosaic surround, a panelled headboard wall and a stain-grade ceiling medallion.",
    story: {challenge:"The primary suite was the largest part of a five-room project designed by Dovetail Group, and its brief was specific. The bath was to be rebuilt as a stone-and-wood room: porcelain laid in a flagstone pattern up the shower walls, split-face travertine across the vanity wall, a floating bench, and a shower with a fixed head and a handheld and nothing else. The existing vanity and its granite top would stay and be refinished rather than replaced. In the bedroom, an empty wall pocket was to become a fireplace, and the wall behind the bed a panelled feature with a pendant either side.",approach:"Everything in the bath came out except the vanity and its granite top, which were masked and kept. Our licensed plumbers set a new valve for a fixed shower head and a handheld on a slide bar, with no body sprays. Our licensed electricians put in a new exhaust fan vented to the exterior, GFCI protection to code, a dedicated circuit for a lighted makeup mirror, and LED tape on two separate dimmers: one for the vanity toe-kick and mirror, one under the shower bench.\n\nWe framed a new shower threshold, two wall niches and the supports for a floating bench, then waterproofed the shower with a full Schluter membrane and pan, which carries the manufacturer's warranty. The tile is only as good as that layer, so it goes in before anything anyone will see.\n\nThree tiles went in, all set by our crew. The shower walls are porcelain in a flagstone pattern of varying sizes, about 95 square feet of it. The bath floor is 12x24 porcelain in a half-offset lay. The vanity wall is split-face travertine ledgestone, around 30 square feet. The vanity cabinets were spray-finished in place in Sherwin-Williams Anonymous. The pebble mosaic on the shower floor and in the niches, the quartz bench top and sills, the frameless glass and the mirror were supplied and installed by Dovetail's trades, on top of our framing and waterproofing.\n\nIn the bedroom we framed a new pocket for an electric fireplace, with a bulkhead above the flanking bookcases so the crown could run straight across. We wrapped the header in wood, rebuilt the crown at the new bulkheads and set a porcelain mosaic in herringbone around the firebox. Our electricians ran its dedicated circuit; the unit was installed by the fireplace supplier, and the built-ins and mantle are by 5 Star Cabinets. The headboard wall got a paint-grade panel outline with a stain-grade edge inside it and a pendant on each side, and above the bed a 30-inch stain-grade ceiling medallion now carries a chandelier where the ceiling fan used to be.\n\nOne change came from the ceiling itself. The plan lined the bedroom lights up with the hallway's, but a truss in front of the fireplace sat exactly where they had to go, and a standard can housing would not fit there. With the homeowners and the designer we replaced every can in the room with seven low-profile LED wafers, so the lights sit where the drawings put them and all of them match.",result:"The bath now reads as one material story, flagstone, travertine and stained wood, and the bedroom has a focal wall at each end: the fireplace on one, the panelled headboard on the other. All plumbing by our licensed plumbers, all electrical by our licensed electricians. The shower's Schluter waterproofing carries the manufacturer's warranty, and our 1-year HomeStar workmanship warranty covers the whole suite."},
    designPartner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
    relatedPhase: {slug:"lounge-living-room-theatre-carmel", title:"Lounge, Living Room, Coffee Bar & Theatre", label:"The Rest of the House", note:"The other four rooms of the same project: a lounge with a wood-wrapped coffered ceiling and new bar plumbing, a two-story living room with a new mantle, an arched coffee bar off the kitchen, and the basement theatre. Same homeowners, same designer, same crews."},
    beforeAfter: [
      { before: "/images/primary-suite-remodel-carmel-before-1.jpg", after: "/images/primary-suite-remodel-carmel-after-1.jpg", alt: "Primary bathroom vanity wall in Carmel IN", label: "The vanity wall mid-build: tile off, wall open to the studs, and the existing vanity and granite top wrapped and kept. After: split-face travertine across the wall, a framed mirror, and the same vanity spray-finished in place." },
      { before: "/images/primary-suite-remodel-carmel-before-2.jpg", after: "/images/primary-suite-remodel-carmel-after-2.jpg", alt: "Primary shower in Carmel IN", label: "Under the tile: the shower framed with its threshold, two niches and the bench supports, wrapped in Schluter waterproofing. After: flagstone-pattern porcelain walls and the floating bench lit from beneath." },
      { before: "/images/primary-suite-remodel-carmel-before-3.jpg", after: "/images/primary-suite-remodel-carmel-after-3.jpg", alt: "Primary bedroom fireplace wall in Carmel IN", label: "The bedroom wall framed out for the new fireplace pocket and bulkhead. After: an electric fireplace in a herringbone mosaic surround between new built-ins." },
    ],
    images: [
      { src: "/images/primary-suite-remodel-carmel-1.jpg", alt: "Primary bathroom vanity wall in split-face travertine ledgestone with framed mirror Carmel Indiana" },
      { src: "/images/primary-suite-remodel-carmel-2.jpg", alt: "Walk-in shower with flagstone pattern porcelain walls and handheld on slide bar Carmel IN" },
      { src: "/images/primary-suite-remodel-carmel-3.jpg", alt: "Floating shower bench lit from beneath above a pebble mosaic floor Carmel Indiana" },
      { src: "/images/primary-suite-remodel-carmel-4.jpg", alt: "Two framed shower niches in a flagstone pattern porcelain wall Carmel IN" },
      { src: "/images/primary-suite-remodel-carmel-5.jpg", alt: "Split-face travertine ledgestone behind an undermount basin Carmel Indiana" },
      { src: "/images/primary-suite-remodel-carmel-6.jpg", alt: "Flagstone pattern porcelain shower wall tile close up Carmel IN" },
      { src: "/images/primary-suite-remodel-carmel-7.jpg", alt: "Primary bedroom with panelled headboard wall, pendants and chandelier on a stain-grade medallion Carmel Indiana" },
      { src: "/images/primary-suite-remodel-carmel-8.jpg", alt: "Electric fireplace with herringbone mosaic surround between built-ins in primary bedroom Carmel IN" },
      { src: "/images/primary-suite-remodel-carmel-9.jpg", alt: "Herringbone porcelain mosaic fireplace surround detail Carmel Indiana" },
      { src: "/images/primary-suite-remodel-carmel-10.jpg", alt: "Panelled headboard wall with black pendant light in primary bedroom Carmel IN" },
    ],
  },
  {
    title: "Full Gut Bathroom Remodel with Walk-in Shower in Fishers", slug: "fishers-full-gut-walk-in", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#6E5A46",
    desc: "A full gut bathroom remodel in Fishers, taken back to the studs and rebuilt around a walk-in shower. A dark stained double vanity carries a marble countertop and champagne bronze widespread faucets beneath two octagonal framed mirrors and exposed-bulb sconces. The shower has a hexagon marble mosaic floor with a decorative square drain, a handheld on a slide bar, and textured white wall tile, with a half wall keeping the glass short and the room open.",
    story: {challenge:"The homeowners wanted a walk-in shower and a bathroom that felt built rather than assembled, and getting there meant a full gut. Everything came out and the room went back to the studs, which is the honest way to do it when the shower is moving and the waterproofing has to start from nothing.", approach:"The wet area was rebuilt from the substrate up. The shower sits on a sloped pan, and a half wall between the shower and the vanity keeps the glass short so the room stays open rather than being divided by a full-height enclosure.\n\nEvery wall inside the wet area is Schluter Kerdi-Board, bonded and sealed at the seams and the fasteners before a single tile went on. It is visible in our progress footage with the manufacturer's printing still on the panels, which is the only stage of a bathroom where the waterproofing can be seen at all.\n\nThe finishes were chosen to read warm rather than clinical. The double vanity is dark stained and stands on furniture legs, under a marble top with undermount basins and champagne bronze widespread faucets. Two octagonal framed mirrors replace the usual single builder mirror, lit by exposed-bulb sconces. Inside the shower, textured white wall tile, a handheld on a slide bar, and a hexagon marble mosaic floor laid as much for grip as for looks, finished with a decorative square drain instead of a plain grate.", result:"A bathroom with no leftover parts. The walk-in shower is the center of the room rather than a box in the corner, the vanity reads as furniture instead of a builder cabinet, and every tiled surface sits on the complete Schluter system. The work carries our 1-year workmanship warranty, and the waterproofing carries Schluter's 25-year manufacturer warranty."},
    images: [
      { src: "/images/fishers-full-gut-walk-in-1.jpg", alt: "Full gut bathroom remodel with walk-in shower and dark stained double vanity Fishers Indiana" },
      { src: "/images/fishers-full-gut-walk-in-2.jpg", alt: "Dark stained double vanity with marble countertop and octagonal mirrors Fishers IN" },
      { src: "/images/fishers-full-gut-walk-in-3.jpg", alt: "Walk-in shower with frameless glass and hexagon marble mosaic floor Fishers Indiana" },
      { src: "/images/fishers-full-gut-walk-in-4.jpg", alt: "Hexagon marble mosaic shower floor with decorative square drain Fishers IN" },
      { src: "/images/fishers-full-gut-walk-in-5.jpg", alt: "Walk-in shower with handheld on slide bar and textured white wall tile Fishers Indiana" },
      { src: "/images/fishers-full-gut-walk-in-6.jpg", alt: "Champagne bronze widespread faucet on marble vanity top Fishers IN" },
    ],
  },
  {
    title: "Primary Bath with White Oak Vanity in Fishers", slug: "white-oak-primary-bath-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#8A7A63",
    desc: "A primary bathroom in Fishers built around a white oak double vanity and a quartz countertop with soft grey veining, paired with champagne bronze fixtures throughout. A freestanding soaking tub sits beneath the window on a wall-mounted filler, and the frameless glass shower carries a full-width bench, two recessed niches and a hexagon mosaic floor. Large-format porcelain runs from the floor up to a tiled wainscot beneath the vaulted ceiling.",
    story: {challenge:"This was the builder's original primary bath, and every surface was still the one the house came with. A corner whirlpool tub sat in a tiled deck beneath the window, taking the best light in the room and a large share of its floor. The shower was a framed enclosure with obscure glass, closed off behind a half wall and a fixed privacy panel, so the far corner read as a solid block. A long dark-stained vanity carried a one-piece cultured-marble top with integrated oval sinks under a single full-width builder mirror. Beige ceramic tile ran across the floor, up the tub deck and around the wainscot. The room had good bones, a vaulted ceiling and a wide window, working against finishes that had not aged with them.", approach:"The layout was worth keeping, so we kept it. The vanity stayed on its wall, the tub stayed in the window bay, the shower stayed in the corner. What changed was every surface in between.\n\nThe whirlpool tub and its tiled deck came out, and a freestanding soaking tub went back into the same bay on a wall-mounted filler, giving back the floor the deck had been holding. The framed enclosure and its privacy panel gave way to clear frameless glass, so the shower reads as part of the room instead of a separate box. The knee wall between the two stayed, re-clad and capped in quartz.\n\nInside the shower, large-format porcelain runs over the complete Schluter system with a full-width bench and two recessed niches. The pan is a hexagon mosaic, chosen for grip as much as for looks. Every waterproofing detail is Schluter, which is our standard on every bathroom rather than an upgrade.\n\nThe dark vanity was replaced in white oak under a quartz top with soft grey veining and undermount sinks. The single builder mirror became two framed mirrors, the two small fixtures became three sconces with fabric shades, the chrome went to champagne bronze, and the beige ceramic went to large-format porcelain from the floor up into a tiled wainscot.", result:"The footprint is identical and the room is unrecognizable. The vaulted ceiling and the window finally have finishes to match them, the shower is clear glass rather than an obscured corner, and the freestanding tub sits in the light it always should have had. The work carries our 1-year workmanship warranty, and the waterproofing carries Schluter's 25-year manufacturer warranty."},
    beforeAfter: [
      { before: "/images/white-oak-primary-bath-fishers-before-1.jpg", after: "/images/white-oak-primary-bath-fishers-1.jpg", alt: "Primary bathroom vanity wall in Fishers IN", label: "The vanity wall. Dark stained cabinets under a one-piece cultured-marble top, replaced with white oak and quartz." },
      { before: "/images/white-oak-primary-bath-fishers-before-2.jpg", after: "/images/white-oak-primary-bath-fishers-2.jpg", alt: "Primary bathroom tub and shower in Fishers IN", label: "The corner whirlpool tub and its framed obscure-glass enclosure, replaced with a freestanding soaker and clear frameless glass." },
      { before: "/images/white-oak-primary-bath-fishers-before-5.jpg", after: "/images/white-oak-primary-bath-fishers-5.jpg", alt: "Freestanding tub under the window in Fishers IN", label: "The same window bay, with the tiled tub deck taken out to give the floor back." },
    ],
    images: [
      { src: "/images/white-oak-primary-bath-fishers-1.jpg", alt: "White oak double vanity with quartz countertop and champagne bronze fixtures primary bathroom Fishers IN" },
      { src: "/images/white-oak-primary-bath-fishers-2.jpg", alt: "Primary bathroom with freestanding soaking tub and frameless glass shower Fishers Indiana" },
      { src: "/images/white-oak-primary-bath-fishers-3.jpg", alt: "Frameless glass shower with built-in bench and hexagon mosaic floor Fishers IN" },
      { src: "/images/white-oak-primary-bath-fishers-5.jpg", alt: "Freestanding soaking tub with wall mount filler and large format porcelain tile Fishers IN" },
      { src: "/images/white-oak-primary-bath-fishers-6.jpg", alt: "White oak vanity with dual mirrors and fabric shade sconces primary bathroom Fishers Indiana" },
    ],
  },
  {
    title: "Basement Bar, Wine Room & Lounge in Zionsville", slug: "zionsville-basement-bar-wine-room", city: "Zionsville", service: "Basement Finishing",
    cat: "Basement",
    cats: ["Whole Home"],
    color: "#3F4A54",
    desc: "A daylight lower level in Zionsville finished as a true entertaining floor — a full wet bar under soaring ceilings with a polished black stone countertop and full-height slab backsplash, a walk-in wine room built into the space beneath the stairs, a media lounge, and a full guest bathroom. Designed in collaboration with the homeowners' own Denver-based designer, Holly Johnson. This is the first completed phase of a larger whole-home renovation.",
    story: {challenge:"This family relocated from Denver to be closer to relatives and bought a Zionsville home with an enormous unfinished lower level. The space had real advantages most basements never get — a walkout, tall windows on two elevations, and a section where the ceiling rises with the stairwell — but it was raw. They wanted somewhere their family would actually choose to spend time, not a leftover room below the house. They kept working with Holly Johnson, their designer from Denver, and brought HomeStar in to build what she drew — which meant running the whole project with a designer two time zones away. The basement is the first phase of a larger whole-home renovation now underway.",approach:"We built to Holly Johnson's drawings and finish schedule, coordinating with her remotely from Denver throughout — selections, substitutions and site photos all routed to her for approval before anything was installed. The wet bar is the centerpiece: a polished black natural stone countertop carried up the wall as a full-height slab backsplash rather than tile — a detail that leaves nowhere to hide, since the veining has to run continuously through the sink cutout and the seams have to disappear. Above it, two floating stained-oak shelves with integrated LED lighting, a run of shaker cabinetry, an undercounter dishwasher, a beverage drawer and a glass-front wine refrigerator. Plumbing for the bar sink and the full guest bathroom was run by our own licensed plumbers — below-grade drainage is the part of a basement bar most homeowners never think about and the part that decides whether it works. Electrical for the bar, the recessed lighting, the LED shelf lighting and the chandelier drop was all run by our licensed electricians. The space under the stairs became a walk-in wine room: full-height black metal racking on three walls, a papered ceiling that follows the stair soffit, and warm cognac walls. The lounge sits under a dark feature wall with a mounted television and dedicated media wiring. The guest bathroom is fully tiled with a glass shower enclosure, waterproofed to Schluter Pro standards, with a white oak vanity and matte black fixtures. Wide-plank flooring runs unbroken through every zone so the level reads as one space.",result:"A lower level that carries the same finish level as the main floor — which is the whole point when a basement is meant to be a destination rather than a bonus room. Under the tall windows and the two-tier chandelier the bar reads more like a hotel lounge than a basement, and the wine room turned dead storage under the stairs into the most photographed corner of the house. Because it is phase one of a whole-home renovation, the same crews, the same licensed trades and the same finish standard carry forward into the rest of the home."},
    designPartner: {name:"Holly Johnson", url:"https://www.hollyjohnsonrealestate.com", blurb:" — a Denver-based Realtor, stager and interior designer with more than 30 years in interior design and over 100 completed residential and commercial projects. The homeowners moved here from Denver and kept working with their own designer; HomeStar built to her drawings and finish schedule from 1,000 miles away."},
    relatedPhase: {slug:"zionsville-kitchen-main-level", title:"Kitchen & Main-Level Renovation", label:"Phase Two", note:"The main floor of the same home — kitchen, butler's bar, dining room, study and great room. Same homeowners, same designer, same crews, and the same full-height stone slab detail carried upstairs in light marble."},
    images: [
      { src: "/images/zionsville-basement-2.jpg", alt: "Basement wet bar with black stone countertop and full height slab backsplash Zionsville IN" },
      { src: "/images/zionsville-basement-1.jpg", alt: "Finished basement bar and lounge under soaring ceilings Zionsville Indiana" },
      { src: "/images/zionsville-basement-3.jpg", alt: "Full height polished black stone backsplash with floating LED shelves basement bar Zionsville IN" },
      { src: "/images/zionsville-basement-4.jpg", alt: "Undermount bar sink with matte black faucet and stone slab backsplash Zionsville Indiana basement" },
      { src: "/images/zionsville-basement-6.jpg", alt: "Walk-in wine room built under the stairs with floor to ceiling racking Zionsville IN basement" },
      { src: "/images/zionsville-basement-7.jpg", alt: "Basement media lounge with dark feature wall Zionsville Indiana" },
      { src: "/images/zionsville-basement-8.jpg", alt: "Finished basement lounge seating and television wall Zionsville IN" },
      { src: "/images/zionsville-basement-9.jpg", alt: "Basement guest bathroom with tiled glass shower and white oak vanity Zionsville Indiana" },
      { src: "/images/zionsville-basement-5.jpg", alt: "Basement card table and seating area with wide plank flooring Zionsville IN" },
      { src: "/images/zionsville-basement-10.jpg", alt: "Floating shelf and mirror detail in finished basement Zionsville Indiana" },
    ],
  },
  {
    title: "Kitchen & Main-Level Renovation in Zionsville", slug: "zionsville-kitchen-main-level", city: "Zionsville", service: "Kitchen Remodeling",
    cat: "Kitchen",
    cats: ["Whole Home"],
    color: "#8B6A4A",
    desc: "A main-floor renovation in Zionsville — a reworked kitchen with a full-height stone slab backsplash and a custom painted hood, a butler's bar niche, a dining room under a dark botanical mural, a chocolate-brown study lined with built-ins, and an open great room tying it all together. Phase two of the whole-home renovation that began in this family's lower level, again built to the drawings of their Denver-based designer, Holly Johnson.",
    story: {challenge:"With the lower level finished, this Zionsville family turned to the floor they actually live on. The main level had good bones — a two-story great room, a tray-ceilinged dining room, tall windows across the back elevation — but it read as a series of separate builder rooms rather than one connected floor, and the kitchen sitting at the center of it was the weakest link. The brief was to bring the main floor up to the finish level the basement now had, without the house feeling like two different houses stacked on top of each other. Holly Johnson, their designer in Denver, stayed on for this phase, so we were again building to drawings from 1,000 miles away — this time in an occupied home, with the family living around the work.",approach:"The kitchen holds the floor together. Cream raised-panel cabinetry with a hand-applied glaze runs the perimeter and returns on a long island topped in soft-veined white stone. Rather than tile, that stone is carried up the wall behind the cooktop as a full-height slab — the same move we made on the basement bar in polished black, repeated here in light marble so the two floors speak to each other. A custom painted hood, trimmed with layered crown and a deep bottom band, replaces the builder arrangement and conceals task lighting that washes straight down the slab. Three seeded-glass lanterns banded in matte black and brass hang over the island, and that mixed-metal pairing repeats in the cabinet hardware and again in the dining chandelier. A large stainless workstation sink and gooseneck pull-down faucet sit under the window run. All plumbing and electrical was performed by our own licensed tradespeople.\n\nOff the kitchen, a niche became a butler's bar — two black floating shelves above a stone counter with dark cabinetry below, deliberately echoing the floating shelves in the basement bar one floor down. The dining room carries the drama: a dark botanical mural panel behind the table, a tray ceiling painted deep bronze, and a two-tier brass and glass-rod chandelier centred over a long trestle table. The study went the other way entirely — chocolate brown on both the walls and the ceiling, floor-to-ceiling stained built-ins with cabinet bases wrapping three sides, and a dark fireplace surround, lit by a brass and glass cylinder fixture. The great room was kept open to the kitchen so the sightline from the seating through to the island stays clear, with iron balusters and dark rails carried up to the landing above.",result:"A main level that finally reads as one floor. The kitchen is the hinge — light, quiet and workable — and the rooms around it are allowed to be dark and dramatic precisely because the center is not. The full-height slab behind the cooktop and the floating shelves in the bar niche are details this family already knew from the lower level, which is what keeps a two-phase renovation from looking like two separate projects. Phase one proved the crews and the remote design process worked; the main level is the payoff, and the same licensed trades and the same finish standard carry forward into the rest of the home."},
    designPartner: {name:"Holly Johnson", url:"https://www.hollyjohnsonrealestate.com", blurb:" — the homeowners' own Denver-based Realtor, stager and interior designer, with more than 30 years in interior design and over 100 completed residential and commercial projects. She drew the lower level for this family and stayed on for the main floor; HomeStar built both phases to her drawings and finish schedule from 1,000 miles away."},
    relatedPhase: {slug:"zionsville-basement-bar-wine-room", title:"Basement Bar, Wine Room & Lounge", label:"Phase One", note:"The daylight lower level we finished for this family before moving up to the main floor — same homeowners, same designer, same crews. The full-height stone slab and floating shelves you see upstairs started down there."},
    images: [
      { src: "/images/zionsville-kitchen-main-level-1.jpeg", alt: "Renovated kitchen with marble island and full height stone slab backsplash Zionsville IN" },
      { src: "/images/zionsville-kitchen-main-level-3.jpeg", alt: "Custom painted range hood over full height marble slab backsplash Zionsville Indiana kitchen" },
      { src: "/images/zionsville-kitchen-main-level-7.jpeg", alt: "Dining room with dark botanical mural bronze tray ceiling and brass chandelier Zionsville IN" },
      { src: "/images/zionsville-kitchen-main-level-8.jpeg", alt: "Two story great room open to renovated kitchen Zionsville Indiana main level" },
      { src: "/images/zionsville-kitchen-main-level-4.jpeg", alt: "Butler bar niche with black floating shelves and stone counter Zionsville IN" },
      { src: "/images/zionsville-kitchen-main-level-5.jpeg", alt: "Chocolate brown study with floor to ceiling built-ins and fireplace Zionsville Indiana" },
      { src: "/images/zionsville-kitchen-main-level-6.jpeg", alt: "Home office built-in bookcases and brass glass chandelier Zionsville IN" },
      { src: "/images/zionsville-kitchen-main-level-2.jpeg", alt: "Seeded glass lantern pendants in matte black and brass over kitchen island Zionsville Indiana" },
    ],
  },
  {
    title: "Lounge, Living Room & Theatre Remodel in Carmel", slug: "lounge-living-room-theatre-carmel", city: "Carmel", service: "Whole-Home & Multi-Room Renovation",
    cat: "Whole Home", cats: ["Basement"],
    color: "#5A4636",
    desc: "Four rooms of a Carmel home, rebuilt to Dovetail Group's design. A lounge with a wood-wrapped coffered ceiling, tongue-and-groove overhead and X-panel molding on every wall; a two-story living room with a new stain-grade mantle and lit bookcases; an arched coffee bar off the kitchen; and a basement theatre with a beam-wrapped entertainment wall.",
    story: {challenge:"These were the other four rooms of the same Dovetail Group project as the primary suite upstairs: two floors, four separate scopes, one schedule. The lounge off the entry had its coffered ceiling but nothing else to give it character, and its bar needed new hot and cold water and a drain. The two-story living room needed a new mantle and lighting in its bookcases, which meant working from a lift. In the kitchen the cabinets were staying and only the coffee bar niche was changing. In the basement, the theatre wall had to be built out around an AV system that another company was installing.",approach:"In the lounge we wrapped the existing coffered ceiling beams in stain-grade wood and ran stain-grade tongue-and-groove across the entire ceiling between them, then added stain-grade panel molding in an X pattern on all four walls and new stain-grade sills on the two entry niches. Our licensed plumbers ran new hot and cold water and a drain for the bar sink. Our licensed electricians added a circuit for an under-counter beverage fridge, LED tape under all four bar shelves with uplighting on two of them, two sconces on the bar wall, a chandelier where a single can had been, and black outlets, switches and plates throughout. We set the bar backsplash in 6x24 porcelain in a brick lay, and our carpenters blocked, shimmed and scribed in the bar cabinetry by 5 Star Cabinets.\n\nThe living room is two stories tall, so the ceiling work was done from a lift. The old mantle came off with the fireplace and its stone surround preserved, and we built a new stain-grade mantle, 7 feet 10 inches wide, to match the original profile, then trimmed the transition from stone to wood. Our electricians installed a new chandelier at the centre of the room, a picture light above the fireplace with a sconce on each side, a quad outlet for the TV, and LED tape in the fixed shelves of the new bookcases on their own dimmer. The bookcases are by 5 Star, set by our crew.\n\nIn the kitchen the cabinets stayed. Three island pendants came down for a single chandelier, and at the coffee bar we removed the old niche sill and molding, framed a new arch and trimmed it in paint-grade molding. The wallpaper inside it and the countertop were Dovetail's; the cabinet below is by 5 Star.\n\nDownstairs, the entertainment wall needed depth for the AV system, so we built a stain-grade beam wrap 30 inches deep and 13 feet wide around it, stained to match the 5 Star cabinetry. We built two new half walls at the theatre opening with paint-grade panel detail, changed all eleven theatre can trims to black with a night-light ring, added two eyeball lights and four sconces, added a quartz nose to the basement stairs, and stripped the texture off the theatre ceiling before painting it a deep brown.",result:"Four rooms on two floors, one schedule, and one finish language carried between them: stained wood, black hardware and warm, dimmable light. All plumbing by our licensed plumbers, all electrical by our licensed electricians, and our 1-year HomeStar workmanship warranty over the whole project."},
    designPartner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
    relatedPhase: {slug:"primary-suite-remodel-carmel", title:"Primary Bath & Bedroom Suite", label:"Primary Suite", note:"Upstairs in the same home: the primary bath taken back to the framing and rebuilt in flagstone-pattern porcelain and travertine over Schluter waterproofing, and a bedroom with a new fireplace and a panelled headboard wall."},
    beforeAfter: [
      { before: "/images/lounge-living-room-theatre-carmel-before-1.jpg", after: "/images/lounge-living-room-theatre-carmel-after-1.jpg", alt: "Lounge bar wall in Carmel IN", label: "The bar wall mid-build, cabinets set and the wall patched and waiting. After: the porcelain backsplash, lit shelves, two sconces and the wood-wrapped ceiling above." },
      { before: "/images/lounge-living-room-theatre-carmel-before-2.jpg", after: "/images/lounge-living-room-theatre-carmel-after-2.jpg", alt: "Lounge coffered ceiling in Carmel IN", label: "The lounge ceiling before, painted white. After: every coffered beam wrapped in stain-grade wood, with stain-grade tongue-and-groove across the whole ceiling." },
      { before: "/images/lounge-living-room-theatre-carmel-before-3.jpg", after: "/images/lounge-living-room-theatre-carmel-after-3.jpg", alt: "Two-story living room in Carmel IN", label: "The living room before: the old mantle, the bookcases' original upper shelving and the TV on a stand. After: a new stain-grade mantle to the original profile, a picture light and sconces, and lit bookcases either side." },
      { before: "/images/lounge-living-room-theatre-carmel-before-4.jpg", after: "/images/lounge-living-room-theatre-carmel-after-4.jpg", alt: "Kitchen coffee bar in Carmel IN", label: "The coffee bar mid-build, its new arch framed in drywall. After: the arch trimmed out, papered inside, with sconces either side and new cabinetry below." },
      { before: "/images/lounge-living-room-theatre-carmel-before-5.jpg", after: "/images/lounge-living-room-theatre-carmel-after-5.jpg", alt: "Basement theatre wall in Carmel IN", label: "The theatre wall mid-build, the beam wrap framed out around the entertainment wall. After: the wrap finished in stained wood around the screen and cabinetry." },
    ],
    images: [
      { src: "/images/lounge-living-room-theatre-carmel-1.jpg", alt: "Lounge with wood-wrapped coffered ceiling, bar wall and leather seating Carmel Indiana" },
      { src: "/images/lounge-living-room-theatre-carmel-2.jpg", alt: "Stain-grade wood-wrapped coffered ceiling with tongue-and-groove panels Carmel IN" },
      { src: "/images/lounge-living-room-theatre-carmel-3.jpg", alt: "Copper bar sink beneath lit shelves and a sconce in a lounge bar Carmel IN" },
      { src: "/images/lounge-living-room-theatre-carmel-4.jpg", alt: "Stain-grade X panel molding on lounge walls Carmel Indiana" },
      { src: "/images/lounge-living-room-theatre-carmel-5.jpg", alt: "Two-story living room with new mantle and lit bookcases Carmel IN" },
      { src: "/images/lounge-living-room-theatre-carmel-6.jpg", alt: "Stain-grade mantle with picture light and flanking sconces Carmel Indiana" },
      { src: "/images/lounge-living-room-theatre-carmel-7.jpg", alt: "Lit bookcase shelves beside the living room fireplace Carmel IN" },
      { src: "/images/lounge-living-room-theatre-carmel-8.jpg", alt: "Arched coffee bar niche with sconces off the kitchen Carmel Indiana" },
      { src: "/images/lounge-living-room-theatre-carmel-9.jpg", alt: "Basement theatre with beam-wrapped entertainment wall Carmel IN" },
      { src: "/images/lounge-living-room-theatre-carmel-10.jpg", alt: "Stained wood beam wrap around a basement entertainment wall Carmel Indiana" },
    ],
  },
  {
    title: "Luxury Basement Transformation in Westfield", slug: "westfield-basement-masterpiece", city: "Westfield", service: "Basement Finishing",
    cat: "Basement",
    color: "#5A6B7A",
    desc: "A breathtaking lower-level transformation in Westfield featuring a full custom bar with porcelain brick backsplash and kegerator, a 14-foot stained red oak mantle above an electric fireplace, tongue-and-groove wood ceilings, faux beam wraps, dedicated gym and theater spaces, and a complete entertainment area. Designed in partnership with Dovetail Group.",
    story: {challenge:"These Westfield homeowners had an expansive but unfinished lower level — a blank canvas with enormous potential. They wanted more than a typical finished basement; they envisioned a true destination within their home where family and friends could gather, entertain, work out, and unwind. They partnered with Dovetail Group, one of the premier interior design firms in the Indianapolis area, to develop the vision — and brought in HomeStar as one of Dovetail's preferred contractors to execute it.",approach:"This was a full demo and rebuild from the ground up. We installed new LVP flooring throughout for durability and a seamless, high-end look. The ceiling became a showpiece with tongue-and-groove wood and stained red oak faux beam wraps that bring warmth and architectural character to the entire space. The crown jewel is a 14-foot custom stained red oak mantle above an electric fireplace — a true statement piece. We built out a full custom bar with porcelain brick tile backsplash, a kegerator, beverage fridge, and integrated LED shelving. Wall features include \"chairs and squares\" wainscoting, custom bulkheads, and a black metal industrial stair railing. A complete lighting package ties it all together — pendants, sconces, and LED tape lighting throughout. The space includes dedicated zones for a games area with ping-pong, a home gym, a media/theater area, and comfortable lounge seating around the fireplace. All electrical by licensed electrician, all plumbing for the bar by licensed plumber.",result:"This is what happens when vision meets craftsmanship. A dramatic, magazine-worthy lower level that functions as entertainment hub, gym, theater, and gathering space all in one. Every cut, every detail, every finish was built to last and built to impress. The partnership with Dovetail Group produced a space that elevates the entire home — and stands as a showcase of what a true custom basement finish can be."},
    designPartner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
    investment: "~$150,000",
    videoId: "-_IHCWRv8jI",
    videoTitle: "Luxury Basement Finishing in Westfield, IN | Custom Bar, Theater & Gym Tour",
    videoDesc: "Full tour of a $150K luxury basement finishing project in Westfield, Indiana — custom bar with kegerator, home theater, gym, 14-foot red oak mantle, and tongue-and-groove ceilings. Designed with Dovetail Group.",
    videoDate: "2026-06-25",
    images: [
      { src: "/images/westfield-basement-masterpiece-1.jpg", alt: "Luxury custom basement bar in Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-2.jpg", alt: "Basement entertainment area with wood ceiling Westfield IN" },
      { src: "/images/westfield-basement-masterpiece-3.jpg", alt: "Finished basement lounge and games area Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-4.jpg", alt: "Custom bar with porcelain brick backsplash Westfield IN basement" },
      { src: "/images/westfield-basement-masterpiece-5.jpg", alt: "Basement bar build-out with LED shelving Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-6.jpg", alt: "Stained red oak mantle electric fireplace Westfield IN basement" },
      { src: "/images/westfield-basement-masterpiece-7.jpg", alt: "Custom basement bar kegerator Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-8.jpg", alt: "Basement ping pong games area Westfield IN" },
      { src: "/images/westfield-basement-masterpiece-9.jpg", alt: "Home gym in finished basement Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-10.jpg", alt: "Basement home gym and fitness space Westfield IN" },
      { src: "/images/westfield-basement-masterpiece-11.jpg", alt: "Basement bathroom with tile shower Westfield Indiana" },
      { src: "/images/westfield-basement-masterpiece-12.jpg", alt: "Tongue and groove wood ceiling basement Westfield IN" },
      { src: "/images/westfield-basement-masterpiece-13.jpg", alt: "Chairs and squares wainscoting basement feature wall Westfield Indiana" },
    ],
  },
  {
    title: "1,754 Sq Ft Westfield Basement with Wet Bar", slug: "westfield-basement-wet-bar", city: "Westfield", service: "Basement Finishing",
    cat: "Basement",
    color: "#404B57",
    desc: "A 1,754 sq ft basement finish in Westfield with a wet bar, a fireplace built-in, a guest bedroom, an exercise room and a full bath. Quartz counters, stacked gloss tile, and a fluted white oak double vanity with a tiled shower.",
    story: {challenge:"This Westfield family had 1,754 square feet of unfinished basement and a long list of things they wanted it to be: somewhere to entertain, somewhere for the kids, a guest room, a place to work out, and real storage that stayed out of sight. The hard part was not the wish list. It was the wet bar. Putting a sink in a basement means getting a drain line below a concrete slab that was poured without one, and that single decision drives the whole plan.",approach:"We saw-cut and removed about fifteen linear feet of the existing slab to trench a new 2-inch drain line, ran it to a sewage ejector pump and basin set into the storage room, then repaired the concrete flush with the existing floor. The bar got its own dedicated 20-amp GFCI circuit, the ejector pump another, and a half-inch PEX cold water line with a quarter-turn shut-off. From there it was a full build: perimeter walls framed with a 1-inch air gap held off the foundation for moisture management, kiln-dried lumber with pressure-treated plates anywhere it met concrete, insulation, Level 4 drywall, and luxury vinyl plank throughout every finished area except the bathroom. The bar wall carries stacked gloss tile to the ceiling, quartz counters, white shaker cabinetry and stained floating shelves, with a full-height refrigerator and wall ovens built in. Opposite it, a black entertainment built-in spans nearly fifteen feet around a linear electric fireplace with lit display shelving. The bathroom pairs a fluted white oak double vanity and brass fixtures with a tiled shower. Under the stairs, the kids got a door of their own with a cedar awning and a window box.",result:"Seven distinct spaces in one lower level — bar and lounge, game area, guest bedroom, exercise room, full bath, and finished storage — finished over roughly ten to twelve weeks. The plumbing that made it possible is invisible, which is the point. What the family sees is a floor of their house that was not usable before and now is the one everybody ends up in."},
    investment: "~$132,000",
    images: [
      { src: "/images/westfield-basement-wet-bar-1.jpg", alt: "Finished basement wet bar with quartz island and stacked gloss tile Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-2.jpg", alt: "Basement bar island with leather counter stools Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-3.jpg", alt: "Basement wet bar sink and brass faucet with tile backsplash Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-4.jpg", alt: "Stained floating shelves on stacked tile basement bar wall Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-5.jpg", alt: "Undermount bar sink with brass spring faucet basement Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-6.jpg", alt: "Full height refrigerator built into basement bar cabinetry Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-7.jpg", alt: "Basement family room open to wet bar and game area Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-8.jpg", alt: "Black entertainment built-in with linear electric fireplace Westfield IN basement" },
      { src: "/images/westfield-basement-wet-bar-9.jpg", alt: "Basement fireplace wall with lit display shelving Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-10.jpg", alt: "Lit black built-in shelving detail basement Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-11.jpg", alt: "Under stair playhouse door with cedar awning basement Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-12.jpg", alt: "Cedar awning and window box over basement play door Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-13.jpg", alt: "Basement bathroom fluted white oak double vanity with brass fixtures Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-14.jpg", alt: "Tiled basement shower with niche and brass shower head Westfield IN" },
      { src: "/images/westfield-basement-wet-bar-15.jpg", alt: "Basement exercise room with treadmill Westfield Indiana" },
      { src: "/images/westfield-basement-wet-bar-16.jpg", alt: "Finished basement guest bedroom with LVP flooring Westfield IN" },
    ],
  },
  {
    title: "Beautiful Geist Upper Level Remodel", slug: "geist-upper-level-remodel", city: "Geist", service: "Bathroom Remodeling",
    cat: "Whole Home",
    catPriority: {"Whole Home": 1},
    color: "#7B5A4A",
    desc: "Complete upper level transformation in a beautiful Geist residence — every room reimagined with modern finishes.",
    designPartner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
    images: [
      { src: "/images/geist-upper-level-1.jpg", alt: "Upper level home remodel in Geist Indiana" },
      { src: "/images/geist-upper-level-2.jpg", alt: "Geist home renovation upper level IN" },
      { src: "/images/geist-upper-level-3.jpg", alt: "Full upper level remodel Geist Indiana" },
      { src: "/images/geist-upper-level-4.jpg", alt: "Modern upper level renovation Geist IN" },
      { src: "/images/geist-upper-level-5.jpg", alt: "Upper level home transformation Geist Indiana" },
      { src: "/images/geist-upper-level-6.jpg", alt: "Geist upper level remodel completed IN" },
      { src: "/images/geist-upper-level-7.jpg", alt: "Beautiful upper level renovation Geist Indiana" },
      { src: "/images/geist-upper-level-8.jpg", alt: "Upper level interior remodel Geist IN" },
      { src: "/images/geist-upper-level-9.jpg", alt: "Geist home upper level makeover Indiana" },
      { src: "/images/geist-upper-level-10.jpg", alt: "Upper level remodel details Geist IN" },
      { src: "/images/geist-upper-level-11.jpg", alt: "Geist upper level finishing touches Indiana" },
      { src: "/images/geist-upper-level-12.jpg", alt: "Completed upper level remodel Geist IN" },
    ],
  },
  {
    title: "Three-Bathroom Remodel in Geist, Fishers", slug: "three-bathroom-remodel-geist", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom", cats: ["Whole Home"],
    color: "#4A5A8B",
    desc: "A whole-home bathroom transformation near Geist — master bath with navy crackle-glaze picket tile, freestanding soaker tub, and reconfigured layout, plus two children's bathroom remodels with coordinated finishes throughout.",
    videoId: "2gHi1dCsuUk",
    videoVertical: false,
    videoTitle: "Three-Bathroom Remodel in Geist, Fishers IN | Master Bath + Two Kids' Baths Tour",
    videoDesc: "Tour a complete whole-home bathroom remodel near Geist in Fishers, Indiana — master bathroom with navy crackle-glaze picket tile, freestanding soaker tub, and reconfigured layout, plus two children's bathroom remodels with coordinated finishes. By HomeStar Services & Contracting.",
    videoDate: "2026-06-28",
    testimonialId: "k6XhQcUEHh0",
    testimonialTitle: "HomeStar Client Testimonial — Three-Bathroom Remodel in Geist, Fishers IN",
    testimonialDesc: "A HomeStar Services & Contracting client shares her experience with a whole-home, three-bathroom remodel near Geist in Fishers, Indiana — from the master bath to the two children's bathrooms.",
    testimonialDate: "2026-06-29",
    story: {challenge:"This Geist-area family wanted to upgrade all three bathrooms at once — the master bath plus both bathrooms for their teenage and college-aged children. The kids' bathrooms were dated and due for a refresh, but the master presented the bigger challenge: the existing layout wasn't conducive to a large shower, with an awkward entry door and linen closet eating up valuable space.",approach:"We tackled all three bathrooms as one unified project. In the master, we modified the entry door location and reconfigured the linen closet to create a much more efficient use of space — unlocking room for the large shower the homeowners wanted. The master became a top-to-bottom transformation: vaulted ceilings, double vanities with backlit mirrors, a custom storage tower built as the room's anchor, and a freestanding soaker tub positioned exactly where the morning light hits. The navy crackle-glaze picket tile — hand-glazed with a finish that makes every tile one-of-a-kind — became the signature of the space. Every detail was intentional: champagne bronze fixtures for warmth, matte black hardware for contrast, herringbone-laid floor tile for movement, heated floors for cold Indiana mornings, and a vintage pendant over the tub to tie it all together. The children's bathrooms received their own complete remodels with warm wood-tone vanities and coordinated finishes. The complete Schluter waterproofing system was installed across all three bathrooms. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"Three beautifully remodeled bathrooms that transformed the entire home — a stunning master bath with navy crackle-glaze tile, freestanding tub, and a layout that finally works, plus two refreshed bathrooms for the kids. This is the kind of project we live for at HomeStar — where craftsmanship, design, and trust come together to create something homeowners will love for decades. Every surface protected by the Schluter waterproofing system and 25-year warranty."},
    images: [
      { src: "/images/geist-three-bath-1.jpg", alt: "Three-bathroom remodel near Geist Fishers Indiana" },
      { src: "/images/geist-three-bath-2.jpg", alt: "Blue tile bathroom remodel Geist Fishers IN" },
      { src: "/images/geist-three-bath-3.jpg", alt: "Wood vanity double sink bathroom Geist area" },
      { src: "/images/geist-three-bath-4.jpg", alt: "Master bathroom remodel near Geist Fishers Indiana" },
      { src: "/images/geist-three-bath-5.jpg", alt: "Freestanding tub blue tile accent wall Geist IN" },
      { src: "/images/geist-three-bath-6.jpg", alt: "Guest bathroom remodel Geist Fishers Indiana" },
      { src: "/images/geist-three-bath-7.jpg", alt: "Blue tile shower enclosure Geist bathroom remodel" },
      { src: "/images/geist-three-bath-8.jpg", alt: "Wood tone vanity bathroom renovation Geist IN" },
      { src: "/images/geist-three-bath-9.jpg", alt: "Three-bathroom renovation project Geist Fishers Indiana" },
      { src: "/images/geist-three-bath-10.jpg", alt: "Completed three-bathroom remodel near Geist Fishers IN" },
    ],
  },
  {
    title: "Wet Room Master Bathroom Remodel in Fishers", slug: "wet-room-bathroom-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#7A8B7A",
    desc: "A stunning wet room master bathroom remodel in Fishers featuring floor-to-ceiling stacked vertical tile, tiled shower ceiling, dual showerheads with Delta raincan system, frameless glass panels, penny mosaic floor, and champagne bronze Delta trim throughout.",
    story: {challenge:"These Fishers homeowners built their home several years ago and plan to stay — but their master bathroom needed a massive upgrade. They wanted a true wet room experience with premium finishes while being smart about where to invest, choosing to retain their existing vanity and focus the budget on the shower transformation.",approach:"We removed the existing tub and opened the space into a full wet room with floor-to-ceiling stacked vertical tile — including the shower ceiling. Floor-to-ceiling frameless glass panels open the space wide while containing water. A penny mosaic tile floor adds texture underfoot. We installed a Delta raincan dual showerhead system so no one fights over the rainfall, plus a dedicated heated vent fan inside the shower so the space stays comfortable from the first step in to the last towel-off. Champagne bronze Delta trim ties everything together. Outside the shower, a full tile splash climbs from countertop to ceiling behind the double vanity — turning the back wall into a true design moment. Oval mirrors and brass-accented sconces complete the look. The complete Schluter waterproofing system was installed throughout — critical for a wet room where every surface is exposed to water. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"This is what a true master bath should feel like — a complete wet room transformation that turned a dated builder-grade bathroom into a spa-worthy retreat. The homeowners saved smart by keeping their vanity while investing where it matters most: the shower experience, premium tile work, and proper Schluter waterproofing that protects their investment for 25+ years."},
    images: [
      { src: "/images/fishers-wetroom-1.jpg", alt: "Wet room master bathroom remodel in Fishers Indiana" },
      { src: "/images/fishers-wetroom-2.jpg", alt: "Floor-to-ceiling tile wet room Fishers IN" },
      { src: "/images/fishers-wetroom-3.jpg", alt: "Delta raincan shower system wet room Fishers Indiana" },
      { src: "/images/fishers-wetroom-4.jpg", alt: "Champagne bronze shower fixtures wet room Fishers IN" },
      { src: "/images/fishers-wetroom-5.jpg", alt: "Frameless glass panel wet room bathroom Fishers Indiana" },
      { src: "/images/fishers-wetroom-6.jpg", alt: "Penny mosaic tile floor wet room Fishers IN" },
      { src: "/images/fishers-wetroom-7.jpg", alt: "Stacked vertical tile shower ceiling Fishers Indiana" },
      { src: "/images/fishers-wetroom-8.jpg", alt: "Double vanity with full tile splash Fishers IN wet room" },
      { src: "/images/fishers-wetroom-9.jpg", alt: "Oval mirrors brass sconces wet room bathroom Fishers Indiana" },
      { src: "/images/fishers-wetroom-10.jpg", alt: "Completed wet room master bathroom remodel Fishers IN" },
    ],
  },
  {
    title: "Floor-to-Ceiling Tile Bathroom Remodel in Noblesville", slug: "floor-to-ceiling-tile-noblesville", city: "Noblesville", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#5A6A8B",
    desc: "Complete floor-to-ceiling tile transformation in this Noblesville bathroom — every surface upgraded.",
    images: [
      { src: "/images/noblesville-floor-to-ceiling-tile-1.jpg", alt: "Floor to ceiling tile bathroom remodel Noblesville Indiana" },
      { src: "/images/noblesville-floor-to-ceiling-tile-2.jpg", alt: "Full tile bathroom renovation Noblesville IN" },
      { src: "/images/noblesville-floor-to-ceiling-tile-3.jpg", alt: "Floor to ceiling tile installation Noblesville Indiana" },
      { src: "/images/noblesville-floor-to-ceiling-tile-4.jpg", alt: "Completed tile bathroom remodel Noblesville IN" },
    ],
  },
  {
    title: "Custom Green Tile Bathroom Remodel in Carmel",
    slug: "green-tile-bathroom-carmel",
    cat: "Bathroom", city: "Carmel", service: "Bathroom Remodeling",
    color: "#4A6A8B",
    desc: "Bold green tile brings this Carmel bathroom to life with a one-of-a-kind design, custom vanity, and full gut renovation.",
    story: {challenge:"This Carmel homeowner wanted a bathroom that would stand out — something bold, personal, and unlike anything their neighbors had. The existing bathroom was dated with standard white tile and a worn vanity.",approach:"We worked with the homeowner to select a distinctive green tile that would become the signature of the space. The complete Schluter waterproofing system was installed — Ditra on floors, Kerdi on walls — before any tile was set. A custom vanity with stone countertop was designed to complement the green palette. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"The finished bathroom is one of our most striking transformations — a bold, one-of-a-kind space that perfectly reflects the homeowner's personality while being built on a waterproofing system that will protect their investment for 25+ years."},
    images: [
      { src: "/images/bathroom-green-tile-1.jpg", alt: "Custom green tile bathroom remodel in Carmel Indiana" },
      { src: "/images/bathroom-green-tile-2.jpg", alt: "Green tile shower installation Carmel IN" },
      { src: "/images/bathroom-green-tile-3.jpg", alt: "Bathroom tile detail work Carmel Indiana" },
      { src: "/images/bathroom-green-tile-4.jpg", alt: "Completed green tile bathroom Carmel IN" },
      { src: "/images/bathroom-green-tile-5.jpg", alt: "Custom vanity in green tile bathroom Carmel Indiana" },
      { src: "/images/bathroom-green-tile-6.jpg", alt: "Green tile bathroom renovation Carmel IN" },
      { src: "/images/bathroom-green-tile-7.jpg", alt: "Bathroom remodel with green tile accents Carmel Indiana" },
      { src: "/images/bathroom-green-tile-8.jpg", alt: "Full bathroom transformation with green tile Carmel IN" },
    ],
  },
  {
    title: "Primary Bath with Glass Half Wall & Soaking Tub in Geist", slug: "glass-half-wall-primary-bath-geist", city: "Geist", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#8C857C",
    desc: "A primary bathroom in Geist opened up around a glass-capped half wall. The wall that closed the shower off from the tub came down to knee height and was topped with frameless glass, so the shower, the tub and the window now read as one room. A new drop-in soaking tub sits in a tiled deck beneath the window on a wall-mounted filler, and glazed handmade-look tile runs vertically through the shower and up the tub surround. The shower has a frameless glass door, a two-tier recessed niche, a shave-shelf niche set low in the knee wall and a round mosaic floor. A stained double vanity with a veined white stone top and two wood-framed mirrors replaces the original vanity and wall-to-wall mirror.",
    story: {challenge:"The bones of this Geist primary bath were good: a vaulted ceiling, a long double vanity and a wide window over the tub. The problem was how the room was divided. The toilet and the shower shared a small closed-off room at the far end, behind a door, so from the vanity the shower could not be seen at all. All you saw was a door. Inside it, the shower was a stall of four-inch tile on a white pan behind a framed frosted-glass door. The tub sat outside, under the window, a jetted unit set in almond tile with a wall between it and the shower. Sage walls, a one-piece vanity top with molded bowls and a single wall-to-wall mirror finished the picture.", approach:"The plan turned on one wall. The wall between the tub and the shower came down to knee height and was re-framed as a half wall, then tiled and capped in a frameless glass panel and door. That one change opened the shower to the room without moving the toilet, the tub or the window.\n\nThe wet walls went back to the studs, and the shower was rebuilt on Schluter Kerdi-Board, which is substrate and waterproofing in one panel, with the seams banded and every fastener sealed before a tile went on. All plumbing, including the new shower drain and the pressure-balanced shower valve, was done by a licensed plumber. The electrical was updated too, with a new exhaust fan and a dedicated line for a bidet seat.\n\nThe jetted tub came out, and its wood front panel could not be saved, so a new drop-in soaking tub went into a tiled deck in the same window bay, on a wall-mounted filler. Glazed handmade-look tile, laid vertically, runs through the shower and up the tub surround, and the deck front is tiled to match. Inside the shower there is a two-tier recessed niche lined in the wall tile, a round mosaic floor, and a small shave-shelf niche framed into the knee wall about fifteen inches off the floor, added during the build.\n\nOn the dry side, a stained double vanity with a veined white stone top and two undermount sinks replaced the original, two wood-framed mirrors replaced the single wall-to-wall mirror, and large-format floor tile and warm white walls replaced the old floor tile and the sage.", result:"The footprint did not move, and the room feels far bigger than it is. The shower is no longer hidden at the far end; it sits behind glass in full view of the vanity, with the tub and the window beside it. The work carries our 1-year workmanship warranty, and the waterproofing carries Schluter's 25-year manufacturer warranty."},
    beforeAfter: [
      { before: "/images/glass-half-wall-primary-bath-geist-before-1.jpg", after: "/images/glass-half-wall-primary-bath-geist-after-1.jpg", alt: "Primary bathroom from the vanity in Geist IN", label: "From the vanity. The end of the room was a door and a full wall; the shower now shows over a glass-capped half wall." },
      { before: "/images/glass-half-wall-primary-bath-geist-before-2.jpg", after: "/images/glass-half-wall-primary-bath-geist-after-2.jpg", alt: "Shower and tub end of a primary bathroom in Geist IN", label: "Behind the door. A framed frosted-glass stall shared a closed room with the toilet; the shower now opens to the tub and the window." },
      { before: "/images/glass-half-wall-primary-bath-geist-before-3.jpg", after: "/images/glass-half-wall-primary-bath-geist-after-3.jpg", alt: "Tub beneath the window in a Geist IN primary bathroom", label: "The same window bay. The jetted tub and almond tile, replaced with a drop-in soaking tub in a tiled deck." },
      { before: "/images/glass-half-wall-primary-bath-geist-before-4.jpg", after: "/images/glass-half-wall-primary-bath-geist-after-4.jpg", alt: "Primary bathroom vanity wall in Geist IN", label: "The vanity wall. A single wall-to-wall mirror and molded vanity top, replaced with two wood-framed mirrors and a veined stone top." },
    ],
    images: [
      { src: "/images/glass-half-wall-primary-bath-geist-1.jpg", alt: "Primary bathroom remodel with glass-capped half wall shower and soaking tub Geist Indiana" },
      { src: "/images/glass-half-wall-primary-bath-geist-2.jpg", alt: "Frameless glass shower above a tiled half wall beside a drop-in soaking tub Geist IN" },
      { src: "/images/glass-half-wall-primary-bath-geist-3.jpg", alt: "Drop-in soaking tub in a tiled deck beneath the window primary bathroom Geist Indiana" },
      { src: "/images/glass-half-wall-primary-bath-geist-4.jpg", alt: "Stained double vanity with veined white stone top and wood framed mirrors Geist IN" },
      { src: "/images/glass-half-wall-primary-bath-geist-5.jpg", alt: "Glazed handmade-look vertical shower tile with recessed niche Geist Indiana" },
      { src: "/images/glass-half-wall-primary-bath-geist-6.jpg", alt: "Double vanity with wood framed mirrors and wall sconce primary bathroom Geist IN" },
      { src: "/images/glass-half-wall-primary-bath-geist-7.jpg", alt: "Wall-mounted tub filler over a drop-in soaking tub Geist Indiana" },
    ],
  },
  {
    title: "Double Shower Remodel in Fishers", slug: "double-shower-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#5A7A9B",
    desc: "A luxurious double shower installation in this stunning Fishers bathroom remodel.",
    images: [
      { src: "/images/fishers-double-shower-1.jpg", alt: "Double shower bathroom remodel in Fishers Indiana" },
      { src: "/images/fishers-double-shower-2.jpg", alt: "Luxury double shower installation Fishers IN" },
      { src: "/images/fishers-double-shower-3.jpg", alt: "Custom double shower design Fishers Indiana" },
      { src: "/images/fishers-double-shower-4.jpg", alt: "Double shower tile work Fishers IN" },
      { src: "/images/fishers-double-shower-5.jpg", alt: "Completed double shower remodel Fishers Indiana" },
      { src: "/images/fishers-double-shower-6.jpg", alt: "Double shower bathroom renovation Fishers IN" },
    ],
  },
  {
    title: "Spa Retreat Bathroom Remodel in Fishers", slug: "spa-retreat-bathroom-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#6A8B7A",
    desc: "A serene spa-inspired bathroom retreat with premium finishes and a calming design.",
    images: [
      { src: "/images/fishers-spa-retreat-1.jpg", alt: "Spa retreat bathroom remodel in Fishers Indiana" },
      { src: "/images/fishers-spa-retreat-2.jpg", alt: "Spa inspired bathroom renovation Fishers IN" },
      { src: "/images/fishers-spa-retreat-3.jpg", alt: "Luxury spa bathroom design Fishers Indiana" },
      { src: "/images/fishers-spa-retreat-4.jpg", alt: "Spa bathroom with premium finishes Fishers IN" },
      { src: "/images/fishers-spa-retreat-5.jpg", alt: "Relaxing spa bathroom remodel Fishers Indiana" },
      { src: "/images/fishers-spa-retreat-6.jpg", alt: "Completed spa retreat bathroom Fishers IN" },
    ],
  },
  {
    title: "Marble Master Bath Transformation in Fishers", slug: "marble-master-bathroom-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#8A8B95",
    desc: "A builder-basic master bath transformed into an elevated retreat with Carrara marble tile, a mosaic flower-pattern accent niche, a frameless glass shower enclosure, and a double marble vanity in Fishers.",
    story: {challenge:"These Fishers homeowners had a builder-basic master bathroom that felt dated and uninspired. They wanted to elevate the space with classic, timeless materials — but with clean, modern lines that would feel fresh rather than fussy. The goal was a master bath that felt like a true retreat, where quality stone and thoughtful detailing took center stage.",approach:"We transformed the space from the ground up. The shower features a Carrara marble subway tile surround with a marble floor, anchored by a striking mosaic flower-pattern accent — used both in a built-in niche and on the shower floor — that ties the whole space together. A frameless glass enclosure keeps the view open so all that natural stone shines. We installed a brushed nickel rainfall shower head with a handheld, a double vanity topped with marble countertops, and warm neutral tile flooring throughout to balance the cool tones of the marble. Every surface was properly waterproofed with the Schluter system, and all plumbing and electrical was handled by our licensed trades.",result:"This is what happens when classic materials meet clean, modern lines. The finished master bath went from builder-basic to genuinely elevated — a bright, serene retreat where the Carrara marble and mosaic detailing do the talking. Another beautiful bathroom transformation in the books here in Hamilton County."},
    images: [
      { src: "/images/marble-master-bathroom-fishers-1.jpg", alt: "Marble master bathroom with double vanity in Fishers Indiana" },
      { src: "/images/marble-master-bathroom-fishers-2.jpg", alt: "Carrara marble subway tile shower in Fishers IN" },
      { src: "/images/marble-master-bathroom-fishers-3.jpg", alt: "Marble shower with mosaic floor accent Fishers Indiana" },
      { src: "/images/marble-master-bathroom-fishers-4.jpg", alt: "Mosaic flower pattern accent niche marble bathroom Fishers IN" },
      { src: "/images/marble-master-bathroom-fishers-5.jpg", alt: "Frameless glass marble master bathroom remodel Fishers Indiana" },
    ],
  },
  {
    title: "Basement Bathroom Remodel in Carmel", slug: "basement-bathroom-carmel", city: "Carmel", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#6A7B8B",
    desc: "A 20-year-old Carmel basement bathroom transformed with marble-look porcelain tile flooring, glass shower with brushed gold accents, dark vanity with quartz top, and warm transitional design throughout.",
    story: {challenge:"After 20 years, this Carmel basement bathroom was long overdue for an upgrade. With their kids coming home from college for the summer, the homeowners wanted to surprise them with a completely refreshed space — turning a dated basement bath into something that felt fresh, modern, and welcoming.",approach:"We gave this basement bathroom a full glow-up with a clean, modern design and warm transitional touches. Marble-look polished porcelain tile flooring brightens the space, while a glass shower with brushed gold accents adds an elevated feel. A rich, dark vanity paired with a crisp quartz top creates the perfect contrast, and a round mirror with soft lighting brings warmth and balance. The complete Schluter waterproofing system was installed throughout — especially critical in a below-grade basement bathroom where moisture management is essential. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"A cohesive, luxury basement bath that feels both fresh and timeless — the perfect surprise for kids coming home from college. What was a dated 20-year-old bathroom is now one of the nicest rooms in the house, built on proper Schluter waterproofing with a 25-year warranty."},
    beforeAfter: [
      { before: "/images/carmel-basement-bath-4.jpg", after: "/images/carmel-basement-bath-5.jpg", alt: "Basement bathroom shower in Carmel IN", label: "From the door. The original tub and shower curtain, replaced with a glass shower with brushed gold accents and a marble-look porcelain floor." },
      { before: "/images/carmel-basement-bath-2.jpg", after: "/images/carmel-basement-bath-6.jpg", alt: "Basement bathroom vanity wall in Carmel IN", label: "The vanity wall. The 20-year-old vanity and tile floor, replaced with a dark vanity under a quartz top and a round mirror." },
    ],
    images: [
      { src: "/images/carmel-basement-bath-1.jpg", alt: "Basement bathroom remodel with glass shower and dark vanity in Carmel Indiana" },
      { src: "/images/carmel-basement-bath-3.jpg", alt: "Glass shower brushed gold accents basement bath Carmel Indiana" },
      { src: "/images/carmel-basement-bath-5.jpg", alt: "Glass shower and marble-look porcelain tile floor basement bathroom Carmel IN" },
      { src: "/images/carmel-basement-bath-6.jpg", alt: "Dark vanity with quartz top and round mirror basement bathroom Carmel IN" },
    ],
  },
  {
    title: "Noblesville Laundry Room Remodel", slug: "laundry-room-noblesville", city: "Noblesville", service: "Flooring Services",
    cat: "Laundry",
    color: "#8B7A5A",
    desc: "A dated laundry room gets a complete makeover with modern storage, new countertops, and a fresh layout.",
    images: [
      { src: "/images/noblesville-laundry-1.jpg", alt: "Laundry room remodel in Noblesville Indiana" },
      { src: "/images/noblesville-laundry-2.jpg", alt: "Modern laundry room renovation Noblesville IN" },
      { src: "/images/noblesville-laundry-3.jpg", alt: "Completed laundry room remodel Noblesville Indiana" },
    ],
  },
  {
    title: "Two Children's Bathroom Remodels in Geist", slug: "childrens-bathrooms-geist", city: "Geist", service: "Bathroom Remodeling",
    cat: "Children's Bathroom", cats: ["Whole Home"],
    color: "#6A5A8B",
    desc: "Fun, functional, and kid-friendly — two children's bathrooms completely redesigned in a Geist home.",
    images: [
      { src: "/images/two-geist-childrens-bathrooms-1.jpg", alt: "Children's bathroom remodel in Geist Fishers Indiana" },
      { src: "/images/two-geist-childrens-bathrooms-2.jpg", alt: "Kids bathroom renovation Geist IN" },
      { src: "/images/two-geist-childrens-bathrooms-3.jpg", alt: "Children's bathroom design Geist Fishers Indiana" },
      { src: "/images/two-geist-childrens-bathrooms-4.jpg", alt: "Kid-friendly bathroom remodel Geist IN" },
      { src: "/images/two-geist-childrens-bathrooms-5.jpg", alt: "Completed children's bathroom Geist Fishers Indiana" },
      { src: "/images/two-geist-childrens-bathrooms-6.jpg", alt: "Two children's bathrooms remodeled Geist IN" },
    ],
  },
  {
    title: "Jack & Jill Bathroom Remodel in Zionsville", slug: "jack-and-jill-zionsville", city: "Zionsville", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#5A8B6A",
    desc: "A shared Jack & Jill bathroom gets a complete makeover with dual vanities and modern finishes in Zionsville.",
    designPartner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
    images: [
      { src: "/images/zionsville-jack-and-jill-1.jpg", alt: "Jack and Jill bathroom remodel in Zionsville Indiana" },
      { src: "/images/zionsville-jack-and-jill-2.jpg", alt: "Jack and Jill bathroom renovation Zionsville IN" },
      { src: "/images/zionsville-jack-and-jill-3.jpg", alt: "Shared bathroom remodel Zionsville Indiana" },
      { src: "/images/zionsville-jack-and-jill-4.jpg", alt: "Jack and Jill dual vanity Zionsville IN" },
      { src: "/images/zionsville-jack-and-jill-5.jpg", alt: "Jack and Jill bathroom design Zionsville Indiana" },
      { src: "/images/zionsville-jack-and-jill-6.jpg", alt: "Modern Jack and Jill bathroom Zionsville IN" },
      { src: "/images/zionsville-jack-and-jill-7.jpg", alt: "Jack and Jill bathroom finishes Zionsville Indiana" },
      { src: "/images/zionsville-jack-and-jill-8.jpg", alt: "Completed Jack and Jill remodel Zionsville IN" },
      { src: "/images/zionsville-jack-and-jill-9.jpg", alt: "Jack and Jill bathroom transformation Zionsville Indiana" },
    ],
  },
  {
    title: "Quick Fishers Basement Finish", slug: "basement-finish-fishers", city: "Fishers", service: "Basement Finishing",
    cat: "Basement",
    color: "#4A5A7B",
    desc: "A fast, efficient basement finish that added usable living space without breaking the budget.",
    images: [
      { src: "/images/fishers-basement-1.jpg", alt: "Basement finishing in Fishers Indiana" },
      { src: "/images/fishers-basement-2.jpg", alt: "Finished basement living space Fishers IN" },
      { src: "/images/fishers-basement-3.jpg", alt: "Completed basement remodel Fishers Indiana" },
    ],
  },
  {
    title: "Fishers Bathroom Renovation", slug: "bathroom-renovation-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#6A7B8B",
    desc: "A complete bathroom renovation in Fishers with updated tile, fixtures, and a modern layout.",
    images: [
      { src: "/images/fishers-bath-1.jpg", alt: "Bathroom renovation in Fishers Indiana" },
      { src: "/images/fishers-bath-2.jpg", alt: "Updated bathroom remodel Fishers IN" },
      { src: "/images/fishers-bath-3.jpg", alt: "Modern bathroom renovation Fishers Indiana" },
      { src: "/images/fishers-bath-4.jpg", alt: "Completed bathroom remodel Fishers IN" },
    ],
  },
  {
    title: "Teenage Child Bathroom Remodel in Fishers", slug: "kids-bathroom-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Children's Bathroom",
    color: "#7B6A8B",
    desc: "A stylish bathroom remodel designed for a teenager — durable, functional, and with personality.",
    images: [
      { src: "/images/fishers-childrens-bath-1.jpg", alt: "Children's bathroom remodel in Fishers Indiana" },
      { src: "/images/fishers-childrens-bath-2.jpg", alt: "Teen bathroom renovation Fishers IN" },
      { src: "/images/fishers-childrens-bath-3.jpg", alt: "Kids bathroom remodel Fishers Indiana" },
      { src: "/images/fishers-childrens-bath-4.jpg", alt: "Completed children's bathroom Fishers IN" },
    ],
  },
  {
    title: "Laundry Room Flip near Geist, Fishers", slug: "laundry-room-geist", city: "Fishers", service: "Flooring Services",
    cat: "Laundry",
    color: "#8B7A5A",
    desc: "A compact laundry room transformed with smart storage and a clean, modern design.",
    images: [
      { src: "/images/geist-laundry-1.jpg", alt: "Laundry room remodel near Geist Fishers Indiana" },
      { src: "/images/geist-laundry-2.jpg", alt: "Modern laundry room renovation Geist Fishers IN" },
    ],
  },
  {
    title: "Modern Farmhouse Bathroom Remodel in Fishers", slug: "modern-farmhouse-bathroom-fishers", city: "Fishers", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#7B8B6A",
    desc: "A warm, modern farmhouse-inspired bathroom with shiplap accents, wood-tone vanity, and classic fixtures.",
    images: [
      { src: "/images/modern-farmhouse-1.jpg", alt: "Modern farmhouse bathroom remodel in Fishers Indiana" },
      /* modern-farmhouse-2.jpg was referenced here but the file does not exist in public/images.
         It was serving the SPA fallback HTML (content-type text/html) instead of an image, i.e. a
         visibly broken photo on this project page. Removed 2026-08-05. If the original photo turns
         up, add the file and restore this line. */
      { src: "/images/modern-farmhouse-3.jpg", alt: "Farmhouse bathroom with shiplap Fishers Indiana" },
      { src: "/images/modern-farmhouse-4.jpg", alt: "Completed farmhouse bathroom remodel Fishers IN" },
    ],
  },
  {
    title: "Westfield Basement Finish on a Budget", slug: "basement-finish-westfield", city: "Westfield", service: "Basement Finishing",
    cat: "Basement",
    color: "#5A6A7B",
    desc: "Proof that a great basement doesn't require a massive budget — smart design and efficient execution in Westfield.",
    images: [
      { src: "/images/westfield-basement-1.jpg", alt: "Budget basement finish in Westfield Indiana" },
      { src: "/images/westfield-basement-2.jpg", alt: "Affordable basement remodel Westfield IN" },
      { src: "/images/westfield-basement-3.jpg", alt: "Basement finishing on a budget Westfield Indiana" },
      { src: "/images/westfield-basement-4.jpg", alt: "Completed basement finish Westfield IN" },
    ],
  },
  {
    title: "Double Shower Bathroom Remodel in Carmel", slug: "double-shower-carmel", city: "Carmel", service: "Bathroom Remodeling",
    cat: "Bathroom",
    color: "#5A7B8B",
    desc: "A stunning double shower bathroom renovation in Carmel featuring custom tile, modern vanity with LED mirror, hexagonal floor tile, and premium fixtures throughout.",
    images: [
      { src: "/images/carmel-double-shower-1.jpg", alt: "Double shower bathroom remodel in Carmel Indiana" },
      { src: "/images/carmel-double-shower-2.jpg", alt: "LED mirror vanity bathroom renovation Carmel IN" },
      { src: "/images/carmel-double-shower-3.jpg", alt: "Custom tile shower remodel Carmel Indiana" },
      { src: "/images/carmel-double-shower-4.jpg", alt: "Walk-in shower bathroom remodel Carmel IN" },
      { src: "/images/carmel-double-shower-5.jpg", alt: "Hexagonal tile bathroom floor Carmel Indiana" },
      { src: "/images/carmel-double-shower-6.jpg", alt: "Modern bathroom fixtures Carmel IN" },
      { src: "/images/carmel-double-shower-7.jpg", alt: "Completed double shower bathroom Carmel Indiana" },
    ],
  },
  {
    title: "Fortville Pavilion Patio Project", slug: "pavilion-patio-fortville", city: "Fortville", service: "Decks & Outdoor Living",
    cat: "Exterior",
    color: "#8B6A5A",
    desc: "A custom outdoor pavilion and patio in Fortville featuring a stone column bar area, covered seating with stained wood beams, and a comfortable entertaining space designed for year-round use.",
    images: [
      { src: "/images/fortville-pavilion-1.jpg", alt: "Custom pavilion patio project in Fortville Indiana" },
      { src: "/images/fortville-pavilion-2.jpg", alt: "Stone column outdoor bar Fortville IN" },
      { src: "/images/fortville-pavilion-3.jpg", alt: "Covered pavilion outdoor living Fortville Indiana" },
    ],
  },
  {
    title: "Stamped Concrete Patio in Fishers", slug: "stamped-concrete-fishers", city: "Fishers", service: "Decks & Outdoor Living",
    cat: "Exterior",
    color: "#7B6A5A",
    desc: "A beautiful stamped concrete patio installation in Fishers featuring decorative patterns and clean borders, creating a durable outdoor living space perfect for entertaining.",
    images: [
      { src: "/images/fishers-concrete-1.jpg", alt: "Stamped concrete patio in Fishers Indiana" },
      { src: "/images/fishers-concrete-2.jpg", alt: "Decorative concrete patio installation Fishers IN" },
    ],
  },
  {
    title: "Stamped Concrete Patio in Noblesville", slug: "stamped-concrete-noblesville", city: "Noblesville", service: "Decks & Outdoor Living",
    cat: "Exterior",
    color: "#6A7B5A",
    desc: "A custom stamped concrete patio in Noblesville with a decorative finish and clean edges, extending the home's living space outdoors.",
    images: [
      { src: "/images/noblesville-concrete-1.jpg", alt: "Stamped concrete patio in Noblesville Indiana" },
      { src: "/images/noblesville-concrete-2.jpg", alt: "Concrete patio installation Noblesville IN" },
      { src: "/images/noblesville-concrete-3.jpg", alt: "Decorative stamped concrete Noblesville Indiana" },
      { src: "/images/noblesville-concrete-4.jpg", alt: "Completed concrete patio Noblesville IN" },
    ],
  },
  {
    title: "Composite Deck Build in Fishers", slug: "composite-deck-fishers", city: "Fishers", service: "Decks & Outdoor Living",
    cat: "Exterior",
    color: "#6A7B6A",
    desc: "A custom composite deck in Fishers with white railing, dual staircases, and a spacious layout designed for entertaining. Built with low-maintenance composite decking that stands up to Indiana weather year after year.",
    images: [
      { src: "/images/fishers-composite-deck-1.jpg", alt: "Composite deck build in Fishers Indiana" },
      { src: "/images/fishers-composite-deck-2.jpg", alt: "Custom composite deck with white railing Fishers IN" },
      { src: "/images/fishers-composite-deck-3.jpg", alt: "Completed composite deck project Fishers Indiana" },
    ],
  },
];

/* ─── SEO Helpers ─────────────────────────────────── */
/* Passing null means "this component does not own the canonical" - the hook
   still runs, so hook order is stable, but it leaves the tag alone. That
   matters because the ROOT component renders on every route and used to set
   the homepage canonical unconditionally; React runs parent effects after
   child effects, so the root's write landed last and overwrote the canonical
   every page component had just set correctly.

   Confirmed in GSC URL Inspection on 2026-11-14 for
   /projects/white-oak-primary-bath-fishers:
     User-declared canonical:   https://www.thehomestarservice.com/
     Google-selected canonical: Inspected URL
   Google renders the JS, read the homepage canonical, and indexed that page
   only by overriding us. scripts/build-route-heads.mjs had already fixed the
   served HTML; this is the same bug reintroduced on the client. */
function useCanonical(path){
  useEffect(()=>{
    if(path===null||path===undefined)return;
    let link=document.querySelector('link[rel="canonical"]');
    if(!link){link=document.createElement("link");link.rel="canonical";document.head.appendChild(link);}
    link.href="https://www.thehomestarservice.com"+(path?"/"+path:"");
  },[path]);
}

function useJobberForm(){} /* Legacy — replaced by LeadForm component */

const FORM_ORIGIN="https://homestar-project-manager.vercel.app";
const FORM_SRC=FORM_ORIGIN+"/?form=lead&company=homestar";

/* Ad attribution. Meta only credits a lead that follows an ad click inside its
   window, and HomeStar's leads mostly don't: people see an ad, remember the
   name, and come back days later. In Sep 2026 six estimate requests said
   "Facebook" while Ads Manager credited zero. So the site keeps the tags an ad
   click arrives with and hands them to the form, which saves them on the lead -
   the business's own record, not Meta's attribution model.

   Kept for 30 days and overwritten by a newer tagged visit, so it answers "which
   ad last brought this person here". Only these keys are kept; nothing else from
   the URL is stored or forwarded. */
const ATTR_KEYS=["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid","gclid"];
const ATTR_STORE="hs_attr";
const ATTR_TTL=30*24*3600*1000;

function captureAttribution(){
  if(typeof window==="undefined")return null;
  try{
    const q=new URLSearchParams(window.location.search);
    const found={};
    ATTR_KEYS.forEach(k=>{const v=q.get(k);if(v)found[k]=v.slice(0,200);});
    if(Object.keys(found).length){
      const rec={...found,landing:window.location.pathname.slice(0,200),ts:Date.now()};
      localStorage.setItem(ATTR_STORE,JSON.stringify(rec));
      return rec;
    }
    const saved=JSON.parse(localStorage.getItem(ATTR_STORE)||"null");
    if(saved&&Date.now()-saved.ts<ATTR_TTL)return saved;
  }catch(e){/* private mode or blocked storage - attribution is a nicety, never a blocker */}
  return null;
}

/* Runs on every page, not just the one with the form: an ad usually lands on a
   service page and the visitor reaches the form later. */
if(typeof window!=="undefined")captureAttribution();

function formSrcWithAttribution(){
  const a=captureAttribution();
  if(!a)return FORM_SRC;
  const q=new URLSearchParams();
  ATTR_KEYS.forEach(k=>{if(a[k])q.set(k,a[k]);});
  if(a.landing)q.set("landing",a.landing);
  return FORM_SRC+"&"+q.toString();
}

function LeadForm(){
  /* Set after mount rather than in the markup, so the prerendered HTML and the
     first client render agree; only a visitor who arrived from a tagged link
     pays for the one extra iframe load. */
  useEffect(()=>{
    const src=formSrcWithAttribution();
    const iframe=document.getElementById("homestar-lead-form");
    if(iframe&&src!==FORM_SRC)iframe.src=src;
  },[]);
  useEffect(()=>{
    /* The estimate form is a cross-origin iframe, so nothing on this page can
       observe what happens inside it — the form app has to tell us. It posts
       "homestar-form-height" continuously and "homestar-form-submitted" on a
       successful submit (verified end-to-end against Meta on 6 Sep 2026). It
       must also post "homestar-form-started" on first field focus; until it
       does, FormStart never fires and paid campaigns have no event dense
       enough to optimise against. */
    let counted=false,started=false;
    const handler=(e)=>{
      if(!e.data)return;
      /* Height stays origin-agnostic so a domain change can't silently freeze
         the iframe at its default height. Everything that feeds ad delivery is
         origin-checked, because a forged event would corrupt the data Meta
         optimises against and spend real money against it. */
      if(e.data.type==="homestar-form-height"){
        const iframe=document.getElementById("homestar-lead-form");
        if(iframe)iframe.style.height=e.data.height+"px";
      }
      /* FormStart, not Lead, is what paid campaigns optimise against. Meta
         needs ~50 conversions per ad set per week to leave the learning phase;
         at ~$3 a landing page view and a sub-1% site conversion rate, hitting
         that on Lead would cost roughly $21K/week/ad set. A first field focus
         is perhaps 10-20x more frequent and still carries real intent, which
         is the combination the algorithm needs. Lead remains the number we
         report against — optimise on the dense signal, judge on the real one. */
      if(e.data.type==="homestar-form-started"&&e.origin===FORM_ORIGIN&&!started){
        started=true;
        if(window.fbq)window.fbq("trackCustom","FormStart",{content_name:"Estimate request"});
        if(window.gtag)window.gtag("event","form_start",{form:"estimate"});
      }
      if(e.data.type==="homestar-form-submitted"&&e.origin===FORM_ORIGIN&&!counted){
        counted=true;  /* one Lead per mount, not one per re-render of the form */
        if(window.fbq)window.fbq("track","Lead",{content_name:"Estimate request"});
        if(window.gtag)window.gtag("event","generate_lead",{form:"estimate"});
        /* No event_id: there is no server-side Conversions API yet, so there is
           nothing to deduplicate against. If one is added, the form app must
           send a lead id through the postMessage so both sides can share it. */
        if(window.oaiq)window.oaiq("measure","lead_created",{});
      }
    };
    window.addEventListener("message",handler);

    /* FormReached is diagnostic and must never become an optimisation target:
       it fires for nearly anyone who scrolls, so optimising on it would buy the
       same cheap bounces as Landing Page Views. Its job is to separate "never
       got to the form" from "got there and gave up" — indistinguishable today,
       and they need opposite fixes. It lives here rather than in the form app
       because whether the iframe is on screen is a fact only the parent can see. */
    let io=null;
    const node=document.getElementById("homestar-lead-form");
    if(node&&typeof IntersectionObserver!=="undefined"){
      let reached=false;
      /* Deliberately not a percentage threshold: the form is 800px and grows
         taller as it posts its height, so on a phone it can never be 50%
         visible and the event would silently never fire. A negative bottom
         margin fires once the form has come ~120px into view, which holds at
         any iframe height. */
      io=new IntersectionObserver((entries)=>{
        entries.forEach((entry)=>{
          if(!entry.isIntersecting||reached)return;
          reached=true;
          if(window.fbq)window.fbq("trackCustom","FormReached",{content_name:"Estimate request"});
          if(window.gtag)window.gtag("event","view_form",{form:"estimate"});
          if(io)io.disconnect();
        });
      },{rootMargin:"0px 0px -120px 0px",threshold:0});
      io.observe(node);
    }
    return()=>{window.removeEventListener("message",handler);if(io)io.disconnect();};
  },[]);
  return <iframe id="homestar-lead-form" src={FORM_SRC} width="100%" height="800" frameBorder="0" style={{maxWidth:700,margin:"0 auto",display:"block",border:"none"}} scrolling="no"/>;
}

function FaqSchema({faqs}){
  if(!faqs||faqs.length===0)return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))})}} />;
}

function BreadcrumbSchema({items}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,item:item.url?"https://www.thehomestarservice.com"+item.url:undefined}))})}} />;
}

/* ─── Service-City Cross Links ────────────────────── */
function ServiceCityLinks({currentService,currentCity}){
  const services=[
    {name:"Bathroom Remodeling",slug:"bathroom-remodeling"},
    {name:"Basement Finishing",slug:"basement-finishing"},
    {name:"Kitchen Remodeling",slug:"kitchen-remodeling"},
  ];
  /* Flooring, painting and decks are no longer listed here. Their by-city URLs
     now 301 to the service hub, so linking to them pointed internal links at
     redirects - and they are 2.8% of contract value against the core four's
     87%, so they do not belong in the set of things the site says we are. */
  const cities=["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"];

  if(currentService){
    /* On a service page — show links to all cities for this service */
    const svcSlug=services.find(s=>s.name===currentService)?.slug;
    if(!svcSlug)return null;
    return(
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">{currentService} by City</div>
            <h2 className="ttl">{currentService} Across Hamilton County</h2>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>
            {cities.filter(c=>c!==currentCity).map(c=>
              <a key={c} href={`/${svcSlug}-${c.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none",transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.navy}}>
                {currentService} in {c}
              </a>
            )}
          </div>
          {!currentCity&&(
            <div style={{textAlign:"center",marginTop:28}}>
              <h3 style={{color:C.navy,fontSize:15,fontWeight:700,marginBottom:14}}>Other Services</h3>
              <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>
                {services.filter(s=>s.name!==currentService).map(s=>
                  <a key={s.name} href={`/${s.slug==="deck-builder"?"decks-outdoor-living":s.slug}`} style={{padding:"8px 16px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.gray,fontWeight:600,fontSize:12,textDecoration:"none",transition:"all .3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.gray}}>
                    {s.name}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  if(currentCity){
    /* On a city page — show links to all services for this city */
    return(
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">Services in {currentCity}</div>
            <h2 className="ttl">All Services Available in {currentCity}, IN</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:12}}>
            {services.map(s=>
              <a key={s.name} href={`/${s.slug}-${currentCity.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"16px 20px",borderRadius:12,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:14,textDecoration:"none",transition:"all .3s",display:"flex",alignItems:"center",gap:10}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-2px)"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)"}}>
                {I.check}{s.name} in {currentCity}
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }
  return null;
}

const BLOG = [
  { slug:"curbless-shower-what-it-takes", related:["linear-vs-centre-shower-drain","kerdi-board-vs-kerdi-membrane","why-shower-niches-leak"], title: "Curbless Showers: What It Actually Takes to Build One", seoTitle:"Curbless Showers: What It Takes to Build", metaDesc:"A curbless shower is a floor-structure decision, not a tile one. What has to happen below the subfloor, what it costs, and when it cannot be done.", date: "Nov 14, 2026", read: "8 min", cat: "Bathroom", author:"eric-farr", excerpt: "A curbless shower looks like a tiling choice and is actually a framing one. The floor has to be lowered before anything else happens, which is why the decision has to be made early and why it cannot be added later. From a primary bath we built in Noblesville, Indiana.",
    quickAnswer: "A curbless shower needs the shower floor to sit low enough that the finished tile lands flush with the bathroom floor while still falling to the drain. On a wood-framed floor that normally means recessing the subfloor between the joists, or sistering and dropping the framing, before any waterproofing goes in. It is a structural decision made at the framing stage, not a finish you can add later, and it is the single reason curbless costs more than a curbed shower.",
    body: [
      "A curb is not there for looks. It exists because the shower floor has to be lower than the bathroom floor for water to stay in the shower, and the simplest way to get that height difference is to raise a barrier at the opening rather than lower the floor behind it. Remove the curb and you have to find that height somewhere else.",
      "On a wood-framed floor, which is most of Hamilton County, that means going down. The subfloor inside the shower footprint is cut out and re-laid lower between the joists, or the joists themselves are sistered and dropped, so that the pan can be built with a proper fall to the drain and still finish level with the tile outside it. How much room you need depends on the tile thickness and the fall required, but the principle does not change: the floor is lowered before the waterproofing starts.",
      "That is the whole reason a curbless shower costs more, and it is also the reason it cannot be added to a finished bathroom. By the time anyone is looking at tile, the decision has already been made months earlier by whether the floor was framed for it.",
      "The slope still has to be there. A curbless shower is not a flat floor; it is a floor that falls to the drain over a longer run with nothing at the edge to catch an overshoot. That puts more weight on two things being right. The fall has to be consistent, because any flat spot holds water where there is no curb to contain it. And the waterproofing has to extend well past the opening into the main floor, because the boundary between wet and dry is no longer marked by a physical object.",
      "Done properly, the result is a shower floor that reads as a continuation of the bathroom floor rather than a tray set into it.",
      "Two things make a curbless shower worth the extra work. The first is that it makes a small bathroom look larger, because an unbroken floor reads as one space where a curb cuts it into two. The second matters more over time: there is nothing to step over. That is a convenience at forty and it is the difference between using your own shower and not at eighty. It is the only thing in a bathroom remodel that quietly solves a problem the homeowner does not have yet.",
      "There are places it does not work. A bathroom over a finished ceiling you cannot open up, a floor with joists already at their span limit, or a shower positioned over a beam are all situations where the structure says no. On a concrete slab the conversation is different again and depends on what is in the slab. None of this is apparent from inside the room, which is why it is a conversation to have with whoever is going to open the floor rather than a box to tick on a design.",
      "If a curbless shower is on your list, raise it at the first visit rather than at tile selection. By the time anybody is looking at samples the floor is usually already built, and at that point the honest answer is a low curb instead. Every HomeStar estimate is walked in person, and floor structure is one of the things we are looking at while we are standing in the room.",
    ],
    images: [
      { src:"/images/curbless-shower-from-doorway.jpg", alt:"Curbless walk-in shower seen from the bathroom doorway with the floor running flat into the shower, Noblesville Indiana", caption:"The finished opening. There is no threshold and no change of level — the bathroom floor runs straight in, which is only possible because the floor under the shower was lowered before any waterproofing went in." },
      { src:"/images/adams-primary-bath-9.jpg", alt:"Curbless shower entry where the mosaic shower pan meets the large format bathroom floor flush", caption:"The transition close up. The mosaic pan finishes level with the large-format floor outside it, with the glass panel sitting on the join rather than on a curb." },
    ],
    faq: [
      {q:"Can a curbless shower be added to an existing bathroom?",a:"Only as part of a remodel that opens the floor. The shower floor has to sit lower than the bathroom floor, which on a wood-framed floor means recessing the subfloor or dropping the joists. That cannot be done from above once the bathroom is finished, so it has to be decided before framing rather than at tile selection."},
      {q:"Does a curbless shower leak more than a curbed one?",a:"Not if it is built correctly, but it is less forgiving of being built badly. A curb contains a mistake in the floor slope; a curbless opening does not. The fall has to be consistent with no flat spots, and the waterproofing has to carry well past the opening into the main floor."},
      {q:"Does a curbless shower need a linear drain?",a:"No. A centre drain works, and both of the curbless showers in our portfolio use one with a mosaic pan. A linear drain lets the floor fall in a single plane, which makes larger tile possible in the pan, so it is often chosen for that reason rather than for the curbless part."},
      {q:"How much more does a curbless shower cost?",a:"The extra is structural rather than decorative — cutting and re-laying subfloor, or sistering and dropping joists, before any of the visible work starts. It is a meaningful line on an estimate rather than a rounding error, and it is the kind of figure that depends entirely on what is under your floor, which is why it is quoted after the floor has been looked at rather than from a plan."},
      {q:"Is a curbless shower good for aging in place?",a:"It is the single most useful thing you can do in a bathroom for it, because there is nothing to step over. It also leaves room to add a seat and grab bars later without rebuilding anything. Unlike most accessibility work it costs nothing in appearance — an unbroken floor generally looks better than a curb."},
    ]},
  { slug:"linear-vs-centre-shower-drain", related:["curbless-shower-what-it-takes","why-shower-niches-leak","best-tile-bathroom-showers"], title: "Linear vs Centre Shower Drain: What Each One Does to the Floor", seoTitle:"Linear vs Centre Shower Drain: Which to Use", metaDesc:"The drain decides the tile. A centre drain needs the floor to fall four ways; a linear drain lets it fall in one plane, which changes what tile you can use.", date: "Nov 14, 2026", read: "7 min", cat: "Bathroom", author:"eric-farr", excerpt: "Choosing between a linear and a centre shower drain looks like a style question and is really a tile question. The drain position decides how the pan has to slope, and the slope decides how big the tile in that pan can be. Both kinds, photographed in Hamilton County bathrooms we built.",
    quickAnswer: "A centre drain requires the shower floor to fall towards a single point from every direction, which means the pan has to be made of small tiles or mosaic that can follow a compound slope. A linear drain sits at one edge, so the floor falls in a single plane like a ramp, and large-format tile can be used in the pan. Neither drains better. The real decision is what you want the floor to look like.",
    body: [
      "Every shower floor slopes to its drain. What changes between a centre drain and a linear drain is the shape of that slope, and the shape of the slope decides what tile can be laid on it.",
      "A centre drain sits in the middle of the pan, so the floor has to fall towards it from all four sides. That is not one slope, it is four planes meeting at a point, with diagonal valleys running from each corner. Tile has to follow that, and a large rigid tile cannot follow a surface that changes direction underneath it. So pans with centre drains use small tile: mosaics, hexagons, penny rounds. The grout joints are what let the surface bend.",
      "A linear drain sits along one edge — usually the back wall or the entry. The floor then falls in a single direction, like a very shallow ramp, and a single plane is something a large tile can sit on flat. That is the whole reason people choose linear drains: it is the only way to run the same large-format tile through the shower as the rest of the bathroom with no change of scale at the opening.",
      "So the question to ask is not which drains better. Both drain fine. It is whether you want the shower floor to read as a different surface from the bathroom floor, or as the same one continuing.",
      "There is a maintenance difference worth knowing. A mosaic pan has a great deal of grout, and grout in a shower floor is the thing that needs sealing and eventually attention. A large-format pan over a linear drain has very little. Against that, a linear drain has a longer channel and a removable grate that needs cleaning out rather more often than a round centre drain does, because it catches everything along its whole length.",
      "Cost runs the same way as complexity. A linear drain unit costs more than a centre drain, and it usually has to be positioned with more care because the slope has to run true across the whole pan in one direction. A centre drain is more forgiving to install and the mosaic that goes with it is usually cheaper per square foot than large-format porcelain. The difference is not large in the context of a bathroom, which is why this is normally decided on looks.",
      "One thing that is not a factor: curbless. A curbless shower works with either. Both of the curbless pans in our portfolio use a centre drain with a mosaic, and the two are frequently assumed to go together because linear drains are marketed alongside curbless entries. They are independent decisions.",
    ],
    images: [
      { src:"/images/couch-primary-bath-7.jpg", alt:"Three inch hexagon mosaic shower pan falling to a round centre drain, Noblesville Indiana", caption:"A centre drain. The pan falls to the middle from every direction, so the floor is a 3-inch hexagon mosaic — the grout joints are what let the surface follow a slope that changes direction." },
      { src:"/images/carmel-double-shower-5.jpg", alt:"Linear shower drain running along the wall of a tiled shower in Carmel Indiana", caption:"A linear drain at the wall. The floor falls in one plane towards the channel rather than towards a point, which is what makes larger tile possible in a shower pan." },
    ],
    faq: [
      {q:"Is a linear drain better than a centre drain?",a:"Neither drains better. A linear drain lets the shower floor fall in a single plane, which makes large-format tile possible in the pan; a centre drain needs the floor to fall from four directions, which requires mosaic or small-format tile. The choice is about how you want the floor to look."},
      {q:"Can you use large tiles in a shower floor?",a:"With a linear drain, yes, because the floor slopes in one direction and a large rigid tile can sit flat on a single plane. With a centre drain it is not practical — the surface changes direction under the tile, and small tiles with grout joints between them are what allow the floor to follow it."},
      {q:"Does a curbless shower need a linear drain?",a:"No. The two are often marketed together but they are independent decisions. Both of the curbless showers in our portfolio use a centre drain with a mosaic pan."},
      {q:"Which drain needs less maintenance?",a:"It depends on what you mind doing. A large-format pan over a linear drain has far less grout to look after than a mosaic pan. A linear drain's grate catches hair and debris along its whole length and needs lifting and cleaning more often than a round centre drain."},
      {q:"Where should a linear drain be positioned?",a:"Either against the back wall or at the entry. Against the back wall the floor falls away from the opening, which keeps water further inside the shower; at the entry it intercepts water before it reaches the opening, which is sometimes preferred on a curbless shower. Both work, and the slope has to run true across the whole pan either way."},
    ]},
  { slug:"why-shower-niches-leak", related:["kerdi-board-vs-kerdi-membrane","schluter-vs-cement-board-waterproofing","bathroom-tile-failure-prevention"], title: "Why Shower Niches Leak, and How One Should Be Built", seoTitle:"Why Shower Niches Leak and How to Build One", metaDesc:"A niche is a hole cut in the one wall that must not leak. The four ways they fail, and what a correctly built one looks like at each stage.", date: "Nov 14, 2026", read: "8 min", cat: "Bathroom", author:"eric-farr", excerpt: "A shower niche turns one flat waterproof plane into five, with twelve new corners. Almost every niche failure comes down to four things, and all four are decided before a single tile goes on. Photographs from a primary bath we built in Noblesville, Indiana, at the three stages where it is still possible to see.",
    quickAnswer: "Shower niches leak for four reasons, in roughly this order: the waterproofing was stopped at the face of the wall instead of being carried through the box; the inside corners were not banded; the sill was set dead level so water sits on it rather than draining back into the shower; or the box was framed in bare lumber with no waterproof substrate, so anything that does get through has something to rot. A niche built right is waterproofed as part of the wall, not as a hole in it.",
    body: [
      "A shower niche is a small luxury with a disproportionate ability to cause damage. It is a hole cut deliberately into the one wall in your house that is not allowed to leak, and it converts a single flat waterproof plane into five of them, joined by twelve new inside and outside corners. Every one of those corners is a place where two sheets of waterproofing have to be made continuous by hand.",
      "That is the whole problem in one sentence. Nothing about a niche is difficult. There are just a lot more opportunities to be slightly careless, and a shower is unforgiving of slightly careless in a way that almost nothing else in a house is.",
      "The first failure is the most common and the easiest to see if you are standing there on the right day: the waterproofing stops at the opening. Somebody waterproofs the wall, cuts the hole, and treats the inside of the box as a separate job to be dealt with later, or with caulk, or not at all. Water does not recognise the distinction. The inside of a niche is wetter than the wall around it, because it is where the shampoo lives and where spray collects and sits.",
      "The second is the corners. Inside corners move, and a membrane that is merely folded into a corner and pressed down will eventually open along the fold. They have to be banded with the manufacturer's corner pieces or strip, bedded in thinset, every one of them. A niche has twelve. Missing one is enough.",
      "The third is the sill, and it is the one almost nobody thinks about. The bottom of a niche should not be level. It should fall very slightly back into the shower so that water runs out rather than standing on it. A dead-level sill holds a shallow puddle against the grout line for hours after every shower, which is exactly the condition that finds any weakness in the waterproofing underneath. Most niches we are asked to look at after a failure have a perfectly level sill, often set with a spirit level, by someone being careful about the wrong thing.",
      "The fourth is the substrate. A box framed in bare dimensional lumber and tiled over has nothing to stop rot once moisture arrives, and moisture always eventually arrives. Built from a waterproof board, the box has no organic material in it to lose.",
      "Here is one being built, in a primary bath we finished in Noblesville. The photographs are worth more than the description, because this is a three-day window in a six-week job and then it is sealed up for twenty-five years.",
      "What the sequence shows is a niche that was never treated as a hole. It is formed in the same Kerdi-Board as the surrounding wall, so the box is waterproof before anything is done to it; the corners and seams are banded as part of waterproofing the wall rather than afterwards; the back is finished in a mosaic, which is a design decision and also a practical one, because a mosaic back has far more grout and far smaller tiles to accommodate the small movements a niche sees; and the shelf is a solid piece rather than a tiled ledge with a grout joint running along the front edge where water would sit.",
      "A second thing the pictures show that is easy to miss: the niche is positioned between two studs and tiled so that its opening lands on a tile joint rather than halfway through a tile. That is cosmetic rather than structural, but it is the kind of thing that only happens if the niche is planned before the tile layout rather than located after it.",
      "If you already have a niche and want to know whether it was built this way, the honest answer is that you usually cannot tell by looking. A niche that leaks does not drip. It wets the framing behind the wall slowly, and the tile stays perfect for years while that happens. The signs that do show up are a grout line in the niche that stays dark long after the rest has dried, loose or hollow-sounding tile on the wall directly below it, or a musty smell with no visible source. Any of those is worth opening up.",
      "When we build one, the niche is specified and located before the tile layout is drawn, it is formed in the same waterproof board as the wall, every corner is banded, the sill is pitched, and the shelf is solid. None of that is exotic and none of it is expensive. It is just a list, and the failures all come from somebody skipping an item on it.",
    ],
    images: [
      { src:"/images/niche-framed-tile-going-up.jpg", alt:"Shower niche formed in Schluter Kerdi-Board with wall tile being installed around it, Noblesville Indiana", caption:"Stage one. The niche is formed in the same waterproof board as the wall around it, so the box is waterproof before anything is done to it. The bench on the right is built the same way." },
      { src:"/images/niche-tiled-levelling-clips.jpg", alt:"Two-compartment shower niche being tiled with a mosaic back and levelling clips in place", caption:"Stage two. The back is going in as a mosaic — more grout and smaller tiles, which suits a surface that sees small movements — and the shelf is a solid piece rather than a tiled ledge with a grout joint along its front edge." },
      { src:"/images/niche-finished-mosaic-shelf.jpg", alt:"Finished shower niche with mosaic back and solid stone shelf set into stacked tile, Noblesville Indiana", caption:"Finished. The opening lands on tile joints rather than cutting through the middle of tiles, which only happens if the niche is located before the tile layout is drawn." },
    ],
    faq: [
      {q:"Do shower niches always leak eventually?",a:"No. A niche built as part of the wall's waterproofing rather than as a hole in it lasts as long as the shower does. The reason niches have a bad reputation is that they add twelve corners and a horizontal surface to an assembly that otherwise has very few of either, so they punish shortcuts that a plain wall would have survived."},
      {q:"Should a shower niche sill be sloped?",a:"Yes, very slightly, falling back into the shower so water runs out instead of standing on it. A dead-level sill holds a shallow puddle against the front grout line after every shower. The slope needed is small enough that it is not visible once tiled."},
      {q:"Is a prefabricated niche better than a site-built one?",a:"Both work. A prefabricated waterproof niche removes several chances to get the box wrong and is usually faster. A site-built box formed from the same waterproof board as the wall gives you any size you want and is just as sound when the corners are banded properly. What does not work is a box framed in bare lumber and tiled over."},
      {q:"Can a niche be added to an existing tiled shower?",a:"Not without taking the wall apart. Cutting into a finished shower wall breaches the waterproofing, and there is no way to make the breach continuous again from the front. If you want a niche, it has to be planned before the shower is built or as part of a remodel that takes the wall back to the studs."},
      {q:"How do I know if my shower niche is leaking?",a:"Usually you cannot tell by looking, because a niche leak wets the framing behind the wall rather than dripping into the room. The signs worth acting on are a grout line inside the niche that stays dark long after the rest has dried, hollow-sounding or loose tile on the wall below the niche, and a musty smell with no visible source."},
      {q:"Where should a niche go in a shower?",a:"On a wall away from the direct spray if the layout allows, between two studs so no framing has to be cut, and at a height you can reach without stretching, which is usually around shoulder height standing. It should also be located before the tile layout is set, so the opening lands on tile joints rather than cutting through the middle of tiles."},
    ]},
  { slug:"kerdi-board-vs-kerdi-membrane", related:["schluter-vs-cement-board-waterproofing","why-shower-niches-leak","linear-vs-centre-shower-drain"], title: "Kerdi-Board vs Kerdi Membrane: Which Schluter System Your Shower Needs", seoTitle:"Kerdi-Board vs Kerdi Membrane: Which to Use", metaDesc:"Kerdi-Board is a substrate. Kerdi membrane is a sheet you bond over one. Which belongs on your shower walls, where Ditra goes instead, and what we use.", date: "Nov 14, 2026", read: "9 min", cat: "Bathroom", author:"eric-farr", excerpt: "Schluter makes two things people constantly confuse: Kerdi-Board, a waterproof foam panel that replaces cement board, and Kerdi membrane, a thin sheet bonded over a substrate you already have. They solve the same problem in different places. Here is how a Schluter Pro Certified contractor in Hamilton County, Indiana decides between them — and why Ditra is not an option for either.",
    quickAnswer: "Kerdi-Board is a building panel: a foam core faced on both sides, waterproof in itself, that goes up in place of cement board and needs no membrane over it. Kerdi membrane is a thin polyethylene sheet bonded with thinset over a substrate that is already there — cement board, drywall or a mortar bed. Board is substrate and waterproofing in one step; membrane is waterproofing added to someone else's substrate. Ditra is neither: it is an uncoupling membrane for floors and does not belong on a shower wall.",
    body: [
      "Two Schluter products get mixed up more than any others, and the confusion is reasonable because the names barely differ. Kerdi-Board and Kerdi membrane both waterproof a shower, both carry the same manufacturer warranty when they are installed as part of a complete Schluter assembly, and both end up invisible under the tile. What separates them is not performance. It is what each one is.",
      "Kerdi-Board is a panel. It has an extruded polystyrene foam core with a reinforcing facing bonded to both sides, and it is waterproof through its whole thickness rather than on one face. It is a substrate in its own right, which means it goes on the studs where cement board would have gone, and nothing is applied over it before the tile. One product does the framing-to-tile job that cement board plus a membrane does in two.",
      "Kerdi membrane is a sheet. It is thin polyethylene with a fleece on both faces, and it is bonded with unmodified thinset onto a substrate that already exists — cement board, mortar bed, even drywall outside the direct spray zone. It adds waterproofing to something else. On its own it carries no load and spans nothing.",
      "So the real question is never which is better. It is what is already on your walls and what the shower is being asked to do.",
      "On a gut where the studs are open, we reach for the board. There is no substrate to preserve, the wall is going up from nothing, and doing it in one product removes an entire failure mode: there is no membrane to bond, no seam to miss, no gap between substrate and waterproofing where a mistake can hide. Kerdi-Board also cuts with a utility knife and weighs a fraction of cement board, which matters more than it sounds when a sheet has to be carried up a staircase and held flat against a stud bay.",
      "Over an existing substrate that is sound, the membrane is the right answer. If a wall is already cement-boarded, flat and solidly fastened, tearing it off to replace it with foam board buys nothing — Kerdi bonded over the top gets you to the same waterproof plane for less material and less demolition.",
      "The photographs below are from a primary bath we finished in Noblesville this autumn, and they are worth looking at because this is the only stage of a bathroom where the waterproofing can be seen at all. Those are Kerdi-Board panels — the branding and the ANSI A118.10 marking are still legible on them — screwed to the studs with washered fasteners, with every seam, corner and screw head banded and sealed. There is no membrane over them because none is needed. The board is the waterproofing.",
      "Note the drain in the pan. It is a bonding flange drain, which ties the pan into the same waterproof plane as the walls rather than passing through the assembly beside it. That detail is worth understanding whichever product you use: a drain bonded to the waterproofing gives water one continuous surface from the wall to the drain body, and a drain that merely passes through gives it a seam to find.",
      "Niches and benches are where Kerdi-Board earns its keep regardless of what the walls are. A niche is a hole deliberately cut into a wet wall, and a bench is a horizontal surface inside a shower — the two places a shower is most likely to leak. Foam board can be cut, stacked and shaped into both without introducing anything that can rot, and preformed Kerdi-Board niches and benches exist for exactly that reason.",
      "Then there is Ditra, which is the third product in the confusion and the one with a firm answer: it does not go on a shower wall. Ditra is an uncoupling membrane for floors. Its job is to let a tile assembly and the slab or subfloor beneath it move independently so the tile does not crack when the structure shifts, and it waterproofs as a secondary benefit. On a bathroom floor outside the shower it is exactly right. Inside the shower, on a wall, it is the wrong tool with the right brand on it.",
      "Both of the Noblesville primary baths we finished this autumn used Kerdi-Board through the wet area and Ditra under the floor tile beyond it — verified from the build photographs of each, not from the specification, because the two do not always agree. That pairing is the normal arrangement, not a special one.",
      "Cement board brands come up in the same searches — Durock, HardieBacker, PermaBase. For this decision they are interchangeable with one another and all sit on the same side of the line: they are water-resistant substrates that need a waterproofing layer over them. Cement board does not absorb water the way drywall does, which is why it is often described as waterproof, but water passes through it to the framing behind. That distinction is the whole argument, and we covered it at length in our Kerdi board versus cement board comparison.",
      "The warranty is the practical reason to care about getting the combination right. Schluter's 25-year coverage applies to the assembly, not to one product in isolation, which means the membrane or board, the band at the seams, the corners and the drain all have to be Schluter components installed to Schluter's instructions. Mixing a Kerdi wall with a non-Schluter drain is the most common way a homeowner ends up with a shower that is perfectly well built and not actually covered.",
      "If you are specifying a shower in Fishers, Carmel, Noblesville, Westfield or Zionsville and are not sure which assembly you are being quoted, the question worth asking your contractor is simply this: what is the waterproofing layer, and is the drain part of it? A contractor who builds these every week will answer in one sentence. Every HomeStar estimate is walked in person, and the waterproofing assembly is specified in writing before anything is ordered.",
    ],
    images: [
      { src:"/images/kerdi-board-shower-assembly.jpg", alt:"Schluter Kerdi-Board shower walls with a framed recessed niche and sloped pan before tiling, Noblesville Indiana", caption:"The same shower before any tile went on. Kerdi-Board on every wall, a niche framed straight into it, and a sloped pan with a bonding flange drain at the centre." },
      { src:"/images/kerdi-board-seams-fasteners.jpg", alt:"Close-up of Schluter Kerdi-Board branding, washered fasteners and sealed seams in a shower under construction", caption:"Why we can tell you it is board rather than membrane: the Schluter-Kerdi-Board marking and the ANSI A118.10 reference are printed on the panel. Every fastener has a washer and every seam and screw head is sealed \u2014 the panel joints are the only route water has to the framing." },
      { src:"/images/kerdi-board-niche-and-pan.jpg", alt:"Kerdi-Board shower with hex mosaic pan laid and tile levelling clips still in place, Noblesville Indiana", caption:"A few days later. The pan is tiled and the levelling clips are still in, but the walls are still bare board \u2014 the last moment the waterproofing is visible before it disappears for twenty-five years." },
    ],
    faq: [
      {q:"Is Kerdi-Board the same as Kerdi membrane?",a:"No. Kerdi-Board is a rigid foam panel that serves as the wall substrate and is waterproof in itself, so it replaces cement board. Kerdi membrane is a thin sheet bonded with thinset over a substrate that already exists. The board is substrate and waterproofing together; the membrane is waterproofing added to a separate substrate."},
      {q:"Do I need Kerdi membrane over Kerdi-Board?",a:"No, and doing it adds cost without adding protection. Kerdi-Board is already waterproof through its thickness. What it does need is Kerdi-Band at the seams, in the corners and at any fastener penetration, because the panel joints are the only places water can reach the framing."},
      {q:"Can I use Ditra on shower walls?",a:"No. Ditra is an uncoupling membrane designed for floors, where its job is to let the tile and the subfloor move independently so the tile does not crack. It is the right product for the bathroom floor outside the shower and the wrong one for a shower wall. Use Kerdi or Kerdi-Board in the wet area."},
      {q:"Kerdi-Board vs Durock: which should I use?",a:"Durock is a cement board, so this is the same comparison as Kerdi-Board versus cement board generally. Durock is a water-resistant substrate that still needs a waterproofing layer over it; Kerdi-Board is waterproof on its own. Durock plus a bonded Kerdi membrane and Kerdi-Board are both complete, warrantable assemblies. Durock with nothing over it is not."},
      {q:"Is Kerdi-Board worth the extra cost over cement board?",a:"On a gut, usually yes, because you are comparing one product against two. Cement board needs a waterproofing layer bonded over it, so the honest comparison is Kerdi-Board against cement board plus membrane plus the labour to install it. Over a sound existing cement board wall the maths changes and bonding Kerdi over what is already there is normally the better value."},
      {q:"Does the drain have to be Schluter too?",a:"For the 25-year manufacturer warranty, yes. The coverage applies to the assembly rather than to any single product, so the membrane or board, the seam band, the corners and the drain all need to be Schluter components installed to Schluter's instructions. A bonding flange drain also ties the pan into the same waterproof plane as the walls, which is better construction regardless of the paperwork."},
    ]},
  /* NOTE: author is normally derived from this array's index parity (even = Eric, odd = Robb).
     Inserting a post at the top would therefore flip the byline on every existing post, so posts
     added at the front carry an explicit `author` and BlogPostPage honours it when present. */
  { slug:"designer-vs-design-build-vs-general-contractor", title:"Designer vs. Design-Build vs. General Contractor: Which Do You Need for Your Fishers Remodel?", date: "Aug 6, 2026", read: "9 min", cat: "General", author:"robb-rice", excerpt: "Three different ways to get a remodel designed and built, and they are not interchangeable. A Hamilton County contractor's plain comparison of hiring an interior designer, a design-build firm, or a general contractor — including which one fits which project, and what each actually costs you in coordination.",
    quickAnswer: "Hire an interior designer when the design itself is the hard part and you want specialist talent plus an independent check on the builder. Hire a design-build firm when you want one contract and one company accountable for both design and construction. Hire a general contractor directly when you already know what you want built, or you already have a designer and need someone to build their drawings faithfully. For most Fishers and Hamilton County remodels the practical question is not which is best in the abstract — it is whether your project's difficulty sits in the design or in the construction. Kitchens and whole-home renovations usually need real design input; a single bathroom in its existing footprint usually does not.",
    faq: [
      {q:"What is the difference between design-build and a general contractor?",a:"A design-build firm both designs and builds under one contract, so there is no coordination gap between designer and builder and one company is accountable for the whole outcome. A general contractor builds — either to drawings you or your designer provide, or to a design they produce in-house. The practical difference is where the design talent sits and how many contracts you hold. HomeStar operates both ways: we design in-house with 3D renderings when a homeowner wants a single contract, and we build to an outside designer's drawings when one is already engaged."},
      {q:"Do I need an interior designer for a remodel?",a:"It depends on where the difficulty is. If the project is a single bathroom staying in its existing footprint, a good contractor with 3D renderings can usually get you there. If it is a kitchen, a whole floor, or anything where layout, lighting, materials and millwork all have to resolve together, a designer earns their fee — that is genuinely specialist work. The honest test: if you can describe what you want and picture the finished room, you may not need one. If you cannot, you probably do."},
      {q:"Is design-build cheaper than hiring a designer and contractor separately?",a:"Usually somewhat, because you are paying one company rather than two and there is no coordination overhead. But cheaper is not automatically better value. A separate designer gives you specialist design talent and an independent set of eyes reviewing the builder's work — which on a large project can be worth more than the fee difference. On a smaller, well-understood scope, design-build is normally the more efficient choice."},
      {q:"Can a general contractor work with my interior designer?",a:"Yes, and good ones do it routinely. HomeStar has completed four projects with Dovetail Group, including a luxury basement in Westfield where we were brought in as one of their preferred contractors. Be wary of a contractor who resists working alongside a designer — it usually signals they intend to substitute their own preferences for the design you paid for."},
      {q:"Who should I hire first, the designer or the contractor?",a:"Engage both earlier than feels necessary. If the designer comes first, bring the builder in before the drawings are final so structural and mechanical problems surface while they are still cheap to solve on paper. If the contractor comes first, they can tell you honestly whether your scope needs a designer at all. The expensive pattern is a fully finished design that no builder has ever reviewed."},
    ],
    body: [
      "There are three common ways to get a remodel designed and built, and homeowners are often sold whichever one the company they called happens to be. They are not interchangeable, and the right answer depends less on your budget than on where the difficulty in your project actually sits.",
      "Here is the short version. Hire an **interior designer** when the design is the hard part and you want specialist talent plus an independent set of eyes on the builder. Hire a **design-build firm** when you want one contract and one company accountable for everything. Hire a **general contractor** directly when you already know what you want built, or you already have a designer and need someone to build their drawings faithfully.",
      "Option 1 — Interior designer plus a separate general contractor. You engage a designer for layout, finishes, fixtures and the overall vision; they produce drawings and a material schedule; a contractor prices and builds it. You hold two relationships. The upside is real: you get specialist design talent, and you get an independent professional reviewing the construction who is not the person doing it. On a large or design-driven project that second set of eyes is worth a great deal. The downside is coordination — someone has to make sure the builder is reading the drawings the way the designer intended, and that someone is often you unless the contractor takes it seriously.",
      "This is the model behind our work with Dovetail Group, one of the premier interior design firms in the Indianapolis area. On our Westfield luxury basement project, the homeowners engaged Dovetail to develop the vision and brought HomeStar in as one of Dovetail's preferred contractors to execute it. The result was a 14-foot stained red oak mantle over an electric fireplace, a custom bar with kegerator and porcelain brick backsplash, tongue-and-groove ceilings with faux beam wraps, plus theater, gym and lounge zones — roughly a $150,000 build. Dovetail owned the vision. We owned the execution, including all electrical by our licensed electrician and all bar plumbing by our licensed plumber. That division of labor is the whole point of this model when it works.",
      "Option 2 — Design-build. One company designs and builds. There is a single contract, no gap between the drawings and the crew, and one party accountable when something goes wrong — which removes the most common failure mode of the separate model, where designer and builder each blame the other. It is typically somewhat less expensive because you are not paying two firms and there is no coordination overhead. The tradeoff is that your design is only as good as that firm's in-house design capability, and you lose the independent check. If the builder's designer says a detail is fine, there is nobody with standing to disagree.",
      "Option 3 — General contractor directly. You skip formal design entirely, or rely on the contractor's in-house renderings. This is the right call more often than the industry admits. A single bathroom staying in its existing footprint, a basement finish with a straightforward program, a flooring and paint refresh across a main level — these are construction problems, not design problems. Paying a design fee to relocate nothing does not improve the result. At HomeStar every project gets 3D renderings before demolition regardless, so you still see the space before it is built.",
      "How to actually decide. Ask where the difficulty is. If you can describe the finished room and picture it, your difficulty is construction — hire a builder. If layout, lighting, materials and millwork all have to resolve together and you cannot picture it, your difficulty is design — get a designer involved, either separately or through a design-build firm. Scope is the second filter: single room in its existing footprint leans contractor; kitchen, whole floor, or structural changes lean toward real design input.",
      "The Hamilton County context matters here. A great deal of housing in Fishers, Westfield and McCordsville was built in the 1990s and 2000s to a builder's spec — the layouts are competent and the finishes are generic. That profile often needs less design help than owners expect, because the bones are sound and the work is elevation rather than reinvention. Older stock around downtown Noblesville, Zionsville village and Pendleton is the opposite: character homes where a designer earns their fee resolving how new work relates to what is already there. Carmel sits at the top end, where multi-room scopes and premium finishes make design input close to standard.",
      "Who is responsible when something goes wrong. This is the question nobody asks until it matters. The designer is responsible for design intent — layout, selections, aesthetics. The contractor is responsible for means, methods, code compliance and workmanship. If a drawing specifies something unbuildable, out of code, or in conflict with what is actually behind the wall, the contractor's job is to flag it before building it — not to build it and bill for the fix afterward. Ask any contractor you are interviewing how they handle a drawing conflict. The good answer involves raising it in writing during pre-construction. The bad answer is a shrug.",
      "One thing that does not change across all three models: the work behind the finishes. Whichever route you choose, a designer's tile selection only looks right in ten years if the waterproofing beneath it was built correctly. Every bathroom we build uses the complete Schluter system — Ditra for floors, Kerdi for walls — with a 25-year manufacturer's warranty, and all plumbing and electrical is performed by licensed tradespeople on our own payroll rather than subcontracted out. That is true whether the design came from Dovetail, from another firm, or from our own renderings.",
      "If you already have a designer or architect, here is exactly how we work with them — our process, how we handle drawings and material schedules, and the three completed Dovetail Group projects behind it: read Working With Your Designer or Architect. If you are still deciding, call (317) 279-4798 and describe the project. We will tell you honestly whether you need a designer, and if you do, we can point you toward one.",
    ]},
  { slug:"kitchen-remodel-cost-hamilton-county-2026", title: "How Much Does a Kitchen Remodel Cost in Hamilton County? (2026 Real Numbers)", date: "Aug 5, 2026", read: "9 min", cat: "Kitchen", author:"eric-farr", excerpt: "Real 2026 kitchen remodel costs for Fishers, Carmel, Westfield, and Noblesville — why our floor is $40,000, what $50K–$100K actually buys, and where premium custom kitchens land. Honest numbers from a local licensed general contractor.",
    body: [
      "Search \"kitchen remodel cost\" and you'll get national averages that range from $12,000 to $150,000 — a spread so wide it's useless for planning. Worse, the low end of those numbers describes something most Hamilton County homeowners would never actually accept: a partial job, done without permits, with the licensed trades skipped. Here are the real numbers we quote in Fishers, Carmel, Westfield, and Noblesville in 2026.",
      "The short answer: kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. Our minimum kitchen project is $40,000, and it's worth explaining why that floor exists before breaking down the tiers.",
      "Why our minimum is $40,000. A kitchen is the most plumbing- and electrical-heavy room in a house. Even a modest remodel touches water supply and drainage, a gas line if you cook with gas, dedicated appliance circuits, under-cabinet lighting, and often the range hood venting. That work requires licensed trades, permits, and inspections — none of which are optional and none of which are cosmetic. The sub-$20,000 figures you see quoted are almost always for cabinet refacing performed without permits, or for jobs where the plumbing and electrical are handled by general laborers instead of licensed professionals. That's not a cheaper version of the same product; it's a different product, and it isn't one we'll put our warranty behind.",
      "Tier 1 — Cosmetic / Basic: $40,000 to $50,000. The existing footprint stays where it is. You get new countertops, either cabinet refacing or new stock-to-semi-custom cabinetry, updated hardware, new backsplash tile, a new sink and faucet, and a refreshed lighting package. Plumbing and electrical are still performed by our licensed plumbers and licensed electricians, and the job is still permitted and inspected. This tier makes sense when your layout genuinely works and it's the surfaces that have aged out.",
      "Tier 2 — Mid-Range / Full: $50,000 to $100,000. This is where most Hamilton County kitchens land. It's a full gut: new cabinetry, quartz or natural-stone countertops, new flooring, backsplash, a designed lighting plan with recessed cans, under-cabinet LEDs, and island pendants — plus layout changes. Adding an island, relocating the sink, moving the range, and reworking appliance runs all live in this tier. If you're taking down the wall between the kitchen and the living room, that's usually here too.",
      "Tier 3 — Premium Full: $100,000+. Full custom cabinetry built for your specific space, premium stone with waterfall edges, integrated high-end appliances, designer lighting, structural changes, and finish carpentry throughout. In practice, kitchens at this level are rarely standalone — they're the anchor of a larger renovation where the hearth room, butler's pantry, and mudroom are rebuilt in the same phase. This tier is common in Carmel, Zionsville's Holliday Farms and Promontory, and Westfield's Chatham Hills.",
      "What actually moves your project between tiers. Five things: whether the layout changes (keeping plumbing and electrical where they are is the single biggest saver), cabinetry grade (stock versus semi-custom versus full custom is often a $20,000+ swing on its own), countertop material and edge detail, whether a wall comes down and whether it's load-bearing, and how far the finishes travel into connected rooms. That last one surprises people. Once the kitchen opens into the family room, the flooring, trim, paint, and lighting usually need to carry across both — and that's a multi-room scope, not a kitchen scope.",
      "Permits in Hamilton County. Kitchen remodels involving plumbing, electrical, or structural changes require permits in Fishers, Carmel, Noblesville, Westfield, Zionsville, and the surrounding municipalities. Permit costs typically total $200 to $500. HomeStar pulls the permits, schedules the inspections, and pays for required permits as part of your project.",
      "How long it takes. A Cosmetic/Basic remodel takes 4 to 6 weeks. A Mid-Range/Full gut with layout changes takes 8 to 10 weeks. A Premium Full custom kitchen takes 10 to 12+ weeks. The thing that delays kitchens is almost never the construction — it's cabinetry lead times, which commonly run 6 to 10 weeks. This is why we finalize your design and place the cabinet order early rather than starting demo and figuring it out as we go.",
      "Why the contractor type matters on a kitchen. A kitchen specialist is genuinely good at cabinets and countertops inside an existing footprint. But the moment your project involves moving a drain, adding circuits, or removing a wall, a specialist has to subcontract out the highest-risk parts of the job — and you end up coordinating several companies with several schedules and no single party accountable when they collide. HomeStar is a licensed general contractor with licensed plumbers and licensed electricians on staff. Structural, mechanical, electrical, cabinetry, tile, and finish work all sit with one company, under one schedule, with one warranty.",
      "Ready for a real number on your kitchen? Every kitchen is different, and the only way to get an accurate figure is to walk the space. Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We remodel kitchens in Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"kitchen-remodel-permits-hamilton-county", title: "Kitchen Remodel Permits in Hamilton County: What's Required, What It Costs, and What Gets Inspected", date: "Aug 5, 2026", read: "7 min", cat: "Kitchen", author:"robb-rice", excerpt: "Do you need a permit to remodel your kitchen in Fishers or Carmel? Almost certainly yes. Here's exactly what triggers a permit, what inspections you'll face, what it costs, and why unpermitted kitchen work causes real problems at resale.",
    body: [
      "Homeowners ask us this constantly: \"It's just a kitchen — do I really need a permit?\" In Hamilton County, the answer is almost always yes, and the reason is simple. Permits aren't triggered by the room. They're triggered by the work, and kitchens involve more permit-triggering work than almost any other room in the house.",
      "What triggers a kitchen permit. Any plumbing change — moving a sink, adding an island with a bar sink, relocating a dishwasher drain, or altering supply lines. Any electrical change — adding dedicated appliance circuits, new recessed lighting, under-cabinet LEDs, or relocating outlets to meet current code for counter spacing. Any structural change — removing or altering a wall, adding a header or beam, or modifying floor framing. Any gas line work. And any mechanical change, including range hood venting to the exterior.",
      "That list covers essentially every kitchen remodel above a pure cabinet-door swap. If you're changing your layout at all, you're in permit territory in Fishers, Carmel, Noblesville, Westfield, and Zionsville.",
      "What it costs. Permit costs for a kitchen remodel in Hamilton County typically total $200 to $500 depending on the municipality and the scope of trades involved. That's a small number relative to the project — and relative to what unpermitted work costs you later. HomeStar handles the entire permitting process and pays for required permits as part of your project. You don't deal with the municipal office.",
      "What actually gets inspected. Expect inspections at rough-in and at final. Rough-in inspection happens after demolition and framing, once plumbing and electrical are run but before drywall closes the walls — this is the one that matters, because an inspector can't verify what he can't see. Final inspection happens after fixtures, outlets, and appliances are installed and everything is operational. If you removed a load-bearing wall, there's typically a structural or framing inspection as well, and the beam sizing needs to be documented.",
      "The sequencing point most homeowners miss. Rough-in inspection sits directly between your trades and your drywall. If your plumber and electrician are subcontractors on different schedules, a failed or delayed rough-in stalls the entire project — drywall can't start, which means tile can't start, which means cabinets can't set. This is one of the most common reasons kitchen remodels blow past their timeline. Because our licensed plumbers and licensed electricians are in-house employees, we control that sequence rather than negotiating it.",
      "Why unpermitted kitchen work is a genuinely expensive mistake. Three reasons. First, resale: unpermitted work shows up in disclosure and inspection, and buyers routinely demand price reductions or retroactive permitting, which can mean opening finished walls. Second, insurance: if an unpermitted electrical or plumbing failure causes damage, your carrier may have grounds to dispute the claim. Third, safety — kitchen circuits carry serious load, and the code requirements around counter-space receptacles, GFCI protection, and dedicated appliance circuits exist because kitchen electrical failures cause fires.",
      "The retroactive permit trap. Homeowners sometimes assume they can permit after the fact if it ever becomes an issue. Sometimes you can — but the inspector will require visual verification of the concealed work, which means removing drywall, backsplash tile, and occasionally cabinetry to expose what's behind it. You end up paying to demolish and rebuild finishes you already paid for once.",
      "How HomeStar handles it. We pull all required permits before work begins, schedule and meet every inspection, and provide the documentation at closeout so you have a clean paper trail for resale. Permits are included in your project — not a line item surprise. Call (317) 279-4798 or request a free estimate at thehomestarservice.com. We remodel kitchens throughout Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"kitchen-remodel-roi-fishers-carmel", title: "Is a Kitchen Remodel Worth It in Fishers & Carmel? The 2026 ROI Breakdown", date: "Aug 5, 2026", read: "8 min", cat: "Kitchen", author:"eric-farr", excerpt: "Kitchen remodels recoup 60–75% at resale — but in Fishers and Carmel the resale number isn't the whole story. Here's the real ROI math, which upgrades actually pay, and why an open kitchen is often what decides how fast a home sells.",
    body: [
      "A kitchen remodel is usually the largest single-room investment a homeowner makes, so the question comes up early and honestly: am I going to get this money back? Here's the straight answer for Fishers, Carmel, and the rest of Hamilton County in 2026 — including the part most ROI articles leave out.",
      "The headline number. Mid-range kitchen remodels typically recoup 60 to 75% of their cost at resale. On a $70,000 kitchen, that's roughly $42,000 to $52,500 returned in home value. That is a real return, but it's lower than a basement finish (70–75%) and lower than a well-executed bathroom. If pure resale arithmetic were the only consideration, the kitchen wouldn't top the list.",
      "Why the resale percentage understates a kitchen. Two reasons. First, the kitchen is the room that determines whether a buyer takes a house seriously at all. A dated kitchen doesn't just cost you a percentage at negotiation — it filters out buyers before they make an offer, which shows up as days-on-market rather than as price. In competitive Hamilton County neighborhoods, a home that sells in two weeks versus two months is a materially different financial outcome even at the same price. Second, unlike a basement, you use your kitchen several times a day, every day, for as long as you own the house. Consumption value is real value.",
      "What actually pays in Fishers and Carmel. In our experience across Hamilton County homes, four things carry the return. Cabinetry — the single most visible element, and the one buyers judge quality by. Countertops — quartz has become the expected standard here, and laminate reads as immediately dated. Lighting — a designed plan with recessed cans, under-cabinet LEDs, and island pendants transforms perceived quality at a comparatively low cost. And layout, specifically opening the kitchen to adjacent living space.",
      "The open-kitchen effect. This is the highest-leverage change available in most Fishers and Carmel homes. A large share of housing stock here was built in the 1990s and 2000s with the kitchen walled off from the family room — a layout that no longer matches how families actually live. Removing that wall doesn't just add perceived square footage; it changes the entire main floor from a series of rooms into a space. Buyers respond to it more strongly than to any single finish upgrade. It's also the change a cabinet-and-countertop specialist can't perform, because it's structural, mechanical, electrical, and multi-room finish work.",
      "What doesn't pay as well. Hyper-personalized finishes — bold colored cabinetry, unusual tile, highly specific hardware — read as taste rather than quality and often need to be undone by the next owner. Very high-end appliance packages generally don't return their premium at resale in this market, though they may absolutely be worth it to you as a cook. And over-improving relative to your neighborhood is a real risk: a $150,000 kitchen in a $450,000 home won't find that value at closing.",
      "The remodel-versus-move math. This is where kitchens win outright in 2026. Moving costs 8 to 10% of your home's value in transaction costs alone — agent commissions, closing costs, moving expenses — before you've bought anything better. On a $600,000 Fishers home, that's $48,000 to $60,000 spent to change addresses. A $70,000 kitchen remodel that fixes the actual thing you dislike about your house, in the school district you already chose, is frequently the better financial decision, not just the more convenient one.",
      "Timing your remodel around a sale. If you're remodeling specifically to sell, do it 6 to 12 months before listing and keep the finish selections broadly appealing — white or neutral cabinetry, quartz counters, warm neutral flooring. If you're remodeling to live in the home for another 5+ years, build the kitchen you actually want; you'll capture the consumption value for years and the market will have moved on to a new set of expectations by the time you sell anyway.",
      "The quality variable. ROI assumes the work holds up. A kitchen with failing grout, cabinet doors that sag out of alignment, or electrical that wasn't permitted returns far less than the percentages above — and shows up badly in a buyer's inspection. Every HomeStar kitchen includes licensed plumbing and electrical, full permitting and inspections, 3D design renderings before demolition, and our 1-year workmanship warranty.",
      "Want to know what your specific kitchen would cost and return? Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"kitchen-design-ideas-hamilton-county-2026", title: "18 Kitchen Design Ideas for Hamilton County Homes (2026)", date: "Aug 5, 2026", read: "8 min", cat: "Kitchen", author:"robb-rice", excerpt: "What Fishers, Carmel, Westfield, and Zionsville homeowners are actually choosing in 2026 — layouts, cabinetry, countertops, lighting, and storage ideas, with honest notes on what each one costs to execute and what it's worth.",
    body: [
      "These are the kitchen design directions we're actually building in Hamilton County homes in 2026 — not trend-forecast filler, but the choices Fishers, Carmel, Westfield, and Zionsville homeowners are making when they sit down with us and a 3D rendering. We've noted which tier each idea typically belongs to so you can place it against a budget.",
      "1. Open the kitchen to the living space. Still the highest-impact change available in most Hamilton County homes. Removing the wall between kitchen and family room reshapes the entire main floor. Requires structural evaluation, likely a beam, and rerouting anything living inside that wall. Mid-Range/Full tier and up.",
      "2. The oversized island. Islands have grown — long enough to seat four, deep enough to prep on one side while people sit at the other. This is the piece that turns a kitchen into the room everyone occupies. Adding one with a sink or dishwasher means drain and supply relocation plus dedicated circuits.",
      "3. Two-tone cabinetry. Perimeter in white or a warm off-white, island in a contrasting deep navy, forest green, or natural wood. Delivers custom character without the cost of full custom throughout, which is why it's become the default request in mid-range projects.",
      "4. Warm wood is back. After a decade of cool grays, stained white oak and walnut are dominant in 2026 — as islands, open shelving, range hood surrounds, and beam wraps. Gray-toned kitchens are aging fastest of anything we see.",
      "5. Quartz counters with a waterfall island edge. Quartz remains the default for its non-porous, no-sealing practicality. The waterfall edge — stone running down the island's sides to the floor — is the single detail that reads most clearly as premium. It costs more in material and fabrication than most people expect.",
      "6. Full-height backsplash behind the range. Running the counter material or a statement tile all the way to the underside of the upper cabinets or hood, rather than stopping at a 4-inch strip. Modest cost, disproportionate visual return.",
      "7. The designed lighting plan. Not one ceiling fixture — three layers: recessed cans for ambient light, under-cabinet LEDs for task light on the counters, and pendants over the island. This is consistently the cheapest change with the largest effect on how finished a kitchen feels, and it requires licensed electrical work.",
      "8. Integrated and panel-front appliances. Refrigerators and dishwashers wearing cabinet fronts so the run of cabinetry reads unbroken. Premium tier, and it demands precise cabinetry — the tolerances are unforgiving.",
      "9. The working pantry. Not a closet with wire shelves — a walk-in or built-in pantry with real counter depth, outlets, and storage for the small appliances that otherwise colonize your counters. Frequently the most-appreciated item in the finished kitchen.",
      "10. Drawers instead of lower cabinets. Deep, full-extension drawers for pots and pans rather than doors you have to crouch and reach into. A cabinetry-spec decision more than a design one, and homeowners never regret it.",
      "11. Hidden charging and appliance garages. Outlets and charging inside a cabinet or drawer, with an appliance garage for the coffee setup and toaster. Keeps counters clear, which is what makes a kitchen photograph and feel expensive.",
      "12. Statement range hoods. Plaster, wood-wrapped, or metal hoods as the kitchen's focal point in place of a stainless box under a cabinet. Requires proper exterior venting — a mechanical and sometimes structural consideration, not just a finish choice.",
      "13. Mixed metals, done deliberately. Matte black or aged brass hardware against stainless appliances, with the faucet and pendants tying the two together. Works when it's intentional; looks accidental when it isn't.",
      "14. Larger-format floor tile and continuous flooring. When a kitchen opens into adjacent rooms, running one flooring material continuously through all of them is what makes the space read as one room. Budget for the connected rooms, not just the kitchen footprint.",
      "15. Beverage and coffee zones. A dedicated run with a beverage fridge, open shelving, and counter space set away from the main cooking path so morning traffic stops colliding with whoever is making breakfast.",
      "16. Banquette and built-in seating. In homes where a formal dining room goes unused, built-in bench seating along a window wall converts wasted square footage into the spot the family actually eats. Finish carpentry work.",
      "17. Under-cabinet and toe-kick accent lighting. Low-level lighting that makes the kitchen usable at night without the overheads. Inexpensive during a remodel when the walls are already open; expensive to retrofit later.",
      "18. Designing the kitchen with the rooms it touches. The most consistent thing we see in successful 2026 Hamilton County kitchens: the kitchen wasn't designed in isolation. Cabinet color relates to the trim in the adjoining room, flooring runs continuously, and the lighting plan covers both spaces. This is also the argument for using a general contractor rather than a kitchen specialist — someone has to own the scope on both sides of the opening.",
      "Every HomeStar kitchen starts with 3D renderings so you can see these decisions before demolition rather than guessing from samples. Licensed plumbers and licensed electricians are in-house, permits and inspections are handled, and the work carries our 1-year workmanship warranty. Call (317) 279-4798 or request a free estimate at thehomestarservice.com. Serving Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"basement-finishing-cost-hamilton-county", title: "How Much Does It Cost to Finish a Basement in Hamilton County? (2026 Real Numbers)", date: "Jun 25, 2026", read: "9 min", cat: "Basement", author:"eric-farr", excerpt: "Real basement finishing costs for Fishers, Carmel, Westfield, and Noblesville — broken down by tier, per square foot, add-ons, permits, and ROI. Honest numbers from a local licensed contractor.",
    body: [
      "If you've searched \"how much does it cost to finish a basement\" you've probably found wildly different answers — everything from $20,000 to $200,000. That's because basement finishing costs depend entirely on size, layout, and finish level. As a licensed contractor that finishes basements across Hamilton County every month, here are the real, current numbers for 2026.",
      "The short answer: basement finishing in Hamilton County typically costs $45,000 to $200,000+, with most homeowners investing between $55,000 and $95,000 for a fully finished lower level. Below, we break that down by tier so you can see exactly where your project would land.",
      "Tier 1 — Essential Finish: $45,000 to $65,000. This is an open-concept living space with LVP flooring, drywall, recessed lighting, paint, and egress compliance — no bathroom or bar. It works out to roughly $55 to $75 per square foot. This tier is ideal for a family room, play area, or simple bonus space. It's the most budget-friendly way to add finished square footage, but at HomeStar this still includes licensed electrical, proper moisture management, and full permitting.",
      "Tier 2 — Premium Finish: $65,000 to $95,000. This is the most popular tier for Hamilton County families. It includes multiple defined rooms plus a full bathroom, custom built-ins, an upgraded lighting package, and a wet bar rough-in. Expect about $75 to $110 per square foot. This is the level where your basement becomes a true extension of your home — a guest suite, a home office, a gym, or a combination.",
      "Tier 3 — Luxury Custom: $95,000 to $200,000+. This is a full custom build. Our Westfield Masterpiece project came in around $150,000 and included a full custom bar with a kegerator and porcelain brick backsplash, a 14-foot stained red oak mantle above an electric fireplace, tongue-and-groove wood ceilings, a home theater area, a dedicated gym, \"chairs and squares\" wainscoting, and designer finishes throughout — designed in partnership with Dovetail Group. Luxury custom basements run roughly $110 to $175 per square foot.",
      "Common add-on costs. Many homeowners add features beyond the base build. Here's what they typically cost in Hamilton County: a full bathroom (Schluter waterproofed) runs $18,000 to $30,000; a wet bar or kitchenette runs $12,000 to $28,000; an egress window to make a legal bedroom runs $4,000 to $7,000; a home theater build-out runs $10,000 to $25,000; and a custom fireplace with a mantle feature runs $6,000 to $15,000.",
      "What drives the cost up or down? Five main factors: square footage (larger basements need more materials and labor), the number of rooms (more walls, doors, and defined spaces add cost), plumbing and electrical (adding a bathroom or wet bar requires licensed trades and permits), finish level (LVP versus tile, basic versus designer lighting, stock versus custom built-ins), and structural needs (egress windows, ceiling height adjustments, or moisture remediation).",
      "Permit costs in Hamilton County. Finishing a basement requires permits in Fishers, Carmel, Noblesville, Westfield, Zionsville, and surrounding municipalities for framing, electrical, plumbing, and HVAC. Permit costs typically total $200 to $500. HomeStar handles the entire permitting and inspection process and pays for required permits as part of your project — you don't have to navigate the municipal office yourself.",
      "How long does it take? An essential finish takes 4 to 6 weeks. A premium finish with a bathroom and multiple rooms takes 6 to 10 weeks. A full luxury custom build-out takes 10 to 16+ weeks. We provide a detailed timeline before any work begins so you know exactly what to expect.",
      "Is it worth it? The ROI question. A finished basement in Hamilton County typically recoups 70 to 75% of its cost at resale while adding 600 to 1,500+ square feet of usable living space. Because the foundation and shell already exist, it's the lowest cost-per-square-foot way to add living space — far cheaper than a home addition. In competitive markets like Carmel, Fishers, and Westfield, a finished basement is often the feature that gets a home sold faster and at a higher price.",
      "Why the contractor you choose changes the price. The cheapest bid is rarely the best value in a basement. Low-cost contractors often use moisture-prone materials, subcontract the licensed trades to the lowest bidder, or skip proper waterproofing — which leads to mold, failed inspections, and expensive rework. At HomeStar, every basement includes design and 3D renderings, framing, licensed electrical, licensed plumbing, HVAC, flooring, permits, inspections, and final finishes — all handled in-house, backed by a 1-year workmanship warranty. Basement bathrooms use the Schluter waterproofing system with a 25-year manufacturer's warranty.",
      "Ready for a real number on your basement? Every home is different, so the best way to get an accurate figure is a free in-home consultation where we assess your space, discuss your vision, and provide a detailed estimate. Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We finish basements in Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"basement-finishing-permits-hamilton-county", title: "Basement Finishing Permits in Hamilton County: Costs, Timeline & What to Know", date: "Jun 22, 2026", read: "7 min", cat: "Basement", author:"robb-rice", excerpt: "Do you need a permit to finish your basement in Fishers or Carmel? Yes. Here's exactly what's required, what it costs, how long inspections take, and why skipping permits is a costly mistake.",
    body: [
      "One of the first questions homeowners ask us about finishing a basement is whether they really need a permit. The answer is yes — and understanding why protects your investment, your safety, and your home's resale value. Here's everything Hamilton County homeowners need to know about basement permits in 2026.",
      "Do you need a permit to finish a basement in Hamilton County? Yes. Finishing a basement requires permits in every Hamilton County municipality — Fishers, Carmel, Noblesville, Westfield, Zionsville, and the surrounding towns. Any project that adds framing, electrical wiring, plumbing, or HVAC modifications triggers permit requirements. Since finishing a basement involves all of these, a permit is non-negotiable.",
      "What permits are required? Most basement finishing projects need a building permit (for framing, walls, and egress) plus separate trade permits for electrical, plumbing, and HVAC work. If you're adding a bathroom or wet bar, the plumbing permit becomes especially important. Each permit corresponds to an inspection at the appropriate stage of the project.",
      "How much do basement permits cost? In Hamilton County, basement permits typically total $200 to $500 depending on the municipality and the scope of trade work involved. This is a small fraction of the overall project cost — and at HomeStar, we pay for required permits and handle the entire process as part of your project. You never have to visit a municipal office or fill out a permit application yourself.",
      "Why permits matter more than you think. Skipping permits to save a few hundred dollars is one of the most expensive mistakes a homeowner can make. Here's why: unpermitted work can fail to count as legal finished square footage when you sell, meaning you lose the resale value you paid for. Unpermitted electrical and plumbing can void your homeowner's insurance if a problem occurs. And if a future buyer's inspector discovers unpermitted work, you may be forced to tear out finished walls to expose the work for retroactive inspection — turning a $300 permit into a five-figure problem.",
      "The inspection process and timeline. Inspections happen at key stages: after rough-in (framing, electrical, and plumbing are in place but before drywall) and at final completion. The rough-in inspection is critical because it verifies that wiring, plumbing, and framing meet code before they're covered up. Scheduling inspections adds a few days to the timeline, which is why working with an experienced contractor who knows the local inspectors and process keeps your project moving smoothly.",
      "Egress requirements — the safety rule that's easy to miss. If your finished basement includes a bedroom, code requires an egress window or door — a legally sized opening that allows escape in an emergency and entry for first responders. Many homeowners don't realize a basement room can't be marketed or counted as a bedroom without proper egress. Adding an egress window runs $4,000 to $7,000, and we handle the structural cutting, well installation, and code compliance.",
      "Why HomeStar handles all of it. Permitting is one of the biggest reasons to hire a licensed full-service contractor rather than piecing the work together yourself. We pull the permits, schedule and meet the inspectors, and ensure every stage passes code. Our electrical work is done by licensed electricians and our plumbing by licensed plumbers — which means inspections pass the first time. When your basement is done, it's legal, safe, fully permitted finished square footage that adds real value to your home.",
      "Planning a basement project in Hamilton County? We handle design, permits, construction, and inspections from start to finish across Fishers, Carmel, Noblesville, Westfield, Zionsville, and surrounding areas. Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com."
    ]},
  { slug:"basement-finishing-roi-fishers-carmel", title: "Is Finishing a Basement Worth It in Fishers & Carmel? (ROI Breakdown)", date: "Jun 20, 2026", read: "8 min", cat: "Basement", author:"eric-farr", excerpt: "A finished basement returns 70–75% of its cost and adds 600–1,500+ sq ft. Here's the real ROI math for Fishers, Carmel, and Hamilton County homeowners — and why it beats moving or building an addition.",
    body: [
      "If you're weighing whether to finish your basement, the real question underneath is simple: will I get my money back? As a contractor finishing basements across Hamilton County, here's the honest ROI math for Fishers, Carmel, Westfield, and Noblesville homeowners in 2026 — including the factors most online calculators ignore.",
      "The headline number: 70–75% ROI. A finished basement in Hamilton County typically recoups 70 to 75% of its cost at resale. On a $70,000 premium finish, that's roughly $49,000 to $52,500 in added home value recovered directly. But the resale percentage alone undersells the real return, because it ignores the years of use you get out of the space before you ever sell.",
      "The square footage math is what makes it a winner. A finished basement adds 600 to 1,500+ square feet of usable living space. Because the foundation, walls, and roof already exist, you're paying only to finish the interior — which makes basement square footage dramatically cheaper than any other way to add space. A premium basement finish runs $75 to $110 per square foot. A home addition in Hamilton County runs $200 to $400+ per square foot once you factor in foundation, framing, roofing, and exterior work. The basement delivers the same usable space at a fraction of the cost.",
      "Basement vs. moving to a bigger home. Many Fishers and Carmel families consider finishing a basement specifically to avoid moving. The math strongly favors staying. Moving costs add up fast: realtor commissions (5–6% of your sale price), closing costs, moving expenses, and the higher mortgage on a larger home — often $40,000 to $60,000+ in transaction costs alone before you've gained a single square foot. A $70,000 basement finish gives you the extra space without uprooting your family, changing school districts, or paying a higher interest rate on a new mortgage.",
      "Why Hamilton County is a strong basement-ROI market. Carmel, Fishers, Westfield, and Zionsville consistently rank among Indiana's most desirable communities, with strong and rising home values. In competitive resale markets like these, a finished basement is frequently the feature that gets a home sold faster and at a higher price. Buyers comparing two similar homes will choose the one with the finished, move-in-ready lower level — and they'll pay for it.",
      "Which basement features add the most value? Not all finishes return equally. The highest-ROI additions are a full bathroom (which makes the basement function as true living space and supports a legal bedroom), an open-concept entertainment area (universally appealing to buyers), and a guest suite or flex room (valuable for multi-generational living and remote work). Ultra-custom features like a high-end home theater or elaborate bar add tremendous lifestyle value but return a smaller percentage at resale — so build those for your own enjoyment, not purely for ROI.",
      "The hidden ROI: years of use. Resale percentage misses the biggest return of all — the use you get from the space every single day. A finished basement that serves as your family's entertainment hub, home gym, guest suite, or home office for 5, 10, or 15 years before you sell delivers enormous value that never shows up in a resale calculation. You're not just adding home value; you're adding home.",
      "When a basement finish might not pay off. Honesty matters: a basement finish returns less if your home has unresolved moisture issues that aren't addressed first, if ceiling height is too low for comfortable living space, or if you dramatically over-improve relative to your neighborhood. A good contractor will tell you upfront whether your basement is a strong candidate — and HomeStar always assesses moisture and structure before recommending a finish.",
      "The bottom line for Hamilton County homeowners. A finished basement is one of the smartest investments you can make in your home: 70–75% recouped at resale, 600–1,500+ sq ft added at the lowest cost-per-square-foot of any home improvement, years of daily use, and a strong edge in a competitive resale market. For most Fishers and Carmel families, it beats both moving and building an addition.",
      "Want to know what your basement would cost and what it could return? Try our free Hamilton County basement cost calculator, or call HomeStar at (317) 279-4798 for a free in-home consultation. We finish basements across Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."
    ]},
  { slug:"basement-finishing-ideas-hamilton-county", title: "15 Basement Finishing Ideas for Hamilton County Homes (With Real Examples)", date: "Jun 18, 2026", read: "8 min", cat: "Basement", author:"robb-rice", excerpt: "From custom bars and home theaters to guest suites and gyms — real basement finishing ideas with examples from actual Fishers, Carmel, and Westfield projects. Get inspired, then get a cost estimate.",
    body: [
      "Staring at an unfinished basement and wondering what it could become? You're looking at the most flexible square footage in your home. As a contractor that finishes basements across Hamilton County, here are 15 ideas our Fishers, Carmel, and Westfield clients love most — with examples from real projects we've built.",
      "1. The custom entertainment bar. A full wet bar transforms a basement into the house everyone wants to gather in. Our Westfield Masterpiece featured a custom bar with a porcelain brick tile backsplash, a kegerator, a beverage fridge, and integrated LED shelving. A wet bar or kitchenette typically adds $12,000 to $28,000 and is one of the highest-impact features you can include.",
      "2. The home theater. Dedicated movie spaces with tiered seating, a projector or large display, and proper lighting control are a perennial favorite. A home theater build-out runs $10,000 to $25,000 depending on AV and seating. Even a simple media area with a large TV wall and comfortable lounge seating delivers most of the experience.",
      "3. The home gym. With remote and hybrid work here to stay, a basement gym saves time and membership fees. Durable flooring, good lighting, mirrors, and ventilation are the essentials. Our Westfield project included a dedicated fitness zone alongside the entertainment and theater areas.",
      "4. The guest suite. A bedroom with a full bathroom and closet turns your basement into comfortable space for visiting family or multi-generational living. To count as a legal bedroom, it needs an egress window ($4,000 to $7,000). A guest suite is also one of the highest-ROI basement features at resale.",
      "5. The home office. A quiet, finished basement office with natural light from egress windows, built-in shelving, and proper electrical for your setup is invaluable for remote workers. Many Hamilton County families combine an office with another use like a gym or guest space.",
      "6. The kids' play and teen hangout zone. Durable LVP flooring, fun finishes, built-in storage, and an open layout make basements ideal for growing families. As kids get older, the same space easily transitions into a teen hangout or game room.",
      "7. The statement fireplace wall. A custom fireplace with a stained wood mantle becomes the anchor of the whole space. Our Westfield project's crown jewel was a 14-foot stained red oak mantle above an electric fireplace. A custom fireplace and mantle feature runs $6,000 to $15,000.",
      "8. Tongue-and-groove wood ceilings. Instead of a basic drywall or drop ceiling, a tongue-and-groove wood ceiling adds warmth and architectural character that elevates the entire basement. Paired with stained faux beam wraps, it makes a finished basement feel like a designed living space, not an afterthought.",
      "9. The games room. Space for a pool table, ping-pong, shuffleboard, or arcade machines makes a basement the family's favorite destination. This pairs naturally with a bar and lounge area for the ultimate entertainment level.",
      "10. The wine room or beverage area. For Carmel and Zionsville homeowners who entertain, a dedicated wine display or beverage station with custom shelving and lighting adds a refined touch.",
      "11. Built-in lounge and reading nooks. Custom built-in seating, bookshelves, and cozy corners make a basement feel intentional and warm. \"Chairs and squares\" wainscoting and custom bulkheads, like those in our Westfield build, add the architectural detail that separates a custom finish from a basic one.",
      "12. The multi-zone open concept. Many of our favorite Hamilton County basements combine several uses in one open layout — a bar, a lounge around the fireplace, a games area, and a theater corner — all flowing together. This is exactly how we designed the Westfield Masterpiece.",
      "13. The flex/hobby room. A dedicated space for crafts, music, a home studio, or a workshop gives a hobby room that the main floor can't accommodate.",
      "14. The second laundry or mudroom. Practical but valuable — adding laundry or storage to a finished basement increases everyday function, especially for larger families.",
      "15. The full custom build. When you combine many of these ideas into one cohesive, designed space — like our ~$150,000 Westfield Masterpiece with its bar, theater, gym, fireplace, and lounge — you get a lower level that functions as an entire second home and becomes the showpiece of the house.",
      "Ready to turn your ideas into a real plan? Every great basement starts with a vision and a realistic budget. Try our free Hamilton County basement cost calculator to estimate your project, browse our basement project gallery for inspiration, or call HomeStar at (317) 279-4798 for a free in-home consultation. We finish basements across Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, and surrounding communities."
    ]},
  { slug:"bathroom-tile-failure-prevention", title: "Why Your Bathroom Tile Might Fail in 5 Years (And How to Prevent It)", date: "Mar 5, 2026", read: "7 min", cat: "Bathroom", author:"eric-farr", excerpt: "Most tile failures aren't about the tile — they're about what's underneath. Learn why the Schluter waterproofing system outperforms standard cement board and protects your remodel for decades.",
    body: [
      "Most homeowners spend weeks choosing the perfect tile for their bathroom remodel. They agonize over color, texture, pattern, and size. But here's what almost nobody talks about: what goes under that tile matters more than the tile itself.",
      "We've seen it too many times — a homeowner invests $20,000+ in a beautiful bathroom remodel, only to see cracked grout lines, loose tiles, and water damage show up within a few years. The tile gets blamed, but the tile was never the problem. The problem is what was — or wasn't — underneath it.",
      "Tile doesn't fail because it's bad tile. It fails because the substrate beneath it can't handle the conditions of a bathroom. Moisture is the enemy. Every shower sends moisture through grout lines and into whatever is behind the tile. If that material absorbs water — and standard cement board does — problems start developing that you can't see until they're serious.",
      "Houses move. Your home is constantly shifting — settling, expanding and contracting with temperature changes, responding to humidity. These micro-movements put stress on rigid materials. When the substrate can't flex, the grout and tile above it crack.",
      "At HomeStar, we exclusively use the complete Schluter System on every bathroom project. Ditra for floors, Kerdi for walls, and Schluter shower pans. It's 100% waterproof — not water-resistant, waterproof. The membrane creates a completely sealed barrier that prevents any moisture from reaching your subfloor or wall framing.",
      "It also absorbs movement. The Schluter system acts as an uncoupling layer between your tile and the substrate. When your house shifts, the membrane absorbs that movement instead of transferring it to your tile. This prevents cracked grout and loose tiles.",
      "Our tile installers are Schluter Pro Certified, which means your project is backed by a full 25-year manufacturer's warranty. If a contractor tells you they 'use Schluter' but can't show certification, the warranty may not apply. Always ask.",
      "Beyond tile work, every bathroom remodel involves plumbing and electrical. At HomeStar, all plumbing is done by licensed plumbers and all electrical by licensed electricians. This isn't always the case with other contractors.",
      "If you're planning a bathroom remodel in Hamilton County, ask your contractor: What substrate system are you using? Are your installers certified by the manufacturer? Are your plumbers and electricians licensed? The answers tell you everything about the quality you'll get.",
      "Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com."
    ]},
  { slug:"signs-bathroom-needs-remodel", title: "7 Signs Your Bathroom Needs a Remodel (and Which Ones Can't Wait)", date: "Feb 18, 2026", read: "8 min", cat: "Bathroom", author:"robb-rice", excerpt: "Failing grout, soft flooring, a foggy mirror that won't clear, a layout that fights you — here are seven signs Hamilton County, Indiana homeowners shouldn't ignore, and which ones point to hidden water damage you need to act on now.",
    quickAnswer: "The seven signs a bathroom needs remodeling are: failing grout or caulk, soft flooring or water damage, persistent moisture and mold, outdated fixtures and an awkward layout, a bathroom that no longer fits your household, embarrassment when guests visit, and a dated bathroom dragging down your home's value. Three of them involve water — soft flooring, ceiling stains, and recurring mold — and those are the ones that get more expensive every month you wait, because water damage spreads into subfloor and framing. The other four are comfort and value decisions you can plan around. A full bathroom remodel in Hamilton County, Indiana runs $15,000 to $50,000, with most homeowners investing $20,000 to $35,000.",
    faq: [
      {q:"What are the signs you need a bathroom remodel?",a:"The most common signs are failing or moldy grout and caulk, soft or spongy flooring, persistent moisture and foggy mirrors from poor ventilation, recurring mold, outdated fixtures, a layout that no longer works for your household, and a dated bathroom that hurts your home's resale value. Signs involving water — soft flooring, ceiling stains, and recurring mold — indicate active damage and should be addressed immediately."},
      {q:"Which bathroom problems can't wait?",a:"Anything involving water. Soft or spongy flooring near the toilet or tub means water has already reached the subfloor. Ceiling stains below an upstairs bathroom mean an active leak. Recurring mold that returns after cleaning means moisture is getting behind your surfaces. These conditions spread into subfloor and framing, so the repair scope and cost grow every month you delay. Outdated fixtures and awkward layouts, by contrast, can wait until you're ready."},
      {q:"How much does it cost to fix bathroom water damage?",a:"It depends entirely on how far it has spread, which is exactly why waiting is expensive. Caught at the surface, it may be addressed within a standard bathroom remodel. Once water reaches subfloor and framing, you are paying for structural repair before any of the remodel work begins. A full bathroom remodel in Hamilton County, Indiana runs $15,000 to $50,000, with most homeowners investing $20,000 to $35,000."},
      {q:"Is it worth remodeling an old bathroom?",a:"Yes, for two reasons. Buyers in Fishers, Carmel, Westfield, and Noblesville expect updated bathrooms, and a dated one is frequently the feature that costs you at negotiation or slows a sale. More immediately, a bathroom with failing waterproofing is not a cosmetic problem — it is an active source of damage. Remodeling replaces the failed waterproofing with a system that protects the house."},
      {q:"How do I know if my shower is leaking behind the tile?",a:"Common indicators are grout that keeps cracking or falling out in the same spot, loose or hollow-sounding tiles, a musty smell that persists after cleaning, staining on the ceiling or wall on the other side of the shower, and mold that returns within days of being removed. Any of these suggest water is getting past the tile to whatever is behind it. Standard cement board is water-resistant, not waterproof, and absorbs moisture over time — which is why we build every shower on the complete Schluter Kerdi system instead."},
    ],
    body: [
      "The most common signs a bathroom needs remodeling are failing grout and caulk, water damage or soft flooring, persistent moisture and mold from poor ventilation, dated fixtures and an awkward layout, and a space that no longer fits your household. Some of these are cosmetic and can wait. Others — anything involving water getting where it shouldn't — only get more expensive the longer you leave them. Here's how to read each sign, and which ones can't wait.",
      "Sometimes a bathroom remodel is a want, and sometimes it's a need. The tricky part is that the most expensive problems often hide behind the least dramatic symptoms — a small soft spot by the tub, a grout line that keeps cracking no matter how many times you re-caulk it. After hundreds of bathroom remodels across Hamilton County, we've learned that homeowners who act early spend far less than the ones who wait until water has already reached the subfloor.",
      "1. Cracked, Missing, or Moldy Grout and Caulk (act soon) — Grout and caulk are your shower's first line of defense, and they're also the first thing to fail. If grout is crumbling, cracking, or showing black spots, or the caulk at the tub and corners is pulling away, water is already finding a path behind the tile. Once it reaches the substrate and subfloor, a cosmetic problem becomes a structural one. Re-caulking buys a little time, but if the failure is widespread it usually points to a substrate that was never properly waterproofed — and re-tiling on a proper waterproofing system costs far less than repairing rotted framing later.",
      "2. Water Damage or Soft Spots (can't wait) — This is the single most urgent sign on the list. If the floor feels soft or spongy near the toilet or tub, if you see water stains on the ceiling below a second-floor bathroom, or if there's a musty smell that never fully goes away, water is actively getting where it shouldn't. This does not get better on its own, and every week it continues, the repair grows. A remodel is the opportunity to find the source, dry and rebuild the affected framing and subfloor, and re-waterproof the space so it never happens again.",
      "3. Persistent Moisture, Foggy Mirrors, and Mold (act soon) — If your mirror stays fogged for 20 minutes after a shower, paint is peeling, or mold keeps returning on the ceiling and around the trim, your ventilation isn't keeping up. Trapped humidity slowly degrades everything in the room — drywall, paint, fixtures, and the grout from sign #1. A correctly sized and properly vented exhaust fan is one of the least expensive upgrades in a bathroom, and it protects every other dollar you invest.",
      "4. Outdated Fixtures and an Awkward Layout (can usually wait) — Brass fixtures from the 1990s, a vanity that's too small, or a layout that wastes space aren't damaging your home — they're just making daily life harder and dating the room. This is the most flexible category: you can start with the highest-impact swaps (faucet, showerhead, lighting, mirror, and hardware) for a big visual change, or reconfigure the layout during a larger remodel to finally make the space work the way your household actually uses it.",
      "5. The Bathroom No Longer Fits Your Life (plan ahead) — Needs change. A growing family may need a second sink or a better tub; empty-nesters often want to convert a rarely-used tub into a large walk-in shower; and many Hamilton County homeowners planning to stay long-term are building in aging-in-place features now — curbless showers, comfort-height fixtures, and blocking for future grab bars. If your bathroom no longer matches how you live, that's a legitimate reason to remodel even when nothing is broken.",
      "6. You're Embarrassed When Guests Visit (your call) — This is honestly the most common reason homeowners first call us. If you find yourself apologizing for the bathroom or steering guests to a different one, that's your gut telling you it's time. Sometimes the fix is modest — a new vanity, fresh paint, updated lighting, and a mirror — and sometimes it grows from there once the walls are open.",
      "7. It's Dragging Down Your Home's Value (strategic) — Buyers in Fishers, Carmel, Westfield, and the rest of Hamilton County expect updated bathrooms, and a dated one becomes a negotiating point that costs you more at the closing table than the remodel would have. An updated bathroom is consistently one of the strongest returns in a home, and it's the kind of space that helps a listing stand out in a competitive market.",
      "How to tell a 'want' from a 'need': anything involving water — soft flooring, ceiling stains, failing waterproofing, recurring mold (signs #1, #2, and #3) — is a need, and the clock is running. Everything else (dated fixtures, layout, resale, or simply not loving the space) is real but flexible, so you can plan and budget on your own timeline.",
      "What does it cost to address these? A full bathroom remodel in Hamilton County typically runs $15,000 to $50,000, with most homeowners investing $20,000 to $35,000. Where you land depends on how many of these signs you're solving: a cosmetic refresh sits at the lower end, while fixing water damage and rebuilding a shower with proper waterproofing lands higher. The key takeaway is that catching a water problem at sign #1 or #2 keeps you near the lower end — ignoring it is exactly what pushes a project toward a full gut.",
      "Every HomeStar bathroom is built on the complete Schluter waterproofing system — Ditra for floors, Kerdi for walls — with all plumbing by licensed plumbers and all electrical by licensed electricians, backed by a 25-year waterproofing warranty and our 1-year workmanship warranty. That combination is what keeps the signs on this list from coming back a few years down the road.",
      "If any of these sound familiar — especially soft flooring or ceiling stains — HomeStar Services & Contracting offers free, no-obligation bathroom assessments across Fishers, Carmel, Westfield, Noblesville, Zionsville, and all of Hamilton County. Call (317) 279-4798 or request an estimate at thehomestarservice.com."
    ]},
  { slug:"kitchen-remodel-roi-indiana", title: "Kitchen Remodel ROI: What Actually Adds Value in Indiana", date: "Feb 4, 2026", read: "6 min", cat: "Kitchen", author:"eric-farr", excerpt: "Not all upgrades are equal. We break down which kitchen improvements deliver the best return for Hamilton County homeowners.",
    body: [
      "You want your kitchen to look amazing — but you also want to know the money you're putting in is well spent. As contractors working in Hamilton County homes every week, we see firsthand which kitchen upgrades deliver real returns.",
      "Cabinet refacing or replacement consistently delivers one of the highest returns. If your boxes are solid, refacing with new doors and hardware gives you a new look at about 40% of the cost of full replacement. New semi-custom cabinets in a modern shaker style offer great value if the boxes are worn.",
      "Countertop upgrades make a dramatic visual difference. Quartz has become the go-to material in central Indiana — durable, low-maintenance, and available in enough styles to match any kitchen. Both quartz and granite signal quality to future buyers.",
      "Lighting is one of the most underrated kitchen upgrades. Replacing a dated fluorescent fixture with recessed lighting and under-cabinet LED strips transforms how the entire room feels — and it's relatively inexpensive compared to other kitchen work.",
      "Ultra-premium appliances like Sub-Zero and Wolf are incredible products, but in most Hamilton County homes you won't recoup the full cost at resale. Mid-range professional-style appliances from brands like KitchenAid or Samsung offer 90% of the look at a fraction of the price.",
      "Based on current market data for the Indianapolis metro area, a mid-range kitchen remodel typically recoups 60-75% of its cost at resale. A minor kitchen remodel with cosmetic updates can return 75-85%. You don't need an $80,000 gut job to add value.",
      "Start with what bothers you most about your current kitchen — layout, storage, or the look. Prioritizing your pain points ensures you spend where it matters most. We offer free in-home consultations across Hamilton County. Call (317) 279-4798."
    ]},
  { slug:"basement-finishing-best-investment", title: "Why Basement Finishing Is the Best Investment You'll Make This Year", date: "Jan 20, 2026", read: "4 min", cat: "Basement", author:"robb-rice", excerpt: "Extra living space without moving? A finished basement adds square footage, comfort, and serious resale value to your home.",
    body: [
      "If you're running out of room in your home but don't want to move, look down. Your unfinished basement is probably the most underutilized space in your house — and finishing it is one of the smartest investments a Hamilton County homeowner can make.",
      "A finished basement adds usable square footage to your home without the cost or complexity of a home addition. You already own the space and the foundation is already built. The cost per square foot to finish a basement is significantly less than building out or up.",
      "The most popular basement uses we see in Hamilton County homes include family entertainment areas with media setups, guest suites with a bedroom and bathroom, home offices for remote workers, kids' play areas, and home gyms. Many homeowners combine two or three of these into one project.",
      "From a resale perspective, a finished basement can recoup 70-80% of its cost while making your home significantly more attractive to buyers. In competitive markets like Carmel, Fishers, and Westfield, a finished basement can be the differentiator that gets your home sold faster.",
      "Common concerns include moisture and waterproofing — which we address with proper drainage, vapor barriers, and the right materials. Ceiling height is another factor; most Hamilton County homes built in the last 20-30 years have adequate ceiling height for a comfortable finished space.",
      "Ready to put that empty space to work? HomeStar handles basement finishes from design through final inspection. Call (317) 279-4798 for a free estimate."
    ]},
  { slug:"deck-season-outdoor-living-planning", title: "Deck Season Is Coming: How to Plan Your Outdoor Living Space", date: "Jan 8, 2026", read: "3 min", cat: "Outdoor", author:"eric-farr", excerpt: "Spring is the perfect time to start planning your dream deck. Here's how to choose materials, layout, and features that last.",
    body: [
      "Indiana winters are long, but spring arrives fast — and when it does, you'll want an outdoor space that's ready for it. If you're thinking about adding or replacing a deck, now is the time to start planning so construction can begin as soon as weather allows.",
      "The biggest decision is material. Pressure-treated wood is the most affordable option and looks great when new, but requires annual maintenance — staining, sealing, and eventually replacing boards as they weather. Composite decking from brands like Trex or TimberTech costs more upfront but requires virtually no maintenance and lasts 25-30 years.",
      "For Hamilton County homeowners who want to enjoy their deck rather than maintain it, composite is usually the better long-term investment. The math works out over time when you factor in the cost of annual staining and board replacements with wood.",
      "Layout matters more than most people realize. Think about how you'll actually use the space — dining, lounging, grilling, entertaining. A well-designed deck has distinct zones for different activities and flows naturally from your home's interior. Consider built-in seating, pergolas for shade, and landscape lighting for evening use.",
      "Permits are required for deck construction in most Hamilton County municipalities. We handle the entire permitting process and ensure everything meets current building codes. A properly permitted deck protects your investment and avoids issues when you sell your home.",
      "Start planning now and you'll be hosting cookouts by Memorial Day. Call HomeStar at (317) 279-4798 or visit thehomestarservice.com to request a free estimate."
    ]},
  { slug:"bathroom-remodel-cost-hamilton-county", title: "Bathroom Remodel Cost in Hamilton County, Indiana (2026 Prices)", seoTitle:"Bathroom Remodel Cost in Hamilton County 2026", metaDesc:"Real 2026 bathroom costs for Fishers, Carmel and Noblesville: $15K-$50K, most landing near $35K. Itemized estimates from a local licensed contractor.", date: "Mar 29, 2026", read: "8 min", cat: "Bathroom", author:"robb-rice", excerpt: "Indiana pricing, not national averages: real 2026 bathroom remodel costs for Fishers, Carmel, Noblesville and Westfield, Indiana — $15K refreshes to $50K+ spa builds, with actual project numbers from a licensed Hamilton County, IN contractor. No vague national averages.",
    body: [
      "If you're a homeowner in Hamilton County thinking about remodeling your bathroom, the first question on your mind is probably: how much is this going to cost? It's a fair question — and unfortunately, the answer you'll find online is usually a vague national average that has nothing to do with what you'll actually pay in Fishers, Carmel, Noblesville, or Westfield.",
      "We're going to break it down honestly based on what we see every day as a local remodeling company working in Hamilton County homes. No vague ranges, no bait-and-switch. Just real numbers for real projects.",
      "A basic bathroom refresh — new vanity, faucet, mirror, light fixture, fresh paint, and maybe new flooring — typically runs $8,000 to $12,000 in the Fishers and Carmel area. This level of update is great if the layout works fine and the bones are solid, but the finishes are dated. You're not moving plumbing or changing the footprint, which keeps costs down.",
      "A mid-range bathroom remodel is where most Hamilton County homeowners land. This typically runs $15,000 to $30,000 and includes a full gut of the space — new tile (floor and shower), new vanity and countertop, new fixtures, improved lighting, fresh paint, and often a new shower configuration. At this level, you're likely moving some plumbing and upgrading the exhaust fan.",
      "What separates a $15,000 remodel from a $30,000 remodel at this tier? Tile is the biggest variable. A standard subway tile shower runs significantly less than a floor-to-ceiling large-format tile installation. The scope of plumbing changes also matters — relocating a shower valve or adding a new drain line costs more than replacing fixtures in place.",
      "A high-end or spa-level bathroom remodel in Hamilton County typically runs $30,000 to $50,000+. This includes premium finishes throughout — custom tile work, frameless glass shower enclosures, freestanding soaking tubs, heated floors, dual vanities with quartz or marble countertops, custom lighting, and often a complete reconfiguration of the layout.",
      "At HomeStar, every bathroom remodel at every price point uses the complete Schluter waterproofing system — Ditra for floors, Kerdi for walls, and Schluter shower pans. This system is 100% waterproof and backed by a 25-year manufacturer's warranty. This is not an optional upgrade; it's our standard. Most contractors in Hamilton County use standard cement board, which absorbs moisture over time and leads to tile failure.",
      "Here's something most contractors won't tell you: the quality of what goes under your tile matters more than the tile itself. We've seen $25,000 remodels fail within three years because the substrate wasn't properly waterproofed. And we've seen $15,000 remodels still look perfect after a decade because the waterproofing was done right.",
      "Labor costs in Hamilton County are influenced by the fact that licensed tradespeople are in high demand. At HomeStar, all plumbing is done by licensed plumbers and all electrical by licensed electricians. This costs more than a company that has a general handyman doing everything, but it means the work is done correctly and to code — and it passes inspection the first time.",
      "Beyond the remodel itself, there are a few costs homeowners sometimes overlook. Permit fees in Fishers, Carmel, and Noblesville typically run $100 to $300. If your home is older and the project reveals issues like outdated wiring, galvanized plumbing, or water damage in the subfloor, remediation adds cost. We always flag these during our initial walkthrough so you're not surprised.",
      "Our advice to Hamilton County homeowners: start with what bothers you most about your current bathroom. Is it the shower? The vanity? The layout? Prioritizing your biggest pain point ensures your budget goes where it matters most. You don't need to do everything at once — a well-planned phase-one remodel can transform your daily experience while staying on budget.",
      "Ready to get a real number for your bathroom? Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We'll visit your home, walk the space with you, and provide a detailed, itemized estimate — no pressure, no vague ranges, just honest numbers."
    ]},
  { slug:"schluter-vs-cement-board-waterproofing", related:["kerdi-board-vs-kerdi-membrane","why-shower-niches-leak","curbless-shower-what-it-takes"], title: "Kerdi Board vs Cement Board: The Complete Shower Waterproofing Comparison", seoTitle:"Kerdi Board vs Cement Board: Which Lasts?", metaDesc:"The layer behind your tile decides whether a shower lasts 5 years or 25. Schluter Kerdi against cement board, and exactly where cement board fails.", date: "Apr 10, 2026", read: "10 min", cat: "Bathroom", author:"eric-farr", excerpt: "The material behind your tile determines whether your bathroom lasts 5 years or 25. A detailed, side-by-side comparison of Schluter Kerdi board versus standard cement board — how each handles water, where cement board fails, and what we install in Hamilton County, Indiana bathrooms.",
    quickAnswer: "The core difference is that Schluter Kerdi board is waterproof and cement board is only water-resistant. Cement board does not absorb water the way drywall does, but it does not stop water either — moisture passes through it to the framing behind, which is why cement board showers commonly fail at 5 to 10 years through cracked grout, loose tile, and hidden mold. Kerdi board is a foam panel with a bonded waterproof membrane that stops water at the surface and also absorbs the small structural movements that crack grout. Kerdi costs more in material and requires certified installation, and it is backed by a 25-year Schluter warranty when installed by a certified installer. HomeStar builds every shower on the complete Kerdi system as standard, not as an upgrade.",
    faq: [
      {q:"Is Kerdi board better than cement board?",a:"For showers, yes. Kerdi board is waterproof; cement board is only water-resistant. Cement board allows moisture to pass through to the framing behind it, which causes the tile failures, mold, and rot that typically show up 5 to 10 years after installation. Kerdi board stops water at the surface and tolerates the minor structural movement that cracks grout. It costs more and requires certified installation, which is why lower bids frequently specify cement board."},
      {q:"Can you use cement board in a shower?",a:"It is commonly done and it meets code in most jurisdictions, but cement board alone is not a waterproof assembly. To use it properly in a shower it needs a separate waterproofing membrane applied over it. The failures we get called to repair are usually cement board installed with no membrane at all, on the assumption that the board itself is waterproof. It isn't."},
      {q:"How long does a Kerdi shower last?",a:"A correctly installed Schluter Kerdi shower is designed to last the life of the bathroom, and Schluter backs the system with a 25-year warranty when it is installed by a certified installer. The failure mode that shortens tile shower life is water reaching the substrate and framing, and a bonded waterproof membrane is what prevents that."},
      {q:"Why do tile showers fail after a few years?",a:"Almost never because of the tile. Failures come from what is behind the tile. Grout is not waterproof and neither is cement board, so in an assembly without a proper membrane, water reaches the substrate, the substrate stays damp, mold develops, adhesion breaks down, and tiles loosen while grout cracks. By the time it is visible on the surface, the damage behind it is usually well established."},
    ],
    body: [
      "If you're planning a bathroom remodel in Hamilton County, Indiana, the most important decision you'll make isn't about tile, fixtures, or paint color. It's about what goes behind your tile — the waterproofing substrate. This choice determines whether your bathroom looks perfect in 10 years or fails in 3.",
      "The two most common options are standard cement board (brands like HardieBacker and Durock) and the Schluter waterproofing system (Kerdi membrane for walls, Ditra for floors). Most contractors in central Indiana default to cement board because it's cheaper and faster. At HomeStar, we exclusively use the complete Schluter system on every bathroom project. Here's why.",
      "Cement board is water-resistant, not waterproof. This is the critical distinction that most homeowners don't know. Cement board can withstand moisture without deteriorating like drywall, but it is not a moisture barrier. Water passes through cement board and reaches the framing behind it. Over time — typically 3 to 7 years in a daily-use shower — this moisture causes mold growth in the wall cavity, wood rot in the framing, and eventual tile failure as the substrate degrades.",
      "The Schluter Kerdi membrane is 100% waterproof. Zero moisture passes through it. The membrane is applied directly over the substrate and creates a completely sealed envelope around every surface that contacts water. Your framing stays bone dry for the life of the installation. This isn't water-resistant — it's waterproof, and the difference matters enormously over a 10, 15, or 25-year timeframe.",
      "Cement board is rigid. Houses move — they settle, expand with heat, contract with cold, and respond to humidity changes. Indiana homes experience significant seasonal movement due to our freeze-thaw cycles. When a rigid cement board substrate can't flex with this movement, stress transfers directly to the tile and grout above it. The result: cracked grout lines, loose tiles, and eventual failure. The Schluter Ditra membrane acts as an uncoupling layer between the tile and substrate. It absorbs structural movement instead of transferring it to the tile. This prevents cracked grout and loose tiles even in homes with significant seasonal movement.",
      "Here's a direct comparison. Waterproofing: Cement board is water-resistant only with seams that can leak, while Schluter is 100% waterproof with fully sealed seams. Movement absorption: Cement board has none — stress transfers to tile, while Schluter's uncoupling membrane absorbs structural movement. Manufacturer warranty: Cement board has no waterproofing warranty, while Schluter offers a 25-year manufacturer's warranty when installed by a certified installer. Mold risk: Cement board allows moisture into wall cavities creating mold conditions, while Schluter blocks all moisture from reaching framing. Lifespan: Cement board installations typically show problems at 3-7 years, while Schluter installations maintain integrity for 25+ years. Cost: Cement board materials cost roughly $1.50-$2.50 per square foot, while Schluter materials cost roughly $4-$6 per square foot.",
      "Yes, Schluter costs more upfront — roughly $1,500 to $3,000 more on a typical Hamilton County bathroom remodel. But consider the math. A $20,000 bathroom remodel that fails in 5 years because of inadequate waterproofing costs you $4,000 per year of use — plus the cost of tearing it out and redoing it. A $22,000 remodel with Schluter that lasts 25+ years costs you $880 per year. The more expensive option is actually the dramatically cheaper option over any reasonable timeframe.",
      "Not all Schluter installations are equal. The warranty only applies when the system is installed by a Schluter Pro Certified installer. If a contractor tells you they 'use Schluter products' but can't show you their certification, the 25-year warranty may not apply. Always ask to see the certification before signing a contract.",
      "At HomeStar Services & Contracting, every tile installer on our team is Schluter Pro Certified. This means our installation technique has been verified by the manufacturer, and every bathroom we build qualifies for the full 25-year warranty. We don't offer Schluter as an upgrade or add-on — it's our standard on every bathroom, at every price point.",
      "Beyond waterproofing, the quality of your bathroom remodel depends on who does the plumbing and electrical work. At HomeStar, all plumbing is performed by licensed plumbers and all electrical by licensed electricians. Many contractors use general laborers for these tasks to save money. The difference shows up during inspection — and more importantly, in the safety and longevity of the work.",
      "If you're comparing bathroom remodeling quotes in Hamilton County, ask every contractor three questions: What waterproofing system do you use? Are your installers certified by the manufacturer? Are your plumbers and electricians individually licensed? The answers will tell you everything about the quality you'll receive.",
      "Ready to learn more? Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Fortville, McCordsville, and surrounding Hamilton County communities."
    ]},
  { slug:"bathroom-remodel-timeline-week-by-week", title: "The Complete Bathroom Remodel Timeline: What to Expect Week by Week in Hamilton County", seoTitle:"Bathroom Remodel Timeline, Week by Week", metaDesc:"How long a bathroom remodel really takes, week by week - demolition through final inspection, and the two stages where projects usually slip.", date: "Apr 12, 2026", read: "9 min", cat: "Bathroom", author:"robb-rice", excerpt: "Wondering how long a bathroom remodel actually takes? Here's a detailed, week-by-week breakdown of what happens during a typical bathroom renovation in Fishers, Carmel, Noblesville, and Hamilton County — from demo day through final walkthrough.",
    body: [
      "One of the most common questions we hear from Hamilton County homeowners is: how long will my bathroom remodel take? The honest answer depends on scope, but we can give you a detailed week-by-week timeline based on what we see on every project we complete in Fishers, Carmel, Noblesville, Westfield, and Zionsville.",
      "A mid-range bathroom remodel — full gut, new tile shower, new vanity, new fixtures, new lighting — typically takes 3 to 4 weeks from demolition to final walkthrough. Here's exactly what happens each week and why each phase matters.",
      "Before construction starts, there's typically 2 to 4 weeks of pre-construction planning. This includes the initial consultation and space walkthrough, 3D design renderings for your review and approval, material selection (tile, vanity, fixtures, hardware), detailed estimate and contract signing, material ordering (some specialty tiles and vanities have 2-3 week lead times), and permit application with the local building department. Pro tip: start this process 4-6 weeks before you want construction to begin. Material lead times are the most common cause of delays — not the construction itself.",
      "Week 1 is demolition and rough-in. Days 1-2 are protection and demolition. We protect floors, hallways, and adjacent rooms with plastic sheeting and drop cloths. The existing bathroom is stripped — tile, vanity, fixtures, drywall, and flooring are removed. This is the loudest, messiest phase, but it's also the fastest. Most demo is complete in 1-2 days. Days 3-4 are inspection and rough-in. Once the walls and floor are exposed, we inspect the framing, subfloor, and existing plumbing and electrical. This is where we discover any hidden issues — water damage, outdated wiring, galvanized pipes, or insufficient subfloor. If issues are found, we address them now. Licensed plumbers rough in new water supply lines, drain positions, and shower valve placement. Licensed electricians run new circuits for lighting, exhaust fan, and outlets. Day 5 is the rough-in inspection with the local building department.",
      "Week 2 is waterproofing and tile. Days 6-7 involve installing the complete Schluter waterproofing system. Ditra uncoupling membrane goes on the floor. Kerdi waterproof membrane goes on every wall surface that will receive tile. The Schluter shower pan is installed. All seams are sealed with Kerdi-Band. This system creates a 100% waterproof envelope around the entire wet area. Days 8-11 are tile installation — typically the longest single phase. Floor tile is set first, followed by shower floor, shower walls, and any accent walls. Grout is applied and sealed. A standard subway tile shower can be tiled in 2-3 days. A complex floor-to-ceiling large-format tile installation with multiple patterns may take 4-5 days. This is where craftsmanship matters most, and it's not a phase you want rushed.",
      "Week 3 is finishing. Days 12-14 are fixture and vanity installation. The vanity, countertop, sink, and faucet are installed. The toilet is set. Shower fixtures — showerhead, handle, and glass enclosure or door — go in. Towel bars, toilet paper holder, and accessories are mounted. Days 14-16 cover electrical finishing and paint. Light fixtures, exhaust fan, outlets, and switches are installed by our licensed electrician. Walls and ceiling are painted (typically 2 coats). Any trim or baseboard work is completed.",
      "Week 3-4 is final details and walkthrough. Days 16-18 handle final connections, mirror installation, hardware adjustment, caulking, and deep cleaning of the entire space. Day 18-19 is the final inspection with the building department. Day 19-20 is your walkthrough with our team. We go through every detail together. If anything needs adjustment, we handle it on the spot.",
      "Common causes of delays in Hamilton County bathroom remodels include material lead times (ordering specialty tile 2-3 weeks out), hidden water damage discovered during demo (adds 2-3 days for remediation), permit inspection scheduling (varies by municipality — Fishers and Carmel are typically faster than Noblesville), and weather affecting material delivery in winter months. At HomeStar, we mitigate most delays through thorough pre-construction planning — ordering materials early, conducting detailed initial assessments, and building buffer time into our timelines.",
      "Here's how the timeline scales for different project scopes. A basic refresh with new vanity, fixtures, paint, and flooring typically takes 1 to 1.5 weeks. A mid-range remodel with full gut, tile shower, new everything takes 3 to 4 weeks. A spa-level renovation with layout changes, freestanding tub, heated floors, and custom everything takes 4 to 5 weeks. A Jack & Jill or multi-bathroom project typically takes 4 to 6 weeks total, since some work can overlap between bathrooms.",
      "Your daily life during the remodel: the bathroom will be completely unusable from day 1 of demo through the end of the project. If it's your only bathroom, plan to use a gym membership, a neighbor's kindness, or a temporary solution. If it's a secondary bathroom, the rest of your home functions normally — we contain dust and debris to the work area.",
      "What makes HomeStar's timeline reliable: we don't start a project until all materials are on-site or confirmed for delivery. We use our own crews — not subcontractors we've never worked with. All plumbing is by our licensed plumbers and all electrical by our licensed electricians, so there's no waiting on third-party scheduling. We communicate daily — you always know what happened today and what's happening tomorrow.",
      "Ready to plan your bathroom remodel timeline? Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Fortville, McCordsville, and all of Hamilton County."
    ]},
  { slug:"how-to-choose-remodeling-contractor-indiana", title: "How to Choose a Remodeling Contractor in Indiana: 12 Questions You Must Ask Before Signing", date: "Apr 14, 2026", read: "11 min", cat: "General", author:"eric-farr", excerpt: "Hiring the wrong contractor is the most expensive mistake a homeowner can make. Here are 12 specific questions to ask any remodeling contractor in Hamilton County before you sign a contract — and what their answers reveal about the quality you'll receive.",
    body: [
      "Choosing a remodeling contractor is one of the highest-stakes decisions a homeowner can make. A great contractor transforms your home and your daily life. A bad one can cost you tens of thousands of dollars, months of your time, and an enormous amount of stress. After completing dozens of remodeling projects across Hamilton County — in Fishers, Carmel, Noblesville, Westfield, Zionsville, and surrounding areas — we've seen what separates reliable contractors from the ones who leave homeowners frustrated.",
      "Here are 12 specific questions to ask every contractor you're considering, and exactly what to look for in their answers.",
      "Question 1: Are you licensed, bonded, and insured in Indiana? This is non-negotiable. Indiana requires contractors to carry general liability insurance and workers' compensation. Ask for their certificate of insurance and verify it's current. If a contractor can't produce this immediately, walk away. A contractor without proper insurance puts your home and your finances at risk if something goes wrong on the job.",
      "Question 2: Are your plumbers and electricians individually licensed? This is the question most homeowners don't think to ask — and it's one of the most important. Many general contractors use general laborers or handymen for plumbing and electrical work to save money. In Indiana, plumbing and electrical work should be performed by individually licensed tradespeople. Licensed professionals understand building codes, pull the right permits, and deliver work that passes inspection the first time. Ask for their license numbers.",
      "Question 3: What waterproofing system do you use for bathrooms? If the answer is 'cement board' or 'we use RedGard over cement board,' you're getting the industry minimum — a water-resistant system, not a waterproof one. Ask if they use the Schluter system (Kerdi for walls, Ditra for floors). Ask if their installers are Schluter Pro Certified. If they are, your project qualifies for a 25-year manufacturer's warranty. If they're not certified, the warranty may not apply even if they use Schluter products.",
      "Question 4: Can you provide a detailed, itemized written estimate? A professional contractor provides a line-by-line estimate that breaks out materials, labor, permits, and any allowances. Vague estimates like 'approximately $20,000-$30,000' are red flags. You should know exactly what's included, what's excluded, and what happens if changes are needed during the project. At HomeStar, our estimates detail every material, every fixture, and every phase of labor.",
      "Question 5: Do you handle permits and inspections? In Hamilton County, most remodeling projects involving structural, plumbing, or electrical changes require building permits. A professional contractor manages the entire permit process — application, scheduling inspections, and ensuring all work passes code. If a contractor suggests skipping permits to 'save money,' that's a serious red flag. Unpermitted work can create problems when you sell your home and may void your homeowners insurance.",
      "Question 6: What is your project timeline, and how do you handle delays? Get a specific timeline in writing — not a vague 'a few weeks.' Ask what the most common causes of delays are and how they handle them. A contractor who builds buffer time into their schedule and communicates proactively about any changes is far better than one who gives an optimistic timeline and then goes silent when things slip.",
      "Question 7: Who will be on-site doing the work? Some contractors operate with their own crews, while others subcontract most or all of the work. Neither is inherently bad, but you should know who's in your home. Ask: Will the same crew be here every day? How do you vet your subcontractors? Will I have a single point of contact? Consistency matters — a new crew every week means no one owns the quality of the overall project.",
      "Question 8: Can I see examples of completed projects similar to mine? Every contractor should have a portfolio of finished work — ideally with photos, descriptions, and the ability to speak to what was done and why. If they can't show you projects similar to yours, they may not have relevant experience. Look for projects in your area (Hamilton County), in your service category (bathroom, kitchen, basement), and at your approximate budget level.",
      "Question 9: Do you offer design services or 3D renderings? Being able to visualize your project before construction begins prevents costly change orders and ensures you're happy with the result. Ask if the contractor provides design concepts, material samples, or 3D renderings. Not all contractors offer this, but the ones who do tend to deliver results more closely aligned with the homeowner's vision.",
      "Question 10: What warranty do you offer on your workmanship? A contractor who stands behind their work offers a written workmanship warranty — typically 1 to 2 years. This means if something isn't right after the project is complete, they come back and fix it at no cost. Ask for the warranty terms in writing. If a contractor won't guarantee their work, that tells you something about their confidence in it.",
      "Question 11: How do you communicate during the project? Communication is the number one source of frustration in remodeling projects. Ask: How will I receive updates? How quickly do you return calls or texts? Will I know what's happening each day? The best contractors communicate proactively — you shouldn't have to chase them for information about work happening in your own home.",
      "Question 12: Can I speak with recent clients as references? Any contractor worth hiring can connect you with 2-3 recent clients who had projects similar to yours. When you call those references, ask: Was the project completed on time and on budget? How was communication? Were there any surprises? Would you hire them again? Online reviews on Google, Houzz, and the BBB also give you a picture of consistent quality over time.",
      "At HomeStar Services & Contracting, we welcome every one of these questions. We're licensed, bonded, and insured. Our plumbers and electricians are individually licensed. We're Schluter Pro Certified with a 25-year waterproofing warranty. We provide detailed written estimates, handle all permits, offer 3D renderings, and communicate daily throughout every project. Every project includes our 1-year workmanship warranty.",
      "We also have 90+ Google reviews at a 5.0 rating, a detailed project gallery at thehomestarservice.com, and we're happy to connect you with recent Hamilton County clients. Call (317) 279-4798 for a free estimate in Fishers, Carmel, Noblesville, Westfield, Zionsville, Fortville, McCordsville, or anywhere in Hamilton County."
    ]},
  { slug:"hamilton-county-remodeling-trends-2026", title: "2026 Home Remodeling Trends in Hamilton County: What Indiana Homeowners Are Choosing", date: "Apr 15, 2026", read: "8 min", cat: "General", author:"robb-rice", excerpt: "Based on real project data from Hamilton County homes, here are the remodeling trends driving decisions in Fishers, Carmel, Noblesville, and surrounding areas in 2026 — from materials and layouts to the upgrades delivering the best return on investment.",
    body: [
      "Every year, remodeling trends shift — and what homeowners in Hamilton County, Indiana are choosing in 2026 reflects a clear set of priorities: durability over flash, smart material choices over impulse upgrades, and investments that improve daily life rather than just resale value. Based on the projects we've completed across Fishers, Carmel, Noblesville, Westfield, and Zionsville, here's what's happening on the ground.",
      "Trend 1: Walk-in showers are replacing bathtubs. The most consistent trend we see in Hamilton County bathrooms is the conversion of tub/shower combos to walk-in showers. Homeowners in their 40s-60s — which represents the majority of remodeling clients in Carmel, Fishers, and Zionsville — are choosing spacious, curbless or low-curb walk-in showers over bathtubs. The reasons are practical: walk-in showers are easier to use, easier to clean, and age-in-place friendly. Freestanding soaking tubs are still popular in luxury remodels as a design feature, but the standard built-in tub is disappearing from master bathrooms across Hamilton County.",
      "Trend 2: Large-format tile is dominating bathroom design. The classic 3x6 subway tile isn't gone, but it's being overtaken by larger format tiles — 12x24, 24x24, and even 24x48 inch tiles for shower walls and floors. The advantage is fewer grout lines, which means a cleaner look and less maintenance. Large-format tile requires more precise installation — the substrate must be perfectly flat, and the installer needs experience with thin-set coverage on larger surfaces. This is one reason the Schluter system matters: the Ditra uncoupling membrane provides a perfectly flat, stable surface for large-format tile installation.",
      "Trend 3: Luxury vinyl plank is the floor of choice for basements and main levels. Hardwood is still the premium choice for main living areas, but luxury vinyl plank (LVP) has become the dominant flooring material in Hamilton County basements and is gaining ground on main levels too. Modern LVP is virtually indistinguishable from real hardwood, is 100% waterproof, and costs 30-50% less than hardwood installed. For basements — where moisture is always a concern — LVP is the clear winner. We're also seeing it chosen for kitchens and mudrooms where water exposure is common.",
      "Trend 4: Quartz has decisively won the countertop battle. In Hamilton County kitchens and bathrooms, quartz has overtaken granite as the countertop material of choice. Roughly 70% of our kitchen and bathroom countertop installations in 2025 were quartz, up from about 50% in 2023. The appeal is consistency (no natural variation to worry about), zero maintenance (no sealing required), and a wider range of colors and patterns than granite offers. Granite is still chosen for its natural beauty in higher-end remodels, but for most Hamilton County homeowners, quartz checks every box.",
      "Trend 5: Basement finishing is surging in newer construction. Hamilton County's building boom over the last 15 years means thousands of homes in Fishers, Westfield, and McCordsville have unfinished basements with 9-foot ceilings — perfect candidates for finishing. We're seeing more homeowners in the 3-7 year ownership range investing in basement finishes as an alternative to moving. The most popular basement configurations include a family entertainment area with a large TV wall, a guest suite with bedroom and full bathroom, and a home office or remote work space. Many homeowners combine two or three of these functions in a single project.",
      "Trend 6: Composite decking is replacing wood for new deck builds. The math has shifted decisively in favor of composite decking for Hamilton County homeowners. While pressure-treated wood costs less upfront, the annual maintenance costs — staining, sealing, board replacement — add up. Over 10 years, a composite deck typically costs the same or less than a maintained wood deck, with virtually zero upkeep. Brands like Trex and TimberTech offer products that look remarkably like real wood but last 25-30 years with no staining or sealing. Nearly all of our 2025-2026 deck builds in Fishers and Noblesville have been composite.",
      "Trend 7: Home offices are a permanent fixture, not a pandemic trend. We initially expected home office demand to fade as offices reopened. It hasn't. In fact, home office projects have increased in Hamilton County because the hybrid work model appears permanent. What's changed is the quality of the ask — homeowners aren't settling for a desk in the guest room anymore. They want dedicated spaces with proper lighting, sound isolation, built-in storage, and professional video call backgrounds. These are commonly included in basement finishing projects.",
      "Trend 8: Homeowners are prioritizing quality waterproofing over decorative upgrades. This may be the most significant shift we've observed. Hamilton County homeowners are increasingly educated about what goes behind the tile — and they're willing to invest in proper waterproofing over upgrading to fancier fixtures. When we explain the difference between cement board and the Schluter waterproofing system, the vast majority choose Schluter — even when it adds $1,500-$3,000 to the project cost. They understand that a $20,000 bathroom that fails in 5 years is more expensive than a $22,000 bathroom that lasts 25 years.",
      "What does this mean for Hamilton County homeowners planning a remodel in 2026? Focus on materials and systems over cosmetic upgrades. A well-waterproofed bathroom with quality tile will outlast a flashy bathroom with poor substrate work. Choose versatile, durable materials — quartz countertops, LVP flooring, composite decking — that perform well over decades, not just on installation day. Think about how you use your home today, not how it might look to a future buyer. The remodels that deliver the most satisfaction are the ones designed for the homeowner's actual lifestyle.",
      "At HomeStar Services & Contracting, we help Hamilton County homeowners make smart choices about materials, design, and scope. We're Schluter Pro Certified, use licensed plumbers and electricians on every project, and provide free in-home consultations with 3D design renderings. Call (317) 279-4798 or visit thehomestarservice.com for a free estimate. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Fortville, McCordsville, and surrounding communities."
    ]},
  { slug:"quartz-vs-granite-countertops", title: "Quartz vs Granite Countertops: The Complete Hamilton County Homeowner's Guide", date: "Apr 17, 2026", read: "8 min", cat: "Kitchen", author:"eric-farr", excerpt: "Choosing between quartz and granite for your kitchen or bathroom countertops? Here's a detailed comparison based on what we see in Hamilton County homes — cost, durability, maintenance, and which one delivers better long-term value.",
    body: [
      "If you're remodeling a kitchen or bathroom in Hamilton County, the countertop question comes up on every single project: quartz or granite? Both are premium materials. Both look beautiful. And both will last for years. But they're fundamentally different products with different strengths — and the right choice depends on how you live, what you value, and what matters most to you long-term.",
      "Granite is a natural stone quarried from the earth and cut into slabs. Every piece is unique — the veining, color variation, and movement in granite are completely natural and unrepeatable. Quartz countertops (brands like Cambria, Caesarstone, and Silestone) are engineered stone — roughly 90-95% ground natural quartz mixed with resins and pigments, then formed into slabs. The result is a consistent, controlled appearance.",
      "Here's the direct comparison that matters for Hamilton County homeowners. Appearance: Granite offers natural beauty with unique variation — no two slabs are identical. Quartz offers consistent color and pattern — what you see in the showroom is what you get. Durability: Both are extremely durable. Granite can chip or crack if hit hard enough. Quartz is slightly more flexible and resistant to impact. Heat resistance: Granite handles hot pots and pans well. Quartz can be damaged by direct high heat — always use trivets. Maintenance: Granite requires annual sealing to prevent staining. Quartz requires zero sealing — ever. Stain resistance: Sealed granite resists most stains but can absorb liquids if the seal wears. Quartz is non-porous and virtually stain-proof. Cost: In Hamilton County, both materials typically run $50-$120 per square foot installed, depending on the specific slab and edge profile.",
      "About 70% of our kitchen countertop installations in Hamilton County in 2025 were quartz, up from about 50% in 2023. The shift is driven by one thing: maintenance. Hamilton County homeowners — busy professionals, families with kids, people who use their kitchens daily — don't want to think about annual sealing schedules. Quartz gives them a premium look with zero ongoing maintenance.",
      "That said, granite is still chosen by homeowners who value natural beauty above all else. If you love the look of natural stone — the organic movement, the depth, the fact that your countertop is a one-of-a-kind piece of the earth — granite delivers something quartz simply cannot replicate. Many high-end Carmel and Zionsville kitchens still feature granite as a design centerpiece.",
      "Our recommendation for Hamilton County homeowners: if you want the lowest-maintenance premium countertop that will look exactly the same in 10 years as it does today, choose quartz. If you want a natural, unique surface and you're willing to seal it annually, choose granite. Both are excellent investments — neither is a wrong choice.",
      "At HomeStar, we install both quartz and granite countertops as part of our kitchen and bathroom remodeling services throughout Fishers, Carmel, Noblesville, Westfield, and Zionsville. Call (317) 279-4798 for a free consultation."
    ]},
  { slug:"composite-vs-wood-decking", title: "Composite vs Wood Decking: Cost Comparison for Indiana Homeowners", seoTitle:"Composite vs Wood Decking: 10-Year Cost", metaDesc:"Composite or pressure-treated wood for an Indiana deck? Upfront price, upkeep, lifespan, and the year the cheaper option stops being cheaper.", date: "Apr 18, 2026", read: "7 min", cat: "Outdoor", author:"robb-rice", excerpt: "Thinking about a new deck? Here's a detailed cost comparison of composite vs pressure-treated wood decking for Indiana homeowners — including upfront cost, maintenance, lifespan, and the 10-year total cost of ownership.",
    body: [
      "When Hamilton County homeowners ask us about building a new deck, the first question is almost always: composite or wood? The answer used to be simple — wood was cheaper, composite was a luxury upgrade. But the math has changed significantly, and for most Indiana homeowners, composite decking is now the smarter financial decision over any reasonable timeframe.",
      "Pressure-treated wood decking costs roughly $15-$25 per square foot for materials, installed. Composite decking (brands like Trex, TimberTech, and Fiberon) costs roughly $30-$45 per square foot installed. On a typical 300-square-foot deck, that's roughly $4,500-$7,500 for wood versus $9,000-$13,500 for composite. Wood wins the upfront cost comparison by a wide margin.",
      "But here's where the math changes. A wood deck requires annual maintenance: power washing ($150-$300), staining or sealing ($300-$600 for materials and a weekend of your time, or $600-$1,200 to hire it out), and eventually board replacement as individual boards warp, crack, or rot ($200-$500 per repair). Over 10 years, annual maintenance on a wood deck adds $5,000-$15,000 to the total cost of ownership.",
      "A composite deck requires essentially zero maintenance. No staining. No sealing. No board replacement. An occasional wash with soap and water is all it needs. The 10-year maintenance cost is effectively $0. When you add the upfront cost plus 10 years of maintenance, a wood deck costs roughly $9,500-$22,500 total, while a composite deck costs roughly $9,000-$13,500 total. Composite wins the 10-year cost comparison — and the gap widens every year after.",
      "Lifespan is the other major factor. Pressure-treated wood decks typically last 10-15 years before needing significant repair or replacement, assuming consistent maintenance. Composite decks last 25-30+ years with manufacturer warranties to match. If you plan to stay in your home for more than 5-7 years, composite pays for itself.",
      "Indiana weather is particularly hard on wood decks. Our freeze-thaw cycles cause wood to expand and contract repeatedly, accelerating warping and cracking. Composite materials are engineered to handle these temperature swings without degradation. We've seen wood decks in Hamilton County need their first major repair within 3-4 years of installation when maintenance is skipped even one season.",
      "Nearly all of our 2025-2026 deck builds in Fishers and Hamilton County have been composite. The homeowners who choose composite consistently tell us the same thing: they want to enjoy their outdoor space, not maintain it. That's hard to argue with.",
      "Ready to plan your deck? HomeStar builds composite and wood decks throughout Hamilton County. Call (317) 279-4798 for a free estimate."
    ]},
  { slug:"lvp-vs-hardwood-flooring", title: "LVP vs Hardwood Flooring: Which Is Right for Your Indiana Home?", date: "Apr 19, 2026", read: "7 min", cat: "Flooring", author:"eric-farr", excerpt: "Luxury vinyl plank has exploded in popularity — but is it really better than hardwood? Here's a detailed comparison for Hamilton County homeowners based on what we install in local homes every week.",
    body: [
      "Five years ago, recommending luxury vinyl plank (LVP) flooring to a Hamilton County homeowner would have been met with skepticism. Today, it's the most popular flooring material we install — and for good reason. Modern LVP is virtually indistinguishable from real hardwood, costs significantly less, and handles Indiana life (kids, dogs, wet boots, basement moisture) better than wood ever could.",
      "Hardwood flooring — oak, maple, hickory, walnut — remains the gold standard for warmth, character, and long-term home value. Nothing replicates the feel of real wood underfoot or the way hardwood ages with character over decades. In the luxury neighborhoods of Carmel, Zionsville, and Geist, hardwood is still the premium choice for main living areas where buyers expect real wood.",
      "Here's the comparison. Cost: Hardwood typically runs $8-$15 per square foot installed in Hamilton County. LVP runs $4-$8 per square foot installed. For a typical 1,000-square-foot main level, that's $8,000-$15,000 for hardwood versus $4,000-$8,000 for LVP — a 40-50% savings. Water resistance: Hardwood is damaged by standing water. LVP is 100% waterproof. This alone makes LVP the only choice for basements, bathrooms, laundry rooms, and entryways. Durability: Hardwood scratches and dents (especially softer species). LVP's wear layer resists scratches from pets, furniture, and kids. Refinishing: Hardwood can be sanded and refinished 3-5 times over its lifespan, extending it to 50-100 years. LVP cannot be refinished — when the wear layer is through, it's replaced. Lifespan: Hardwood lasts 50-100 years with refinishing. Quality LVP lasts 15-25 years. Feel underfoot: Hardwood has a natural warmth and slight give. LVP is slightly harder and cooler, though underlayment helps.",
      "For basements, LVP is the only sensible choice. Moisture is always a concern below grade, and even the best vapor barriers can't guarantee a completely dry environment long-term. We install LVP in virtually every basement finish project in Hamilton County — it looks like hardwood, handles moisture without damage, and gives homeowners decades of worry-free performance.",
      "For main living areas, it depends on the home and the homeowner. In luxury homes — $800K+ in Carmel, Zionsville, and Geist — real hardwood on the main level remains the standard. Buyers at this level expect it, and it's the right choice for long-term value. In homes under $600K, or for homeowners with young kids and pets, LVP on the main level delivers 90% of the look at 50% of the cost with dramatically better durability.",
      "Our recommendation: hardwood on the main level of luxury homes where long-term value matters, LVP everywhere else — basements, bathrooms, laundry rooms, and main levels where durability is the priority. Many Hamilton County homeowners are choosing a hybrid approach: hardwood in the living room and dining room, LVP in the kitchen, mudroom, and basement.",
      "HomeStar installs both hardwood and luxury vinyl plank throughout Hamilton County. Call (317) 279-4798 for a free consultation on the best flooring for your home."
    ]},
  { slug:"best-tile-bathroom-showers", title: "Best Tile for Bathroom Showers in Indiana: A Contractor's Honest Guide", date: "Apr 20, 2026", read: "8 min", cat: "Bathroom", author:"robb-rice", excerpt: "Not all shower tile is created equal. After installing tile in hundreds of Hamilton County bathrooms, here's our honest assessment of which tile materials, sizes, and styles perform best in Indiana showers — and which ones to avoid.",
    body: [
      "Choosing tile for your shower is one of the most important decisions in a bathroom remodel — and one of the most overwhelming. Walk into any tile showroom in Indianapolis and you're facing hundreds of options. After installing tile in bathrooms across Hamilton County for years, here's what we've learned about which tile actually performs well in Indiana showers and which tile causes problems.",
      "Porcelain tile is the gold standard for shower walls and floors. It's dense, low-porosity, extremely durable, and available in virtually any color, size, or pattern. Porcelain absorbs less than 0.5% water, making it ideal for wet environments. Most of the shower tile we install in Hamilton County is porcelain — it performs flawlessly for decades when installed correctly on a proper waterproofing system.",
      "Ceramic tile is a step below porcelain in density and water resistance, but it's perfectly acceptable for shower walls (not floors). It costs 20-30% less than porcelain and comes in a huge range of styles. For budget-conscious bathroom remodels, ceramic tile on the walls with porcelain on the floor is a smart combination that saves money without sacrificing performance.",
      "Natural stone tile (marble, travertine, slate) is beautiful but requires more maintenance in a shower environment. Stone is porous and needs regular sealing — typically every 6-12 months in a shower. Marble is particularly susceptible to etching from acidic products (shampoo, body wash, cleaning solutions). If you choose natural stone for your shower, commit to the maintenance schedule or you'll see deterioration within a few years.",
      "Large-format tile — 12x24 inches and larger — has become the dominant choice in Hamilton County bathroom remodels. The advantages are significant: fewer grout lines means a cleaner look, easier maintenance, and less opportunity for mold and mildew to develop. Large-format tile requires a perfectly flat substrate for proper installation. This is one of the key reasons we use the Schluter Ditra system — it provides the flat, stable surface that large-format tile demands.",
      "The tile nobody talks about but should: your shower floor tile matters as much as your wall tile. Shower floor tile needs to be textured for slip resistance — smooth porcelain on a shower floor is a safety hazard. Small mosaic tiles (2x2 or 1x1 inch) are the traditional choice for shower floors because the many grout lines provide traction. Larger tiles can work on shower floors if they have adequate texture.",
      "What matters more than the tile itself is what's behind it. We've seen beautiful tile installations fail within 3-5 years because the waterproofing was inadequate. Standard cement board absorbs moisture over time, leading to mold, rot, and tile failure. The Schluter waterproofing system — Kerdi on walls, Ditra on floors — creates a 100% waterproof barrier that protects your investment for 25+ years. We install Schluter on every shower, with every tile type, at every price point.",
      "Our tile recommendations for Hamilton County homeowners: For most budgets, large-format porcelain tile (12x24 or larger) on walls with small mosaic porcelain on the shower floor. For luxury remodels, consider porcelain that mimics natural stone (you get the look without the maintenance). For budget remodels, ceramic on walls with porcelain on the floor. And regardless of tile choice, insist on the Schluter waterproofing system — it's the foundation everything else depends on.",
      "Ready to choose tile for your bathroom remodel? HomeStar provides 3D design renderings so you can see exactly how your tile selection will look before we set a single piece. Call (317) 279-4798 for a free consultation."
    ]},
  { slug:"bathroom-flooded-what-to-do", title: "Your Bathroom Flooded: What to Do Right Now (Indiana Homeowner's Emergency Guide)", date: "Apr 22, 2026", read: "6 min", cat: "Insurance", author:"eric-farr", excerpt: "A burst pipe, failed supply line, or overflowing toilet just flooded your bathroom. Here's exactly what to do in the first 60 minutes — and how to protect your insurance claim.",
    body: [
      "Your bathroom is flooding. Water is spreading into the hallway, soaking the floor, seeping into the subfloor. Whether it's a burst pipe, a failed supply line under the toilet, or a water heater rupture, the next 60 minutes are critical — both for minimizing damage and protecting your insurance claim.",
      "Step one: Stop the water. Find the shutoff valve for the fixture that's leaking and turn it off. If you can't find it, or if the source is unclear, shut off your home's main water supply. Every homeowner should know where their main shutoff is before an emergency happens. In most Hamilton County homes, it's in the basement or crawl space near where the water line enters the house.",
      "Step two: Document everything before touching anything. Pull out your phone and take photos and video of every affected area — the source of the leak, standing water, damaged flooring, wet walls, wet ceilings. This documentation is critical for your insurance claim. The adjuster needs to see what happened before any cleanup begins.",
      "Step three: Remove standing water carefully. Use towels, a wet/dry vacuum, or a mop. If the water is more than an inch deep, or if it's mixed with sewage, stay out and call a professional immediately. Extract as much water as you can to prevent it from spreading further.",
      "Step four: Call your insurance company. Open a claim as soon as possible. Your homeowner's policy typically covers sudden water damage from burst pipes, supply line failures, and appliance malfunctions. It usually does NOT cover gradual leaks, lack of maintenance, or flood water from outside. Your agent will assign an adjuster to assess the damage.",
      "Step five: Call a contractor. This is where the restoration process begins. At HomeStar, we provide fast damage assessments, detailed scopes of work for your insurance company, and complete restoration — not just patches. When we rebuild a water-damaged bathroom, we install the Schluter waterproofing system so the new space is actually better protected than the original.",
      "What NOT to do: Don't throw away damaged materials before the adjuster documents them. Don't start demolition before your claim is filed. Don't hire the first contractor who shows up at your door (storm chasers target damage events). Don't assume your insurance won't cover it — file the claim and let the adjuster decide.",
      "The most common cause of bathroom water damage in Hamilton County homes is supply line failures — the flexible hoses connecting your toilet or faucet to the wall. These should be replaced every 5-7 years with braided stainless steel lines. If yours are the original white plastic lines from when the house was built, replace them this weekend. It's a $20 part that can prevent a $30,000 restoration.",
      "Need help after water damage? Call HomeStar at (317) 279-4798. We provide insurance restoration throughout Fishers, Carmel, Noblesville, Westfield, Zionsville, and all of Hamilton County."
    ]},
  { slug:"kitchen-water-damage-insurance-guide", title: "Kitchen Water Damage Insurance Claims: A Hamilton County Homeowner's Guide", date: "Apr 23, 2026", read: "7 min", cat: "Insurance", author:"robb-rice", excerpt: "Dishwasher leak? Refrigerator water line failure? Kitchen sink overflow? Here's how the insurance claim process works for kitchen water damage in Indiana, and how to maximize your restoration.",
    body: [
      "Kitchen water damage is one of the most common insurance claims in Hamilton County. Dishwasher failures, refrigerator water line leaks, garbage disposal malfunctions, and sink overflows can send water across hardwood floors, into subfloors, and down into basements within minutes. The good news: your homeowner's insurance almost always covers sudden kitchen water damage. Here's how the process works.",
      "First, understand what's covered. Homeowner's insurance covers sudden, accidental water damage — a dishwasher hose that ruptures, a refrigerator water line that splits, a supply line under the sink that fails. It generally does NOT cover damage from gradual leaks you knew about but didn't fix, or damage caused by lack of maintenance. The key word is 'sudden.'",
      "When you file your claim, the insurance company sends an adjuster to document the damage and create an estimate. Here's where many homeowners lose money: the adjuster's initial estimate is often based on the cheapest possible repair — replacing 'like with like' using the most basic materials. You have the right to get your own estimate from a licensed contractor.",
      "This is where working with an experienced restoration contractor matters. At HomeStar, we provide detailed scopes of work that capture the full extent of the damage and the proper repair methods. If your kitchen floor needs to be replaced because water damaged the subfloor, we document exactly what's needed — not just a surface patch. Our estimates are itemized line-by-line, which is exactly what adjusters need to process approval.",
      "The restoration itself is an opportunity. When insurance pays to rebuild your damaged kitchen floor, you're getting a new floor. When water damage requires removing cabinets and countertops, that's a chance to upgrade the kitchen you've been meaning to remodel anyway. Insurance pays for the restoration portion, and you can choose to invest the difference for upgrades. Many Hamilton County homeowners use a water damage claim as the catalyst for the kitchen remodel they've been planning.",
      "Common kitchen damage scenario: The dishwasher supply line fails on a Tuesday while you're at work. By the time you come home, water has been running for hours. The hardwood floor in the kitchen is warped and buckled. Water has spread into the dining room. The subfloor is saturated. Mold risk is high. Total restoration cost: $25,000-$45,000 — covered by insurance.",
      "Timeline for kitchen water damage restoration: Day 1 — emergency water extraction and drying setup. Days 2-5 — industrial fans and dehumidifiers dry the space (your restoration company or a remediation specialist handles this). Days 5-7 — adjuster assessment and scope agreement. Weeks 2-4 — demolition, subfloor replacement, and restoration. Weeks 4-6 — new flooring, trim, paint, final touches.",
      "One critical tip: keep receipts for everything. Hotel stays if you can't live in the home, meals out, storage costs for displaced belongings — these are typically covered under your policy's 'additional living expenses' provision. Many homeowners don't realize this and leave thousands of dollars on the table.",
      "Need kitchen restoration after water damage? Call HomeStar at (317) 279-4798. We handle the entire restoration process and work with your insurance company throughout."
    ]},
  { slug:"storm-damage-repair-hamilton-county", title: "Storm Damage Repair in Hamilton County: What Homeowners Need to Know", date: "Apr 24, 2026", read: "7 min", cat: "Insurance", author:"eric-farr", excerpt: "Indiana storms can cause serious damage to your home — roof leaks, siding damage, fallen trees, water intrusion. Here's how to navigate the repair process and insurance claim for storm damage in Hamilton County.",
    body: [
      "Hamilton County gets its share of severe weather — thunderstorms, high winds, hail, and the occasional tornado warning. When a storm damages your home, the repair process can feel overwhelming. Here's what you need to know about storm damage repair in Fishers, Carmel, Noblesville, and surrounding communities.",
      "The most common storm damage in Hamilton County includes roof damage from hail or fallen branches, siding damage from wind-driven debris, window damage, water intrusion through compromised roofs or walls, basement flooding from overwhelmed drainage systems, and deck or fence damage from falling trees.",
      "After a storm, safety comes first. Don't enter rooms with sagging ceilings — water-logged drywall is extremely heavy and can collapse. Stay away from downed power lines. If you smell gas, leave immediately and call the utility company. Once it's safe, start documenting damage with photos and video from every angle.",
      "Filing your insurance claim for storm damage: Contact your insurance company within 24-48 hours. Most policies require prompt reporting. The adjuster will schedule an inspection — be present for this if possible. Walk them through every area of damage you've documented. Get everything in writing.",
      "Beware of storm chasers. After major storms in Hamilton County, out-of-state contractors flood the area offering quick repairs. Many are unlicensed, uninsured, and will be gone before you discover the work is substandard. Always verify Indiana licensing, ask for proof of insurance, check Google reviews, and get a written estimate before signing anything.",
      "When storm damage leads to interior water intrusion — roof leaks that soak ceilings, walls, and floors — the repair often extends far beyond just fixing the roof. Water that enters through a damaged roof can saturate insulation, drywall, and framing throughout the upper level. This is where HomeStar's restoration expertise applies: we handle the complete interior rebuild after the roofing company fixes the exterior.",
      "Storm damage restoration often reveals pre-existing issues. When we open up water-damaged walls after a storm, we sometimes find inadequate insulation, previous water damage that was never addressed, or substandard wiring. Insurance covers the storm damage repair, and addressing these pre-existing issues during the restoration protects your home long-term.",
      "A typical storm damage timeline: Week 1 — emergency tarping, documentation, claim filing. Weeks 2-3 — adjuster inspection and scope agreement. Weeks 3-6 — exterior repairs (roofing, siding). Weeks 4-8 — interior restoration (drywall, painting, flooring, any bathroom or kitchen repairs needed due to water intrusion).",
      "Storm damage doesn't wait and neither should your repair. Call HomeStar at (317) 279-4798 for storm damage assessment and insurance restoration in Hamilton County."
    ]},
];

const VIDEOS = [
  { title: "Luxury Basement Finishing in Westfield, IN | Custom Bar, Theater & Gym Tour", id: "-_IHCWRv8jI", desc: "Full tour of a $150K luxury basement finishing project in Westfield, Indiana — featuring a custom bar with kegerator, home theater, gym, 14-foot red oak mantle, and tongue-and-groove ceilings. Designed with Dovetail Group." },
  { title: "Floor-to-Ceiling Bathroom Remodel in Noblesville, IN", id: "7ww8YOK33B8", desc: "Complete bathroom transformation from floor to ceiling in a Noblesville home." },
  { title: "Full Upper Level Home Remodel in Geist, IN", id: "coWQF-AMLsw", desc: "Watch the full upper level renovation of this beautiful Geist residence." },
  { title: "Luxury Double Shower Bathroom Remodel in Carmel, IN", id: "EM4UCRyGCYs", desc: "A luxurious double shower installation in this stunning Carmel bathroom remodel." },
  { title: "Custom Green Tile Bathroom Remodel in Carmel, IN", id: "OauuZVYCbYY", desc: "Bold green tile brings this Carmel bathroom to life with a one-of-a-kind design." },
  { title: "Jack & Jill Bathroom Remodel in Zionsville, IN", id: "QiuKLitzftY", desc: "A shared Jack & Jill bathroom gets a complete makeover in Zionsville." },
];

const TESTIMONIALS = [
  { name: "Sarah M.", loc: "Carmel, IN", text: "HomeStar completely transformed our kitchen. The attention to detail was incredible, and they finished ahead of schedule. Robb and Eric are the real deal.", rating: 5 },
  { name: "James & Linda K.", loc: "Westfield, IN", text: "Professional from start to finish. The crew was respectful of our home, and the communication throughout the project was outstanding. No surprises, no hidden fees.", rating: 5 },
  { name: "David R.", loc: "Fishers, IN", text: "We've used HomeStar for three projects now—bathroom remodel, basement finish, and a deck build. Consistently excellent work at fair prices. They're our go-to.", rating: 5 },
];

const FAQS = [
  { q: "How do I get a free estimate?", a: "Give us a call at (317) 279-4798 or submit a request through the form on this page. We'll set up a time to visit your home, talk through your project, and provide a detailed written estimate at no cost." },
  { q: "Are you licensed and insured?", a: "Yes — HomeStar Services & Contracting holds full licensing, bonding, and insurance in Indiana, including general liability and workers' compensation. Your home and our crew are fully protected." },
  { q: "How long does a typical remodel take?", a: "It depends on scope. Most bathroom remodels wrap up in 2–4 weeks, kitchens run 4–8 weeks, and basement finishes typically take 6–12 weeks. We'll give you a clear timeline before any work begins." },
  { q: "Do you offer a warranty?", a: "Every project we complete includes a 1-year workmanship warranty. If something isn't right after we finish, we come back and fix it. Quality work should hold up long after the last day on the job." },
  { q: "What areas do you serve?", a: "We work throughout Hamilton County and surrounding communities — including Carmel, Fishers, Geist, Noblesville, Westfield, Zionsville, Brownsburg, Pendleton, McCordsville, and Fortville." },
];

const AREAS = ["Carmel", "Fishers", "Geist", "Noblesville", "Zionsville", "Brownsburg", "Pendleton", "McCordsville", "Fortville", "Westfield"];

/* ─── Styles ──────────────────────────────────────── */
/* The Google Fonts @import that used to sit here is now a <link> in
   index.html, and every <style> that carries this string is rendered
   with dangerouslySetInnerHTML. Both exist for the same reason:
   renderToString HTML-escapes the children of <style>, and <style> is a
   raw-text element, so browsers never decode the entities. Written as
   <style>{css}</style> the prerendered HTML carried
   font-family:&#x27;Plus Jakarta Sans&#x27; and .team-row&gt;div, which
   the CSS parser discards -- so first paint fell back to the UA default
   serif and the team rows lost their layout until hydration replaced
   the node. dangerouslySetInnerHTML writes the string verbatim.
   Do not change these back to <style>{css}</style>. */
const css = `
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'Plus Jakarta Sans',sans-serif;color:${C.text};overflow-x:hidden;-webkit-font-smoothing:antialiased}

.display{font-family:'Bricolage Grotesque',sans-serif}

@keyframes fu{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
@keyframes fi{from{opacity:0}to{opacity:1}}
@keyframes sl{from{opacity:0;transform:translateX(36px)}to{opacity:1;transform:translateX(0)}}
.fu{animation:fu .65s ease-out both}.fi{animation:fi .5s ease-out both}.sl{animation:sl .65s ease-out both}
.d1{animation-delay:.1s;opacity:0}.d2{animation-delay:.2s;opacity:0}.d3{animation-delay:.3s;opacity:0}
.d4{animation-delay:.4s;opacity:0}.d5{animation-delay:.5s;opacity:0}.d6{animation-delay:.6s;opacity:0}

.btn-g{display:inline-flex;align-items:center;gap:8px;padding:14px 30px;background:${C.green};color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:14px;border:none;border-radius:8px;cursor:pointer;text-decoration:none;transition:all .25s;letter-spacing:.01em}
.btn-g:hover{background:${C.greenDark};transform:translateY(-2px);box-shadow:0 8px 24px rgba(92,184,50,.3)}
.btn-n{display:inline-flex;align-items:center;gap:8px;padding:14px 30px;background:${C.navy};color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:14px;border:none;border-radius:8px;cursor:pointer;text-decoration:none;transition:all .25s}
.btn-n:hover{background:${C.navyMid};transform:translateY(-2px);box-shadow:0 8px 24px rgba(27,42,74,.3)}
.btn-o{display:inline-flex;align-items:center;gap:8px;padding:13px 28px;background:transparent;color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:14px;border:2px solid rgba(255,255,255,.35);border-radius:8px;cursor:pointer;text-decoration:none;transition:all .25s}
.btn-o:hover{border-color:#fff;background:rgba(255,255,255,.08)}

.sec{padding:96px 24px}.sec-in{max-width:1160px;margin:0 auto}
.lab{font-weight:800;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${C.green};margin-bottom:12px}
.ttl{font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(28px,4vw,42px);line-height:1.15;color:${C.navy};margin-bottom:18px}
.ttl-w{color:#fff}
.sub{font-size:16px;color:${C.gray};line-height:1.75;max-width:580px}

::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:${C.cream}}::-webkit-scrollbar-thumb{background:${C.navy};border-radius:3px}

@media(min-width:901px) and (max-width:1160px){.desk{gap:15px!important}.desk a{font-size:12.5px!important}}
@media(max-width:900px){.desk{display:none!important}.mob-btn{display:flex!important}.hero-grid{grid-template-columns:1fr!important;gap:32px!important}.testimonial-pair{grid-template-columns:1fr!important;gap:20px!important}}
@media(max-width:760px){#hero{display:block!important;min-height:auto!important;padding-bottom:0!important}.hero-bg-img{height:78vh!important}.hero-overlay{height:78vh!important}.hero-content{padding:120px 22px 44px!important;min-height:78vh!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;justify-content:center!important}.hero-trustbar{position:static!important;backdrop-filter:none!important;background:#0d1830!important;padding:24px 22px!important;border-top:2px solid #5CB832!important}.hero-trustbar-inner{display:grid!important;grid-template-columns:1fr 1fr!important;gap:20px 18px!important;justify-content:start!important}.hero-trust-item{flex-direction:column!important;align-items:flex-start!important;gap:1px!important}.hero-dots{display:none!important}}
@media(min-width:901px){.mob-btn{display:none!important}.mob-menu{display:none!important}}

/* Team page */
@media(max-width:860px){
  .team-row{grid-template-columns:1fr!important;gap:26px!important}
  .team-row>div{order:unset!important}
  .team-row>div:first-child{max-width:420px;margin:0 auto;width:100%}
  .team-split{grid-template-columns:1fr!important}
  /* Stacked: let the square photo be square rather than a cropped letterbox. */
  .team-split-img{aspect-ratio:1/1;height:auto!important;max-height:none!important;min-height:0!important;object-position:center 22%!important}
}
/* Between tablet and desktop the text column is tallest, which squeezes the photo
   cell widest-and-shortest. Hold a floor so faces never get clipped. */
@media(min-width:861px) and (max-width:1180px){
  .team-split-img{min-height:460px!important}
}
`;

/* ─── useVis hook ─────────────────────────────────── */
function useVis(t=0.12){
  const r=useRef(null);const[v,setV]=useState(false);
  useEffect(()=>{const e=r.current;if(!e)return;const o=new IntersectionObserver(([en])=>{if(en.isIntersecting){setV(true);o.disconnect()}},{threshold:t});o.observe(e);return()=>o.disconnect()},[t]);
  return[r,v];
}

/* ─── Nav ─────────────────────────────────────────── */
function Nav({isCity}){
  const[open,setOpen]=useState(false);
  const[sc,setSc]=useState(false);
  useEffect(()=>{const h=()=>setSc(window.scrollY>50);window.addEventListener("scroll",h,{passive:true});return()=>window.removeEventListener("scroll",h)},[]);
  const p=isCity?"/":"";
  const links=[{l:"Services",h:p+"#services"},{l:"Why HomeStar",h:p+"#difference"},{l:"Our Process",h:p+"#process"},{l:"Design",h:p+"#design"},{l:"Projects",h:p+"#projects"},{l:"Team",h:"/team"},{l:"Videos",h:p+"#videos"},{l:"Reviews",h:p+"#reviews"},{l:"Blog",h:p+"#blog"},{l:"Guides",h:p+"#guides"},{l:"Service Areas",h:p+"#areas"},{l:"Contact",h:p+"#contact"}];

  return(
    <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:1000,background:sc?"rgba(27,42,74,.97)":"transparent",backdropFilter:sc?"blur(14px)":"none",transition:"all .35s",borderBottom:sc?"1px solid rgba(255,255,255,.06)":"none"}}>
      {/* Top bar */}
      <div style={{background:sc?"transparent":C.navyDark,transition:"background .35s",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <div style={{maxWidth:1160,margin:"0 auto",padding:"0 24px",display:"flex",justifyContent:"space-between",alignItems:"center",height:sc?0:36,overflow:"hidden",transition:"height .3s"}}>
          <div style={{display:"flex",gap:24,alignItems:"center"}}>
            <a href="tel:+13172794798" style={{color:"rgba(255,255,255,.6)",fontSize:12,fontWeight:600,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>{I.phone} (317) 279-4798</a>
            <span style={{color:"rgba(255,255,255,.3)",fontSize:12}}>Serving Hamilton County, IN</span>
          </div>
          <a href={isCity?"#city-estimate":"#estimate"} style={{color:C.green,fontSize:12,fontWeight:700,textDecoration:"none",letterSpacing:".04em"}}>REQUEST A FREE ESTIMATE</a>
        </div>
      </div>
      {/* Main bar */}
      <div style={{maxWidth:1160,margin:"0 auto",padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between",height:sc?64:72,transition:"height .3s"}}>
        <a href={isCity?"/":"#hero"} style={{textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>
          <img src="/images/logo-mascot.png" alt="HomeStar Services mascot" style={{width:40,height:40,objectFit:"contain"}} />
          <div>
            <div className="display" style={{color:"#fff",fontSize:17,fontWeight:800,letterSpacing:".02em",lineHeight:1.1}}>HOMESTAR</div>
            <div style={{color:C.green,fontSize:9,fontWeight:700,letterSpacing:".11em",lineHeight:1}}>SERVICES & CONTRACTING</div>
          </div>
        </a>
        <div className="desk" style={{display:"flex",alignItems:"center",gap:26}}>
          {links.map(l=><a key={l.h} href={l.h} style={{color:"rgba(255,255,255,.75)",textDecoration:"none",fontSize:13,fontWeight:600,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color=C.green} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.75)"}>{l.l}</a>)}
          <a href={isCity?"#city-estimate":"#estimate"} className="btn-g" style={{padding:"9px 20px",fontSize:13}}>Free Estimate</a>
        </div>
        <button className="mob-btn" onClick={()=>setOpen(!open)} style={{background:"none",border:"none",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center"}}>{open?I.close:I.menu}</button>
      </div>
      {open&&<div className="mob-menu" style={{background:C.navyDark,padding:"16px 24px 28px",display:"flex",flexDirection:"column",gap:14}}>
        {links.map(l=><a key={l.h} href={l.h} onClick={()=>setOpen(false)} style={{color:"#fff",textDecoration:"none",fontSize:15,fontWeight:600,padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,.05)"}}>{l.l}</a>)}
        <a href={isCity?"#city-estimate":"#estimate"} className="btn-g" style={{textAlign:"center",marginTop:8}}>Get a Free Estimate</a>
      </div>}
    </nav>
  );
}

/* ─── Hero ─────────────────────────────────────────── */
/* ─── Hero Photo Showcase ──────────────────────────── */
const HERO_PHOTOS = [
  { src: "/images/westfield-basement-masterpiece-1.jpg", alt: "Luxury custom basement remodel in Westfield Indiana" },
  { src: "/images/geist-three-bath-1.jpg", alt: "Three-bathroom remodel near Geist Fishers Indiana" },
  { src: "/images/geist-upper-level-1.jpg", alt: "Upper level home remodel in Geist Indiana" },
  { src: "/images/fishers-wetroom-2.jpg", alt: "Wet room master bathroom remodel in Fishers Indiana" },
  { src: "/images/bathroom-green-tile-1.jpg", alt: "Custom green tile bathroom in Carmel Indiana" },
  { src: "/images/zionsville-jack-and-jill-1.jpg", alt: "Jack and Jill bathroom remodel Zionsville Indiana" },
  { src: "/images/geist-three-bath-6.jpg", alt: "Three-bathroom remodel near Geist Fishers Indiana" },
];

function Hero(){
  const[idx,setIdx]=useState(0);
  useEffect(()=>{
    /* Preload first 2 images immediately */
    HERO_PHOTOS.slice(0,2).forEach(p=>{const img=new Image();img.src=p.src;});
    const timer=setInterval(()=>setIdx(i=>(i+1)%HERO_PHOTOS.length),6000);
    return()=>clearInterval(timer);
  },[]);
  return(
    <section id="hero" style={{position:"relative",minHeight:"100vh",display:"flex",alignItems:"center",background:C.navyDark,overflow:"hidden"}}>
      {/* Full-bleed background image carousel */}
      {HERO_PHOTOS.map((p,i)=>(
        <img key={p.src} src={p.src} alt={p.alt} loading={i<2?"eager":"lazy"} fetchpriority={i===0?"high":undefined} className="hero-bg-img"
          style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",objectFit:"cover",opacity:idx===i?1:0,transition:"opacity 1.4s ease-in-out",zIndex:0}}/>
      ))}
      {/* Dark gradient overlay for text legibility */}
      <div className="hero-overlay" style={{position:"absolute",top:0,left:0,right:0,height:"100%",zIndex:1,background:`linear-gradient(100deg,${C.navyDark}f2 0%,${C.navyDark}e0 32%,${C.navyDark}80 60%,${C.navyDark}30 100%)`}}/>
      <div className="hero-overlay" style={{position:"absolute",top:0,left:0,right:0,height:"100%",zIndex:1,background:`linear-gradient(to top,${C.navyDark}cc 0%,transparent 30%)`}}/>

      {/* Hero content */}
      <div className="hero-content" style={{maxWidth:1160,margin:"0 auto",padding:"120px 24px 130px",position:"relative",zIndex:2,width:"100%"}}>
        <div style={{maxWidth:680}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(92,184,50,.18)",border:"1px solid rgba(92,184,50,.35)",borderRadius:50,padding:"7px 16px",marginBottom:26}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:"#9ED463",fontWeight:700,fontSize:12,letterSpacing:".06em"}}>FAMILY-OWNED • HAMILTON COUNTY, IN</span>
          </div>

          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(40px,6vw,68px)",lineHeight:1.04,marginBottom:24,textShadow:"0 2px 30px rgba(0,0,0,.4)"}}>
            Major Projects.<br/><span style={{color:C.green}}>Master Craftsmanship.</span>
          </h1>

          <p className="fu d3" style={{color:"rgba(255,255,255,.82)",fontSize:19,lineHeight:1.7,maxWidth:540,marginBottom:36,textShadow:"0 1px 16px rgba(0,0,0,.5)"}}>
            Full-service home remodeling for Hamilton County, Indiana and the surrounding communities. Licensed contractors, honest pricing, and results that speak for themselves.
          </p>

          <div className="fu d4" style={{display:"flex",flexWrap:"wrap",gap:14}}>
            <a href="#estimate" className="btn-g" style={{fontSize:15,padding:"16px 34px"}}>Get a Free Estimate {I.arrow}</a>
            <a href="#services" className="btn-o">View Our Services</a>
          </div>
        </div>
      </div>

      {/* Slim trust bar pinned to bottom */}
      <div className="hero-trustbar" style={{position:"absolute",bottom:0,left:0,right:0,zIndex:3,background:"rgba(13,24,48,.82)",backdropFilter:"blur(8px)",borderTop:"1px solid rgba(92,184,50,.4)",padding:"16px 24px"}}>
        <div className="hero-trustbar-inner" style={{maxWidth:1160,margin:"0 auto",display:"flex",flexWrap:"wrap",gap:"14px 40px",alignItems:"center",justifyContent:"center"}}>
          {[{n:"100+",l:"Projects Completed"},{n:"5.0★",l:"Google Rating"},{n:"25-Year",l:"Waterproofing Warranty"},{n:"1-Year",l:"Workmanship Warranty"},{n:"100%",l:"Licensed & Insured"}].map(b=>
            <div key={b.l} className="hero-trust-item" style={{display:"flex",alignItems:"baseline",gap:8}}>
              <span className="display" style={{color:"#6FD13C",fontSize:20,fontWeight:800}}>{b.n}</span>
              <span style={{color:"rgba(255,255,255,.92)",fontSize:12.5,fontWeight:600,letterSpacing:".02em"}}>{b.l}</span>
            </div>
          )}
          <a href="https://www.bbb.org/us/in/fishers/profile/general-contractor/homestar-services-and-contracting-inc-0382-90065629/#sealclick" target="_blank" rel="nofollow" style={{display:"flex",alignItems:"center"}}>
            <img src="https://seal-indy.bbb.org/seals/blue-seal-200-42-whitetxt-bbb-90065629.png" style={{border:0,height:34}} alt="Homestar Services and Contracting, Inc. BBB Business Review"/>
          </a>
          <a href="https://www.angi.com/companylist/us/in/carmel/homestar-services-and-contracting-construction-contracting-thehomestarservicecom-reviews-149521817.htm" target="_blank" rel="nofollow" style={{display:"flex",alignItems:"center"}}>
            <img src="/images/angi-badge.png" style={{border:0,height:34}} alt="HomeStar Services and Contracting on Angi — 5.0 Rated"/>
          </a>
          <a href="https://directory.bagi.com/directory/Details/homestar-services-and-contracting-4883083" target="_blank" rel="nofollow" style={{display:"flex",alignItems:"center"}}>
            <img src="/images/bagi-badge.png" style={{border:0,height:34}} alt="HomeStar member of Builders Association of Greater Indianapolis BAGI"/>
          </a>
        </div>
      </div>

      {/* Carousel position indicators */}
      <div style={{position:"absolute",bottom:90,right:24,zIndex:3,display:"flex",gap:6}} className="hero-dots">
        {HERO_PHOTOS.map((_,i)=>(
          <div key={i} style={{width:idx===i?20:6,height:6,borderRadius:3,background:idx===i?"#fff":"rgba(255,255,255,.4)",transition:"all .4s ease"}}/>
        ))}
      </div>
    </section>
  );
}

/* ─── Services ─────────────────────────────────────── */
function Services(){
  const[ref,vis]=useVis();
  return(
    <section id="services" className="sec" style={{background:"#fff"}} ref={ref}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:60}}>
          <div className="lab">What We Do</div>
          <h2 className="ttl">Comprehensive Remodeling Services</h2>
          <p className="sub" style={{margin:"0 auto"}}>From kitchens and bathrooms to basements and outdoor spaces — our licensed team handles every phase of your project with precision and care.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:22}}>
          {SVC.map((s,i)=>
            <div key={s.title} className={vis?`fu d${i%6+1}`:""} style={{padding:"32px 28px",borderRadius:14,border:`1px solid ${C.sand}`,background:"#fff",transition:"all .3s",cursor:"pointer",position:"relative",overflow:"hidden"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 14px 40px rgba(92,184,50,.1)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:4,background:`linear-gradient(90deg,${s.color},${s.color}88)`,borderRadius:"14px 14px 0 0"}}/>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,marginTop:4}}>
                <div style={{width:10,height:10,borderRadius:3,background:s.color,flexShrink:0}}/>
                <span style={{fontSize:11,fontWeight:700,letterSpacing:".07em",color:C.gray,textTransform:"uppercase"}}>{s.tag}</span>
              </div>
              <h3 className="display" style={{fontSize:19,fontWeight:700,color:C.navy,marginBottom:10}}>{s.title}</h3>
              <p style={{color:C.gray,lineHeight:1.7,fontSize:14}}>{s.desc}</p>
              <a href={s.href} style={{marginTop:16,color:C.green,fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:6,textDecoration:"none"}}>{s.href.startsWith("/")?"Learn More":"View Our Work"} {I.arrow}</a>
              {s.href==="/bathroom-remodeling"&&<a href="/bathroom-remodeling-fishers-in" style={{marginTop:8,color:C.gray,fontWeight:600,fontSize:12.5,display:"inline-block",textDecoration:"none"}}>Bathroom remodeling in Fishers, where we are based →</a>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── The HomeStar Difference ──────────────────────── */
function Difference(){
  const[ref,vis]=useVis();
  const items = [
    {
      title: "Schluter Pro Certified Installers",
      desc: "We exclusively use the complete Schluter System — Ditra for floors, Kerdi for walls, and Schluter shower pans. This 100% waterproof system absorbs natural house movement, preventing cracked tiles and water damage. Because our installers are Schluter Pro Certified, your project is backed by a 25-year manufacturer's warranty.",
      highlight: "25-Year Warranty",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>,
    },
    {
      title: "Licensed Plumbers & Electricians Only",
      desc: "Every plumbing and electrical component of your project is handled by fully licensed tradespeople — not handymen, not apprentices. We don't cut corners on the professionals responsible for your family's safety and code compliance.",
      highlight: "Fully Licensed",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
    },
    {
      title: "3D Design Renderings",
      desc: "Before any work begins, we create detailed 3D renderings of your space so you can see exactly how your new room will look. We refine the design based on your feedback until every detail is right — tile patterns, fixtures, lighting, and layout.",
      highlight: "See It Before We Build It",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>,
    },
    {
      title: "Responsive Communication & Accountability",
      desc: "You'll never be left wondering what's happening with your project. Our team provides timely updates, answers your calls and messages promptly, and takes full accountability for every detail — from the first consultation through final walkthrough.",
      highlight: "Always In The Loop",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
    },
    {
      title: "Premium Materials, Not Shortcuts",
      desc: "What goes under your tile matters more than the tile itself. While other contractors use standard cement board to save money, we invest in the Schluter System — the industry gold standard for waterproofing and long-term durability.",
      highlight: "Built to Last",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    },
    {
      title: "Locally Owned & Community Rooted",
      desc: "We're a small business deeply connected to Hamilton County. Your neighbors are our clients, and our reputation is built on every project we complete. Licensed with the State of Indiana, fully insured, and bonded.",
      highlight: "Your Neighbors Trust Us",
      icon: <svg width="28" height="28" fill="none" stroke={C.green} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    },
  ];

  return(
    <section id="difference" className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,position:"relative",overflow:"hidden"}} ref={ref}>
      <div style={{position:"absolute",top:-80,left:-80,width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(92,184,50,.08) 0%,transparent 70%)"}}/>
      <div className="sec-in" style={{position:"relative",zIndex:2}}>
        <div style={{textAlign:"center",marginBottom:56}}>
          <div className="lab">Why HomeStar</div>
          <h2 className="ttl ttl-w">The HomeStar Difference</h2>
          <p className="sub" style={{margin:"0 auto",color:"rgba(255,255,255,.45)"}}>We're not the cheapest option — and that's by design. Here's what you get when you choose a contractor who invests in doing it right.</p>
        </div>

        {/* Schluter callout */}
        <div className={vis?"fu d1":""} style={{background:"rgba(92,184,50,.08)",border:"1px solid rgba(92,184,50,.2)",borderRadius:16,padding:"32px 36px",marginBottom:36,display:"flex",flexWrap:"wrap",gap:32,alignItems:"center"}}>
          <div style={{flex:"1 1 400px"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(92,184,50,.15)",borderRadius:50,padding:"6px 14px",marginBottom:16}}>
              <span style={{color:C.green,fontWeight:800,fontSize:11,letterSpacing:".08em"}}>SCHLUTER PRO CERTIFIED</span>
            </div>
            <h3 className="display" style={{color:"#fff",fontSize:22,marginBottom:10}}>The Hidden Investment That Changes Everything</h3>
            <p style={{color:"rgba(255,255,255,.55)",fontSize:14,lineHeight:1.75}}>What goes <strong style={{color:"#fff"}}>under</strong> your tile matters more than the tile itself. We exclusively use the complete Schluter waterproofing system — the bright orange material that's 100% waterproof and absorbs natural house movement. Standard cement board is rigid, absorbs moisture over time, and leads to cracked tiles and water damage. Our approach costs more upfront but protects your investment for decades.</p>
          </div>
          <div style={{flex:"0 0 auto",display:"flex",gap:20}}>
            {[{label:"Schluter System",sub:"100% waterproof",color:C.green},{label:"Cement Board",sub:"Absorbs moisture",color:"#888"}].map(c=>
              <div key={c.label} style={{textAlign:"center",padding:"20px 24px",borderRadius:12,background:"rgba(255,255,255,.05)",border:`1px solid ${c.color}33`,minWidth:130}}>
                <div className="display" style={{color:c.color,fontSize:14,fontWeight:700,marginBottom:4}}>{c.label}</div>
                <div style={{color:"rgba(255,255,255,.4)",fontSize:11}}>{c.sub}</div>
              </div>
            )}
          </div>
        </div>

        {/* Cards grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:20}}>
          {items.map((item,i)=>
            <div key={item.title} className={vis?`fu d${i%6+1}`:""} style={{padding:"28px 26px",borderRadius:14,background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(92,184,50,.3)";e.currentTarget.style.transform="translateY(-3px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.07)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
                <div style={{width:44,height:44,borderRadius:10,background:"rgba(92,184,50,.1)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{item.icon}</div>
                <div>
                  <h3 className="display" style={{color:"#fff",fontSize:16,lineHeight:1.3}}>{item.title}</h3>
                  <span style={{color:C.green,fontSize:11,fontWeight:700,letterSpacing:".04em"}}>{item.highlight}</span>
                </div>
              </div>
              <p style={{color:"rgba(255,255,255,.45)",fontSize:13,lineHeight:1.7}}>{item.desc}</p>
            </div>
          )}
        </div>

        <div style={{textAlign:"center",marginTop:44}}>
          <a href="#estimate" className="btn-g" style={{fontSize:15,padding:"16px 34px"}}>Get a Free Estimate {I.arrow}</a>
        </div>
      </div>
    </section>
  );
}

/* ─── Our Process ──────────────────────────────────── */
function OurProcess(){
  const[ref,vis]=useVis();
  return(
    <section id="process" className="sec" style={{background:C.cream}} ref={ref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"HowTo",name:"How HomeStar's Remodeling Process Works",description:"Our 3-step process takes your remodeling project from initial consultation to completed build with transparent pricing and daily communication.",step:PROCESS.map((p,i)=>({"@type":"HowToStep",position:i+1,name:p.title,text:p.text}))})}}/>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:60}}>
          <div className="lab">How We Work</div>
          <h2 className="ttl">A Clear Process from Start to Finish</h2>
          <p className="sub" style={{margin:"0 auto"}}>No surprises, no guesswork. Here's exactly how we take your project from idea to completion.</p>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:32}}>
          {PROCESS.map((p,i)=>
            <div key={p.step} className={vis?`fu d${i+1}`:""} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:40,alignItems:"center",background:"#fff",borderRadius:16,padding:"40px 36px",boxShadow:"0 2px 16px rgba(0,0,0,.04)",border:`1px solid ${C.sand}`}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
                  <div style={{width:48,height:48,borderRadius:12,background:C.greenMuted,display:"flex",alignItems:"center",justifyContent:"center"}}>{p.icon}</div>
                  <div>
                    <span className="display" style={{fontSize:12,fontWeight:800,color:C.green,letterSpacing:".1em"}}>STEP {p.step}</span>
                    <h3 className="display" style={{fontSize:22,fontWeight:700,color:C.navy,lineHeight:1.2}}>{p.title}</h3>
                  </div>
                </div>
                <p style={{color:C.grayDark,fontWeight:600,fontSize:15,marginBottom:10,fontStyle:"italic"}}>{p.sub}</p>
                <p style={{color:C.gray,lineHeight:1.75,fontSize:14}}>{p.text}</p>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                {p.bullets.map(b=><div key={b} style={{display:"flex",alignItems:"flex-start",gap:10}}>
                  {I.check}<span style={{fontSize:14,color:C.grayDark,lineHeight:1.5}}>{b}</span>
                </div>)}
              </div>
            </div>
          )}
        </div>
        {/* Portal — runs through every step above, not a step of its own */}
        <div style={{marginTop:40,padding:"30px 32px",background:"#fff",border:`1px solid ${C.sand}`,borderLeft:`4px solid ${C.green}`,borderRadius:"0 16px 16px 0"}}>
          <div className="lab" style={{marginBottom:6}}>Running Through All Three Steps</div>
          <h3 className="display" style={{color:C.navy,fontSize:21,marginBottom:10}}>Your Project Portal</h3>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.8,marginBottom:14}}>Every step above happens somewhere you can see it. From the first estimate to the final walkthrough, you get a private project portal — your scope and pricing kept permanently, a guided selections studio where every choice is tracked against its allowance in real time, live phase status, progress photos, and change orders priced and signed before any work continues. Come in under an allowance and that money is credited back to you. Your interior designer or architect can be given access too.</p>
          <a href="/client-portal" style={{color:C.green,fontWeight:700,fontSize:14.5,textDecoration:"none"}}>See how the client portal works {I.arrow}</a>
        </div>

        {/* After project */}
        <div style={{textAlign:"center",marginTop:48,padding:"36px 28px",background:`linear-gradient(135deg,${C.navy},${C.navyLight})`,borderRadius:16}}>
          <div style={{marginBottom:12}}>{I.shield}</div>
          <h3 className="display" style={{color:"#fff",fontSize:22,marginBottom:8}}>After the Project — We Stand Behind Our Work</h3>
          <p style={{color:"rgba(255,255,255,.55)",fontSize:14,lineHeight:1.7,maxWidth:560,margin:"0 auto 20px"}}>Every project includes a 1-year workmanship warranty. If anything needs attention after we're done, we come back and take care of it. That's our commitment to you.</p>
          <a href="#estimate" className="btn-g">Start Your Project {I.arrow}</a>
        </div>
      </div>
    </section>
  );
}

/* ─── Image Carousel ───────────────────────────────── */
function Carousel({ images, color, title }) {
  const [idx, setIdx] = useState(0);
  const hasImages = images && images.length > 0;
  const multi = hasImages && images.length > 1;

  if (!hasImages) {
    return (
      <div style={{height:230,background:`linear-gradient(135deg,${color},${color}aa)`,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
        <div style={{position:"absolute",inset:0,opacity:.06,backgroundImage:"repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(255,255,255,.5) 10px,rgba(255,255,255,.5) 11px)"}}/>
        <span style={{color:"rgba(255,255,255,.25)",fontSize:12,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase"}}>Project Photo</span>
      </div>
    );
  }

  return (
    <div style={{position:"relative",height:230,overflow:"hidden",background:C.navyDark}}>
      <img
        src={images[idx].src}
        alt={images[idx].alt || title}
        style={{width:"100%",height:"100%",objectFit:"cover",transition:"opacity .3s ease"}}
        loading="lazy"
      />
      {multi && (
        <>
          <button onClick={(e)=>{e.stopPropagation();setIdx(idx===0?images.length-1:idx-1)}}
            style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",width:34,height:34,borderRadius:"50%",background:"rgba(0,0,0,.5)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",transition:"background .2s",backdropFilter:"blur(4px)"}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,.75)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,.5)"}
          >{I.chevL}</button>
          <button onClick={(e)=>{e.stopPropagation();setIdx(idx===images.length-1?0:idx+1)}}
            style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",width:34,height:34,borderRadius:"50%",background:"rgba(0,0,0,.5)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",transition:"background .2s",backdropFilter:"blur(4px)"}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,.75)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,.5)"}
          >{I.chevR}</button>
          {/* Dot indicators */}
          <div style={{position:"absolute",bottom:10,left:"50%",transform:"translateX(-50%)",display:"flex",gap:6}}>
            {images.map((_,j)=>(
              <button key={j} onClick={(e)=>{e.stopPropagation();setIdx(j)}}
                style={{width:idx===j?18:7,height:7,borderRadius:4,background:idx===j?"#fff":"rgba(255,255,255,.45)",border:"none",cursor:"pointer",transition:"all .25s",padding:0}}
              />
            ))}
          </div>
          {/* Counter */}
          <div style={{position:"absolute",top:10,right:12,background:"rgba(0,0,0,.55)",color:"#fff",fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,backdropFilter:"blur(4px)"}}>
            {idx+1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Projects ─────────────────────────────────────── */
function DesignSection(){
  const[ref,vis]=useVis();
  const paths = [
    { t:"Bring your own designer",
      d:"Already working with an interior designer or architect — here or in another state? We build to their drawings and finish schedule. They keep the design credit and portal access; we run the trades and hold the schedule.",
      tag:"Most common" },
    { t:"Use our in-house design",
      d:"No designer yet and don't want to hire one? Our own design team handles layout, selections and 3D renderings before demolition, so you approve the finished room before a wall moves.",
      tag:"One contract" },
    { t:"Let us introduce you",
      d:"Want a designer but don't know where to start? We'll connect you with design firms we have built for and let you pick. No obligation to use ours.",
      tag:"Your choice" },
  ];
  return(
    <section id="design" className="sec" style={{background:C.cream}} ref={ref}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:48}}>
          <div className="lab">Design</div>
          <h2 className="ttl">Design Your Way, Built By One Team</h2>
          <p className="sub" style={{margin:"0 auto"}}>We are a design-build remodeler — design, permits, licensed trades and construction under one contract. What we don't do is force you to use our designer to get our builders.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:22}}>
          {paths.map((x,i)=>
            <div key={x.t} className={vis?`fu d${i+1}`:""} style={{background:"#fff",borderRadius:16,padding:"30px 28px",boxShadow:"0 2px 16px rgba(0,0,0,.04)",border:`1px solid ${C.sand}`,display:"flex",flexDirection:"column"}}>
              <div style={{display:"inline-flex",alignSelf:"flex-start",background:C.greenMuted,color:C.green,borderRadius:50,padding:"5px 12px",fontSize:11,fontWeight:700,letterSpacing:".05em",textTransform:"uppercase",marginBottom:14}}>{x.tag}</div>
              <h3 className="display" style={{color:C.navy,fontSize:19,fontWeight:700,marginBottom:10}}>{x.t}</h3>
              <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.75,margin:0}}>{x.d}</p>
            </div>
          )}
        </div>
        <div style={{marginTop:30,background:`linear-gradient(135deg,${C.navyDark},${C.navy})`,borderRadius:16,padding:"30px 34px"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:26,alignItems:"center"}}>
            <div>
              <div className="lab" style={{color:C.green}}>Design Partners</div>
              <h3 className="display" style={{color:"#fff",fontSize:20,margin:"6px 0 10px"}}>Designers We've Built For</h3>
              <p style={{color:"rgba(255,255,255,.75)",fontSize:14.5,lineHeight:1.75,margin:0}}>Three completed projects with <a href="https://dovetailgroupindy.com/" target="_blank" rel="noopener noreferrer" style={{color:"#fff",fontWeight:700}}>Dovetail Group</a> of Carmel, and a Zionsville lower level built to the drawings of <a href="https://www.hollyjohnsonrealestate.com" target="_blank" rel="noopener noreferrer" style={{color:"#fff",fontWeight:700}}>Holly Johnson</a> — the homeowners' own designer, working with us from Denver.</p>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <a href="/design-build-fishers-in" className="btn-g" style={{textAlign:"center",textDecoration:"none"}}>Design-Build: The Three Routes {I.arrow}</a>
              <a href="/blog/designer-vs-design-build-vs-general-contractor" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",textAlign:"center"}}>Designer vs. design-build vs. GC — which do you need? →</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Optional per-category ordering. A project can pin itself to the front of one category's list with
   catPriority:{"Whole Home":1} without moving anywhere else — lower sorts first, anything unset
   falls back to 99. Array.sort is stable, so unpinned projects keep their natural PROJECTS order
   and the "All" grid is unaffected. */
const catRank=(p,cat)=>(p.catPriority&&p.catPriority[cat])||99;
const sortForCat=(list,cat)=>list.slice().sort((a,b)=>catRank(a,cat)-catRank(b,cat));

function Projects(){
  const[ref,vis]=useVis();
  const[filter,setFilter]=useState("All");
  /* Projects carry one primary `cat` plus an optional `cats` array of secondary categories, so a
     project can be filed as e.g. Basement AND surface under Whole Home without being re-filed.
     Both the filter buttons and the filter itself must honour `cats` — matching on `cat` alone
     hid the multi-phase Zionsville projects from the Whole Home filter. */
  const cats=["All",...new Set(PROJECTS.flatMap(p=>[p.cat,...(p.cats||[])]))];
  const filtered=filter==="All"?PROJECTS:sortForCat(PROJECTS.filter(p=>p.cat===filter||(p.cats||[]).includes(filter)),filter);
  return(
    <section id="projects" className="sec" style={{background:"#fff"}} ref={ref}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:48}}>
          <div className="lab">Our Portfolio</div>
          <h2 className="ttl">Real Projects. Real Homes. Real Results.</h2>
          <p className="sub" style={{margin:"0 auto"}}>See the difference HomeStar makes in real homes across Hamilton County. Our portfolio showcases the quality and care we bring to every project.</p>
        </div>
        <div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:8,marginBottom:36}}>
          {cats.map(c=><button key={c} onClick={()=>setFilter(c)} style={{padding:"9px 20px",borderRadius:50,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,letterSpacing:".02em",fontFamily:"'Plus Jakarta Sans',sans-serif",background:filter===c?C.navy:"#fff",color:filter===c?"#fff":C.grayDark,transition:"all .2s",boxShadow:filter===c?"0 4px 14px rgba(27,42,74,.2)":"0 1px 4px rgba(0,0,0,.06)"}}>{c}</button>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:22}}>
          {filtered.map((p,i)=>
            <div key={p.title} className={vis?`fu d${i%6+1}`:""} style={{borderRadius:14,overflow:"hidden",background:"#fff",boxShadow:"0 2px 10px rgba(0,0,0,.05)",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-5px)";e.currentTarget.style.boxShadow="0 14px 44px rgba(0,0,0,.1)"}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 2px 10px rgba(0,0,0,.05)"}}>
              <Carousel images={p.images} color={p.color} title={p.title} />
              <div style={{padding:"20px 24px 24px"}}>
                <span style={{fontSize:10,fontWeight:700,letterSpacing:".08em",color:C.green,textTransform:"uppercase"}}>{p.cat}</span>
                <h3 className="display" style={{fontSize:17,color:C.navy,marginTop:6}}>{p.title}</h3>
                {p.desc && <p style={{color:C.gray,fontSize:13,lineHeight:1.6,marginTop:8}}>{p.desc}</p>}
                {p.slug&&<a href={`/projects/${p.slug}`} style={{display:"inline-flex",alignItems:"center",gap:5,color:C.green,fontWeight:700,fontSize:12,textDecoration:"none",marginTop:10}}>View Case Study {I.arrow}</a>}
                {!p.slug&&p.images && p.images.length > 1 && <div style={{marginTop:10,color:C.gray,fontSize:11,fontWeight:600}}>{p.images.length} photos</div>}
              </div>
            </div>
          )}
        </div>
        <div style={{textAlign:"center",marginTop:44}}>
          <a href="#contact" className="btn-n">View Full Portfolio {I.arrow}</a>
        </div>
      </div>
    </section>
  );
}

/* ─── Videos ───────────────────────────────────────── */
function YouTubeFacade({id,title,vertical=true}){
  const[play,setPlay]=useState(false);
  return(
    <div style={{position:"relative",width:"100%",paddingTop:vertical?"177.78%":"56.25%",background:C.navyDark}}>
      {play?(
        <iframe
          src={`https://www.youtube.com/embed/${id}?autoplay=1`}
          title={title}
          style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none"}}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ):(
        <button onClick={()=>setPlay(true)} aria-label={`Play ${title}`}
          style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none",cursor:"pointer",background:"none",padding:0}}>
          <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt={title}
            loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.25)",display:"flex",alignItems:"center",justifyContent:"center",transition:"background .3s"}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,.1)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,.25)"}>
            <div style={{width:64,height:64,borderRadius:"50%",background:"rgba(255,0,0,.9)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 20px rgba(0,0,0,.4)"}}>
              {I.play}
            </div>
          </div>
        </button>
      )}
    </div>
  );
}

function Videos(){
  const[ref,vis]=useVis();
  return(
    <section id="videos" className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}} ref={ref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(VIDEOS.map(v=>({"@context":"https://schema.org","@type":"VideoObject",name:v.title,description:v.desc,thumbnailUrl:`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`,uploadDate:"2025-01-01",contentUrl:`https://www.youtube.com/watch?v=${v.id}`,embedUrl:`https://www.youtube.com/embed/${v.id}`,publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})))}}/>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:52}}>
          <div className="lab">See Our Work in Action</div>
          <h2 className="ttl ttl-w">Video Walkthroughs</h2>
          <p className="sub" style={{margin:"0 auto",color:"rgba(255,255,255,.45)"}}>Watch our process and results up close with behind-the-scenes project videos.</p>
        </div>
        {/* Horizontal scroll container for vertical Shorts */}
        <div style={{display:"flex",gap:20,overflowX:"auto",paddingBottom:16,scrollSnapType:"x mandatory",WebkitOverflowScrolling:"touch"}}>
          {VIDEOS.map((v,i)=>
            <div key={v.id} className={vis?`fu d${i+1}`:""} style={{minWidth:280,maxWidth:300,flexShrink:0,borderRadius:14,overflow:"hidden",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",scrollSnapAlign:"start",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(92,184,50,.35)";e.currentTarget.style.transform="translateY(-4px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.08)";e.currentTarget.style.transform="translateY(0)"}}>
              <YouTubeFacade id={v.id} title={v.title}/>
              <div style={{padding:"18px 20px 22px"}}>
                <h3 className="display" style={{color:"#fff",fontSize:14,marginBottom:8,lineHeight:1.35}}>{v.title}</h3>
                <p style={{color:"rgba(255,255,255,.4)",fontSize:12,lineHeight:1.6}}>{v.desc}</p>
              </div>
            </div>
          )}
        </div>
        {/* Scroll hint */}
        <div style={{textAlign:"center",marginTop:16,color:"rgba(255,255,255,.25)",fontSize:12,fontWeight:600}}>
          ← Swipe to see more videos →
        </div>
      </div>
    </section>
  );
}

/* ─── Blog ─────────────────────────────────────────── */
function Blog(){
  const[ref,vis]=useVis();

  return(
    <section id="blog" className="sec" style={{background:"#fff"}} ref={ref}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:52}}>
          <div className="lab">Expert Tips & Insights</div>
          <h2 className="ttl">From the HomeStar Blog</h2>
          <p className="sub" style={{margin:"0 auto"}}>Helpful guides, project inspiration, and homeowner tips from our team.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:22}}>
          {[...BLOG].reverse().map((b,i)=>
            <a key={b.slug} href={`/blog/${b.slug}`} className={vis?`fu d${i+1}`:""} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`,transition:"all .3s",cursor:"pointer",textDecoration:"none",display:"block"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.07)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
              <div style={{height:5,background:`linear-gradient(90deg,${C.navy},${C.green})`}}/>
              <div style={{padding:"24px 24px 28px"}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                  <span style={{fontSize:10,fontWeight:700,letterSpacing:".07em",color:C.green,textTransform:"uppercase",background:C.greenMuted,padding:"3px 10px",borderRadius:50}}>{b.cat}</span>
                  <span style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:C.gray}}>{I.clock} {b.read}</span>
                </div>
                <h3 className="display" style={{fontSize:17,color:C.navy,marginBottom:10,lineHeight:1.3}}>{b.title}</h3>
                <p style={{color:C.gray,fontSize:13,lineHeight:1.7,marginBottom:14}}>{b.excerpt}</p>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{color:C.gray,fontSize:12}}>{b.date}</span>
                  <span style={{color:C.green,fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:5}}>Read More {I.arrow}</span>
                </div>
              </div>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── Blog Post Page (full indexable page) ────────── */
function BlogPostPage({post}){
  useCanonical("blog/"+post.slug);

  useEffect(()=>{
    /* seoTitle/metaDesc exist because the on-page title and the excerpt are written
       for a reader browsing the blog, and Google truncates at roughly 60 and 155
       characters. Several posts were ranking on page one and serving a chopped
       title with a description that stopped mid-sentence. Where a post supplies
       these, they win, and the shorter suffix goes with them. */
    document.title=fitTitle(post.seoTitle?post.seoTitle+" | HomeStar":post.title+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(post.metaDesc||post.excerpt));
  },[post]);

  /* Find related posts (same category, different post) */
  /* Related posts were picked by BLOG array order within a category, which is
     not relevance - it is whichever two posts happen to sit nearest the top of
     the array. Measured on the built output 2026-11-14: the best-performing
     post on the whole site, schluter-vs-cement-board-waterproofing, had 4
     inbound internal links, while two posts added that morning had 12 each
     purely for being inserted at the top.

     An explicit `related` list now takes precedence, which is what lets the
     Schluter cluster interlink deliberately. Posts without one keep the old
     behaviour unchanged. */
  const related=(post.related&&post.related.length
    ? post.related.map(sl=>BLOG.find(b=>b.slug===sl)).filter(Boolean).slice(0,3)
    : BLOG.filter(b=>b.cat===post.cat&&b.slug!==post.slug).slice(0,2));

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Blog",url:"/#blog"},{name:post.title}]}/>
      {post.faq&&post.faq.length>0&&<FaqSchema faqs={post.faq}/>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"BlogPosting",headline:post.title,description:post.excerpt,datePublished:post.date,...(post.images&&post.images[0]?{image:"https://www.thehomestarservice.com"+post.images[0].src}:{}),author:{"@type":"Person",name:(post.author?post.author==="robb-rice":BLOG.findIndex(b=>b.slug===post.slug)%2===1)?"Robb Rice":"Eric Farr",url:"https://www.thehomestarservice.com/about/"+((post.author?post.author==="robb-rice":BLOG.findIndex(b=>b.slug===post.slug)%2===1)?"robb-rice":"eric-farr")},publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:720,margin:"0 auto",position:"relative",zIndex:2}}>
          <div className="fu d1" style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
            <span style={{fontSize:11,fontWeight:700,letterSpacing:".07em",color:C.green,textTransform:"uppercase",background:C.greenMuted,padding:"4px 12px",borderRadius:50}}>{post.cat}</span>
            <span style={{display:"flex",alignItems:"center",gap:4,fontSize:12,color:"rgba(255,255,255,.5)"}}>{I.clock} {post.read}</span>
            <span style={{color:"rgba(255,255,255,.4)",fontSize:12}}>• {post.date}</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.2,marginBottom:16}}>{post.title}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:16,lineHeight:1.7}}>{post.excerpt}</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div style={{maxWidth:720,margin:"0 auto",padding:"0 24px"}}>
          {post.quickAnswer&&(
            <div style={{marginBottom:28,padding:"22px 26px",background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0"}}>
              <div className="lab" style={{marginBottom:8}}>Quick Answer</div>
              <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>{post.quickAnswer}</p>
            </div>
          )}

          {post.body&&post.body.map((p,i)=>
            <p key={i} style={{color:C.grayDark,fontSize:16,lineHeight:1.9,marginBottom:20}}>{p}</p>
          )}

          {/* Optional `images` on a post: photographs of our own work used as
              evidence for a technical claim, not decoration. A waterproofing
              assembly is only visible for the few days between the board going
              up and the tile going on, so these are the only proof that exists
              that a shower was built the way the text says it was. */}
          {post.images&&post.images.length>0&&(
            <figure style={{margin:"34px 0 10px"}}>
              {post.images.map((im,i)=>
                <div key={i} style={{marginBottom:22}}>
                  <img src={im.src} alt={im.alt} loading="lazy"
                    style={{width:"100%",height:"auto",borderRadius:12,border:`1px solid ${C.sand}`,display:"block"}}/>
                  {im.caption&&<figcaption style={{color:C.gray,fontSize:13.5,lineHeight:1.7,marginTop:9}}>{im.caption}</figcaption>}
                </div>
              )}
            </figure>
          )}

          {post.faq&&post.faq.length>0&&(
            <div style={{marginTop:40}}>
              <h2 className="display" style={{color:C.navy,fontSize:22,marginBottom:20}}>Frequently Asked Questions</h2>
              {post.faq.map((f,i)=>
                <div key={i} style={{padding:"20px 0",borderBottom:i<post.faq.length-1?`1px solid ${C.sand}`:"none"}}>
                  <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:8}}>{f.q}</h3>
                  <p style={{color:C.grayDark,fontSize:15,lineHeight:1.8,margin:0}}>{f.a}</p>
                </div>
              )}
            </div>
          )}

          {/* Author Attribution */}
          {(()=>{
            /* Explicit post.author wins; otherwise fall back to index parity so existing
               posts keep the byline they have always had. */
            const idx=BLOG.findIndex(b=>b.slug===post.slug);
            const isRobb=post.author?post.author==="robb-rice":idx%2===1;
            const authorName=isRobb?"Robb Rice":"Eric Farr";
            const authorSlug=isRobb?"robb-rice":"eric-farr";
            const authorInitials=isRobb?"RR":"EF";
            return(
              <div style={{display:"flex",alignItems:"center",gap:16,padding:"20px 24px",background:C.cream,borderRadius:12,marginTop:32,marginBottom:8}}>
                <div style={{width:48,height:48,borderRadius:"50%",background:C.navy,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:18,flexShrink:0}}>{authorInitials}</div>
                <div>
                  <a href={`/about/${authorSlug}`} style={{color:C.navy,fontWeight:700,fontSize:14,textDecoration:"none"}}>{authorName}</a>
                  <div style={{color:C.gray,fontSize:12}}>Co-Founder, HomeStar Services & Contracting · Schluter Pro Certified</div>
                </div>
              </div>
            );
          })()}

          <div style={{marginTop:32,padding:"28px 32px",background:C.cream,borderRadius:14,textAlign:"center"}}>
            <p className="display" style={{color:C.navy,fontSize:18,marginBottom:12}}>Ready to start your project?</p>
            <a href="/#estimate" className="btn-g">Get a Free Estimate {I.arrow}</a>
          </div>

          {post.cat==="Bathroom"&&(
            <div style={{marginTop:32,padding:"28px 32px",background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:16}}>More Bathroom Remodeling Resources</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <a href="/bathroom-remodeling" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Bathroom Remodeling in Hamilton County, Indiana — costs, process & FAQs</a>
                <a href="/guide/bathroom-remodeling-hamilton-county" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Complete Bathroom Remodeling Guide for Hamilton County, IN</a>
                <a href="/bathroom-remodeling-fishers-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Bathroom Remodeling in Fishers, IN</a>
                <a href="/bathroom-remodeling-carmel-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Bathroom Remodeling in Carmel, IN</a>
                <a href="/bathroom-remodeling-westfield-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Bathroom Remodeling in Westfield, IN</a>
                <a href="/bathroom-remodeling-noblesville-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Bathroom Remodeling in Noblesville, IN</a>
              </div>
            </div>
          )}

          {post.slug==="designer-vs-design-build-vs-general-contractor"&&(
            <div style={{marginTop:32,padding:"28px 32px",background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:16}}>Already Working With a Designer or Architect?</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <a href="/working-with-your-designer" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Working With Your Designer or Architect — our process, and 3 projects with Dovetail Group</a>
                <a href="/projects/westfield-basement-masterpiece" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Luxury Basement Transformation in Westfield — designed by Dovetail Group</a>
                <a href="/projects/jack-and-jill-zionsville" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Jack &amp; Jill Bathroom Remodel in Zionsville</a>
                <a href="/whole-home-renovation" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Whole-Home &amp; Multi-Room Renovation — one contractor for the whole project</a>
              </div>
            </div>
          )}
          {post.cat==="Kitchen"&&(
            <div style={{marginTop:32,padding:"28px 32px",background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:16}}>More Kitchen Remodeling Resources</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <a href="/kitchen-remodeling" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Kitchen Remodeling in Hamilton County, Indiana — costs, tiers & FAQs</a>
                <a href="/tools/kitchen-cost-calculator" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Free Kitchen Remodel Cost Calculator</a>
                <a href="/guide/kitchen-remodeling-cost-report-2026" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ 2026 Hamilton County Kitchen Cost Report</a>
                <a href="/kitchen-remodeling-fishers-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Kitchen Remodeling in Fishers, IN</a>
                <a href="/kitchen-remodeling-carmel-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Kitchen Remodeling in Carmel, IN</a>
                <a href="/kitchen-remodeling-zionsville-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Kitchen Remodeling in Zionsville, IN</a>
                <a href="/kitchen-remodeling-westfield-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Kitchen Remodeling in Westfield, IN</a>
              </div>
            </div>
          )}

          {post.cat==="Basement"&&(
            <div style={{marginTop:32,padding:"28px 32px",background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:16}}>More Basement Finishing Resources</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <a href="/basement-finishing" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Basement Finishing in Hamilton County — costs, process & FAQs</a>
                <a href="/projects/westfield-basement-masterpiece" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ See our Westfield Basement Masterpiece (custom bar, theater, gym)</a>
                <a href="/guide/basement-finishing-hamilton-county" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Complete Basement Finishing Guide for Hamilton County</a>
                <a href="/basement-finishing-fishers-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Basement Finishing in Fishers, IN</a>
                <a href="/basement-finishing-carmel-in" style={{color:C.green,fontWeight:600,fontSize:15,textDecoration:"none"}}>→ Basement Finishing in Carmel, IN</a>
              </div>
            </div>
          )}

          {related.length>0&&(
            <div style={{marginTop:48}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:17,marginBottom:20}}>Related Articles</h3>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
                {related.map(r=>
                  <a key={r.slug} href={`/blog/${r.slug}`} style={{padding:"20px",borderRadius:12,border:`1px solid ${C.sand}`,textDecoration:"none",transition:"all .3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-2px)"}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)"}}>
                    <span style={{fontSize:10,fontWeight:700,letterSpacing:".07em",color:C.green,textTransform:"uppercase"}}>{r.cat}</span>
                    <h4 className="display" style={{color:C.navy,fontSize:15,marginTop:6,lineHeight:1.3}}>{r.title}</h4>
                  </a>
                )}
              </div>
            </div>
          )}

          <div style={{marginTop:32}}>
            <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Back to main site</a>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Testimonials ─────────────────────────────────── */
function Testimonials(){
  const[ref,vis]=useVis();
  useEffect(()=>{
    if(!document.querySelector('script[src="https://elfsightcdn.com/platform.js"]')){
      const s=document.createElement("script");
      s.src="https://elfsightcdn.com/platform.js";
      s.async=true;
      document.body.appendChild(s);
    }
  },[]);
  return(
    <section id="reviews" className="sec" style={{background:C.cream}} ref={ref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"VideoObject",name:"HomeStar Client Testimonial — Three-Bathroom Remodel in Geist, Fishers IN",description:"A HomeStar Services & Contracting client shares her experience with a whole-home, three-bathroom remodel near Geist in Fishers, Indiana.",thumbnailUrl:"https://img.youtube.com/vi/k6XhQcUEHh0/hqdefault.jpg",uploadDate:"2026-06-29",contentUrl:"https://www.youtube.com/watch?v=k6XhQcUEHh0",embedUrl:"https://www.youtube.com/embed/k6XhQcUEHh0",publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:44}}>
          <div className="lab">Trusted by Homeowners</div>
          <h2 className="ttl">See the Work. Hear the Story.</h2>
          <p className="sub" style={{margin:"0 auto"}}>Watch a real Hamilton County project come to life — then hear directly from the homeowner about her experience with HomeStar.</p>
        </div>
        <div className={`${vis?"fu d1":""} testimonial-pair`} style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24,maxWidth:1040,margin:"0 auto 56px"}}>
          <div style={{borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,boxShadow:"0 10px 40px rgba(27,42,74,.08)",background:"#fff"}}>
            <YouTubeFacade id="2gHi1dCsuUk" title="Three-Bathroom Remodel in Geist, Fishers IN — Project Walkthrough" vertical={false}/>
            <div style={{padding:"16px 20px"}}>
              <div style={{color:C.green,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:5}}>The Project</div>
              <div className="display" style={{color:C.navy,fontSize:15,fontWeight:700,lineHeight:1.35}}>Three-Bathroom Remodel in Geist, Fishers</div>
            </div>
          </div>
          <div style={{borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,boxShadow:"0 10px 40px rgba(27,42,74,.08)",background:"#fff"}}>
            <YouTubeFacade id="k6XhQcUEHh0" title="HomeStar Client Testimonial — Three-Bathroom Remodel in Geist, Fishers IN" vertical={false}/>
            <div style={{padding:"16px 20px"}}>
              <div style={{color:C.green,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:5}}>The Client's Words</div>
              <div className="display" style={{color:C.navy,fontSize:15,fontWeight:700,lineHeight:1.35}}>Hear About Her Experience</div>
            </div>
          </div>
        </div>
        <div style={{textAlign:"center",marginBottom:40}}>
          <h3 className="display" style={{color:C.navy,fontSize:22}}>What Our Clients Say</h3>
          <p className="sub" style={{margin:"6px auto 0"}}>Real reviews from real homeowners across Hamilton County.</p>
        </div>
        <div className={vis?"fu d2":""}>
          <div className="elfsight-app-aa4b2192-d931-4bb1-9f22-53adc2e6ed5e" data-elfsight-app-lazy></div>
        </div>
      </div>
    </section>
  );
}

/* ─── Guides & Tools (Homepage Section) ───────────── */
function GuidesAndTools(){
  const[ref,vis]=useVis();
  const guides=[
    {title:"Bathroom Remodeling Guide",slug:"bathroom-remodeling-hamilton-county",desc:"Costs, timelines, materials, waterproofing — everything you need to know."},
    {title:"Kitchen Remodeling Guide",slug:"kitchen-remodeling-hamilton-county",desc:"ROI, countertop choices, cabinet options, and what to expect."},
    {title:"Basement Finishing Guide",slug:"basement-finishing-hamilton-county",desc:"Layouts, moisture management, costs, and smart investment tips."},
    {title:"Outdoor Living Guide",slug:"outdoor-living-hamilton-county",desc:"Composite vs wood, costs, design ideas, and Indiana weather considerations."},
    {title:"Hiring a Contractor",slug:"hiring-contractor-indiana",desc:"12 questions to ask, red flags, and what quality actually costs."},
    {title:"Insurance Restoration",slug:"insurance-restoration-hamilton-county",desc:"Water, fire, or storm damage? Navigate claims and rebuild right."},
  ];
  return(
    <section id="guides" className="sec" style={{background:C.cream}} ref={ref}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:48}}>
          <div className="lab">Guides & Tools</div>
          <h2 className="ttl">Homeowner Resources</h2>
          <p className="sub" style={{margin:"0 auto"}}>Free guides and tools to help you plan your remodeling project with confidence.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16,marginBottom:24}}>
          {guides.map((g,i)=>
            <a key={g.slug} href={`/guide/${g.slug}`} className={vis?`fu d${i+1}`:""} style={{padding:"24px 22px",borderRadius:14,background:"#fff",border:`1px solid ${C.sand}`,textDecoration:"none",transition:"all .3s",display:"block"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
              <h4 className="display" style={{color:C.navy,fontSize:15,marginBottom:6}}>{g.title}</h4>
              <p style={{color:C.gray,fontSize:12,lineHeight:1.6,marginBottom:10}}>{g.desc}</p>
              <span style={{color:C.green,fontWeight:700,fontSize:12,display:"flex",alignItems:"center",gap:4}}>Read Guide {I.arrow}</span>
            </a>
          )}
        </div>
        <div style={{textAlign:"center"}}>
          <a href="/tools/remodel-cost-calculator" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"16px 32px",borderRadius:12,background:`linear-gradient(135deg,${C.navyDark},${C.navy})`,color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none",transition:"all .3s"}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,.15)"}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
            {I.calc||"🔢"} Try Our Free Cost Calculator {I.arrow}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ─── Service Areas ────────────────────────────────── */
function ServiceAreas(){
  const[ref,vis]=useVis();
  const cities=[
    {name:"Fishers",slug:"home-remodeling-fishers-in",desc:"Geist, Saxony, Britton Falls & more",projects:"7+ projects completed"},
    {name:"Carmel",slug:"home-remodeling-carmel-in",desc:"West Clay, Arts District, City Center & more",projects:"Custom tile specialist"},
    {name:"Noblesville",slug:"home-remodeling-noblesville-in",desc:"Downtown, Morse Reservoir, Millstone & more",projects:"Floor-to-ceiling tile experts"},
    {name:"Westfield",slug:"home-remodeling-westfield-in",desc:"Grand Park, Chatham Hills, Bridgewater & more",projects:"Budget-friendly options"},
    {name:"Zionsville",slug:"home-remodeling-zionsville-in",desc:"Village, Holliday Farms, Traders Point & more",projects:"Premium renovations"},
    {name:"Fortville",slug:"home-remodeling-fortville-in",desc:"Downtown Fortville, Buck Creek area & more",projects:"Custom outdoor living"},
    {name:"McCordsville",slug:"home-remodeling-mccordsville-in",desc:"Geist area, Mt. Comfort corridor & more",projects:"Growing community"},
    {name:"Geist",slug:"home-remodeling-geist-in",desc:"Reservoir estates, Admirals Pointe & more",projects:"Luxury renovations"},
    {name:"Pendleton",slug:"home-remodeling-pendleton-in",desc:"Falls Park, Downtown & more",projects:"Serving east Hamilton County"},
  ];
  return(
    <section id="areas" className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,position:"relative",overflow:"hidden"}} ref={ref}>
      <div style={{position:"absolute",top:-60,left:-60,width:350,height:350,borderRadius:"50%",background:"radial-gradient(circle,rgba(92,184,50,.06) 0%,transparent 70%)"}}/>
      <div className="sec-in" style={{position:"relative",zIndex:2}}>
        <div style={{textAlign:"center",marginBottom:52}}>
          <div className="lab">Where We Work</div>
          <h2 className="ttl ttl-w">Serving Hamilton County & Beyond</h2>
          <p className="sub" style={{margin:"0 auto",color:"rgba(255,255,255,.45)"}}>Bathroom remodeling, kitchen renovation, and basement finishing across central Indiana's top communities.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16}}>
          {cities.map((c,i)=>
            <a key={c.name} href={`/${c.slug}`} className={vis?`fu d${i+1}`:""} style={{padding:"28px 22px",borderRadius:14,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",textDecoration:"none",transition:"all .3s",display:"block"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(92,184,50,.35)";e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.background="rgba(255,255,255,.06)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.08)";e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.background="rgba(255,255,255,.04)"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                {I.pin}
                <h3 className="display" style={{color:"#fff",fontSize:18}}>{c.name}, IN</h3>
              </div>
              <p style={{color:"rgba(255,255,255,.4)",fontSize:12,lineHeight:1.6,marginBottom:12}}>{c.desc}</p>
              <span style={{color:C.green,fontSize:12,fontWeight:700,display:"flex",alignItems:"center",gap:5}}>View {c.name} Services {I.arrow}</span>
            </a>
          )}
        </div>
        <div style={{textAlign:"center",marginTop:36}}>
          <p style={{color:"rgba(255,255,255,.3)",fontSize:13}}>Also serving Brownsburg and surrounding communities.</p>
        </div>
      </div>
    </section>
  );
}

/* ─── About ────────────────────────────────────────── */
function About(){
  const[ref,vis]=useVis();
  return(
    <section id="about" className="sec" style={{background:"#fff"}} ref={ref}>
      <div className="sec-in">
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(360px,1fr))",gap:56,alignItems:"center"}}>
          <div className={vis?"fu d1":""}>
            <div className="lab">Who We Are</div>
            <h2 className="ttl">Built on Friendship,<br/>Backed by Experience</h2>
            <p style={{color:C.gray,fontSize:15,lineHeight:1.8,marginBottom:22}}>
              HomeStar Services and Contracting is a family-owned remodeling company rooted in Hamilton County. We specialize in residential projects that improve how you live in your home — from full renovations to targeted upgrades that make a real difference.
            </p>
            <p style={{color:C.gray,fontSize:15,lineHeight:1.8,marginBottom:28}}>
              Co-founded by <strong style={{color:C.navy}}>Robb and Eric</strong>, two lifelong friends with backgrounds in real estate and small business, HomeStar was built on a straightforward idea: treat every home like it's our own, and treat every homeowner like they're family.
            </p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              {["Licensed, Bonded & Insured","1-Year Workmanship Warranty","Transparent, Honest Pricing","Customer-First Communication","Clean Job Sites Always","On-Time Completion"].map(item=>
                <div key={item} style={{display:"flex",alignItems:"center",gap:8}}>{I.check}<span style={{fontSize:13,fontWeight:600,color:C.grayDark}}>{item}</span></div>
              )}
            </div>
          </div>
          <div className={vis?"sl d2":""} style={{height:440,borderRadius:16,overflow:"hidden",position:"relative"}}>
            <img src="/images/robb-eric-1.JPG" alt="HomeStar founders Robb and Eric" style={{width:"100%",height:"100%",objectFit:"cover"}} loading="lazy"/>
            <div style={{position:"absolute",bottom:-16,right:-16,width:100,height:100,borderRadius:14,background:C.green,opacity:.2}}/>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── FAQ ───────────────────────────────────────────── */
function FAQ(){
  const[open,setOpen]=useState(null);
  const[ref,vis]=useVis();
  return(
    <section id="faq" className="sec" style={{background:C.cream}} ref={ref}>
      <FaqSchema faqs={FAQS}/>
      <div className="sec-in" style={{maxWidth:780}}>
        <div style={{textAlign:"center",marginBottom:52}}>
          <div className="lab">Common Questions</div>
          <h2 className="ttl">Frequently Asked Questions</h2>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {FAQS.map((f,i)=>
            <div key={i} className={vis?`fu d${Math.min(i+1,5)}`:""} style={{background:"#fff",borderRadius:12,overflow:"hidden",border:`1px solid ${open===i?C.green:C.sand}`,transition:"border-color .3s"}}>
              <button onClick={()=>setOpen(open===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                {f.q}<span style={{transform:open===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
              </button>
              <div style={{maxHeight:open===i?260:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── Contact ──────────────────────────────────────── */
function Contact(){
  const[ref,vis]=useVis();
  useJobberForm();
  return(
    <section id="contact" className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,position:"relative",overflow:"hidden"}} ref={ref}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:70,background:C.cream,clipPath:"polygon(0 0,100% 0,100% 100%)"}}/>
      <div style={{position:"absolute",top:-80,right:-80,width:380,height:380,borderRadius:"50%",background:"radial-gradient(circle,rgba(92,184,50,.08) 0%,transparent 70%)"}}/>
      <div className="sec-in" style={{position:"relative",zIndex:2}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(360px,1fr))",gap:56}}>
          <div className={vis?"fu d1":""}>
            <div className="lab">Get Started</div>
            <h2 className="ttl ttl-w">Let's Talk About<br/>Your Project</h2>
            <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:36,maxWidth:420}}>
              Whether it's a full-scale renovation or a single room that needs attention, we're here to help. Reach out for a free estimate — no obligation, no pressure, just a real conversation about what's possible.
            </p>
            <div style={{display:"flex",flexDirection:"column",gap:22}}>
              {[{icon:I.phone,label:"(317) 279-4798",sub:"Mon–Fri 7am–6pm, Sat 8am–2pm"},{icon:I.mail,label:"eric@thehomestarservice.com",sub:"We respond within 24 hours"},{icon:I.pin,label:"Hamilton County, Indiana",sub:"Carmel • Fishers • Westfield • Noblesville • Zionsville"}].map(c=>
                <div key={c.label} style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                  <div style={{color:C.green,flexShrink:0,marginTop:2}}>{c.icon}</div>
                  <div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>{c.label}</div><div style={{color:"rgba(255,255,255,.35)",fontSize:12}}>{c.sub}</div></div>
                </div>
              )}
            </div>
            <div style={{display:"flex",gap:14,marginTop:32}}>
              {[{icon:I.fb,label:"Facebook",href:"https://www.facebook.com/people/HomeStar-Services-and-Contracting/61568970834535/"},{icon:I.ig,label:"Instagram",href:"https://www.instagram.com/thehomestarservice/"},{icon:I.gg,label:"Google",href:"https://g.page/r/CVYAu4UIVz1wEBM/review"}].map(s=>
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{width:42,height:42,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,.05)",color:"rgba(255,255,255,.45)",transition:"all .25s",textDecoration:"none"}}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(92,184,50,.15)";e.currentTarget.style.color=C.green}}
                  onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.05)";e.currentTarget.style.color="rgba(255,255,255,.45)"}}>{s.icon}</a>
              )}
            </div>
          </div>
          <div className={vis?"sl d2":""} style={{display:"flex",flexDirection:"column",gap:20}}>
            {/* Quick contact options */}
            <div style={{background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.1)",borderRadius:16,padding:"28px 24px",textAlign:"center"}}>
              <h3 className="display" style={{color:"#fff",fontSize:18,marginBottom:6}}>Quick Contact</h3>
              <p style={{color:"rgba(255,255,255,.4)",fontSize:13,marginBottom:20}}>Skip the form — reach us directly.</p>
              <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
                <a href="tel:+13172794798" className="btn-g" style={{flex:"1 1 140px",justifyContent:"center",padding:"14px 20px",fontSize:14}}>
                  {I.phone} Call Us
                </a>
                <a href="sms:+13172794798" className="btn-o" style={{flex:"1 1 140px",justifyContent:"center",padding:"14px 20px",fontSize:14,borderColor:"rgba(92,184,50,.5)",color:C.green}}>
                  {I.mail} Text Us
                </a>
              </div>
              <p style={{color:"rgba(255,255,255,.25)",fontSize:10,lineHeight:1.6,marginTop:14,textAlign:"center"}}>
                By texting us, you agree to receive project reminders and updates from HomeStar Services & Contracting. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out at any time. View our <a href="/privacy-policy.html" style={{color:"rgba(255,255,255,.4)",textDecoration:"underline"}}>Privacy Policy</a> and <a href="/terms-and-conditions.html" style={{color:"rgba(255,255,255,.4)",textDecoration:"underline"}}>Terms & Conditions</a>.
              </p>
            </div>
            {/* Lead Form */}
            <div id="estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ───────────────────────────────────────── */
function Footer({isCity}){
  const p=isCity?"/":"";
  const companyLinks=[{l:"About Us",h:p+"#about"},{l:"Our Process",h:p+"#process"},{l:"Design",h:p+"#design"},{l:"Projects",h:p+"#projects"},{l:"Blog",h:p+"#blog"},{l:"Videos",h:p+"#videos"},{l:"Contact",h:p+"#contact"},{l:"Cost Calculator",h:"/tools/remodel-cost-calculator"},{l:"Our Team",h:"/team"},{l:"Meet Eric Farr",h:"/about/eric-farr"},{l:"Meet Robb Rice",h:"/about/robb-rice"},{l:"Request Estimate",h:isCity?"#city-estimate":p+"#estimate"}];
  return(
    <footer style={{background:C.navyDark,padding:"56px 24px 28px"}}>
      <div style={{maxWidth:1160,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:36,marginBottom:44}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:16}}>
              <img src="/images/logo-mascot.png" alt="HomeStar Services mascot" style={{width:36,height:36,objectFit:"contain"}} />
              <div><div className="display" style={{color:"#fff",fontSize:14,fontWeight:800}}>HOMESTAR</div><div style={{color:C.green,fontSize:8,fontWeight:700,letterSpacing:".1em"}}>SERVICES & CONTRACTING</div></div>
            </div>
            <p style={{color:"rgba(255,255,255,.3)",fontSize:12,lineHeight:1.7,maxWidth:260}}>Licensed, bonded, and insured home remodeling for Hamilton County, Indiana. Quality craftsmanship, clear pricing, and a 1-year workmanship warranty on every project.</p>
            <a href="https://www.bbb.org/us/in/fishers/profile/general-contractor/homestar-services-and-contracting-inc-0382-90065629/#sealclick" target="_blank" rel="nofollow" style={{display:"inline-block",marginTop:18}}>
              <img src="https://seal-indy.bbb.org/seals/blue-seal-200-42-whitetxt-bbb-90065629.png" style={{border:0}} alt="Homestar Services and Contracting, Inc. BBB Business Review"/>
            </a>
            <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
              <a href="https://www.angi.com/companylist/us/in/carmel/homestar-services-and-contracting-construction-contracting-thehomestarservicecom-reviews-149521817.htm" target="_blank" rel="nofollow" style={{display:"inline-flex",alignItems:"center"}}>
                <img src="/images/angi-badge.png" style={{border:0,height:40}} alt="HomeStar Services and Contracting on Angi — 5.0 Rated"/>
              </a>
              <a href="https://directory.bagi.com/directory/Details/homestar-services-and-contracting-4883083" target="_blank" rel="nofollow" style={{display:"inline-flex",alignItems:"center"}}>
                <img src="/images/bagi-badge.png" style={{border:0,height:40}} alt="HomeStar member of Builders Association of Greater Indianapolis BAGI"/>
              </a>
              <a href="https://www.houzz.com/professionals/general-contractors/homestar-services-and-contracting-inc-pfvwus-pf~634607625" target="_blank" rel="nofollow noopener" style={{display:"inline-flex",alignItems:"center"}}>
                <img src="/images/houzz-logo-white.png" style={{border:0,height:24}} alt="HomeStar Services &amp; Contracting on Houzz"/>
              </a>
            </div>
          </div>
          <div>
            <h4 style={{color:"#fff",fontWeight:700,fontSize:13,marginBottom:16,letterSpacing:".03em"}}>Services</h4>
            {SVC.map(s=><a key={s.title} href={s.href.startsWith("/")?s.href:p+"#services"} style={{display:"block",color:"rgba(255,255,255,.35)",fontSize:12,textDecoration:"none",marginBottom:9,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color=C.green} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.35)"}>{s.title}</a>)}
          </div>
          <div>
            <h4 style={{color:"#fff",fontWeight:700,fontSize:13,marginBottom:16,letterSpacing:".03em"}}>Company</h4>
            {companyLinks.map(l=><a key={l.l} href={l.h} style={{display:"block",color:"rgba(255,255,255,.35)",fontSize:12,textDecoration:"none",marginBottom:9,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color=C.green} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.35)"}>{l.l}</a>)}
          </div>
          <div>
            <h4 style={{color:"#fff",fontWeight:700,fontSize:13,marginBottom:16,letterSpacing:".03em"}}>Guides & Resources</h4>
            {[{l:"Bathroom Remodeling Guide",h:"/guide/bathroom-remodeling-hamilton-county"},{l:"Kitchen Remodeling Guide",h:"/guide/kitchen-remodeling-hamilton-county"},{l:"Basement Finishing Guide",h:"/guide/basement-finishing-hamilton-county"},{l:"2026 Basement Cost Report",h:"/guide/basement-finishing-cost-report-2026"},{l:"2026 Kitchen Cost Report",h:"/guide/kitchen-remodeling-cost-report-2026"},{l:"Outdoor Living Guide",h:"/guide/outdoor-living-hamilton-county"},{l:"Hiring a Contractor",h:"/guide/hiring-contractor-indiana"},{l:"Insurance Restoration",h:"/guide/insurance-restoration-hamilton-county"},{l:"Cost Calculator",h:"/tools/remodel-cost-calculator"},{l:"Basement Cost Calculator",h:"/tools/basement-cost-calculator"},{l:"Kitchen Cost Calculator",h:"/tools/kitchen-cost-calculator"},{l:"Renovation Sequence Planner",h:"/tools/renovation-sequence-planner"},{l:"Renovation Sequencing Guide",h:"/guide/renovation-sequencing-guide"},{l:"Design-Build in Fishers",h:"/design-build-fishers-in"},{l:"Working With Your Designer",h:"/working-with-your-designer"},{l:"The Client Portal",h:"/client-portal"}].map(l=><a key={l.l} href={l.h} style={{display:"block",color:"rgba(255,255,255,.35)",fontSize:12,textDecoration:"none",marginBottom:9,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color=C.green} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.35)"}>{l.l}</a>)}
          </div>
          <div>
            <h4 style={{color:"#fff",fontWeight:700,fontSize:13,marginBottom:16,letterSpacing:".03em"}}>Service Areas</h4>
            {[{name:"Fishers",slug:"home-remodeling-fishers-in"},{name:"Carmel",slug:"home-remodeling-carmel-in"},{name:"Noblesville",slug:"home-remodeling-noblesville-in"},{name:"Westfield",slug:"home-remodeling-westfield-in"},{name:"Zionsville",slug:"home-remodeling-zionsville-in"},{name:"Fortville",slug:"home-remodeling-fortville-in"},{name:"McCordsville",slug:"home-remodeling-mccordsville-in"},{name:"Geist",slug:"home-remodeling-geist-in"},{name:"Pendleton",slug:"home-remodeling-pendleton-in"}].map(a=><a key={a.name} href={`/${a.slug}`} style={{display:"block",color:"rgba(255,255,255,.35)",fontSize:12,textDecoration:"none",marginBottom:9,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color=C.green} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.35)"}>{a.name}, IN</a>)}
            {["Brownsburg"].map(a=><span key={a} style={{display:"block",color:"rgba(255,255,255,.35)",fontSize:12,marginBottom:9}}>{a}, IN</span>)}
          </div>
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,.05)",paddingTop:20,display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:10}}>
          <p style={{color:"rgba(255,255,255,.2)",fontSize:11}}>© 2026 HomeStar Services and Contracting, LLC. All rights reserved.</p>
          <div style={{display:"flex",gap:18}}>{[{l:"Privacy Policy",h:"/privacy-policy.html"},{l:"Terms & Conditions",h:"/terms-and-conditions.html"}].map(item=><a key={item.l} href={item.h} style={{color:"rgba(255,255,255,.2)",fontSize:11,textDecoration:"none",transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,.4)"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.2)"}>{item.l}</a>)}</div>
        </div>
      </div>
    </footer>
  );
}

/* ─── App ──────────────────────────────────────────── */
/* ─── Legal Page Modal ──────────────────────────────── */
function LegalModal({page,onClose}){
  if(!page)return null;

  const privacy = [
    {t:"Introduction",c:"HomeStar Services & Contracting, LLC (\"HomeStar,\" \"we,\" \"us,\" or \"our\") respects your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website at thehomestarservice.com or communicate with us via phone, text, email, or our online forms."},
    {t:"Information We Collect",c:"We may collect personal information you voluntarily provide, including: your name, phone number, email address, home address, and project details when you request a free estimate or contact us. We also automatically collect certain information when you visit our site, including IP address, browser type, pages visited, and time spent on pages through analytics tools."},
    {t:"How We Use Your Information",c:"We use the information we collect to: respond to your estimate requests and inquiries, communicate with you about your project, send project reminders and updates via text message (if you opt in), improve our website and services, and comply with legal obligations."},
    {t:"Text Messaging",c:"By texting HomeStar Services & Contracting at (317) 279-4798, you consent to receive project reminders and updates. Message frequency varies based on your project status. Message and data rates may apply. You may opt out at any time by replying STOP to any message. Reply HELP for assistance. Text messaging is not required to use our services."},
    {t:"Information Sharing",c:"We do not sell, trade, or rent your personal information to third parties. We may share your information with trusted service providers who assist us in operating our business (such as our project management software, Jobber), provided they agree to keep your information confidential. We may also disclose information when required by law or to protect our rights."},
    {t:"Cookies and Analytics",c:"Our website uses cookies and similar tracking technologies to enhance your browsing experience and analyze site traffic. We use Google Analytics and similar tools to understand how visitors interact with our site. You can control cookies through your browser settings."},
    {t:"Third-Party Services",c:"Our website may contain embedded content from third parties including Google Reviews (via Elfsight), YouTube videos, and Jobber forms. These services may collect information about you according to their own privacy policies, which we encourage you to review."},
    {t:"Data Security",c:"We implement reasonable security measures to protect your personal information. However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security."},
    {t:"Your Rights",c:"You may request access to, correction of, or deletion of your personal information by contacting us at eric@thehomestarservice.com or (317) 279-4798. We will respond to your request within a reasonable timeframe."},
    {t:"Children's Privacy",c:"Our services are not directed to individuals under 18 years of age. We do not knowingly collect personal information from children."},
    {t:"Changes to This Policy",c:"We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. Your continued use of our website after changes are posted constitutes your acceptance of the updated policy."},
    {t:"Contact Us",c:"If you have questions about this Privacy Policy, contact us at: HomeStar Services & Contracting, LLC, Fishers, Indiana, Phone: (317) 279-4798, Email: eric@thehomestarservice.com"},
  ];

  const terms = [
    {t:"Acceptance of Terms",c:"By accessing and using the website at thehomestarservice.com (the \"Site\"), operated by HomeStar Services & Contracting, LLC (\"HomeStar,\" \"we,\" \"us,\" or \"our\"), you agree to be bound by these Terms & Conditions. If you do not agree to these terms, please do not use our Site."},
    {t:"Services Description",c:"HomeStar provides home remodeling and contracting services in Hamilton County, Indiana and surrounding areas, including but not limited to bathroom remodeling, kitchen remodeling, basement finishing, flooring, painting, and deck construction. All services are subject to a separate written contract between HomeStar and the client."},
    {t:"Free Estimates",c:"Estimates provided through our website, phone, or in-person consultations are non-binding and provided for informational purposes. Final project pricing is determined by a written contract that outlines the full scope of work, materials, timeline, and payment terms. Estimates are valid for 30 days unless otherwise stated."},
    {t:"Text Messaging Terms",c:"By initiating a text message to HomeStar at (317) 279-4798, you consent to receive text messages related to your project inquiry, including reminders and updates. Message frequency varies depending on project status and communication needs. Standard message and data rates may apply depending on your mobile carrier plan. You may opt out at any time by replying STOP. Reply HELP for assistance. Text messaging consent is not a condition of purchasing any service from HomeStar."},
    {t:"Intellectual Property",c:"All content on this Site, including text, images, graphics, logos, videos, and design elements, is the property of HomeStar Services & Contracting, LLC unless otherwise noted. Project photographs depict actual work completed by HomeStar. You may not reproduce, distribute, or use any content from this Site without our written permission."},
    {t:"User-Submitted Information",c:"By submitting information through our contact forms, estimate requests, or text messages, you represent that the information provided is accurate and that you are authorized to share it. You grant HomeStar permission to use this information to respond to your inquiry and provide services."},
    {t:"Third-Party Links and Services",c:"Our Site may contain links to or embedded content from third-party websites and services, including Google, YouTube, Elfsight, and Jobber. We are not responsible for the content, privacy practices, or terms of these third-party services. We encourage you to review their respective policies."},
    {t:"Warranty and Workmanship",c:"HomeStar provides a 1-year workmanship warranty on all completed projects. For bathroom remodeling projects using the Schluter System installed by our Schluter Pro Certified team, a 25-year manufacturer's warranty applies. Specific warranty terms are outlined in your individual project contract."},
    {t:"Limitation of Liability",c:"HomeStar Services & Contracting, LLC and its owners, employees, and agents shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of this Site or reliance on any information provided herein. Our total liability for any claim related to the Site shall not exceed the amount you have paid to HomeStar in the preceding 12 months."},
    {t:"Indemnification",c:"You agree to indemnify and hold harmless HomeStar Services & Contracting, LLC, its owners, employees, and agents from any claims, damages, losses, or expenses arising from your use of this Site or violation of these Terms."},
    {t:"Governing Law",c:"These Terms & Conditions shall be governed by and construed in accordance with the laws of the State of Indiana. Any disputes arising from these terms shall be resolved in the courts of Hamilton County, Indiana."},
    {t:"Changes to Terms",c:"We reserve the right to modify these Terms & Conditions at any time. Changes will be posted on this page with an updated effective date. Your continued use of the Site after changes are posted constitutes acceptance of the updated terms."},
    {t:"Contact Us",c:"For questions about these Terms & Conditions, contact: HomeStar Services & Contracting, LLC, Fishers, Indiana, Phone: (317) 279-4798, Email: eric@thehomestarservice.com"},
  ];

  const content = page==="privacy" ? {title:"Privacy Policy",date:"March 11, 2026",sections:privacy} : {title:"Terms & Conditions",date:"March 11, 2026",sections:terms};

  return(
    <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(0,0,0,.6)",backdropFilter:"blur(6px)",display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"60px 20px",overflowY:"auto"}}
      onClick={onClose}>
      <div style={{background:"#fff",borderRadius:18,maxWidth:720,width:"100%",padding:"48px 40px",position:"relative",animation:"fu .4s ease-out"}}
        onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:"absolute",top:18,right:18,width:36,height:36,borderRadius:"50%",background:C.cream,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{I.close}</button>
        <h2 className="display" style={{fontSize:28,color:C.navy,marginBottom:6}}>{content.title}</h2>
        <p style={{color:C.gray,fontSize:13,marginBottom:6}}>Effective Date: {content.date}</p>
        <p style={{color:C.gray,fontSize:13,marginBottom:28}}>HomeStar Services & Contracting, LLC — Fishers, Indiana</p>
        <div style={{height:4,width:60,background:C.green,borderRadius:2,marginBottom:28}}/>
        {content.sections.map((s,i)=>
          <div key={i} style={{marginBottom:22}}>
            <h3 style={{color:C.navy,fontSize:16,fontWeight:700,marginBottom:8}}>{s.t}</h3>
            <p style={{color:C.grayDark,fontSize:14,lineHeight:1.8}}>{s.c}</p>
          </div>
        )}
        <div style={{marginTop:32,padding:"20px 24px",background:C.cream,borderRadius:12}}>
          <p style={{color:C.gray,fontSize:13,lineHeight:1.7}}>Questions? Contact us at <strong style={{color:C.navy}}>eric@thehomestarservice.com</strong> or call <strong style={{color:C.navy}}>(317) 279-4798</strong>.</p>
        </div>
      </div>
    </div>
  );
}

/* ─── City Pages ────────────────────────────────────── */
const CITIES = {
  "home-remodeling-fishers-in": {
    city: "Fishers", state: "IN", lat: 39.9568, lng: -86.0131,
    title: "Home Remodeling in Fishers, IN",
    metaDesc: "Licensed home remodeling contractor in Fishers, Indiana. Bathroom remodeling, basement finishing, kitchen renovations & more. Schluter Pro Certified. Free estimates. (317) 279-4798",
    heroHeading: "Trusted Home Remodeling in Fishers, Indiana",
    heroSub: "From Geist to Olio Road, we've been transforming Fishers homes with expert craftsmanship, honest pricing, and a 25-year Schluter waterproofing warranty.",
    neighborhoods: ["Hamilton Proper", "Geist Reservoir", "The Estates at Geist", "Admirals Pointe", "Saxon Woods", "Thorpe Creek", "Cambridge", "Canal Place", "Brooks School area", "Olio Road corridor"],
    intro: "Fishers is one of the fastest-growing communities in Indiana, and homeowners here expect quality that matches the standard of their neighborhoods. Whether you're in a newer Saxony build that needs personalization or an established Geist home ready for a full renovation, HomeStar Services & Contracting brings the same level of precision and care to every project.",
    whyUs: "As a family-owned company based right here in Hamilton County, we know Fishers homes inside and out. Our Schluter Pro Certified tile installers deliver bathroom renovations backed by a 25-year waterproofing warranty — something most contractors in the area simply can't offer. All plumbing and electrical work is performed by licensed professionals, and every project comes with a 1-year workmanship guarantee.",
    quickAnswer: "Home remodeling in Fishers, Indiana typically ranges from $15,000 for a bathroom update to $200,000+ for a luxury basement or whole-home renovation. HomeStar is a Schluter Pro Certified remodeler based right in Fishers, with licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["HomeStar is based right here in Fishers, which makes us your genuinely local remodeling contractor — not an Indianapolis firm driving up to take a job. We know Fishers homes intimately: the established neighborhoods off 116th Street and Allisonville, the growing developments near Geist Reservoir, and the newer builds throughout the city. That local knowledge means we understand the layouts, the common issues, and exactly what Fishers homeowners want in a renovated space.","Fishers families most often come to us for master bathroom transformations, kitchen remodels, and basement finishing to add living space as their families grow. Because Fishers is one of the fastest-growing communities in Indiana with a mix of home ages, our projects range from modernizing builder-grade finishes in newer homes to full renovations in established properties.","As a locally based, family-owned company, you work directly with owners Eric and Robb throughout your Fishers project. Every job includes Schluter Pro Certified waterproofing, licensed plumbing and electrical, 3D design renderings, and our 1-year workmanship warranty on top of the 25-year Schluter warranty.","The Fishers projects that turn out best are usually the ones taken on together rather than one room at a time. A great deal of the housing stock here was built in the 1990s and 2000s with the kitchen walled off from the family room, so the change most Fishers homeowners actually want is not a new kitchen — it is an open main floor. That means structural work, rerouted mechanicals, and flooring and trim carried across several rooms at once. Because our licensed plumbers and electricians are HomeStar employees rather than subcontractors, we can run the whole main level on one schedule instead of waiting on someone else's trades between rooms. See how we approach whole-home and multi-room renovations, or use our free sequence planner to see what order your rooms would be built in."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Basement Finishing","Kitchen Remodeling"],
    projects: ["fishers-double-shower","fishers-spa-retreat","fishers-bath","fishers-childrens-bath","modern-farmhouse","fishers-basement"],
    faq: [
      {q:"Do I need a permit for a bathroom remodel in Fishers?",a:"It depends on the scope. If the project involves plumbing or electrical changes, a permit is typically required through the City of Fishers. We handle the entire permitting process for you and ensure all work passes inspection."},
      {q:"How long does a bathroom remodel take in Fishers?",a:"Most bathroom remodels in Fishers take 2-4 weeks depending on scope. A vanity refresh might take a week, while a full gut renovation with custom tile could take 3-4 weeks. We provide a detailed timeline before work begins."},
      {q:"What does a bathroom remodel cost in Fishers, IN?",a:"Costs vary by scope. A mid-range bathroom remodel in Fishers typically runs $15,000-$30,000. A basic refresh starts around $8,000, while luxury spa-level renovations can reach $40,000+. We provide free, detailed estimates."},
    ],
  },
  "home-remodeling-carmel-in": {
    city: "Carmel", state: "IN", lat: 39.9784, lng: -86.1180,
    title: "Home Remodeling in Carmel, IN",
    metaDesc: "Premium home remodeling contractor in Carmel, Indiana. Bathroom renovations, kitchen remodels, basement finishing. Schluter Pro Certified with 25-year warranty. Free estimates. (317) 279-4798",
    heroHeading: "Premium Home Remodeling in Carmel, Indiana",
    heroSub: "From the Arts & Design District to the Village of WestClay, Carmel homeowners trust HomeStar for bathroom renovations, kitchen remodels, and whole-home transformations.",
    neighborhoods: ["Laurelwood", "116th Street corridor", "Jackson's Grant", "Reserve at Springmill", "Laurel Lakes", "Village of WestClay", "Bridgewater Club", "Springmill", "Brookshire", "Smokey Ridge"],
    intro: "Carmel has been named one of the best places to live in America, and the homes here reflect that reputation. Whether you're updating a master bathroom in WestClay, finishing a basement in West Carmel, or renovating a kitchen near City Center, HomeStar delivers the quality craftsmanship that Carmel homeowners expect.",
    whyUs: "We've completed numerous projects across Carmel, including our signature green tile bathroom remodel that showcases the precision of our Schluter Pro Certified installers. Every bathroom we build uses the complete Schluter waterproofing system — Ditra for floors, Kerdi for walls — backed by a 25-year manufacturer's warranty. Combined with licensed plumbers and electricians on every job, you get a renovation built to last.",
    quickAnswer: "Home remodeling in Carmel, Indiana typically ranges from $15,000 for a bathroom refresh to $200,000+ for a luxury basement or whole-home renovation. HomeStar is a Schluter Pro Certified remodeler serving Carmel with bathroom remodeling, kitchen renovations, and basement finishing — licensed plumbers and electricians on every job, backed by a 25-year waterproofing warranty and 1-year workmanship warranty.",
    deepContent: ["Carmel's homes are among the most sought-after in Indiana, from the luxury estates of Bridgewater Club and the Village of WestClay to the established neighborhoods along the 116th Street corridor. Because Carmel homeowners hold their properties to a high standard, the remodels we do here tend toward the premium end — custom tile master bathrooms, chef's kitchens with high-end cabinetry, and full luxury basement build-outs with bars, theaters, and gyms.","What Carmel homeowners consistently tell us they want is a contractor who matches the quality of their neighborhood and their home. That means licensed trades (not the lowest-bid subcontractors), meticulous tile and finish work, 3D design renderings so there are no surprises, and a warranty that actually protects the investment. Our Schluter Pro Certification and 25-year waterproofing warranty are exactly the kind of credentials that give Carmel homeowners confidence.","Whether you're renovating a primary bathroom near City Center, finishing a basement in West Carmel, or updating a kitchen in Jackson's Grant, HomeStar brings the craftsmanship Carmel expects — and you work directly with the owners, Eric and Robb, throughout your project.","In Carmel, multi-room is closer to the norm than the exception. Homes in Bridgewater Club, the Village of WestClay, Jackson's Grant and the Reserve at Springmill were built to a standard that makes piecemeal updating look obvious — a beautifully redone kitchen next to an untouched hearth room and dated flooring reads worse than leaving both alone. Carmel homeowners typically renovate the kitchen, the connected living space, the primary bath and the flooring as one coordinated project so the finishes actually relate to each other. That is a general contracting job, and it is the work we are built for: one design process, one schedule, licensed trades, and one warranty across the whole scope."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Kitchen Remodeling","Basement Finishing"],
    projects: ["bathroom-green-tile"],
    faq: [
      {q:"Do I need a permit for remodeling in Carmel?",a:"Carmel requires permits for most remodeling projects that involve structural, plumbing, or electrical work. The City of Carmel Department of Community Services handles permits. We manage the entire process for you."},
      {q:"How much does a kitchen remodel cost in Carmel?",a:"Kitchen remodeling in Carmel starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel. Premium custom Carmel kitchens with full custom cabinetry, premium stone, and integrated appliances run $100,000+. Carmel projects tend to land at the upper end of those ranges. We provide free detailed estimates."},
      {q:"What sets HomeStar apart from other Carmel contractors?",a:"We're Schluter Pro Certified (25-year waterproofing warranty), use only licensed plumbers and electricians, provide 3D design renderings before construction, and you work directly with the owners throughout the project."},
    ],
  },
  "home-remodeling-noblesville-in": {
    city: "Noblesville", state: "IN", lat: 40.0456, lng: -86.0086,
    title: "Home Remodeling in Noblesville, IN",
    metaDesc: "Expert home remodeling in Noblesville, Indiana. Bathroom remodeling, basement finishing, kitchen renovations. Schluter Pro Certified. Licensed & insured. Free estimates. (317) 279-4798",
    heroHeading: "Expert Home Remodeling in Noblesville, Indiana",
    heroSub: "From the Historic Square to Morse Reservoir, Noblesville homeowners count on HomeStar for quality renovations backed by certified craftsmanship.",
    neighborhoods: ["Bear Slide / Golden Bear", "Morse Reservoir", "Finch Creek", "Prairie Lakes", "Hinkle Creek", "Federal Hill"],
    intro: "Noblesville blends small-town charm with modern growth, and the homes here range from historic downtown properties to newer developments around Morse Reservoir. Whether your home needs a complete bathroom overhaul or a basement finish to add living space, HomeStar understands the unique character of Noblesville homes and delivers renovations that respect that character while modernizing your space.",
    whyUs: "Our Noblesville projects include a stunning floor-to-ceiling tile bathroom remodel that demonstrates the quality our Schluter Pro Certified installers bring to every job. With the complete Schluter waterproofing system and a 25-year manufacturer's warranty, your investment is protected for decades. We also completed a laundry room remodel in Noblesville that shows how we maximize every square foot.",
    quickAnswer: "Home remodeling in Noblesville, Indiana typically ranges from $15,000 for a bathroom update to $150,000+ for a whole-home or basement project. HomeStar is a Schluter Pro Certified remodeler serving Noblesville with bathroom, kitchen, and basement work — licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["Noblesville blends historic charm with rapid new growth — from the character-filled homes near the downtown square and Old Town to the newer developments in areas like Harbour Trees and Deer Path. This mix means our Noblesville remodels range widely: thoughtful updates that respect an older home's character, and modern full renovations in newer builds. We tailor our approach to the home in front of us.","Noblesville families most often come to us for master bathroom transformations, kitchen updates, and finishing basements to add living space as their families grow. Because Noblesville offers great value relative to neighboring Carmel and Fishers, homeowners here are often making smart, long-term investments in their homes — which is exactly why our licensed trades, proper waterproofing, and 25-year warranty matter so much.","From a floor-to-ceiling tile shower to a fully finished basement, every Noblesville project gets the same Schluter Pro Certified craftsmanship, licensed plumbing and electrical, and direct owner involvement from Eric and Robb.","Noblesville splits neatly into two kinds of multi-room project. In the older homes near the downtown square, Federal Hill and Hinkle Creek, renovations tend to be whole-house systems work — once walls are open, the wiring, plumbing and insulation behind them usually deserve attention too, and doing that room by room means opening the same walls repeatedly. In the newer neighborhoods like Finch Creek and Prairie Lakes, it is the opposite problem: builder-grade finishes throughout, best addressed as one coordinated pass rather than a room a year. Both cases reward a single contractor who can carry structural, mechanical and finish work across the house instead of handing off between trades."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Basement Finishing","Kitchen Remodeling","Laundry Room Remodeling"],
    projects: ["noblesville-floor-to-ceiling-tile","noblesville-laundry"],
    faq: [
      {q:"Does Noblesville require building permits for remodeling?",a:"Yes. The City of Noblesville requires permits for projects involving structural changes, plumbing, or electrical work. Our team handles the permit application and all required inspections."},
      {q:"How long does a basement finish take in Noblesville?",a:"A standard basement finish in Noblesville typically takes 6-12 weeks depending on the scope — whether it includes a bathroom, wet bar, or guest suite. We provide a full project timeline upfront."},
      {q:"Do you serve areas around Morse Reservoir?",a:"Absolutely. We serve all of Noblesville including the Morse Reservoir area, downtown, Millstone, Federal Hill, and all surrounding neighborhoods."},
    ],
  },
  "home-remodeling-westfield-in": {
    city: "Westfield", state: "IN", lat: 40.0428, lng: -86.1275,
    title: "Home Remodeling in Westfield, IN",
    metaDesc: "Quality home remodeling contractor in Westfield, Indiana. Bathroom renovations, basement finishing, kitchen remodels. Licensed, insured & Schluter Pro Certified. (317) 279-4798",
    heroHeading: "Quality Home Remodeling in Westfield, Indiana",
    heroSub: "Grand Park families trust HomeStar for bathroom remodels, basement finishes, and home renovations built with quality materials and honest pricing.",
    neighborhoods: ["Chatham Hills", "Centennial", "Bridgewater", "Harmony", "Grand Park area"],
    intro: "Westfield is booming — and with all that growth comes homeowners looking to make their spaces truly their own. Whether you bought a new build near Grand Park that needs a basement finish, or you're renovating bathrooms in an established neighborhood like Chatham Hills, HomeStar brings the same certified craftsmanship and transparent process to every Westfield project.",
    whyUs: "Our Westfield basement finish project demonstrates how we deliver quality results on a smart budget — proving you don't need to overspend to get a great space. Every bathroom project uses the Schluter waterproofing system installed by our certified team, backed by a 25-year warranty. All electrical and plumbing work is done by licensed professionals.",
    quickAnswer: "Home remodeling in Westfield, Indiana ranges from $15,000 for a bathroom refresh to $200,000+ for a luxury basement or whole-home renovation. HomeStar is a Schluter Pro Certified remodeler serving Westfield — including our ~$150,000 custom basement masterpiece — with licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["Westfield is one of the fastest-growing communities in Indiana, home to premier developments like Chatham Hills, Bridgewater, and Viking Meadows. This growth means many Westfield homes are newer builds with full basements and generous layouts that are perfect candidates for high-end finishing and remodeling — which is exactly the kind of work Westfield homeowners come to us for.","Our signature Westfield project is a luxury basement masterpiece (~$150,000) featuring a full custom bar with kegerator, a home theater, a gym, a 14-foot stained red oak mantle, and tongue-and-groove ceilings — designed in partnership with Dovetail Group. It's a showcase of what's possible when a Westfield lower level is finished the right way, and it reflects the caliber of work Westfield families expect.","Whether it's a spa-level master bath, a chef's kitchen, or a full custom basement, every Westfield project is built by licensed tradespeople with Schluter Pro Certified waterproofing and direct owner involvement throughout.","Westfield is the fastest-growing community in Hamilton County, and most homes in Chatham Hills, Bridgewater, Harmony and Centennial are new enough that nothing is broken — they are simply finished to a builder's budget rather than the homeowner's taste. That makes Westfield renovations unusually well suited to doing several rooms at once: there is no demolition surprise waiting behind the drywall, the layouts are already open, and the work is about elevating finishes consistently across a whole floor. Doing that as one project rather than a room at a time is both cheaper and the only way the flooring, trim, paint and lighting end up actually matching."],
    services: ["Whole-Home & Multi-Room Renovation","Basement Finishing","Bathroom Remodeling","Kitchen Remodeling"],
    projects: ["westfield-basement"],
    faq: [
      {q:"Do new Westfield homes need remodeling?",a:"Many newer Westfield homes have unfinished basements that are perfect candidates for finishing — adding bedrooms, entertainment areas, or home offices. Builders also use standard-grade materials that homeowners often want to upgrade, especially in bathrooms."},
      {q:"What does a basement finish cost in Westfield?",a:"Basement finishing in Westfield typically ranges from $20,000-$50,000 depending on the scope. A basic finish with drywall, flooring, and lighting starts on the lower end, while adding a bathroom, wet bar, or guest suite increases the investment."},
      {q:"How do I get started on a project in Westfield?",a:"Call us at (317) 279-4798 or fill out our online estimate form. We'll schedule a free in-home consultation to discuss your vision, walk your space, and provide a detailed written estimate."},
    ],
  },
  "home-remodeling-zionsville-in": {
    city: "Zionsville", state: "IN", lat: 39.9509, lng: -86.2617,
    title: "Home Remodeling in Zionsville, IN",
    metaDesc: "Trusted home remodeling in Zionsville, Indiana. Bathroom renovations, kitchen remodels, basement finishing. Schluter Pro Certified with 25-year warranty. Free estimates. (317) 279-4798",
    heroHeading: "Trusted Home Remodeling in Zionsville, Indiana",
    heroSub: "From the brick streets of downtown to the estates of Eagle Creek, Zionsville homeowners choose HomeStar for craftsmanship that matches the character of their homes.",
    neighborhoods: ["Promontory", "Holliday Farms", "Bradley Ridge", "Eagle Creek area", "Traders Point", "Rural Zionsville"],
    intro: "Zionsville is known for its charm, character, and quality of life — and the homes here reflect all of that. Whether you're renovating a bathroom in a historic downtown home or updating a Jack & Jill bathroom in a newer Holliday Farms build, HomeStar approaches every Zionsville project with the attention to detail these homes deserve.",
    whyUs: "Our Jack & Jill bathroom remodel in Zionsville is one of our most-viewed projects — a complete transformation with dual vanities and modern finishes that showcases what HomeStar delivers. As Schluter Pro Certified installers, we protect your renovation with 25-year waterproofing. Every plumber and electrician on the job is fully licensed.",
    quickAnswer: "Home remodeling in Zionsville, Indiana typically ranges from $15,000 for a bathroom update to $200,000+ for a luxury renovation. HomeStar is a Schluter Pro Certified remodeler serving Zionsville with bathroom, kitchen, and basement work — licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["Zionsville is known for its upscale homes, charming brick-street village, and strong property values — from the estates of Holliday Farms and Stonegate to the established neighborhoods throughout the area. Zionsville homeowners tend toward refined, high-quality remodels: custom master bathrooms, elegant kitchens, and finished basements built for entertaining.","Because Zionsville homes hold their value so well, a quality remodel here is both a lifestyle upgrade and a smart investment. That's why Zionsville homeowners care about the details we specialize in — meticulous tile work, licensed trades, proper waterproofing, and finishes that stand the test of time. Our Jack & Jill bathroom remodel in Zionsville, with its dual vanities and modern finishes, is a great example of the caliber we bring.","Every Zionsville project is backed by our Schluter Pro Certification, a 25-year waterproofing warranty, a 1-year workmanship warranty, and direct involvement from owners Eric and Robb from start to finish.","Zionsville presents two very different multi-room jobs. The village homes on and around the brick streets are older, characterful, and almost never sensible to renovate one room at a time — the mechanicals are shared and frequently original, so opening a wall for one room routinely reveals work that belongs to the next. Out in Holliday Farms, Promontory and Bradley Ridge, the projects are larger and more premium: whole main levels, kitchens opening into hearth rooms, primary suites and connected living space designed as one scope. Both call for a general contractor carrying every trade, not a specialist per room."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Kitchen Remodeling","Basement Finishing"],
    projects: ["zionsville-jack-and-jill"],
    faq: [
      {q:"Does Zionsville have specific building codes for remodeling?",a:"Yes. The Town of Zionsville has its own building department and requires permits for most remodeling work involving structural, plumbing, or electrical changes. We manage the entire permitting and inspection process."},
      {q:"Can you work on historic Zionsville homes?",a:"Absolutely. We have experience working with older homes that require careful attention to existing structures, plumbing, and electrical systems. We ensure all updates meet current code while respecting the home's character."},
      {q:"How much does a Jack & Jill bathroom remodel cost?",a:"A Jack & Jill bathroom remodel in Zionsville typically ranges from $15,000-$35,000 depending on scope and finishes. We provide a free in-home consultation and detailed written estimate."},
    ],
  },
  "home-remodeling-fortville-in": {
    city: "Fortville", state: "IN", lat: 39.9322, lng: -85.8480,
    title: "Home Remodeling in Fortville, IN",
    metaDesc: "Reliable home remodeling in Fortville, Indiana. Bathroom remodeling, kitchen renovations, basement finishing, decks & outdoor living. Schluter Pro Certified. Free estimates. (317) 279-4798",
    heroHeading: "Reliable Home Remodeling in Fortville, Indiana",
    heroSub: "From custom outdoor pavilions to full interior renovations, Fortville homeowners trust HomeStar for craftsmanship that's built to last.",
    neighborhoods: ["Downtown Fortville", "Buck Creek area"],
    intro: "Fortville may be a small town, but the homeowners here take pride in their properties — and they deserve a contractor who does, too. Whether you're upgrading a bathroom, finishing a basement, or creating the ultimate outdoor living space, HomeStar Services & Contracting brings Hamilton County's top craftsmanship right to your doorstep. We've already made our mark in Fortville with a custom pavilion project, and we're ready to do the same for your home.",
    whyUs: "Our Fortville Pavilion Patio Project is a standout example of what HomeStar can do — a custom outdoor living space featuring stone columns, a covered bar area with stained wood beams, and a layout designed for year-round entertaining. It's the kind of project that shows our attention to detail extends well beyond the walls of your home. As Schluter Pro Certified installers, every bathroom project is backed by a 25-year waterproofing warranty, and all plumbing and electrical work is performed by licensed professionals.",
    quickAnswer: "Home remodeling in Fortville, Indiana typically ranges from $15,000 for a bathroom update to $150,000+ for a whole-home or outdoor living project. HomeStar is a Schluter Pro Certified remodeler serving Fortville with bathroom, kitchen, basement, and custom outdoor living work — licensed trades on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["Fortville offers a blend of small-town charm and strong value, with a mix of established homes near its historic Main Street and newer developments spreading out from town. Fortville homeowners appreciate craftsmanship and character, and our projects here reflect that — from bathroom and kitchen renovations to custom outdoor living spaces.","Our signature Fortville project is a custom pavilion patio featuring stone columns, a covered bar area with stained wood beams, and a layout built for year-round entertaining. It's a great example of how our attention to detail extends well beyond interior remodeling into the outdoor spaces where Fortville families love to gather.","Whether it's a spa-level bathroom, a kitchen update, a finished basement, or a custom deck and outdoor living area, every Fortville project is backed by Schluter Pro Certified waterproofing, licensed plumbing and electrical, and direct involvement from owners Eric and Robb.","Fortville's housing stock skews older, particularly around the downtown area, and older homes are exactly where doing rooms one at a time costs the most. The plumbing and wiring behind the walls is shared between rooms, so a bathroom project and a kitchen project on opposite sides of the same wall are really one project that has been split in half — and split projects pay to open that wall twice. When we renovate in Fortville we look at the whole scope first even if the build happens in phases, so the rough-in for later rooms happens while the walls are already open."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Basement Finishing","Kitchen Remodeling"],
    projects: ["fortville-pavilion"],
    faq: [
      {q:"Do you serve Fortville even though you're based in Fishers?",a:"Absolutely. Fortville is part of our core service area. We've already completed projects in Fortville and surrounding areas, and the drive is short enough that it has zero impact on project scheduling or pricing."},
      {q:"What does an outdoor living project cost in Fortville?",a:"Outdoor living projects like pavilions, patios, and decks typically range from $10,000-$40,000 depending on size, materials, and features. Custom stone work and covered structures are on the higher end. We provide free, detailed estimates."},
      {q:"How do I get started on a project in Fortville?",a:"Call us at (317) 279-4798 or fill out our online estimate form. We'll schedule a free in-home consultation to discuss your vision, walk your space, and provide a detailed written estimate."},
    ],
  },
  "home-remodeling-mccordsville-in": {
    city: "McCordsville", state: "IN", lat: 39.8936, lng: -85.9225,
    title: "Home Remodeling in McCordsville, IN",
    metaDesc: "Professional home remodeling in McCordsville, Indiana. Bathroom renovations, basement finishing, kitchen remodels, flooring & painting. Schluter Pro Certified. Free estimates. (317) 279-4798",
    heroHeading: "Professional Home Remodeling in McCordsville, Indiana",
    heroSub: "McCordsville's growing community deserves a contractor who delivers quality craftsmanship, transparent pricing, and results that stand the test of time.",
    neighborhoods: ["McCordsville Proper", "Geist area (McCordsville)", "Mt. Comfort corridor"],
    intro: "McCordsville is one of the fastest-growing communities east of Indianapolis, with new construction and established homes that both benefit from expert remodeling. Whether you're personalizing a new build with upgraded finishes, renovating a bathroom, or finishing your basement to add living space, HomeStar brings the same certified craftsmanship we've delivered across Hamilton County to every McCordsville project.",
    whyUs: "We've completed dozens of projects in nearby Fishers and Geist — neighborhoods that share a border with McCordsville — so we know the homes, the building styles, and the expectations in this area. As Schluter Pro Certified installers, every bathroom project is backed by a 25-year waterproofing warranty. All plumbing and electrical work is performed by licensed professionals, and every project comes with a 1-year workmanship guarantee.",
    quickAnswer: "Home remodeling in McCordsville, Indiana typically ranges from $15,000 for a bathroom update to $150,000+ for a whole-home or basement project. HomeStar is a Schluter Pro Certified remodeler serving McCordsville with bathroom, kitchen, and basement work — licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["McCordsville is one of the fastest-growing communities in the Indianapolis area, with many newer homes in developments that share a border with Fishers and Geist. Because we've completed dozens of projects in those neighboring areas, we know the home styles, layouts, and expectations in McCordsville intimately.","Most McCordsville homes are newer builds with full basements and modern layouts, which makes them excellent candidates for basement finishing and updates that add both living space and value. McCordsville families most often come to us for entertainment-focused basements, master bathroom upgrades, and kitchen remodels.","Every McCordsville project is built by licensed tradespeople with Schluter Pro Certified waterproofing, backed by our 25-year waterproofing warranty and 1-year workmanship warranty, with direct owner involvement from Eric and Robb throughout.","McCordsville has grown quickly along the Mt. Comfort corridor and toward Geist, which means a lot of newer homes with open main floors and builder-grade finishes throughout. That combination favors multi-room work: when the kitchen, dining and living areas are already one connected space, renovating only part of it leaves an obvious seam. Most McCordsville projects we take on cover the kitchen plus the connected living area plus continuous flooring — one scope, one schedule, and finishes that read as one house rather than three separate decisions."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Basement Finishing","Kitchen Remodeling"],
    projects: [],
    faq: [
      {q:"Do you serve McCordsville?",a:"Yes. McCordsville is part of our core service area, and we've completed many projects in neighboring Fishers and Geist. We serve all of McCordsville and the surrounding Mt. Comfort corridor."},
      {q:"What's the most popular remodeling project in McCordsville?",a:"Bathroom remodeling and basement finishing are the most requested services in McCordsville. Many newer homes have unfinished basements with great potential, and homeowners frequently upgrade builder-grade bathrooms to something more personal."},
      {q:"How do I get started on a project in McCordsville?",a:"Call us at (317) 279-4798 or fill out our online estimate form. We'll schedule a free in-home consultation to discuss your vision, walk your space, and provide a detailed written estimate."},
    ],
  },
  "home-remodeling-geist-in": {
    city: "Geist", state: "IN", lat: 39.9437, lng: -85.9631,
    title: "Home Remodeling in Geist, IN",
    metaDesc: "Luxury home remodeling in Geist, Indiana. Bathroom renovations, kitchen remodels, basement finishing for waterfront and estate homes. Schluter Pro Certified with 25-year warranty. (317) 279-4798",
    heroHeading: "Luxury Home Remodeling in Geist, Indiana",
    heroSub: "From waterfront estates to gated communities, Geist homeowners trust HomeStar for premium bathroom renovations, kitchen remodels, and whole-home transformations backed by a 25-year Schluter waterproofing warranty.",
    neighborhoods: ["Geist Reservoir waterfront", "The Estates at Geist", "Admirals Pointe", "Hamilton Proper", "Geist overlook area"],
    intro: "Geist is home to some of Hamilton County's most beautiful properties — waterfront estates on the reservoir, gated communities with custom-built homes, and established neighborhoods with deep lots and mature landscaping. Homeowners in Geist invest in their homes because they plan to stay, and they expect a caliber of craftsmanship that matches their community.",
    whyUs: "We've completed multiple projects in the Geist area, including our full upper-level remodel and two children's bathrooms — both showcasing the precision of our Schluter Pro Certified installers. Every bathroom we build uses the complete Schluter waterproofing system backed by a 25-year manufacturer's warranty. All plumbing by licensed plumbers. All electrical by licensed electricians. No exceptions.",
    quickAnswer: "Home remodeling in the Geist area of Indiana typically ranges from $15,000 for a bathroom update to $200,000+ for a luxury renovation. HomeStar is a Schluter Pro Certified remodeler serving Geist with bathroom, kitchen, and basement work — licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["The Geist area, centered around Geist Reservoir on the Fishers–McCordsville border, is home to some of the most desirable properties in the region — many with walkout basements, water views, and generous layouts. Geist homeowners tend toward premium, entertainment-focused remodels that take full advantage of these features.","We've completed multiple projects in the Geist area, including a full upper-level remodel and a three-bathroom whole-home transformation with a navy-tile master bath and freestanding soaker tub. Geist families frequently invest in luxury basement finishes, spa-level bathrooms, and open entertainment spaces designed for lakeside living.","Every Geist project gets our complete Schluter waterproofing system, licensed plumbing and electrical, and the meticulous finish work these homes deserve — backed by a 25-year waterproofing warranty, a 1-year workmanship warranty, and direct involvement from owners Eric and Robb.","Geist homes are generally larger, which changes the arithmetic on renovating room by room. In Admirals Pointe, The Estates at Geist and along the reservoir, projects are commonly a full upper level, or a kitchen opening into a great room, or several bathrooms in one pass — our Three-Bathroom Remodel and Full Upper Level Remodel near Geist are both exactly that. At this size the sequencing matters more than the finishes: one plumbing and electrical rough-in across every room, one drywall phase, one continuous flooring run. That is only possible when a single contractor owns all of it."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Kitchen Remodeling","Basement Finishing"],
    projects: ["geist-upper-level","geist-childrens-bath"],
    faq: [
      {q:"Do you work in Geist?",a:"Yes — Geist is one of our core service areas. We've completed multiple projects in Geist including full upper-level remodels and bathroom renovations in waterfront and estate homes."},
      {q:"What does a luxury bathroom remodel cost in Geist?",a:"High-end bathroom remodels in Geist typically range from $25,000-$60,000+ depending on scope. Homes in this area often feature larger master suites with premium finishes — spa showers, freestanding tubs, heated floors, and custom tile throughout."},
      {q:"Are you experienced with larger homes in Geist?",a:"Absolutely. We've worked on homes ranging from 3,000 to 10,000+ square feet in the Geist area. Our team handles multi-bathroom projects, upper-level renovations, and whole-home transformations with the same precision and care."},
    ],
  },
  "home-remodeling-pendleton-in": {
    city: "Pendleton", state: "IN", lat: 39.9978, lng: -85.7466,
    title: "Home Remodeling in Pendleton, IN",
    metaDesc: "Professional home remodeling in Pendleton, Indiana. Bathroom renovations, basement finishing, kitchen remodels, decks & outdoor living. Schluter Pro Certified. Free estimates. (317) 279-4798",
    heroHeading: "Professional Home Remodeling in Pendleton, Indiana",
    heroSub: "Pendleton's charming community and historic homes deserve a contractor who combines modern building techniques with respect for character — that's what HomeStar delivers on every project.",
    neighborhoods: ["Downtown Pendleton", "Falls Park area", "South Pendleton", "Pendleton Heights"],
    intro: "Pendleton is a growing community east of Hamilton County with a mix of historic homes near Falls Park and newer construction in the surrounding areas. Whether you're modernizing a kitchen in a character home downtown, finishing a basement in a newer build, or adding outdoor living space, HomeStar brings certified craftsmanship and transparent pricing to every Pendleton project.",
    whyUs: "We serve Pendleton as part of our extended Hamilton County service area. Our Schluter Pro Certified installers deliver bathroom renovations backed by a 25-year waterproofing warranty. All plumbing and electrical by licensed professionals. We handle permitting, design, and construction from start to finish.",
    quickAnswer: "Home remodeling in Pendleton, Indiana typically ranges from $15,000 for a bathroom update to $150,000+ for a whole-home or basement project. HomeStar is a Schluter Pro Certified remodeler serving Pendleton with bathroom, kitchen, and basement work — licensed plumbers and electricians on every job, a 25-year waterproofing warranty, and a 1-year workmanship warranty.",
    deepContent: ["Pendleton offers the space and value of a smaller community while remaining an easy reach for our team. Pendleton homeowners appreciate quality craftsmanship and are often making smart, long-term investments in homes they plan to stay in — which is exactly why our licensed trades, proper waterproofing, and long warranties matter.","Pendleton families most often come to us for master bathroom renovations, kitchen updates, and finishing basements to add functional living space. With more room to work with than in denser suburbs, Pendleton projects often include generous layouts and custom touches.","We handle permitting, design, and construction from start to finish on every Pendleton project — all backed by Schluter Pro Certified waterproofing, licensed plumbing and electrical, a 25-year waterproofing warranty, a 1-year workmanship warranty, and direct owner involvement from Eric and Robb.","Pendleton's older homes around Falls Park, the downtown area and Pendleton Heights are classic whole-house renovation candidates. Character homes reward being treated as a single project rather than a series of rooms, because the systems behind the walls are shared and frequently original — and because the finishes in an older home need to relate to each other to feel right. We plan the entire scope up front even when the build is deliberately phased over time, so that rough-in for later rooms happens while walls are already open rather than reopening finished work later."],
    services: ["Whole-Home & Multi-Room Renovation","Bathroom Remodeling","Basement Finishing","Kitchen Remodeling"],
    projects: [],
    faq: [
      {q:"Do you serve Pendleton?",a:"Yes. Pendleton is part of our service area. We regularly work in neighboring Fishers and McCordsville, and Pendleton homeowners receive the same certified craftsmanship and warranty coverage as all of our projects."},
      {q:"What are the most popular remodeling projects in Pendleton?",a:"Bathroom remodeling, kitchen updates, and basement finishing are the most requested services in Pendleton. Many homes in the area have solid bones and benefit greatly from modernized finishes and improved layouts."},
      {q:"How do I get a quote for a Pendleton project?",a:"Call us at (317) 279-4798 or fill out our online estimate form. We'll schedule a free in-home consultation to discuss your vision and provide a detailed, itemized estimate."},
    ],
  },
};

/* Service-city combo pages — each renders unique content */
const SERVICE_CITY_ALIASES = {
  "bathroom-remodeling-fishers-in": {s:"bathroom-remodeling",c:"home-remodeling-fishers-in"},
  "bathroom-remodeling-carmel-in": {s:"bathroom-remodeling",c:"home-remodeling-carmel-in"},
  "bathroom-remodeling-noblesville-in": {s:"bathroom-remodeling",c:"home-remodeling-noblesville-in"},
  "bathroom-remodeling-westfield-in": {s:"bathroom-remodeling",c:"home-remodeling-westfield-in"},
  "bathroom-remodeling-zionsville-in": {s:"bathroom-remodeling",c:"home-remodeling-zionsville-in"},
  "bathroom-remodeling-fortville-in": {s:"bathroom-remodeling",c:"home-remodeling-fortville-in"},
  "bathroom-remodeling-mccordsville-in": {s:"bathroom-remodeling",c:"home-remodeling-mccordsville-in"},
  "basement-finishing-fishers-in": {s:"basement-finishing",c:"home-remodeling-fishers-in"},
  "basement-finishing-carmel-in": {s:"basement-finishing",c:"home-remodeling-carmel-in"},
  "basement-finishing-noblesville-in": {s:"basement-finishing",c:"home-remodeling-noblesville-in"},
  "basement-finishing-westfield-in": {s:"basement-finishing",c:"home-remodeling-westfield-in"},
  "basement-finishing-zionsville-in": {s:"basement-finishing",c:"home-remodeling-zionsville-in"},
  "basement-finishing-fortville-in": {s:"basement-finishing",c:"home-remodeling-fortville-in"},
  "basement-finishing-mccordsville-in": {s:"basement-finishing",c:"home-remodeling-mccordsville-in"},
  "kitchen-remodeling-fishers-in": {s:"kitchen-remodeling",c:"home-remodeling-fishers-in"},
  "kitchen-remodeling-carmel-in": {s:"kitchen-remodeling",c:"home-remodeling-carmel-in"},
  "kitchen-remodeling-noblesville-in": {s:"kitchen-remodeling",c:"home-remodeling-noblesville-in"},
  "kitchen-remodeling-westfield-in": {s:"kitchen-remodeling",c:"home-remodeling-westfield-in"},
  "kitchen-remodeling-zionsville-in": {s:"kitchen-remodeling",c:"home-remodeling-zionsville-in"},
  "kitchen-remodeling-fortville-in": {s:"kitchen-remodeling",c:"home-remodeling-fortville-in"},
  "kitchen-remodeling-mccordsville-in": {s:"kitchen-remodeling",c:"home-remodeling-mccordsville-in"},
  "flooring-services-fishers-in": {s:"flooring-services",c:"home-remodeling-fishers-in"},
  "flooring-services-carmel-in": {s:"flooring-services",c:"home-remodeling-carmel-in"},
  "flooring-services-noblesville-in": {s:"flooring-services",c:"home-remodeling-noblesville-in"},
  "flooring-services-westfield-in": {s:"flooring-services",c:"home-remodeling-westfield-in"},
  "flooring-services-zionsville-in": {s:"flooring-services",c:"home-remodeling-zionsville-in"},
  "flooring-services-fortville-in": {s:"flooring-services",c:"home-remodeling-fortville-in"},
  "flooring-services-mccordsville-in": {s:"flooring-services",c:"home-remodeling-mccordsville-in"},
  "painting-services-fishers-in": {s:"painting-services",c:"home-remodeling-fishers-in"},
  "painting-services-carmel-in": {s:"painting-services",c:"home-remodeling-carmel-in"},
  "painting-services-noblesville-in": {s:"painting-services",c:"home-remodeling-noblesville-in"},
  "painting-services-westfield-in": {s:"painting-services",c:"home-remodeling-westfield-in"},
  "painting-services-zionsville-in": {s:"painting-services",c:"home-remodeling-zionsville-in"},
  "painting-services-fortville-in": {s:"painting-services",c:"home-remodeling-fortville-in"},
  "painting-services-mccordsville-in": {s:"painting-services",c:"home-remodeling-mccordsville-in"},
  "deck-builder-fishers-in": {s:"decks-outdoor-living",c:"home-remodeling-fishers-in"},
  "deck-builder-carmel-in": {s:"decks-outdoor-living",c:"home-remodeling-carmel-in"},
  "deck-builder-noblesville-in": {s:"decks-outdoor-living",c:"home-remodeling-noblesville-in"},
  "deck-builder-westfield-in": {s:"decks-outdoor-living",c:"home-remodeling-westfield-in"},
  "deck-builder-zionsville-in": {s:"decks-outdoor-living",c:"home-remodeling-zionsville-in"},
  "deck-builder-fortville-in": {s:"decks-outdoor-living",c:"home-remodeling-fortville-in"},
  "deck-builder-mccordsville-in": {s:"decks-outdoor-living",c:"home-remodeling-mccordsville-in"},
  "bathroom-remodeling-geist-in": {s:"bathroom-remodeling",c:"home-remodeling-geist-in"},
  "basement-finishing-geist-in": {s:"basement-finishing",c:"home-remodeling-geist-in"},
  "kitchen-remodeling-geist-in": {s:"kitchen-remodeling",c:"home-remodeling-geist-in"},
  "flooring-services-geist-in": {s:"flooring-services",c:"home-remodeling-geist-in"},
  "painting-services-geist-in": {s:"painting-services",c:"home-remodeling-geist-in"},
  "deck-builder-geist-in": {s:"decks-outdoor-living",c:"home-remodeling-geist-in"},
  "bathroom-remodeling-pendleton-in": {s:"bathroom-remodeling",c:"home-remodeling-pendleton-in"},
  "basement-finishing-pendleton-in": {s:"basement-finishing",c:"home-remodeling-pendleton-in"},
  "kitchen-remodeling-pendleton-in": {s:"kitchen-remodeling",c:"home-remodeling-pendleton-in"},
  "flooring-services-pendleton-in": {s:"flooring-services",c:"home-remodeling-pendleton-in"},
  "painting-services-pendleton-in": {s:"painting-services",c:"home-remodeling-pendleton-in"},
  "deck-builder-pendleton-in": {s:"decks-outdoor-living",c:"home-remodeling-pendleton-in"},
  "insurance-restoration-fishers-in": {s:"insurance-restoration",c:"home-remodeling-fishers-in"},
  "insurance-restoration-carmel-in": {s:"insurance-restoration",c:"home-remodeling-carmel-in"},
  "insurance-restoration-noblesville-in": {s:"insurance-restoration",c:"home-remodeling-noblesville-in"},
  "insurance-restoration-westfield-in": {s:"insurance-restoration",c:"home-remodeling-westfield-in"},
  "insurance-restoration-zionsville-in": {s:"insurance-restoration",c:"home-remodeling-zionsville-in"},
  "insurance-restoration-fortville-in": {s:"insurance-restoration",c:"home-remodeling-fortville-in"},
  "insurance-restoration-mccordsville-in": {s:"insurance-restoration",c:"home-remodeling-mccordsville-in"},
  "insurance-restoration-geist-in": {s:"insurance-restoration",c:"home-remodeling-geist-in"},
  "insurance-restoration-pendleton-in": {s:"insurance-restoration",c:"home-remodeling-pendleton-in"},
};

/* ─── Neighborhoods (42 pages) ────────────────────── */
const NEIGHBORHOODS = {
  /* FISHERS (10) */
  "hamilton-proper":{name:"Hamilton Proper",city:"Fishers",showOn:["Fishers","Geist"],citySlug:"home-remodeling-fishers-in",values:"$1M–$6M+",tier:"ultra",character:"Ultra-luxury gated estates on 3-6+ acre lots with custom-built homes featuring 10,000+ square feet, private amenities, and meticulous landscaping.",popular:"Spa-level master bathroom renovations, full kitchen redesigns with premium appliances, whole-home updates with custom finishes.",faq:[{q:"What does a bathroom remodel cost in Hamilton Proper?",a:"Homes in Hamilton Proper are among the most valuable in Indiana. Bathroom remodels here typically range from $35,000-$80,000+ and often include heated floors, custom tile work, frameless glass enclosures, and premium fixtures."},{q:"Do you have experience with luxury homes in Hamilton Proper?",a:"Yes. We work with homeowners throughout the Geist and Hamilton Proper area on high-end renovations. Our Schluter Pro Certified team and licensed tradespeople deliver the caliber of work these homes deserve."},{q:"Can you handle multi-bathroom projects in Hamilton Proper?",a:"Absolutely. Homes in Hamilton Proper often have 5-10 bathrooms. We regularly manage multi-bathroom and multi-room renovation projects with coordinated timelines."}]},
  "geist-reservoir":{name:"Geist Reservoir",city:"Fishers",showOn:["Fishers","Geist"],citySlug:"home-remodeling-fishers-in",values:"$800K–$3.5M",tier:"luxury",character:"Established waterfront and water-view properties surrounding Geist Reservoir. Homes range from lakefront estates to elevated lots with reservoir views.",popular:"Master bathroom transformations, kitchen remodels with lake views, outdoor living spaces with reservoir views, basement finishing for entertainment.",faq:[{q:"Do you work on waterfront homes at Geist Reservoir?",a:"Yes — we've completed multiple projects in the Geist Reservoir area including full upper-level remodels and children's bathrooms. We understand the unique considerations of waterfront properties."},{q:"What's the most popular remodel in the Geist Reservoir area?",a:"Master bathroom renovations and outdoor living projects are most popular. Homeowners invest in spa-level bathrooms and decks or patios that take advantage of the reservoir views."},{q:"How much does a kitchen remodel cost near Geist Reservoir?",a:"Kitchen remodels in the Geist Reservoir area typically range from $30,000-$65,000 depending on scope, with premium finishes like quartz countertops and custom cabinetry being standard."}]},
  "estates-at-geist":{name:"The Estates at Geist",city:"Fishers",showOn:["Fishers","Geist"],citySlug:"home-remodeling-fishers-in",values:"$1M–$3.5M",tier:"luxury",character:"Gated waterfront community with custom-built luxury homes, private docks, and resort-style living on Geist Reservoir.",popular:"Full master suite renovations, spa bathrooms with heated floors and freestanding tubs, kitchen modernization, outdoor living with lake access.",faq:[{q:"What kind of projects do you do in The Estates at Geist?",a:"We specialize in high-end bathroom and kitchen renovations for luxury homes. Projects in The Estates typically include premium materials, custom tile work, and spa-level finishes."},{q:"Do you handle the permitting in The Estates at Geist?",a:"Yes. We manage all permitting through the appropriate municipality and ensure compliance with any HOA requirements specific to The Estates at Geist."},{q:"What waterproofing system do you use?",a:"We exclusively use the complete Schluter waterproofing system — Ditra for floors, Kerdi for walls — backed by a 25-year manufacturer's warranty. This is critical for protecting the investment in a luxury home."}]},
  "admirals-pointe":{name:"Admirals Pointe at Geist",city:"Fishers",showOn:["Fishers","Geist"],citySlug:"home-remodeling-fishers-in",values:"$800K–$1.5M",tier:"luxury",character:"Gated community on Geist Reservoir featuring executive homes with waterfront access, walking trails, and a private clubhouse.",popular:"Bathroom updates with modern finishes, kitchen renovations, basement entertainment spaces, deck and patio upgrades.",faq:[{q:"What does a remodel typically cost in Admirals Pointe?",a:"Bathroom remodels in Admirals Pointe typically range from $20,000-$45,000. Kitchen remodels run $30,000-$60,000. These are established luxury homes that benefit from updated finishes and modern layouts."},{q:"Can you work within HOA guidelines at Admirals Pointe?",a:"Yes. We review all HOA requirements before beginning any exterior work and ensure compliance throughout the project."},{q:"Do you serve the Geist area?",a:"Geist is one of our core service areas. We've completed multiple projects in the Geist community and understand the quality expectations of homeowners here."}]},
  "saxon-woods":{name:"Saxon Woods",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$700K–$1.2M",tier:"high",character:"Spacious estates with mature trees and a private, secluded feel — yet minutes from downtown Fishers dining, shopping, and entertainment.",popular:"Full bathroom renovations, kitchen redesigns, basement finishing, outdoor living spaces.",faq:[{q:"What projects are popular in Saxon Woods?",a:"Homeowners in Saxon Woods most often request bathroom renovations and kitchen remodels. The homes are spacious with room for premium upgrades like walk-in showers, freestanding tubs, and custom tile."},{q:"How long does a bathroom remodel take in Saxon Woods?",a:"Most bathroom remodels take 3-4 weeks. We provide a detailed timeline before work begins and communicate daily throughout the project."},{q:"Do you offer free estimates in Saxon Woods?",a:"Yes. Call (317) 279-4798 or fill out our online form for a free in-home consultation and detailed written estimate."}]},
  "thorpe-creek":{name:"Thorpe Creek",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$700K–$1.2M",tier:"high",character:"Luxury sanctuary with elegant homes, winding trails, and a tranquil setting ideal for families seeking privacy and quality.",popular:"Bathroom remodels, kitchen updates, basement finishing for growing families, outdoor living.",faq:[{q:"Do you work in Thorpe Creek?",a:"Yes. Thorpe Creek is in our core Fishers service area. We've worked on homes throughout the neighborhood and understand the quality of construction and finishes homeowners here expect."},{q:"What's the average kitchen remodel cost in Thorpe Creek?",a:"Kitchen remodels in Thorpe Creek typically range from $40,000-$55,000 depending on scope. Quartz countertops, custom cabinetry, and modern lighting are popular upgrades."},{q:"Are your plumbers and electricians licensed?",a:"Yes. All plumbing is performed by licensed plumbers and all electrical by licensed electricians. This is standard on every HomeStar project — no exceptions."}]},
  "cambridge":{name:"Cambridge",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$600K–$900K",tier:"high",character:"Established family neighborhood in central Fishers with well-maintained homes, community pools, and excellent school access.",popular:"Bathroom refreshes and renovations, kitchen updates, basement finishing for kids' play areas and home offices.",faq:[{q:"What size projects do you handle in Cambridge?",a:"We handle everything from a single bathroom refresh ($8,000-$12,000) to full gut renovations ($20,000-$35,000) and multi-room projects. No job is too small or too large."},{q:"Do Cambridge homes need waterproofing upgrades?",a:"Many homes in Cambridge were built with standard cement board in bathrooms. Upgrading to the Schluter waterproofing system during a remodel prevents future moisture damage and adds a 25-year warranty."},{q:"How do I get started?",a:"Call (317) 279-4798 or request an estimate online. We'll schedule a free in-home consultation to walk your space and discuss your vision."}]},
  "canal-place":{name:"Canal Place",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$600K–$900K",tier:"high",character:"Upscale Fishers neighborhood adjacent to waterways with attractive landscaping, walking paths, and homes featuring premium builder finishes.",popular:"Bathroom renovations with upgraded tile and fixtures, kitchen modernization, flooring upgrades throughout.",faq:[{q:"What remodeling projects are popular in Canal Place?",a:"Bathroom renovations and kitchen updates are most requested. Homeowners in Canal Place often upgrade builder-grade finishes to premium materials like custom tile, quartz countertops, and modern lighting."},{q:"Do you handle kitchen remodels in Canal Place?",a:"Yes. We provide full kitchen remodeling services including cabinetry, countertops, backsplash, flooring, lighting, and plumbing — all coordinated by one team from start to finish."},{q:"What warranty do you offer?",a:"Every project includes our 1-year workmanship warranty. Bathroom projects built with the Schluter system also carry a 25-year manufacturer's waterproofing warranty."}]},
  "brooks-school":{name:"Brooks School Area",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$400K–$700K",tier:"mid",character:"Central Fishers location near Brooks School with a mix of established and newer homes. Convenient access to 116th Street shopping and dining.",popular:"Bathroom updates, kitchen refreshes, basement finishing, flooring replacement, painting.",faq:[{q:"What does a bathroom remodel cost in the Brooks School area?",a:"Bathroom remodels in this area typically range from $12,000-$28,000 depending on scope. We offer options at every budget level while maintaining our quality standards."},{q:"Do you offer financing?",a:"We can discuss payment options during your consultation. Our goal is to make quality remodeling accessible to homeowners throughout Fishers."},{q:"Can you update just the shower without a full bathroom remodel?",a:"Yes. We can replace a shower enclosure, retile a shower, or convert a tub to a walk-in shower as a standalone project. The Schluter waterproofing system is included on all tile shower projects."}]},
  "olio-road":{name:"Olio Road Corridor",city:"Fishers",citySlug:"home-remodeling-fishers-in",values:"$400K–$700K",tier:"mid",character:"Fast-growing east side of Fishers along the Olio Road corridor with newer construction, modern floor plans, and young families personalizing their homes.",popular:"Builder-grade bathroom upgrades, basement finishing in new builds, kitchen personalization, deck and patio additions.",faq:[{q:"Are new homes along Olio Road worth remodeling?",a:"Absolutely. New construction homes often come with builder-grade finishes that homeowners upgrade within the first 3-5 years — better tile, quartz countertops, upgraded lighting, and finished basements are the most common projects."},{q:"How much does basement finishing cost in newer Fishers homes?",a:"Basement finishing in newer homes along the Olio corridor typically costs $25,000-$45,000 depending on size and scope. Most have 9-foot ceilings — perfect for entertainment areas, guest suites, or home offices."},{q:"Do you build decks in the Olio Road area?",a:"Yes. We build composite and wood decks throughout Fishers. Composite decking from brands like Trex lasts 25+ years with zero maintenance — ideal for busy families."}]},
  /* CARMEL (10) */
  "laurelwood":{name:"Laurelwood",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$1M–$3M+",tier:"ultra",character:"Small, exclusive enclave in south Carmel known for stone mansions, sweeping grounds, and estate-level living. One of Hamilton County's most prestigious addresses.",popular:"Whole-home renovations, spa-level master bathrooms, gourmet kitchen redesigns, premium outdoor living.",faq:[{q:"What type of projects do you do in Laurelwood?",a:"Laurelwood homes are among Carmel's finest. We handle premium bathroom renovations, full kitchen redesigns, and multi-room projects with finishes that match the estate-level quality of these homes."},{q:"What does a bathroom remodel cost in Laurelwood?",a:"Bathroom remodels in Laurelwood typically range from $35,000-$70,000+ given the scale and finish level these homes demand. Every project includes our Schluter Pro Certified waterproofing with a 25-year warranty."},{q:"Do you provide 3D design renderings?",a:"Yes. We create detailed 3D renderings before construction begins so you can visualize every material, fixture, and layout decision. This is standard on all our projects."}]},
  "116th-street":{name:"116th Street Corridor",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$1M–$3M+",tier:"ultra",character:"Prestigious corridor running through Carmel with breathtaking estate properties, mature landscaping, and some of the most valuable homes in central Indiana.",popular:"Master suite transformations, kitchen redesigns, whole-level renovations, premium bathroom remodels.",faq:[{q:"What sets HomeStar apart for luxury 116th Street homes?",a:"We're Schluter Pro Certified with a 25-year waterproofing warranty, use only licensed plumbers and electricians, and provide 3D design renderings — a level of quality assurance that matches the caliber of these homes."},{q:"Can you renovate multiple rooms at once?",a:"Yes. We regularly manage multi-room and multi-level renovation projects. A dedicated project manager coordinates all trades to keep your project on schedule and on budget."},{q:"What's the typical timeline for a kitchen remodel in this area?",a:"Kitchen remodels on 116th Street typically take 4-8 weeks depending on scope. We provide a detailed timeline before work begins and communicate daily."}]},
  "jacksons-grant":{name:"Jackson's Grant",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$800K–$1.5M",tier:"luxury",character:"Upscale new-traditional community on Williams Creek with custom homes, green spaces, and a design-forward aesthetic that blends classic architecture with modern living.",popular:"Bathroom upgrades with premium tile, kitchen personalization, outdoor living, basement finishing.",faq:[{q:"Are Jackson's Grant homes new enough to need remodeling?",a:"Many Jackson's Grant homes are 3-8 years old — the perfect time to upgrade builder-grade finishes. Homeowners commonly upgrade bathrooms with custom tile, replace kitchen countertops with quartz, and finish basements."},{q:"What's a typical bathroom remodel cost in Jackson's Grant?",a:"Bathroom remodels in Jackson's Grant typically run $20,000-$40,000. The homes are well-built, so upgrades focus on premium finishes — large-format tile, frameless glass, and modern fixtures."},{q:"Do you work with HOAs?",a:"Yes. We review all HOA architectural guidelines before beginning work and ensure all exterior modifications meet community requirements."}]},
  "reserve-at-springmill":{name:"Reserve at Springmill",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$800K–$1.3M",tier:"luxury",character:"Established luxury neighborhood with large lots, custom-built homes, and mature landscaping in the desirable Springmill corridor of Carmel.",popular:"Master bathroom renovations, kitchen updates, flooring replacement, whole-home painting.",faq:[{q:"What projects are common in Reserve at Springmill?",a:"Master bathroom renovations are the most requested project. Homeowners upgrade from dated fixtures and standard tile to modern designs with walk-in showers, freestanding tubs, and the Schluter waterproofing system."},{q:"How do your prices compare for Carmel luxury homes?",a:"We're competitively priced for the quality we deliver. Our Schluter Pro Certification, licensed trades, and 3D design process set us apart. We provide free, detailed estimates so you can compare confidently."},{q:"What warranty do you offer?",a:"Every project includes our 1-year workmanship warranty. Bathroom projects include a 25-year Schluter manufacturer's waterproofing warranty. All plumbing and electrical are performed by licensed professionals."}]},
  "laurel-lakes":{name:"Laurel Lakes",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$800K–$1.5M",tier:"luxury",character:"Waterfront luxury community in Carmel with homes overlooking private lakes, featuring upscale finishes and generous lot sizes.",popular:"Bathroom renovations, kitchen remodels with lake views, basement entertainment areas, outdoor living.",faq:[{q:"Do you serve the Laurel Lakes community?",a:"Yes. Laurel Lakes is in our core Carmel service area. We bring the same certified craftsmanship and premium materials that homeowners in this community expect."},{q:"What does a kitchen remodel cost in Laurel Lakes?",a:"Kitchen remodels in Laurel Lakes typically range from $30,000-$60,000 depending on scope. Popular upgrades include quartz countertops, custom cabinetry, and modern lighting."},{q:"Do you handle outdoor living projects?",a:"Yes. We build composite decks, patios, and outdoor living spaces. Homes in Laurel Lakes with lake views particularly benefit from well-designed outdoor spaces."}]},
  "village-of-westclay":{name:"Village of WestClay",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$600K–$2M+",tier:"luxury",character:"Carmel's premier master-planned community with European-inspired architecture, walkable streets, shops, restaurants, and homes ranging from charming cottages to multi-million-dollar estates.",popular:"Bathroom renovations respecting architectural character, kitchen updates, custom tile work, painting.",faq:[{q:"Can you match the architectural style of WestClay homes?",a:"Absolutely. WestClay's character is part of what makes it special. We work with homeowners to ensure renovations enhance — not clash with — the European-inspired aesthetic of their homes."},{q:"What's the most common project in Village of WestClay?",a:"Bathroom renovations are most popular, followed by kitchen updates. WestClay homes have distinctive architecture that benefits from custom tile work and thoughtful design."},{q:"Do you provide design services?",a:"Yes. We provide 3D renderings before construction begins so you can visualize exactly how your renovation will look. This is included with every project."}]},
  "bridgewater-club":{name:"Bridgewater Club",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$500K–$2M",tier:"luxury",character:"Golf course community in Carmel with an 18-hole championship course, private country club, swimming pools, tennis courts, and luxury homes with course views.",popular:"Master bathroom transformations, kitchen modernization, basement finishing for entertainment, outdoor living.",faq:[{q:"Do you work in Bridgewater Club?",a:"Yes. Bridgewater Club is in our Carmel service area. We understand the premium expectations of homes in golf course communities and deliver finishes that match."},{q:"What does a basement finish cost in Bridgewater Club?",a:"Basement finishing in Bridgewater Club homes typically ranges from $30,000-$55,000 depending on size and scope. Popular configurations include entertainment areas, wet bars, guest suites, and home offices."},{q:"Can you add a wet bar to a finished basement?",a:"Yes. We handle full basement finishing including wet bars with plumbing, built-in cabinetry, and custom finishes. All plumbing is performed by our licensed plumbers."}]},
  "springmill":{name:"Springmill",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$600K–$1.5M",tier:"high",character:"Established luxury corridor in Carmel with large lots, classic architecture, and mature trees. Springmill neighborhoods are among Carmel's most desirable addresses.",popular:"Full bathroom renovations, kitchen remodels, flooring upgrades, whole-home painting and updates.",faq:[{q:"What types of homes are in the Springmill area?",a:"Springmill features a mix of established luxury homes from the 1990s-2010s on large lots. Many homeowners are updating bathrooms, kitchens, and flooring to modern finishes while preserving the classic character."},{q:"How much does a bathroom remodel cost in Springmill?",a:"Bathroom remodels in the Springmill corridor typically range from $18,000-$40,000 depending on scope. We offer everything from basic refreshes to complete spa-level transformations."},{q:"Do you handle the entire project?",a:"Yes. We're a design-build contractor. We handle design, permitting, construction, and final inspection — one team, one point of contact, start to finish."}]},
  "brookshire":{name:"Brookshire",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$600K–$900K",tier:"high",character:"Established neighborhood in east Carmel with well-maintained homes, community pools, and convenient access to shopping, dining, and schools.",popular:"Bathroom updates, kitchen refreshes, flooring replacement, basement finishing.",faq:[{q:"What remodeling projects are popular in Brookshire?",a:"Bathroom renovations and kitchen updates are most common. Many Brookshire homes were built in the late 1990s-2000s and benefit from updated finishes, modern fixtures, and improved waterproofing."},{q:"Is Brookshire in your service area?",a:"Yes. Brookshire is in our core Carmel service area. We serve all neighborhoods throughout Carmel and Hamilton County."},{q:"Do you offer free estimates?",a:"Yes. Call (317) 279-4798 or fill out our online form for a free in-home consultation and detailed written estimate."}]},
  "smokey-ridge":{name:"Smokey Ridge",city:"Carmel",citySlug:"home-remodeling-carmel-in",values:"$600K–$800K",tier:"high",character:"Coveted Carmel neighborhood on quiet cul-de-sacs with well-maintained homes, mature landscaping, and a strong sense of community.",popular:"Bathroom renovations, kitchen updates, painting, flooring, outdoor living spaces.",faq:[{q:"What does a bathroom remodel cost in Smokey Ridge?",a:"Bathroom remodels in Smokey Ridge typically range from $15,000-$32,000 depending on scope. We offer options at every level while maintaining our quality standards and Schluter waterproofing system."},{q:"Can you update just the vanity and fixtures?",a:"Yes. We handle projects of all sizes — from a simple vanity and fixture swap to a complete gut renovation. Every tile project includes the Schluter waterproofing system."},{q:"How quickly can you start a project?",a:"Timing depends on our current schedule and material lead times. Most projects begin 2-4 weeks after contract signing. Contact us for current availability."}]},
  /* ZIONSVILLE (6) */
  "promontory":{name:"Promontory",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$1M–$6M",tier:"ultra",character:"One of Indiana's most exclusive communities — a gated lakefront development in Zionsville featuring estates on 35 acres with a private lake, Pete Dye-influenced design, and homes with bowling alleys and home theaters.",popular:"Estate-level whole-home renovations, spa master bathrooms, gourmet kitchen redesigns, basement entertainment complexes, luxury outdoor living.",faq:[{q:"Do you have experience with Promontory-caliber homes?",a:"Yes. Our team handles high-end renovations with premium materials, custom finishes, and meticulous attention to detail. Our Schluter Pro Certification and licensed trades meet the quality standards these estates require."},{q:"What does a master bathroom cost in Promontory?",a:"Master bathroom renovations in Promontory typically range from $40,000-$100,000+ depending on scope. These projects often include heated floors, custom steam showers, freestanding tubs, and premium tile throughout."},{q:"Can you handle multi-room projects?",a:"Absolutely. We manage complex, multi-room renovation projects with coordinated timelines and a dedicated project manager to keep everything on track."}]},
  "holliday-farms":{name:"Holliday Farms",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$1M–$5M",tier:"ultra",character:"Gated luxury community in Zionsville featuring a Pete Dye-designed golf course, custom-built homes, and an exclusive country club lifestyle.",popular:"Luxury bathroom renovations, kitchen modernization, basement finishing for entertainment, custom outdoor living.",faq:[{q:"What type of work do you do in Holliday Farms?",a:"We specialize in premium bathroom and kitchen renovations. Holliday Farms homes have exceptional finishes, and our Schluter Pro Certified team delivers the craftsmanship these properties deserve."},{q:"What does a kitchen remodel cost in Holliday Farms?",a:"Kitchen remodels in Holliday Farms typically range from $60,000-$100,000, with full custom Premium kitchens running $100,000+. At this level custom cabinetry, premium stone countertops, and integrated professional-grade appliances are standard rather than upgrades."},{q:"Do you offer 3D design renderings?",a:"Yes. We create detailed 3D renderings so you can visualize your renovation before any construction begins. This is standard on all our projects."}]},
  "bradley-ridge":{name:"Bradley Ridge",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$800K–$1.5M",tier:"luxury",character:"Brand new gated community in Zionsville spanning 350 acres with luxury single-family homes, a clubhouse, pickleball courts, fishing pond, and a 30-acre nature preserve.",popular:"New construction personalization, bathroom upgrades from builder-grade, kitchen customization, outdoor living.",faq:[{q:"Are Bradley Ridge homes new enough to need remodeling?",a:"Yes — new homes often come with builder-grade finishes that homeowners upgrade within the first 1-3 years. Tile upgrades, quartz countertops, premium lighting, and finished basements are the most common projects."},{q:"What's the most popular upgrade in Bradley Ridge?",a:"Bathroom tile upgrades are most popular. Replacing builder-grade tile with custom large-format tile and adding the Schluter waterproofing system transforms the bathroom and adds long-term protection."},{q:"Do you work in gated communities?",a:"Yes. We work in gated communities throughout Hamilton County and coordinate access with HOAs and community management as needed."}]},
  "eagle-creek":{name:"Eagle Creek Area",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$600K–$1M+",tier:"high",character:"Estate lots and established luxury homes in the Eagle Creek area of Zionsville with wooded settings, privacy, and generous square footage.",popular:"Bathroom renovations, kitchen updates, flooring replacement, whole-home painting, deck additions.",faq:[{q:"Do you serve the Eagle Creek area of Zionsville?",a:"Yes. We serve all of Zionsville and the surrounding areas. Eagle Creek properties often feature larger homes that benefit from updated bathrooms, modernized kitchens, and improved outdoor living spaces."},{q:"What does a bathroom remodel cost in the Eagle Creek area?",a:"Bathroom remodels in this area typically range from $18,000-$42,000 depending on scope. Premium options include walk-in showers, freestanding tubs, and custom tile throughout."},{q:"Do you build decks in Zionsville?",a:"Yes. We build composite and wood decks throughout Zionsville. The wooded settings in the Eagle Creek area are particularly well-suited for outdoor living spaces."}]},
  "traders-point":{name:"Traders Point",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$600K–$1M",tier:"high",character:"Upscale established community in Zionsville with spacious homes, mature landscaping, and a reputation for quality living.",popular:"Bathroom renovations, kitchen remodels, basement finishing, flooring and painting updates.",faq:[{q:"What projects are popular in Traders Point?",a:"Bathroom and kitchen renovations are most requested. Many Traders Point homes are 15-25 years old and due for updated finishes, improved waterproofing, and modernized layouts."},{q:"How long does a kitchen remodel take?",a:"Kitchen remodels typically take 4-8 weeks depending on scope. We provide a detailed timeline and communicate daily throughout the project."},{q:"Do you offer a warranty?",a:"Every project includes our 1-year workmanship warranty. Bathroom projects include a 25-year Schluter manufacturer's waterproofing warranty."}]},
  "rural-zionsville":{name:"Rural Zionsville",city:"Zionsville",citySlug:"home-remodeling-zionsville-in",values:"$800K+",tier:"luxury",character:"Acreage properties on the outskirts of Zionsville with custom-built estate homes, horse properties, and homes featuring 4,000-10,000+ square feet on multi-acre lots.",popular:"Large-scale bathroom renovations, kitchen redesigns, basement finishing, outdoor living with expansive views.",faq:[{q:"Do you work on rural properties outside Zionsville proper?",a:"Yes. We serve the greater Zionsville area including rural properties. Our team is experienced with larger homes and multi-room projects common on acreage properties."},{q:"What's the most common project on rural Zionsville properties?",a:"Bathroom and kitchen renovations are most common, often at a larger scale than typical suburban homes. Basement finishing is also popular given the larger footprints of these homes."},{q:"How do I get started?",a:"Call (317) 279-4798 or request an estimate online. We'll schedule a free in-home consultation to walk your space and provide a detailed estimate."}]},
  /* WESTFIELD (5) */
  "chatham-hills":{name:"Chatham Hills",city:"Westfield",citySlug:"home-remodeling-westfield-in",values:"$500K–$2M",tier:"luxury",character:"Luxury golf course community in Westfield with Pete Dye-designed course, custom homes, and resort-style amenities including pools, trails, and a clubhouse.",popular:"Premium bathroom renovations, kitchen modernization, basement entertainment areas, outdoor living.",faq:[{q:"Do you work in Chatham Hills?",a:"Yes. Chatham Hills is in our Westfield service area. We deliver the premium quality that homeowners in golf course communities expect."},{q:"What does a bathroom remodel cost in Chatham Hills?",a:"Bathroom remodels in Chatham Hills typically range from $20,000-$50,000 depending on scope and finish level. Walk-in showers, custom tile, and modern fixtures are popular."},{q:"Can you finish a basement in Chatham Hills?",a:"Yes. Basement finishing in Chatham Hills typically costs $30,000-$55,000. Popular configurations include entertainment areas, wet bars, guest suites, and home theaters."}]},
  "centennial":{name:"Centennial",city:"Westfield",citySlug:"home-remodeling-westfield-in",values:"$600K–$1M",tier:"high",character:"Upscale newer development in Westfield with modern floor plans, premium builder finishes, and family-oriented amenities.",popular:"Builder-grade upgrades, bathroom tile improvements, kitchen personalization, basement finishing.",faq:[{q:"Are Centennial homes worth upgrading?",a:"Yes. Newer homes in Centennial often have solid construction but builder-grade finishes. Upgrading bathroom tile, kitchen countertops, and finishing the basement adds both daily enjoyment and long-term value."},{q:"What's the most popular project in Centennial?",a:"Bathroom tile upgrades and basement finishing are the most requested. Homeowners replace builder-grade tile with custom work including the Schluter waterproofing system."},{q:"How much does basement finishing cost in Centennial?",a:"Basement finishing in Centennial homes typically costs $25,000-$45,000 depending on size and scope. Most homes have 9-foot basement ceilings — ideal for comfortable living space."}]},
  "bridgewater-westfield":{name:"Bridgewater",city:"Westfield",citySlug:"home-remodeling-westfield-in",values:"$600K–$1M",tier:"high",character:"Established family community in Westfield with quality homes, community pools, walking trails, and excellent school access.",popular:"Bathroom renovations, kitchen updates, flooring replacement, basement finishing.",faq:[{q:"What remodeling projects are popular in Bridgewater Westfield?",a:"Bathroom renovations and kitchen updates are most common. Many homes are 10-20 years old and benefit from updated finishes and improved waterproofing."},{q:"Is Bridgewater in your service area?",a:"Yes. We serve all of Westfield and the entire Hamilton County area."},{q:"Do you handle flooring projects?",a:"Yes. We install luxury vinyl plank, hardwood, tile, and other flooring materials. LVP has become the most popular choice for basements and main levels in Westfield."}]},
  "harmony":{name:"Harmony",city:"Westfield",citySlug:"home-remodeling-westfield-in",values:"$600K–$900K",tier:"high",character:"Master-planned community in Westfield with newer homes, trails, community amenities, and family-friendly design.",popular:"Basement finishing, bathroom upgrades, kitchen personalization, deck and patio additions.",faq:[{q:"What's the most popular project in Harmony?",a:"Basement finishing is the most requested project. Most Harmony homes have unfinished basements with 9-foot ceilings — perfect for entertainment areas, guest suites, or home offices."},{q:"Do you build decks in Harmony?",a:"Yes. We build composite and wood decks throughout Westfield. Composite decking lasts 25+ years with zero maintenance — ideal for busy families."},{q:"How do I request an estimate?",a:"Call (317) 279-4798 or fill out our online estimate form. We provide free in-home consultations throughout Westfield."}]},
  "grand-park":{name:"Grand Park Area",city:"Westfield",citySlug:"home-remodeling-westfield-in",values:"$500K–$800K",tier:"mid",character:"Family-oriented neighborhoods near Westfield's 400-acre Grand Park sports campus. Newer construction with active families and growing communities.",popular:"Basement finishing for active families, bathroom updates, kitchen upgrades, outdoor living spaces.",faq:[{q:"What projects do Grand Park area families request most?",a:"Basement finishing is by far the most popular. Families with kids in sports want entertainment spaces, playrooms, and guest bedrooms. Bathroom updates and deck additions are also common."},{q:"How much does a basement cost near Grand Park?",a:"Basement finishing in the Grand Park area typically costs $22,000-$40,000 depending on size and scope. We design basements as intentional living spaces — not just finished square footage."},{q:"Do you work with newer construction homes?",a:"Yes. Many homes near Grand Park are 3-10 years old. We specialize in upgrading builder-grade finishes to premium materials and finishing unfinished spaces."}]},
  /* NOBLESVILLE (4) */
  "bear-slide":{name:"Bear Slide / Golden Bear",city:"Noblesville",citySlug:"home-remodeling-noblesville-in",values:"$800K–$1.6M",tier:"luxury",character:"Luxury golf community in Noblesville with Jack Nicklaus-designed Golden Bear course, custom homes, and median sale prices exceeding $1M.",popular:"Premium bathroom renovations, kitchen redesigns, basement entertainment areas, outdoor living.",faq:[{q:"Do you work in Bear Slide and Golden Bear?",a:"Yes. Bear Slide is in our Noblesville service area. We deliver the premium craftsmanship that homeowners in luxury golf communities expect."},{q:"What does a bathroom remodel cost in Bear Slide?",a:"Bathroom remodels in Bear Slide typically range from $25,000-$55,000 depending on scope. These homes feature premium finishes, and remodels often include walk-in showers, heated floors, and custom tile."},{q:"What certifications do you hold?",a:"We're Schluter Pro Certified, meaning every bathroom we build uses the complete Schluter waterproofing system and qualifies for a 25-year manufacturer's warranty. All plumbing and electrical by licensed professionals."}]},
  "morse-reservoir":{name:"Morse Reservoir Waterfront",city:"Noblesville",citySlug:"home-remodeling-noblesville-in",values:"$600K–$1M+",tier:"high",character:"Lakefront and lake-adjacent properties on Morse Reservoir in Noblesville, ranging from established cottages to custom-built waterfront estates.",popular:"Bathroom renovations, outdoor living spaces with lake views, deck builds, kitchen updates, basement finishing.",faq:[{q:"Do you work on Morse Reservoir properties?",a:"Yes. We serve the entire Noblesville area including Morse Reservoir waterfront and lake-adjacent homes. Outdoor living projects are particularly popular for homes with lake views."},{q:"Can you build a deck with lake views?",a:"Yes. We design and build composite decks optimized for views and outdoor entertaining. Composite decking is especially smart near water — it's 100% waterproof and requires zero maintenance."},{q:"What bathroom upgrades are popular near Morse Reservoir?",a:"Walk-in showers with custom tile, modern vanities, and the Schluter waterproofing system are most requested. Waterfront homes especially benefit from proper waterproofing."}]},
  "finch-creek":{name:"Finch Creek",city:"Noblesville",citySlug:"home-remodeling-noblesville-in",values:"$600K–$800K",tier:"high",character:"Growing community in Noblesville with newer construction, family amenities, and homes with modern floor plans.",popular:"Basement finishing, bathroom upgrades from builder-grade, kitchen personalization, outdoor living.",faq:[{q:"What projects are popular in Finch Creek?",a:"Basement finishing and bathroom upgrades are most requested. Newer homes often have solid construction but builder-grade finishes that homeowners upgrade within the first few years."},{q:"How much does a bathroom upgrade cost in Finch Creek?",a:"Bathroom upgrades in Finch Creek typically range from $12,000-$28,000. Replacing builder-grade tile with custom tile and adding the Schluter waterproofing system is the most common project."},{q:"Do you serve Finch Creek?",a:"Yes. Finch Creek is in our core Noblesville service area. We serve all neighborhoods throughout Noblesville and Hamilton County."}]},
  "prairie-lakes":{name:"Prairie Lakes",city:"Noblesville",citySlug:"home-remodeling-noblesville-in",values:"$500K–$700K",tier:"mid",character:"Newer planned community in Noblesville with modern homes, walking trails, and family-oriented amenities.",popular:"Basement finishing, bathroom updates, flooring upgrades, deck additions.",faq:[{q:"What's the most popular project in Prairie Lakes?",a:"Basement finishing is most popular. Most Prairie Lakes homes have unfinished basements with modern ceiling heights — ideal for entertainment areas, home offices, or guest bedrooms."},{q:"How much does basement finishing cost in Prairie Lakes?",a:"Basement finishing in Prairie Lakes typically costs $22,000-$40,000 depending on size and features. We design basements as functional living spaces tailored to how your family actually uses the home."},{q:"Do you build outdoor living spaces?",a:"Yes. We build composite decks, patios, and outdoor entertaining areas throughout Noblesville."}]},
  /* FORTVILLE (2) */
  "downtown-fortville":{name:"Downtown Fortville",city:"Fortville",citySlug:"home-remodeling-fortville-in",values:"$250K–$400K",tier:"entry",character:"Small-town charm with older character homes near Fortville's downtown, tree-lined streets, and a close-knit community.",popular:"Bathroom modernization, kitchen updates, painting, flooring replacement.",faq:[{q:"Do you serve Fortville?",a:"Yes. Fortville is part of our service area. We've completed projects in the area including our Fortville Pavilion outdoor living project."},{q:"What does a bathroom remodel cost in Fortville?",a:"Bathroom remodels in Fortville typically range from $10,000-$22,000 depending on scope. We offer quality options at every budget level."},{q:"Can you modernize an older home in Fortville?",a:"Absolutely. We specialize in bringing modern finishes and proper waterproofing to older homes while respecting their character."}]},
  "buck-creek":{name:"Buck Creek Area",city:"Fortville",citySlug:"home-remodeling-fortville-in",values:"$300K–$500K",tier:"entry",character:"Rural-suburban area south of Fortville with newer homes, acreage properties, and a growing community that values outdoor living.",popular:"Outdoor living projects, deck builds, bathroom updates, basement finishing.",faq:[{q:"What projects are popular in the Buck Creek area?",a:"Outdoor living projects — decks, patios, and pavilions — are popular given the lot sizes and outdoor lifestyle. Bathroom renovations and basement finishing are also common."},{q:"Do you build pavilions and outdoor structures?",a:"Yes. Our Fortville Pavilion project is one of our most popular portfolio pieces. We design and build custom outdoor living spaces throughout the area."},{q:"How do I get a quote?",a:"Call (317) 279-4798 or request an estimate online. We provide free in-home consultations throughout our service area."}]},
  /* McCORDSVILLE (2) */
  "mccordsville-proper":{name:"McCordsville Proper",city:"McCordsville",citySlug:"home-remodeling-mccordsville-in",values:"$300K–$500K",tier:"entry",character:"Growing community east of Fishers with newer construction, family-oriented neighborhoods, and homeowners personalizing builder-grade homes.",popular:"Basement finishing, bathroom upgrades, kitchen personalization, flooring.",faq:[{q:"Do you serve McCordsville?",a:"Yes. McCordsville is in our service area. We work extensively in nearby Fishers and Geist, so McCordsville is convenient for our team."},{q:"What's the most popular project in McCordsville?",a:"Basement finishing and bathroom upgrades are most common. Newer homes in McCordsville have great bones but often need upgraded finishes."},{q:"How much does basement finishing cost in McCordsville?",a:"Basement finishing in McCordsville typically costs $20,000-$38,000 depending on size and scope."}]},
  "geist-mccordsville":{name:"Geist Area (McCordsville)",city:"McCordsville",showOn:["McCordsville","Geist"],citySlug:"home-remodeling-mccordsville-in",values:"$600K–$1.5M",tier:"luxury",character:"Luxury homes in the McCordsville portion of the Geist Reservoir area, where waterfront and water-view properties command premium values.",popular:"Premium bathroom renovations, kitchen remodels, outdoor living with reservoir views, basement finishing.",faq:[{q:"Is the McCordsville Geist area different from Fishers Geist?",a:"Geist Reservoir spans both Fishers and McCordsville. Homes on the McCordsville side offer the same waterfront luxury at slightly different price points. We serve both areas."},{q:"What does a bathroom remodel cost in Geist McCordsville?",a:"Bathroom remodels in the Geist area of McCordsville typically range from $20,000-$50,000 depending on scope and finish level."},{q:"Do you have experience with luxury Geist homes?",a:"Yes. We've completed multiple projects in the greater Geist area including full upper-level remodels and children's bathrooms."}]},
  /* PENDLETON (3) */
  "downtown-pendleton":{name:"Downtown Pendleton / Falls Park",city:"Pendleton",citySlug:"home-remodeling-pendleton-in",values:"$200K–$400K",tier:"entry",character:"Historic community near Falls Park with character homes, the Pendleton Pike corridor, and small-town charm.",popular:"Bathroom modernization, kitchen updates, flooring, painting, accessibility upgrades.",faq:[{q:"Do you serve Pendleton?",a:"Yes. Pendleton is part of our extended service area. We bring the same certified craftsmanship to Pendleton that we deliver throughout Hamilton County."},{q:"Can you modernize an older Pendleton home?",a:"Absolutely. Many Pendleton homes have solid construction that benefits from updated bathrooms, modernized kitchens, and improved finishes."},{q:"What does a bathroom remodel cost in Pendleton?",a:"Bathroom remodels in Pendleton typically range from $10,000-$22,000 depending on scope. We offer quality options at every budget level."}]},
  "south-pendleton":{name:"South Pendleton",city:"Pendleton",citySlug:"home-remodeling-pendleton-in",values:"$300K–$500K",tier:"entry",character:"Growing area south of downtown Pendleton with newer construction and families moving east from the Indianapolis metro.",popular:"Basement finishing, bathroom upgrades, kitchen personalization, deck additions.",faq:[{q:"What projects are popular in South Pendleton?",a:"Basement finishing and bathroom upgrades are most common in newer South Pendleton homes."},{q:"Do you build decks in Pendleton?",a:"Yes. We build composite and wood decks throughout our service area, including Pendleton."},{q:"How do I request an estimate?",a:"Call (317) 279-4798 or fill out our online form for a free consultation."}]},
  "pendleton-heights":{name:"Pendleton Heights",city:"Pendleton",citySlug:"home-remodeling-pendleton-in",values:"$250K–$400K",tier:"entry",character:"Established residential area in Pendleton with ranch homes, split-levels, and family neighborhoods near Pendleton Heights schools.",popular:"Bathroom renovations, kitchen updates, flooring replacement, painting.",faq:[{q:"What projects are common in Pendleton Heights?",a:"Bathroom renovations and kitchen updates are most requested. Many homes in this area were built in the 1980s-2000s and benefit from modernized finishes."},{q:"Do you offer free estimates in Pendleton?",a:"Yes. Call (317) 279-4798 for a free in-home consultation and detailed written estimate."},{q:"Are your contractors licensed?",a:"Yes. We're a licensed, bonded, and insured contractor. All plumbing by licensed plumbers, all electrical by licensed electricians."}]},
};

/* ─── Neighborhood Page Component ─────────────────── */
function NeighborhoodPage({hood}){
  const[faqOpen,setFaqOpen]=useState(null);
  const cityData=CITIES[hood.citySlug];
  const hoodKey=Object.keys(NEIGHBORHOODS).find(k=>NEIGHBORHOODS[k]===hood);
  const hoodSlug="remodeling-"+hoodKey+"-"+hood.city.toLowerCase().replace(/ /g,"-")+"-in";
  useCanonical(hoodSlug);

  useEffect(()=>{
    document.title=fitTitle(`Home Remodeling in ${hood.name}, ${hood.city}, IN | HomeStar`);
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(`Expert home remodeling in ${hood.name}, ${hood.city}, Indiana. ${hood.character.split(".")[0]}. Schluter Pro Certified. Free estimates. (317) 279-4798`));
    window.scrollTo(0,0);
  },[hood]);

  useJobberForm();

  const services=[
    {name:"Bathroom Remodeling",slug:"bathroom-remodeling",desc:"Custom tile, walk-in showers, frameless glass, Schluter waterproofing with 25-year warranty.",hasHoodCombo:true},
    {name:"Kitchen Remodeling",slug:"kitchen-remodeling",desc:"Custom cabinetry, quartz countertops, modern lighting, and layouts designed for how you live.",hasHoodCombo:true},
    {name:"Basement Finishing",slug:"basement-finishing",desc:"Entertainment areas, guest suites, home offices — transforming unused space into your favorite room.",hasHoodCombo:true},
    {name:"Flooring Services",slug:"flooring-services",desc:"Luxury vinyl plank, hardwood, tile — installed with precision for a flawless finish."},
    {name:"Painting Services",slug:"painting-services",desc:"Interior and exterior painting with meticulous prep work and premium materials."},
    {name:"Decks & Outdoor Living",slug:"deck-builder",desc:"Composite and wood decks, patios, and outdoor living spaces built to last."},
    {name:"Insurance Restoration",slug:"insurance-restoration",desc:"Water damage, fire damage, storm damage — we work directly with your adjuster and rebuild better than before."},
  ];
  const citySlugShort=hood.city.toLowerCase().replace(/ /g,"-");
  const isLuxuryHood=LUXURY_HOODS.includes(hoodKey);
  const sameCity=Object.entries(NEIGHBORHOODS).filter(([k,v])=>v.citySlug===hood.citySlug&&v!==hood);

  /* Tier-based content generation */
  const isLuxury=hood.tier==="ultra"||hood.tier==="luxury";
  const isHigh=hood.tier==="high";
  const tierIntro=isLuxury
    ?`${hood.name} is one of ${hood.city}'s most prestigious addresses. Homeowners here have invested significantly in their properties, and they expect a remodeling partner who delivers craftsmanship to match. At HomeStar, we understand that luxury homes require meticulous attention to detail, premium materials, and flawless execution — from the waterproofing behind your tile to the finish on your fixtures.`
    :isHigh
    ?`${hood.name} is an established ${hood.city} neighborhood where homeowners take pride in their homes. Whether you're updating finishes that have served you well for years or reimagining a space entirely, HomeStar brings the same certified craftsmanship and transparent process to every project — regardless of size.`
    :`Homeowners in ${hood.name} are discovering that smart remodeling upgrades — from proper waterproofing to quality materials — make a meaningful difference in both daily comfort and long-term value. HomeStar brings professional, certified craftsmanship to every project in ${hood.name}, treating your home with the same care we'd give our own.`;

  const tierWhy=isLuxury
    ?`In a community like ${hood.name}, the details matter. That's why we exclusively use the Schluter waterproofing system on every bathroom — the same system specified in luxury hotels and high-end residences. Our tile installers are Schluter Pro Certified, meaning your project qualifies for a full 25-year manufacturer's warranty. All plumbing by licensed plumbers. All electrical by licensed electricians. We provide 3D design renderings before any construction begins, so you see exactly what you're getting.`
    :`We don't cut corners — on any project, in any neighborhood. Every bathroom HomeStar builds uses the complete Schluter waterproofing system with a 25-year manufacturer's warranty. All plumbing is done by licensed plumbers. All electrical by licensed electricians. We provide 3D design renderings before construction begins and communicate with you daily throughout the project.`;

  /* Get projects in this city */
  const cityProjects=PROJECTS.filter(p=>p.title.toLowerCase().includes(hood.city.toLowerCase())||p.title.toLowerCase().includes("geist"));
  const featuredProject=cityProjects.length>0?cityProjects[0]:null;

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:`${hood.city}, IN`,url:"/"+hood.citySlug},{name:hood.name}]}/>
      <FaqSchema faqs={hood.faq}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",description:`Expert home remodeling in ${hood.name}, ${hood.city}, Indiana.`,url:"https://www.thehomestarservice.com",telephone:"+1-317-279-4798",areaServed:{"@type":"Place",name:`${hood.name}, ${hood.city}, IN`},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}})}}/>

      <Nav isCity/>

      {/* Hero */}
      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.025,backgroundImage:"linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",backgroundSize:"64px 64px"}}/>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>SCHLUTER PRO CERTIFIED</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,44px)",lineHeight:1.15,marginBottom:20}}>Home Remodeling in {hood.name}, {hood.city}, Indiana</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.6)",fontSize:17,lineHeight:1.7,maxWidth:620,margin:"0 auto 32px"}}>{hood.character}</p>
          <div className="fu d4" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="#hood-estimate" className="btn-g">Get a Free Estimate {I.arrow}</a>
            <a href="tel:+13172794798" className="btn-w">{I.phone} (317) 279-4798</a>
          </div>
          {/* Trust indicators */}
          <div className="fu d5" style={{display:"flex",justifyContent:"center",gap:36,marginTop:36}}>
            {[{val:"5.0★",lab:"Google Rating"},{val:"25-Year",lab:"Schluter Warranty"},{val:"100%",lab:"Licensed & Insured"}].map(t=>
              <div key={t.lab} style={{textAlign:"center"}}>
                <div className="display" style={{color:"#fff",fontSize:22}}>{t.val}</div>
                <div style={{color:"rgba(255,255,255,.35)",fontSize:11,letterSpacing:".04em"}}>{t.lab}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About the Neighborhood */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">About {hood.name}</div>
            <h2 className="ttl">Why {hood.name} Homeowners Choose HomeStar</h2>
          </div>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:20}}>{hood.character}</p>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:20}}>{tierIntro}</p>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:20}}>{tierWhy}</p>
        </div>
      </section>

      {/* What We Do in This Neighborhood */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Popular in {hood.name}</div>
            <h2 className="ttl">What {hood.name} Homeowners Are Investing In</h2>
            <p className="sub" style={{margin:"0 auto"}}>{hood.popular}</p>
          </div>
          {/* Differentiators */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:18,marginTop:32}}>
            {[
              {icon:I.shield||I.check,title:"25-Year Waterproofing",desc:"Every bathroom built on the complete Schluter system — 100% waterproof, backed by the manufacturer."},
              {icon:I.check,title:"Licensed Tradespeople",desc:"All plumbing by licensed plumbers. All electrical by licensed electricians. No exceptions."},
              {icon:I.check,title:"3D Design Renderings",desc:"See your renovation in full detail before any construction begins. No surprises."},
              {icon:I.check,title:"Family-Owned & Local",desc:"Co-owned by Eric and Robb. You work directly with the owners throughout your project."},
            ].map(d=>
              <div key={d.title} style={{background:"#fff",borderRadius:14,padding:"24px 22px",border:`1px solid ${C.sand}`}}>
                <div style={{color:C.green,marginBottom:10}}>{d.icon}</div>
                <h4 className="display" style={{color:C.navy,fontSize:15,marginBottom:8}}>{d.title}</h4>
                <p style={{color:C.gray,fontSize:13,lineHeight:1.7,margin:0}}>{d.desc}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Services Available */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Our Services</div>
            <h2 className="ttl">Remodeling Services in {hood.name}, {hood.city}</h2>
            <p className="sub" style={{margin:"0 auto"}}>Every service backed by licensed professionals, certified craftsmanship, and transparent pricing.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:18}}>
            {services.map(s=>{
              const hoodComboUrl=s.hasHoodCombo&&isLuxuryHood?`/${s.slug}-${hoodKey}-${citySlugShort}-in`:null;
              const cityComboUrl=`/${s.slug==="deck-builder"?"deck-builder":s.slug}-${citySlugShort}-in`;
              const href=hoodComboUrl||cityComboUrl;
              return <a key={s.name} href={href} style={{padding:"28px 24px",borderRadius:14,background:C.cream,border:`1px solid ${C.sand}`,textDecoration:"none",transition:"all .3s",display:"block"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                <h4 className="display" style={{color:C.navy,fontSize:16,marginBottom:8}}>{s.name}</h4>
                <p style={{color:C.gray,fontSize:13,lineHeight:1.7,marginBottom:14}}>{s.desc}</p>
                <span style={{color:C.green,fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:5}}>{s.name} in {hoodComboUrl?hood.name:hood.city} {I.arrow}</span>
              </a>;
            })}
          </div>
        </div>
      </section>

      {/* Featured Project (if available in this city) */}
      {featuredProject&&(
        <section className="sec" style={{background:C.cream}}>
          <div className="sec-in" style={{maxWidth:800}}>
            <div style={{textAlign:"center",marginBottom:32}}>
              <div className="lab">Recent Work Near {hood.name}</div>
              <h2 className="ttl">{featuredProject.title}</h2>
            </div>
            <div style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`}}>
              <img src={featuredProject.images[0].src} alt={featuredProject.images[0].alt} style={{width:"100%",height:360,objectFit:"cover"}} loading="lazy"/>
              <div style={{padding:"24px 28px",background:"#fff"}}>
                <p style={{color:C.grayDark,fontSize:14,lineHeight:1.75,marginBottom:16}}>{featuredProject.desc}</p>
                <a href="/#projects" style={{color:C.green,fontWeight:700,fontSize:13,textDecoration:"none",display:"flex",alignItems:"center",gap:5}}>View All Projects {I.arrow}</a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">{hood.name} Remodeling FAQ</h2>
            <p className="sub" style={{margin:"0 auto"}}>Have a question about remodeling in {hood.name}? We've got answers.</p>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {hood.faq.map((f,i)=>
              <div key={i} style={{background:C.cream,borderRadius:12,overflow:"hidden",border:`1px solid ${faqOpen===i?C.green:C.sand}`,transition:"border-color .3s"}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?260:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Other Neighborhoods + City Link */}
      {sameCity.length>0&&(
        <section className="sec" style={{background:C.cream}}>
          <div className="sec-in">
            <div style={{textAlign:"center",marginBottom:32}}>
              <div className="lab">Other Neighborhoods</div>
              <h2 className="ttl">More Neighborhoods We Serve in {hood.city}</h2>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>
              {sameCity.map(([k,v])=>
                <a key={k} href={`/remodeling-${k}-${v.city.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none",transition:"all .3s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.navy}}>
                  {v.name}
                </a>
              )}
            </div>
            <div style={{textAlign:"center",marginTop:20}}>
              <a href={`/${hood.citySlug}`} style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none"}}>← All {hood.city} Remodeling Services</a>
            </div>
          </div>
        </section>
      )}

      {/* Estimate Form */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"start"}}>
            <div style={{padding:"20px 0"}}>
              <div className="lab" style={{color:C.green}}>Get Started</div>
              <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3vw,32px)",marginBottom:16}}>Ready to Start Your {hood.name} Remodel?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.7,marginBottom:24}}>Request a free, no-obligation estimate. We'll visit your {hood.name} home, discuss your vision, and provide a detailed quote with transparent pricing.</p>
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                <a href="tel:+13172794798" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.phone} (317) 279-4798</a>
                <a href="mailto:eric@thehomestarservice.com" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.mail||"✉"} eric@thehomestarservice.com</a>
              </div>
              <div style={{marginTop:24}}>
                <a href={`/${hood.citySlug}`} style={{color:C.green,fontWeight:600,fontSize:13,textDecoration:"none"}}>← Back to {hood.city} services</a>
              </div>
            </div>
            <div id="hood-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

function CityPage({data}){
  const[faqOpen,setFaqOpen]=useState(null);
  const citySlug="home-remodeling-"+data.city.toLowerCase().replace(/ /g,"-")+"-in";
  useCanonical(citySlug);

  useEffect(()=>{
    document.title=fitTitle(data.title+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(data.metaDesc));
  },[data]);

  useJobberForm();

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {/* Schema.org for this city */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",description:data.metaDesc,url:"https://www.thehomestarservice.com",telephone:"+1-317-279-4798",address:{"@type":"PostalAddress",addressLocality:data.city,addressRegion:"IN",addressCountry:"US"},geo:{"@type":"GeoCoordinates",latitude:data.lat,longitude:data.lng},areaServed:{"@type":"City",name:data.city},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"},priceRange:"$$"})}}/>
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Service Areas",url:"/#areas"},{name:`${data.city}, IN`}]}/>
      <FaqSchema faqs={data.faq}/>

      <Nav isCity/>

      {/* Hero */}
      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.025,backgroundImage:"linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",backgroundSize:"64px 64px"}}/>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>SERVING {data.city.toUpperCase()}, INDIANA</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(32px,5vw,52px)",lineHeight:1.1,marginBottom:20}}>{data.heroHeading}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.6)",fontSize:17,lineHeight:1.7,maxWidth:600,margin:"0 auto 32px"}}>{data.heroSub}</p>
          <div className="fu d4" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="#city-estimate" className="btn-g" style={{fontSize:15,padding:"16px 34px"}}>Get a Free Estimate in {data.city} {I.arrow}</a>
            <a href="/" className="btn-o">View All Our Work</a>
          </div>
          <div className="fu d5" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:32,marginTop:44}}>
            {[{n:"5.0★",l:"Google Rating"},{n:"25-Year",l:"Schluter Warranty"},{n:"100%",l:"Licensed & Insured"}].map(b=>
              <div key={b.l}><div className="display" style={{color:C.green,fontSize:24,fontWeight:800}}>{b.n}</div><div style={{color:"rgba(255,255,255,.4)",fontSize:11,fontWeight:600}}>{b.l}</div></div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Answer (GEO — front-loaded extractable answer) */}
      {data.quickAnswer&&(
        <section style={{background:"#fff",padding:"48px 24px 0"}}>
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div style={{background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0",padding:"24px 28px"}}>
              <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Quick Answer</div>
              <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>{data.quickAnswer}</p>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.7,margin:"14px 0 0"}}>Renovating more than one room in {data.city}? <a href="/whole-home-renovation" style={{color:C.green,fontWeight:600}}>See how we run whole-home and multi-room projects</a> — one contractor, licensed plumbers and electricians in-house, and one schedule across every room.</p>
            </div>
          </div>
        </section>
      )}

      {/* Intro */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">About HomeStar in {data.city}</div>
            <h2 className="ttl">Why {data.city} Homeowners Choose HomeStar</h2>
          </div>
          <p style={{color:C.gray,fontSize:16,lineHeight:1.85,marginBottom:20}}>{data.intro}</p>
          <p style={{color:C.gray,fontSize:16,lineHeight:1.85}}>{data.whyUs}</p>
          {data.deepContent&&data.deepContent.map((p,i)=>
            <p key={i} style={{color:C.grayDark,fontSize:16,lineHeight:1.9,marginTop:20}}>{p}</p>
          )}
        </div>
      </section>

      {/* Differentiators */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">The HomeStar Difference</div>
            <h2 className="ttl">What Sets Us Apart in {data.city}</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:18}}>
            {[
              {icon:I.shield||I.check,title:"25-Year Waterproofing",desc:"Every bathroom built on the complete Schluter system — Ditra for floors, Kerdi for walls — 100% waterproof, backed by the manufacturer."},
              {icon:I.check,title:"Licensed Tradespeople",desc:"All plumbing by licensed plumbers. All electrical by licensed electricians. Not general laborers — licensed professionals on every job."},
              {icon:I.check,title:"3D Design Renderings",desc:"See your renovation in full detail before any construction begins. Review every material, fixture, and layout decision. No surprises."},
              {icon:I.check,title:"Family-Owned & Local",desc:"Co-owned by Eric and Robb. You work directly with the owners — not a project manager who's never swung a hammer."},
            ].map(d=>
              <div key={d.title} style={{background:"#fff",borderRadius:14,padding:"28px 24px",border:`1px solid ${C.sand}`,transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
                onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                <div style={{color:C.green,marginBottom:12}}>{d.icon}</div>
                <h4 className="display" style={{color:C.navy,fontSize:16,marginBottom:10}}>{d.title}</h4>
                <p style={{color:C.gray,fontSize:13,lineHeight:1.7,margin:0}}>{d.desc}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Services in this city — with descriptions */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Our Services in {data.city}</div>
            <h2 className="ttl">Remodeling Services in {data.city}, Indiana</h2>
            <p className="sub" style={{margin:"0 auto"}}>Every service backed by licensed professionals, certified craftsmanship, and transparent pricing.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:18}}>
            {[
              {name:"Bathroom Remodeling",slug:"bathroom-remodeling",desc:"Custom tile, walk-in showers, frameless glass, Schluter waterproofing with 25-year warranty."},
              {name:"Kitchen Remodeling",slug:"kitchen-remodeling",desc:"Custom cabinetry, quartz countertops, modern lighting, and layouts designed for how you live."},
              {name:"Basement Finishing",slug:"basement-finishing",desc:"Entertainment areas, guest suites, home offices — transforming unused space into your favorite room."},
              {name:"Flooring Services",slug:"flooring-services",desc:"Luxury vinyl plank, hardwood, tile — installed with precision for a flawless finish."},
              {name:"Painting Services",slug:"painting-services",desc:"Interior and exterior painting with meticulous prep work and premium materials."},
              {name:"Decks & Outdoor Living",slug:"deck-builder",desc:"Composite and wood decks, patios, and outdoor living spaces built to last."},
              {name:"Insurance Restoration",slug:"insurance-restoration",desc:"Water damage, fire, storm damage — we work directly with your adjuster and rebuild better than before."},
            ].map(s=>
              <a key={s.name} href={`/${s.slug}-${data.city.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"28px 24px",borderRadius:14,background:C.cream,border:`1px solid ${C.sand}`,textDecoration:"none",transition:"all .3s",display:"block"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                <h4 className="display" style={{color:C.navy,fontSize:16,marginBottom:8}}>{s.name}</h4>
                <p style={{color:C.gray,fontSize:13,lineHeight:1.7,marginBottom:14}}>{s.desc}</p>
                <span style={{color:C.green,fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:5}}>{s.name} in {data.city} {I.arrow}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Featured Projects in this City */}
      {(()=>{
        const cityProjects=PROJECTS.filter(p=>p.title.toLowerCase().includes(data.city.toLowerCase())||(data.city==="Geist"&&p.title.toLowerCase().includes("geist")));
        if(cityProjects.length===0)return null;
        return(
          <section className="sec" style={{background:C.cream}}>
            <div className="sec-in">
              <div style={{textAlign:"center",marginBottom:40}}>
                <div className="lab">Our Work in {data.city}</div>
                <h2 className="ttl">Recent Projects in {data.city}</h2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:20}}>
                {cityProjects.slice(0,3).map((p,i)=>
                  <div key={i} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`,background:"#fff",transition:"all .3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
                    onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                    <img src={p.images[0].src} alt={p.images[0].alt} style={{width:"100%",height:220,objectFit:"cover"}} loading="lazy"/>
                    <div style={{padding:"20px 22px"}}>
                      <h4 className="display" style={{color:C.navy,fontSize:15,marginBottom:6}}>{p.title}</h4>
                      <p style={{color:C.gray,fontSize:13,lineHeight:1.6,margin:0}}>{p.desc}</p>
                    </div>
                  </div>
                )}
              </div>
              <div style={{textAlign:"center",marginTop:28}}>
                <a href="/#projects" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:6}}>View All Projects {I.arrow}</a>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Neighborhoods */}
      {(()=>{
        const cityHoods=Object.entries(NEIGHBORHOODS).filter(([k,v])=>v.showOn?v.showOn.includes(data.city):v.city===data.city);
        return(
          <section className="sec" style={{background:"#fff"}}>
            <div className="sec-in">
              <div style={{textAlign:"center",marginBottom:32}}>
                <div className="lab">Neighborhoods</div>
                <h2 className="ttl">Neighborhoods We Serve in {data.city}</h2>
              </div>
              {cityHoods.length>0?(
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
                  {cityHoods.map(([k,v])=>
                    <a key={k} href={`/remodeling-${k}-${v.city.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"18px 22px",borderRadius:12,background:C.cream,border:`1px solid ${C.sand}`,textDecoration:"none",transition:"all .3s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-2px)"}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)"}}>
                      <h4 className="display" style={{color:C.navy,fontSize:15,marginBottom:4}}>{v.name}</h4>
                      <p style={{color:C.gray,fontSize:12,margin:0}}>View remodeling services →</p>
                    </a>
                  )}
                </div>
              ):(
                <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>
                  {data.neighborhoods.map(n=>
                    <span key={n} style={{padding:"8px 18px",borderRadius:50,background:C.cream,color:C.grayDark,fontSize:13,fontWeight:600}}>{n}</span>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* FAQ */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:700}}>
          <div style={{textAlign:"center",marginBottom:44}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">{data.city} Remodeling FAQ</h2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {data.faq.map((f,i)=>
              <div key={i} style={{background:"#fff",borderRadius:12,overflow:"hidden",border:`1px solid ${faqOpen===i?C.green:C.sand}`,transition:"border-color .3s"}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?260:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA + Lead Form */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:48}}>
            <div>
              <div className="lab">Get Started in {data.city}</div>
              <h2 className="ttl ttl-w">Ready to Start Your {data.city} Remodel?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:28}}>Request a free, no-obligation estimate. We'll visit your {data.city} home, discuss your vision, and provide a detailed quote with transparent pricing.</p>
              <div style={{display:"flex",flexDirection:"column",gap:18}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.phone}</div><div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>(317) 279-4798</div></div></div>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.mail}</div><div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>eric@thehomestarservice.com</div></div></div>
              </div>
              <div style={{marginTop:28}}>
                <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Back to main site</a>
              </div>
            </div>
            <div id="city-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <ServiceCityLinks currentCity={data.city}/>

      <Footer isCity/>
    </div>
  );
}

/* ─── Service Pages ──────────────────────────────────── */
const SERVICE_PAGES = {
  "bathroom-remodeling": {
    service: "Bathroom Remodeling",
    quickAnswer: "Bathroom remodeling in Hamilton County, Indiana costs $15,000 to $50,000, with most homeowners investing $20,000 to $35,000 for a full renovation, and most bathrooms take 4 to 7 weeks. HomeStar is a Schluter Pro Certified bathroom remodeler based in Fishers, and bathrooms are what we do most — more than half of every project we take on is a bathroom — full gut remodels, wet rooms, double showers, children's and jack-and-jill baths, and multi-bathroom projects across Fishers, Carmel, Noblesville, Westfield, Zionsville and Geist. Every shower is built on the complete Schluter system, Kerdi on the walls and Ditra underfoot, carrying a 25-year manufacturer waterproofing warranty rather than the water-resistant cement board most contractors use. Plumbing and electrical are done by our own licensed trades, and the work carries a 1-year workmanship warranty on top of the Schluter warranty. Every project runs on our client portal — schedule, budget, allowances and documents in one place — and anything left in an allowance is credited back to you.",
    title: "Bathroom Remodeling in Hamilton County, IN",
    metaDesc: "Expert bathroom remodeling in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Schluter Pro Certified with 25-year waterproofing warranty. Walk-in showers, custom tile, vanities. Free estimates. (317) 279-4798",
    heroHeading: "Expert Bathroom Remodeling in Hamilton County, Indiana",
    heroSub: "From walk-in showers and custom tile to complete spa-level transformations — our Schluter Pro Certified team delivers bathrooms built to last decades, not just years.",
    intro: "Your bathroom should be more than functional — it should be a space you enjoy. At HomeStar Services & Contracting, we specialize in bathroom renovations that combine beautiful design with bulletproof construction. Every shower, every floor, every wall is built on our complete Schluter waterproofing system — the same system trusted by luxury builders worldwide. If you are working with an interior designer, we build to their drawings and finish schedule — their tile layout, their fixtures, their palette — over the complete Schluter waterproofing system that has to be right underneath it. Our Jack & Jill bathroom in Zionsville was built this way with Dovetail Group.",
    highlights: [
      {title:"Schluter Pro Certified",desc:"Our tile installers are factory-certified by Schluter Systems. Every bathroom gets Ditra for floors, Kerdi for walls, and Schluter shower pans — 100% waterproof, backed by a 25-year manufacturer's warranty."},
      {title:"Licensed Plumbers & Electricians",desc:"All plumbing and electrical work is performed by licensed, insured professionals — not general laborers. This means code-compliant work that passes inspection the first time."},
      {title:"3D Design Renderings",desc:"Before we touch a hammer, you see your new bathroom in realistic 3D renderings. Choose finishes, layouts, and fixtures with confidence before construction begins."},
      {title:"1-Year Workmanship Warranty",desc:"Every project is backed by our 1-year workmanship warranty. If something isn't right, we come back and fix it. Quality work should hold up long after the last day on the job."},
    ],
    whatWeDoIntro: "Whether you're updating a half bath or gutting a master suite, we handle every detail from design through final inspection.",
    whatWeDo: [
      "Custom tile showers — walk-in, curbless, double shower, floor-to-ceiling",
      "Freestanding and built-in soaking tubs",
      "Vanity installation — single, double, floating, and custom",
      "Heated flooring systems",
      "Frameless glass shower enclosures",
      "Exhaust fan upgrades and lighting design",
      "ADA-compliant and aging-in-place modifications",
      "Complete gut renovations and layout changes",
    ],
    costIntro: "Bathroom remodel costs in Hamilton County vary by scope. Here's what homeowners in Fishers, Carmel, and Noblesville typically invest:",
    costs: [
      {level:"Basic Refresh",range:"$8,000 – $12,000",desc:"New vanity, faucet, mirror, light fixture, paint, and flooring. Layout stays the same."},
      {level:"Mid-Range Remodel",range:"$15,000 – $30,000",desc:"Full gut — new tile, shower, vanity, countertop, fixtures, lighting, exhaust. Some plumbing changes."},
      {level:"Spa-Level Renovation",range:"$30,000 – $50,000+",desc:"Premium finishes, frameless glass, freestanding tub, heated floors, dual vanities, full layout reconfiguration."},
    ],
    projectCats: ["Bathroom","Children's Bathroom"],
    faq: [
      {q:"How long does a bathroom remodel take?",a:"Most bathroom remodels take 2 to 4 weeks. A basic vanity refresh can be done in about a week, while a full gut renovation with custom tile work typically takes 3 to 4 weeks. We provide a detailed project timeline before work begins."},
      {q:"Do I need a permit for a bathroom remodel?",a:"If the project involves plumbing or electrical changes, a permit is typically required. We handle the entire permitting process for all Hamilton County municipalities — Fishers, Carmel, Noblesville, Westfield, and Zionsville."},
      {q:"What is the Schluter waterproofing system?",a:"The Schluter system is a complete waterproofing solution for tile installations. It includes Ditra uncoupling membrane for floors, Kerdi waterproof membrane for walls, and Schluter shower pans. Unlike standard cement board, which absorbs moisture over time, Schluter creates a 100% waterproof barrier that prevents mold, rot, and tile failure."},
      {q:"Why does waterproofing matter for a bathroom remodel?",a:"Most tile failures aren't caused by bad tile — they're caused by moisture getting behind the tile and damaging the substrate. Standard cement board absorbs water. The Schluter system is 100% waterproof and also absorbs structural movement, preventing cracked grout and loose tiles."},
      {q:"How much does a walk-in shower remodel cost?",a:"A walk-in shower remodel in Hamilton County typically costs $12,000 to $25,000 depending on tile selection, size, and fixtures. Floor-to-ceiling tile and frameless glass add to the cost. We provide free, detailed estimates."},
      {q:"Can you work with my existing bathroom layout?",a:"Absolutely. Many of our projects keep the existing layout and focus on upgrading finishes, fixtures, and waterproofing. If you want to change the layout — like converting a tub to a walk-in shower — we handle the plumbing relocation as well."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "basement-finishing": {
    service: "Basement Finishing",
    title: "Basement Finishing in Hamilton County, IN",
    metaDesc: "Professional basement finishing in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Entertainment rooms, guest suites, home offices. Licensed contractors. Free estimates. (317) 279-4798",
    heroHeading: "Professional Basement Finishing in Hamilton County, Indiana",
    heroSub: "Turn your unfinished basement into the most-used room in your home. Entertainment spaces, guest suites, home offices — designed for your lifestyle and built to last.",
    quickAnswer: "Basement finishing in Hamilton County, Indiana typically costs $45,000 to $200,000+, with most homeowners investing $55,000 to $95,000 for a fully finished lower level. Projects take 4 to 16 weeks. HomeStar handles design, framing, licensed electrical and plumbing, flooring, permits, and inspections in-house, backed by a 1-year workmanship warranty. Serving Fishers, Carmel, Westfield, Noblesville, Zionsville, and surrounding communities. Every project runs on our client portal — schedule, budget, allowances and documents in one place — and anything left in an allowance is credited back to you.",
    intro: "Your unfinished basement is the most underutilized space in your home — and finishing it is one of the smartest investments a Hamilton County homeowner can make. You already own the space and the foundation is already built. At HomeStar Services & Contracting, we transform empty basements into comfortable, functional living areas that add real value to your home and your daily life. Basements are where designers have the most room to work, because the space starts as a blank volume and the millwork, lighting and built-ins carry the entire result. Our Westfield luxury basement was designed by Dovetail Group, who brought us in as one of their preferred contractors to execute it.",
    highlights: [
      {title:"Complete Turnkey Builds",desc:"We handle everything from framing and insulation to drywall, flooring, lighting, plumbing, and electrical. One contractor, one point of contact, one seamless project from start to finish."},
      {title:"Licensed Plumbers & Electricians",desc:"All plumbing and electrical work is performed by licensed, insured professionals. This matters especially in basements where proper egress lighting, bathroom rough-ins, and moisture management are critical."},
      {title:"Moisture Management",desc:"Indiana basements deal with moisture. We address it upfront with proper vapor barriers, drainage solutions, and moisture-resistant materials that prevent problems before they start."},
      {title:"1-Year Workmanship Warranty",desc:"Every basement finish is backed by our 1-year workmanship warranty. If something isn't right, we come back and fix it — no questions asked."},
    ],
    whatWeDoIntro: "Whether you want a simple open-concept space or a fully built-out lower level with multiple rooms, we design and build basements that match how you actually live.",
    whatWeDo: [
      "Family entertainment rooms with media and gaming areas",
      "Guest suites with bedroom, bathroom, and closet",
      "Home offices and remote work spaces",
      "Wet bars and kitchenettes",
      "Home gyms and fitness rooms",
      "Kids' playrooms and teen hangout spaces",
      "Laundry room additions and upgrades",
      "Full basement bathrooms with custom tile showers",
    ],
    costIntro: "Basement finishing in Hamilton County typically costs $45,000 to $200,000+ depending on size, layout, and finish level. Most Fishers, Carmel, and Westfield homeowners invest between $55,000 and $95,000 for a fully finished lower level. Here's how the tiers break down:",
    costs: [
      {level:"Essential Finish",range:"$45,000 – $65,000",desc:"Open-concept living space with LVP flooring, drywall, recessed lighting, paint, and egress compliance. Roughly $55–$75 per square foot. Ideal for a family room, play area, or simple bonus space."},
      {level:"Premium Finish",range:"$65,000 – $95,000",desc:"Multiple defined rooms plus a full bathroom, custom built-ins, upgraded lighting, and a wet bar rough-in. About $75–$110 per square foot. The most popular tier for Hamilton County families wanting a guest suite, office, or gym."},
      {level:"Luxury Custom",range:"$95,000 – $200,000+",desc:"Full custom build like our Westfield Masterpiece (~$150,000): custom bar with kegerator, statement fireplace and mantle, home theater, gym, tongue-and-groove ceilings, and designer finishes throughout. Roughly $110–$175 per square foot."},
    ],
    addOnsIntro: "Many homeowners add features to their basement build. Here's what common add-ons typically cost in Hamilton County:",
    addOns: [
      {name:"Full Bathroom (Schluter waterproofed)",range:"$18,000 – $30,000"},
      {name:"Wet Bar / Kitchenette",range:"$12,000 – $28,000"},
      {name:"Egress Window (for a legal bedroom)",range:"$4,000 – $7,000"},
      {name:"Home Theater Build-Out",range:"$10,000 – $25,000"},
      {name:"Custom Fireplace + Mantle Feature",range:"$6,000 – $15,000"},
    ],
    projectCats: ["Basement"],
    faq: [
      {q:"How much does it cost to finish a basement in Hamilton County, Indiana?",a:"Basement finishing in Hamilton County typically costs $45,000 to $200,000+, with most homeowners investing between $55,000 and $95,000 for a fully finished lower level. An essential open-concept finish runs $45,000–$65,000 ($55–$75 per square foot), a premium finish with a bathroom and built-ins runs $65,000–$95,000, and a luxury custom build like our Westfield project runs $95,000–$200,000+. Your final cost depends on square footage, number of rooms, whether you add a bathroom or wet bar, and your finish level."},
      {q:"How much does it cost to add a bathroom to a basement?",a:"Adding a full bathroom to a basement in Hamilton County typically costs $18,000 to $30,000. The price depends on whether your home already has a bathroom rough-in (pre-plumbed drain lines), which lowers the cost. If not, our licensed plumbers install new drain lines. Every basement bathroom we build uses the Schluter waterproofing system, backed by a 25-year manufacturer's warranty."},
      {q:"How long does it take to finish a basement?",a:"Most basement finishes in Hamilton County take 4 to 16 weeks depending on scope. An essential open-concept finish takes 4–6 weeks, a premium finish with a bathroom and multiple rooms takes 6–10 weeks, and a full luxury custom build-out takes 10–16+ weeks. We provide a detailed project timeline before work begins."},
      {q:"Do I need a permit to finish my basement in Hamilton County?",a:"Yes — finishing a basement requires permits in Fishers, Carmel, Noblesville, Westfield, Zionsville, and surrounding municipalities for framing, electrical, plumbing, and HVAC work. Permit costs typically run $200–$500 total. HomeStar handles the entire permitting and inspection process and pays for required permits as part of your project."},
      {q:"Is finishing a basement worth it? What's the ROI?",a:"Yes. A finished basement in Hamilton County typically recoups 70–75% of its cost at resale while adding 600–1,500+ square feet of usable living space. In competitive markets like Carmel, Fishers, and Westfield, a finished basement is often the differentiator that gets a home sold faster and at a higher price. Beyond resale, it's the lowest cost-per-square-foot way to add living space since the foundation and shell already exist."},
      {q:"What about moisture and waterproofing in an Indiana basement?",a:"Indiana basements can have moisture issues, so we address this upfront during our initial walkthrough with a moisture assessment. We use proper vapor barriers, moisture-resistant materials, and drainage solutions as needed. If there's an existing water issue, we identify it and recommend a solution before finishing begins. All basement bathrooms use our Schluter waterproofing system."},
      {q:"Can you build a custom basement with a bar, theater, and gym?",a:"Yes — luxury custom basements are a specialty. Our Westfield Masterpiece (approximately $150,000) featured a full custom bar with kegerator and porcelain brick backsplash, a 14-foot stained red oak mantle above an electric fireplace, tongue-and-groove wood ceilings, a home theater area, a dedicated gym, and designer finishes throughout — designed in partnership with Dovetail Group. We handle every trade in-house, from framing to licensed electrical and plumbing."},
      {q:"What flooring works best in a basement?",a:"Luxury vinyl plank (LVP) is the most popular choice for Hamilton County basements because it's waterproof, durable, and looks high-end. Carpet is also popular for bedrooms and entertainment zones. We help you choose the right material for each area of your basement based on how you'll use the space."},
      {q:"What's included in a HomeStar basement finishing project?",a:"Everything, under one contract: design and 3D renderings, framing, insulation, drywall, licensed electrical, licensed plumbing, HVAC, flooring, lighting, permits and inspections, and all final finishes. You get one contractor and one point of contact for the entire project. Some trades are our own crews and others are specialists we have worked with for years — each chosen for the quality of their craft, never for being the lowest bid. Every finish is backed by our 1-year workmanship warranty."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "kitchen-remodeling": {
    service: "Kitchen Remodeling",
    title: "Kitchen Remodeling in Hamilton County, IN",
    metaDesc: "Quality kitchen remodeling in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Custom cabinetry, countertops, flooring, lighting. Licensed contractors. Free estimates. (317) 279-4798",
    heroHeading: "Quality Kitchen Remodeling in Hamilton County, Indiana",
    heroSub: "The kitchen is the heart of your home. We build spaces that balance function and beauty — thoughtful layouts, quality cabinetry, and finishes that elevate your everyday routine.",
    quickAnswer: "Kitchen remodeling in Hamilton County, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. Most kitchens take 6 to 12 weeks. HomeStar is a licensed general contractor — not a cabinet specialist — with licensed plumbers and licensed electricians in-house, which matters because kitchens are the most plumbing- and electrical-heavy room in a home. We handle design and 3D renderings, structural changes and wall removal, cabinetry, countertops, tile, flooring, lighting, permits, and inspections, backed by a 1-year workmanship warranty. Design happens your way: our in-house design-build team under one contract, your own designer or architect whose drawings we build faithfully, or an introduction to a firm we have built for. Serving Fishers, Carmel, Westfield, Noblesville, Zionsville, and surrounding communities. Every project runs on our client portal — schedule, budget, allowances and documents in one place — and anything left in an allowance is credited back to you.",
    intro: "A great kitchen remodel isn't just about looks — it's about making your daily life easier, more enjoyable, and more efficient. At HomeStar Services & Contracting, we approach every kitchen project with a focus on smart layouts, durable materials, and finishes that hold up to real family life. Whether you're updating countertops and cabinets or doing a full gut renovation, we bring the same precision and transparency to every kitchen we build. Many of our kitchen projects arrive with an interior designer already engaged, and that works well here — we build to their drawings, their cabinetry and stone specifications, and their lighting plan rather than substituting our own. We have completed four projects with Dovetail Group on exactly that basis.",
    highlights: [
      {title:"Thoughtful Design",desc:"We start with how you actually use your kitchen — cooking habits, family size, entertaining style — then design a layout that works. You'll see 3D renderings before construction begins so every detail is right."},
      {title:"Licensed Plumbers & Electricians",desc:"Kitchen remodels involve gas lines, water supply, drainage, and electrical circuits. All of this work is performed by licensed, insured professionals — ensuring code compliance and safety."},
      {title:"Quality Materials",desc:"We help you select cabinetry, countertops, flooring, and hardware that balance your budget with long-term durability. No builder-grade shortcuts — just honest recommendations based on what works."},
      {title:"1-Year Workmanship Warranty",desc:"Every kitchen project is backed by our 1-year workmanship warranty. We stand behind our craftsmanship long after the last cabinet door is hung."},
    ],
    whatWeDoIntro: "From minor cosmetic updates to full kitchen transformations, we handle every phase of the project in-house.",
    whatWeDo: [
      "Cabinet refacing, replacement, and custom installations",
      "Countertop installation — quartz, granite, butcher block, marble",
      "Kitchen flooring — hardwood, luxury vinyl plank, tile",
      "Backsplash design and tile installation",
      "Recessed lighting, under-cabinet LEDs, and pendant fixtures",
      "Plumbing — sink, garbage disposal, dishwasher hookup",
      "Kitchen island builds and layout reconfiguration",
      "Appliance installation and finish carpentry",
    ],
    costIntro: "Our minimum kitchen project is $40,000. Kitchen remodeling in Hamilton County typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens reaching $100,000+. Here's how the tiers break down for homeowners in Fishers, Carmel, Westfield, and Noblesville:",
    costs: [
      {level:"Cosmetic / Basic",range:"$40,000 – $50,000",desc:"The existing footprint stays. New countertops, cabinet refacing or new stock-to-semi-custom cabinetry, updated hardware, backsplash tile, sink and faucet, and a refreshed lighting package. Licensed plumbing and electrical, permits, and inspections are included at every tier — this is a fully permitted remodel, not a cosmetic patch."},
      {level:"Mid-Range / Full",range:"$50,000 – $100,000",desc:"The most common tier. A full gut with new cabinetry, quartz or natural-stone countertops, new flooring, backsplash, a designed lighting plan, and layout changes — including island additions and relocating the sink, range, or appliance runs. This is where wall removal between the kitchen and living space typically lands."},
      {level:"Premium Full",range:"$100,000+",desc:"Full custom cabinetry, premium stone with waterfall edges, integrated high-end appliances, designer lighting, structural changes, and finish carpentry throughout. Frequently part of a larger multi-room renovation where the kitchen, hearth room, pantry, and mudroom are rebuilt together as one project."},
    ],
    addOnsIntro: "Kitchen projects are often scoped alongside connected work. Here's what common add-ons and layout changes typically involve in Hamilton County:",
    addOns: [
      {name:"Island Addition (with plumbing + electrical)",range:"Adds to tier — quoted per project"},
      {name:"Wall Removal / Layout Change (structural)",range:"Adds to tier — quoted per project"},
      {name:"Appliance Package Upgrade",range:"Varies by selection"},
      {name:"Connected Room Flooring Continuation",range:"Quoted with the kitchen scope"},
      {name:"Designed Lighting Plan (recessed, under-cabinet, pendants)",range:"Included in Mid-Range and Premium tiers"},
    ],
    projectCats: ["Kitchen"],
    faq: [
      {q:"How much does a kitchen remodel cost in Hamilton County, Indiana?",a:"Kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. HomeStar's minimum kitchen project is $40,000. A Cosmetic/Basic remodel that keeps the existing footprint runs $40,000–$50,000, a Mid-Range/Full gut with new cabinetry and layout changes runs $50,000–$100,000, and a Premium Full custom kitchen runs $100,000+. Every tier includes licensed plumbing and electrical, permits, and inspections."},
      {q:"Why is there a $40,000 minimum on kitchen projects?",a:"Because we build kitchens as a licensed general contractor with permits, inspections, and our own licensed plumbers and electricians — not as a cosmetic refresh crew. Even the smallest kitchen we take on involves permitted plumbing and electrical work, cabinetry, countertops, tile, and finish carpentry. Below $40,000 you are buying a partial job with unlicensed trades, and that is not work we are willing to put our warranty behind."},
      {q:"How long does a kitchen remodel take?",a:"Kitchen remodels in Hamilton County typically take 6 to 12 weeks depending on scope. A Cosmetic/Basic remodel keeping the existing footprint takes 4–6 weeks, a Mid-Range/Full gut with layout changes takes 8–10 weeks, and a Premium Full custom kitchen takes 10–12+ weeks. The most common cause of delay is not construction — it is cabinetry lead times, which can run 6–10 weeks, so we finalize your design and place the cabinet order early."},
      {q:"Do I need a general contractor for a kitchen remodel, or can a kitchen specialist do it?",a:"It depends on your scope. A kitchen specialist can handle a cabinet-and-countertop replacement inside the existing footprint. But most kitchen remodels in Hamilton County involve moving plumbing, adding dedicated circuits, changing the layout, or removing a wall between the kitchen and living space — all of which are structural, mechanical, and electrical work outside a cabinet specialist's scope. A specialist subcontracts that work out; HomeStar is a licensed general contractor with licensed plumbers and licensed electricians in-house, so one company carries the entire project and one warranty covers all of it."},
      {q:"Can you remove the wall between my kitchen and living room?",a:"Yes — this is one of the most common requests we get in Fishers, Carmel, and Westfield. Opening a kitchen into a living space usually means evaluating whether the wall is load-bearing, installing a beam and proper support if it is, rerouting any electrical, plumbing, or HVAC inside that wall, and then carrying the ceiling, flooring, and trim finishes across both rooms so the result reads as one space. It requires permits and inspections. As a general contractor we handle the structural, mechanical, electrical, and finish work as a single project."},
      {q:"What kitchen upgrades add the most value?",a:"Based on what we see in Hamilton County homes, cabinet replacement, quartz countertops, a designed lighting plan, and opening the kitchen into adjacent living space deliver the strongest returns. Mid-range kitchen remodels typically recoup 60-75% of their cost at resale. In Carmel, Fishers, Westfield, and Zionsville, an open, updated kitchen is frequently the single feature that determines how fast a home sells."},
      {q:"Should I choose quartz or granite countertops?",a:"Both are excellent choices. Quartz is the most popular in Hamilton County right now — it's non-porous, low-maintenance, and available in a huge range of styles. Granite offers unique natural patterns and excellent durability. We bring samples to your home so you can compare in your own lighting."},
      {q:"Do I need to move out during a kitchen remodel?",a:"Most homeowners stay in their home during a kitchen remodel. We help you set up a temporary kitchen area with a microwave, coffee maker, and portable cooktop. It's not luxurious, but it works. We also contain dust and debris to keep the rest of your home clean."},
      {q:"Can you work with my existing layout?",a:"Absolutely. Many of our kitchen projects keep the existing plumbing and electrical layout, which reduces cost significantly. If you want to change the layout — like adding an island or moving the sink — we handle the plumbing and electrical relocation with licensed tradespeople."},
      {q:"Do you handle permits for kitchen remodels?",a:"Yes. Kitchen remodels that involve plumbing, electrical, or structural changes require permits in Hamilton County. We manage the entire permitting and inspection process in Fishers, Carmel, Noblesville, Westfield, and Zionsville."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "decks-outdoor-living": {
    service: "Decks & Outdoor Living",
    title: "Decks & Outdoor Living in Hamilton County, IN",
    metaDesc: "Custom decks, patios, pavilions & outdoor living spaces in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Composite and wood decks. Licensed contractors. Free estimates. (317) 279-4798",
    heroHeading: "Custom Decks & Outdoor Living in Hamilton County, Indiana",
    heroSub: "From composite decks and stamped concrete patios to covered pavilions with outdoor bars — we design and build outdoor spaces that stand up to Indiana weather and elevate how you live.",
    intro: "Your backyard should be an extension of your home — not an afterthought. At HomeStar Services & Contracting, we design and build outdoor living spaces that are functional, beautiful, and built to handle Indiana's four-season climate. Whether you want a simple deck for weekend grilling or a full outdoor entertaining area with a covered pavilion and bar, we bring the same craftsmanship we put into every interior project to your exterior spaces.",
    highlights: [
      {title:"Composite & Wood Options",desc:"We build with both premium composite decking (Trex, TimberTech) for low-maintenance longevity and pressure-treated wood for budget-conscious projects. We'll help you choose the right material for your lifestyle and budget."},
      {title:"Custom Design",desc:"Every outdoor space is designed around how you actually plan to use it — dining, lounging, grilling, entertaining. We create distinct zones, consider traffic flow, and design for year-round enjoyment."},
      {title:"Licensed & Insured",desc:"All structural work, electrical (for landscape lighting and outlets), and any plumbing (for outdoor kitchens) is performed by licensed professionals. Fully insured and bonded."},
      {title:"Built for Indiana Weather",desc:"We select materials and construction methods specifically suited for Indiana's freeze-thaw cycles, humidity, and heavy rains. Proper footings, drainage, and weather-resistant hardware ensure your outdoor space lasts."},
    ],
    whatWeDoIntro: "From simple deck builds to elaborate outdoor living areas, we handle the full scope of exterior projects.",
    whatWeDo: [
      "Composite deck builds — Trex, TimberTech, and similar brands",
      "Pressure-treated wood decks and pergolas",
      "Covered pavilions with stained wood beams and stone columns",
      "Stamped and decorative concrete patios",
      "Outdoor bar areas and kitchenette spaces",
      "Deck railing systems — composite, aluminum, cable",
      "Landscape lighting and electrical for outdoor areas",
      "Screened porches and three-season rooms",
    ],
    costIntro: "Outdoor living project costs in Hamilton County depend on the size, materials, and complexity. Here's what homeowners in Fishers, Carmel, and Noblesville typically invest:",
    costs: [
      {level:"Basic Deck Build",range:"$8,000 – $18,000",desc:"Pressure-treated wood deck with standard railing, stairs, and basic layout. Great for a functional outdoor space on a budget."},
      {level:"Composite Deck",range:"$18,000 – $35,000",desc:"Premium composite decking with aluminum or composite railing, dual staircases, and a spacious layout. Low-maintenance for 25+ years."},
      {level:"Full Outdoor Living",range:"$35,000 – $60,000+",desc:"Covered pavilion, stone columns, outdoor bar, stamped concrete patio, landscape lighting, and custom design. Year-round entertaining."},
    ],
    projectCats: ["Exterior"],
    faq: [
      {q:"How long does it take to build a deck?",a:"A standard deck build in Hamilton County takes 1 to 3 weeks depending on size and complexity. A simple pressure-treated wood deck can be done in about a week, while a large composite deck with multiple levels and custom railing takes 2-3 weeks. Covered pavilions and full outdoor living spaces take 3-6 weeks."},
      {q:"Composite or wood — which is better?",a:"It depends on your priorities. Composite costs more upfront but requires virtually zero maintenance and lasts 25-30 years. Pressure-treated wood is more affordable initially but requires annual staining and sealing, and boards will eventually need replacement. For most Hamilton County homeowners who want to enjoy their deck rather than maintain it, composite is the better long-term investment."},
      {q:"Do I need a permit to build a deck in Indiana?",a:"Yes — deck construction requires permits in all Hamilton County municipalities. We handle the entire permitting and inspection process. A properly permitted deck protects your investment and avoids issues when you sell your home."},
      {q:"Can you build a covered patio or pavilion?",a:"Absolutely. Our Fortville Pavilion project is a great example — a custom outdoor living space with stone columns, stained wood beams, a covered bar area, and a layout designed for year-round entertaining. We design and build custom covered structures tailored to your space."},
      {q:"What's the best time of year to build a deck in Indiana?",a:"Spring and early summer are the most popular times, but we build decks from March through November. If you want your deck ready for Memorial Day, start the planning and design process in January or February so we can schedule construction for early spring."},
      {q:"Do you do stamped concrete patios?",a:"Yes. We've completed stamped concrete patio projects in both Fishers and Noblesville. Stamped concrete offers the look of natural stone or brick at a fraction of the cost, and it's extremely durable for Indiana's climate."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "flooring-services": {
    service: "Flooring Services",
    title: "Flooring Installation in Hamilton County, IN",
    metaDesc: "Professional flooring installation in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Hardwood, luxury vinyl plank, tile, carpet. Licensed contractors. Free estimates. (317) 279-4798",
    heroHeading: "Professional Flooring Installation in Hamilton County, Indiana",
    heroSub: "New flooring changes the entire feel of a room. We install hardwood, luxury vinyl plank, tile, and carpet — selected for your lifestyle, built to handle real life, and installed with precision.",
    intro: "The right flooring transforms a space more than almost any other upgrade. At HomeStar Services & Contracting, we help Hamilton County homeowners choose the right material for each room — considering foot traffic, moisture exposure, pets, kids, and style preferences — then install it with the precision and care that ensures it looks great and lasts for years. Whether you're upgrading a single room or reflooring your entire home, we deliver results you can feel the moment you walk in.",
    highlights: [
      {title:"Expert Material Guidance",desc:"We don't just install — we help you choose. We'll walk you through the pros and cons of hardwood, LVP, tile, and carpet for each room based on how you actually live, so you make a confident decision."},
      {title:"Precision Installation",desc:"Flooring is only as good as its installation. Our team ensures proper subfloor preparation, acclimation of materials, tight seams, and clean transitions between rooms. No shortcuts, no lifted edges."},
      {title:"Full-Service Approach",desc:"We handle everything: removal of old flooring, subfloor repair if needed, installation, trim work, and final cleanup. One contractor, one seamless project."},
      {title:"1-Year Workmanship Warranty",desc:"Every flooring installation is backed by our 1-year workmanship warranty. If something isn't right, we come back and make it right."},
    ],
    whatWeDoIntro: "We install all major flooring types across Hamilton County homes, matched to each room's demands.",
    whatWeDo: [
      "Luxury vinyl plank (LVP) — waterproof, durable, and realistic wood looks",
      "Hardwood flooring — solid and engineered options",
      "Porcelain and ceramic tile — bathrooms, kitchens, entryways",
      "Carpet installation — bedrooms, basements, bonus rooms",
      "Subfloor repair and leveling",
      "Old flooring removal and disposal",
      "Transition strips and trim work between rooms",
      "Heated floor systems (under tile)",
    ],
    costIntro: "Flooring installation costs in Hamilton County depend on the material, square footage, and subfloor condition. Here's what homeowners in Fishers, Carmel, and Noblesville typically invest:",
    costs: [
      {level:"Single Room",range:"$2,000 – $5,000",desc:"One room (bedroom, bathroom, or kitchen) with new flooring, including removal of old material and installation. Material choice drives the range."},
      {level:"Multi-Room / Full Floor",range:"$6,000 – $15,000",desc:"Multiple rooms or an entire floor level. LVP and carpet are on the lower end, hardwood and tile on the higher end. Includes transitions and trim."},
      {level:"Whole-Home Reflooring",range:"$15,000 – $30,000+",desc:"Complete flooring replacement throughout the home. Often done during a larger renovation. Mix of materials across different rooms for optimal performance."},
    ],
    projectCats: ["Flooring"],
    faq: [
      {q:"What's the best flooring for a bathroom?",a:"Luxury vinyl plank (LVP) and porcelain tile are both excellent choices for bathrooms because they're waterproof. LVP is warmer underfoot and easier to install, while tile offers more design versatility and works great with heated floor systems. We help you choose based on your style and budget."},
      {q:"Is luxury vinyl plank (LVP) good for homes with pets?",a:"LVP is one of the best flooring options for pet owners. It's scratch-resistant, waterproof, and easy to clean. Most LVP products we install have a thick wear layer that handles dog nails without showing scratches. It's the most popular choice in Hamilton County homes with pets."},
      {q:"How long does flooring installation take?",a:"A single room typically takes 1-2 days. A full floor level takes 3-5 days. Whole-home reflooring can take 1-2 weeks depending on scope. We provide a detailed timeline before work begins."},
      {q:"Do you remove the old flooring?",a:"Yes — we handle complete removal and disposal of old flooring, including carpet, tile, vinyl, and hardwood. We also inspect and repair the subfloor if needed before installing new material."},
      {q:"How much does hardwood flooring cost in Hamilton County?",a:"Hardwood flooring installation in the Fishers, Carmel, and Noblesville area typically runs $8 to $15 per square foot installed, depending on the species and whether it's solid or engineered. We provide free in-home estimates with exact pricing for your space."},
      {q:"Can you install flooring over existing floors?",a:"In many cases, yes. LVP and engineered hardwood can often be installed over existing hard surfaces if the subfloor is level and in good condition. We assess this during our free in-home consultation and recommend the best approach."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "painting-services": {
    service: "Painting Services",
    title: "Interior & Exterior Painting in Hamilton County, IN",
    metaDesc: "Professional interior and exterior painting in Fishers, Carmel, Noblesville & Hamilton County, Indiana. Clean lines, quality finishes, expert prep. Licensed & insured. Free estimates. (317) 279-4798",
    heroHeading: "Professional Painting Services in Hamilton County, Indiana",
    heroSub: "A professional paint job does more than change a color — it transforms a room. We deliver clean edges, smooth finishes, and expert prep work that makes the difference between a weekend DIY job and a result you're proud of for years.",
    intro: "Paint is the most cost-effective way to transform any space in your home. But the difference between a good paint job and a great one is all in the preparation. At HomeStar Services & Contracting, we invest the time in proper surface prep — filling holes, sanding, priming, caulking, and masking — before any paint goes on the wall. The result is clean lines, smooth finishes, and color that looks as good in three years as it does on day one.",
    highlights: [
      {title:"Expert Surface Preparation",desc:"The secret to a flawless paint job is what happens before the roller touches the wall. We fill, sand, prime, caulk, and mask every surface so the finish is smooth and long-lasting."},
      {title:"Quality Paint Products",desc:"We use premium paints from trusted brands like Sherwin-Williams and Benjamin Moore. The right paint in the right sheen for each room ensures durability, washability, and beautiful color."},
      {title:"Interior & Exterior",desc:"From living rooms and bedrooms to siding, trim, doors, and decks — we handle both interior and exterior painting projects of any size across Hamilton County."},
      {title:"Clean, Respectful Crew",desc:"We protect your floors, furniture, and fixtures. We clean up every day. And we leave your home looking better than when we arrived — not just the walls, but the whole space."},
    ],
    whatWeDoIntro: "From single accent walls to full interior and exterior painting projects, we handle it all.",
    whatWeDo: [
      "Interior wall and ceiling painting",
      "Exterior siding, trim, and fascia painting",
      "Cabinet painting and refinishing",
      "Door and window trim painting",
      "Deck and fence staining and sealing",
      "Drywall repair and patching before paint",
      "Color consultation and recommendations",
      "Wallpaper removal and surface preparation",
    ],
    costIntro: "Painting costs in Hamilton County depend on the scope, surface condition, and number of rooms. Here's what homeowners in Fishers, Carmel, and Westfield typically invest:",
    costs: [
      {level:"Single Room",range:"$400 – $900",desc:"One standard bedroom or bathroom — walls and ceiling, including prep, primer (if needed), and two coats of finish paint."},
      {level:"Multi-Room Interior",range:"$2,000 – $6,000",desc:"3-6 rooms including hallways and trim. Price varies by room size, ceiling height, and amount of prep work needed."},
      {level:"Full Interior or Exterior",range:"$5,000 – $12,000+",desc:"Complete interior repaint (all rooms, trim, doors, ceilings) or full exterior (siding, trim, fascia, soffits, doors). Includes thorough prep and premium paint."},
    ],
    projectCats: ["Painting"],
    faq: [
      {q:"How long does it take to paint the interior of a house?",a:"A full interior paint job in a typical Hamilton County home takes 3 to 5 days depending on the number of rooms, ceiling height, and amount of prep work. A single room can often be completed in one day. We provide a timeline before work begins."},
      {q:"Do you do exterior painting?",a:"Yes — we paint exterior siding, trim, fascia, soffits, doors, and shutters. Proper exterior prep is critical in Indiana's climate, so we scrape, sand, prime, and caulk before applying paint to ensure it holds up through freeze-thaw cycles and humidity."},
      {q:"What paint brands do you use?",a:"We primarily use Sherwin-Williams and Benjamin Moore products. Both offer excellent coverage, durability, and color selection. We recommend specific products and sheens based on each room — for example, eggshell for living areas, satin for kitchens and bathrooms, semi-gloss for trim."},
      {q:"Can you paint kitchen cabinets?",a:"Yes — cabinet painting is one of our most popular services. It's a cost-effective way to completely transform a kitchen without a full remodel. We properly sand, prime, and apply multiple coats of cabinet-grade paint for a factory-smooth finish that lasts."},
      {q:"How much does it cost to paint the exterior of a house in Hamilton County?",a:"Exterior painting in the Fishers, Carmel, and Noblesville area typically costs $4,000 to $10,000 depending on the home's size, siding type, and condition. Homes with extensive prep needs (peeling paint, wood rot repair) are on the higher end. We provide free estimates."},
      {q:"Do I need to move furniture before you arrive?",a:"We handle all furniture moving and protection. We cover floors with drop cloths, move furniture away from walls, and mask all fixtures, outlets, and trim. At the end of each day, we put everything back and clean up."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "whole-home-renovation": {
    service: "Whole-Home & Multi-Room Renovation",
    title: "Whole-Home & Multi-Room Renovation in Hamilton County, IN",
    metaDesc: "Whole-home renovation in Fishers, Carmel, Westfield & Hamilton County, Indiana. $100,000–$750,000+, multi-room from $50,000. Design-build in-house, bring your own designer or architect, or use a design firm we already partner with — your choice. Free estimates. (317) 279-4798",
    heroHeading: "One Contractor for the Whole Project",
    heroSub: "Three ways to design it — our in-house design-build team, your own designer or architect, or an introduction to a firm we already work with. Most design-build companies give you one option: theirs. Every route runs on one schedule with licensed trades and one warranty. Whole-home $100,000 to $750,000+, multi-room from $50,000.",
    quickAnswer: "A whole-home renovation in Hamilton County, Indiana runs $100,000 to $750,000 and up with HomeStar, and multi-room work starts at $50,000 for two connected rooms. A full main level or upper level runs $100,000 to $250,000; a true whole-home renovation with every room in scope runs $250,000 to $750,000+, including structural changes, additions and high-end finish packages. You choose how the design happens: our in-house design-build team with 3D renderings under one contract, your own interior designer or architect whose drawings we build faithfully, or an introduction to a design firm we already work with — we have completed four projects with Dovetail Group. Most design-build companies offer one path, their own designer; we offer all three, and construction runs the same either way. For a multi-room or whole-home renovation, hiring one general contractor is almost always better than hiring separate specialists per room. A multi-room project shares demolition, permitting, inspections, plumbing and electrical rough-in, and finish trades across rooms — so when one company owns all of it, the work sequences correctly and nobody is waiting on another contractor's subcontractor. HomeStar is a licensed general contractor based in Fishers with licensed plumbers AND licensed electricians on staff rather than subcontracted, which is what makes single-contractor sequencing actually possible. We handle design and 3D renderings, structural changes, all licensed trades, permits, inspections and finishes, backed by a 1-year workmanship warranty. Serving Fishers, Carmel, Westfield, Noblesville, Zionsville and surrounding communities.",
    intro: "Single-room remodels are straightforward. Multi-room renovations are where projects go wrong — not because any one room is hard, but because the handoffs between rooms and trades are. When the kitchen contractor's plumber is booked the week the bathroom needs rough-in, everything stops. At HomeStar Services & Contracting, we own the sequence rather than negotiate it. Our licensed plumbers and electricians are on our own payroll, and the specialists we bring in for other trades have worked alongside them for years, so one company sets the schedule. That is the entire reason homeowners hire us for the whole project instead of piece by piece.",
    highlights: [
      {title:"Three Ways to Design It — You Choose",desc:"Design-build with our in-house team and 3D renderings under one contract. Or bring your own interior designer or architect and we build their drawings faithfully. Or let us introduce you to a design firm we already work with. Most design-build companies offer exactly one option — their designer. The construction is identical in all three cases."},
      {title:"Licensed Trades In-House, Not Subcontracted",desc:"Our plumbers and electricians are HomeStar employees. On a multi-room job that is the difference between a schedule we control and a schedule we hope holds — most contractors are waiting on the same overbooked subs everyone else is."},
      {title:"One Schedule, One Point of Contact",desc:"You talk to Eric and Robb, not to four companies who each blame the other. One sequence covers every room, so demolition, rough-in, inspection and finish happen in the right order across the whole project."},
      {title:"Your Whole Project in One Portal",desc:"Multi-room work has more moving parts than any one room, which is exactly where most projects lose the thread. Every HomeStar client gets a private portal showing every phase live, all selections tracked against their allowances, progress photos, and change orders priced and signed before work continues — and unused allowance money is credited back to you."},
      {title:"One Warranty Across Every Room",desc:"When several contractors split a house, warranty gaps appear exactly where their scopes met — and that is usually where problems show up. Our 1-year workmanship warranty covers the entire project as one piece of work."},
      {title:"Permits and Inspections Coordinated Together",desc:"Multi-room work often means multiple permits and inspections. We pull them all, schedule them together, and meet the inspector — instead of each contractor pulling their own on their own timeline."},
    ],
    whatWeDoIntro: "Most of our largest projects combine several of these. If you're weighing more than one room, they're usually cheaper and faster done together than done sequentially.",
    whatWeDo: [
      "Kitchen opened into a living or hearth room (structural + multi-room finish work)",
      "Kitchen and bathrooms renovated in the same phase",
      "Multiple bathrooms at once — master, hall, and children's",
      "Whole upper-level or whole main-level renovations",
      "Basement finishing combined with main-floor updates",
      "Flooring carried continuously across multiple rooms",
      "Whole-home flooring, paint, trim and lighting packages",
      "Phased renovations planned as one project and built in stages",
    ],
    costIntro: "A whole-home renovation with HomeStar runs $100,000 to $750,000 and up. Multi-room work starts lower — two connected rooms begin at $50,000. Where a specific project lands depends on how many rooms are in scope, whether walls move, and the finish level, and a multi-room project always costs less than the same rooms commissioned separately — shared demolition, one permitting cycle, one rough-in phase and one continuous flooring run. Here is how the scope tiers break down:",
    costs: [
      {level:"Two Connected Rooms",range:"$50,000 – $100,000",desc:"The most common starting point — typically a kitchen opened into a living space, or a kitchen plus a bathroom. Uses our published per-room pricing: bathrooms $15,000–$50,000+, kitchens from $40,000 (typically $50,000–$100,000), basements $45,000–$200,000+."},
      {level:"Main Level or Upper Level",range:"$100,000 – $250,000",desc:"Several rooms renovated as one project — for example a kitchen, two bathrooms and continuous flooring. Shared demolition, permitting, trade mobilization and finish work make this meaningfully less expensive than commissioning the same rooms separately."},
      {level:"Whole-Home Renovation",range:"$250,000 – $750,000+",desc:"Every room in scope, planned as a single build and often delivered in phases. At the upper end this means structural changes, moving walls, additions and high-end finish packages, with design, all licensed trades, permits and inspections run as one project on one schedule."},
    ],
    addOnsIntro: "Where multi-room projects actually save money versus hiring room by room:",
    addOns: [
      {name:"Shared demolition and disposal",range:"One mobilization, not several"},
      {name:"Combined permitting and inspections",range:"Pulled and scheduled together"},
      {name:"Single plumbing and electrical rough-in phase",range:"One trade visit across rooms"},
      {name:"Continuous flooring across rooms",range:"No transition seams or re-mobilization"},
      {name:"One design process for the whole scope",range:"Finishes coordinated, not matched after the fact"},
    ],
    projectCats: ["Whole Home"],
    faq: [
      {q:"Is HomeStar a design-build firm?",a:"Yes — and that is only one of the three ways we work. Design-build means one company handles design and construction under a single contract, which for us is in-house design with 3D renderings before demolition, selections, permits, inspections, and every licensed trade on our own payroll. You can also bring your own interior designer or architect and we build faithfully to their drawings, or ask us to introduce you to a design firm we already work with. The practical difference from a traditional design-build company is that they offer one design path — their designer — and if their aesthetic is not yours, your options are to compromise or start over. We separate the design decision from the construction decision so you are not forced to accept one to get the other."},
      {q:"What if I do not like my design-build firm's designer?",a:"With most design-build companies that is a real problem, because the design team and the construction team are the same contract — leaving one means leaving both. It is worth asking any design-build firm what happens if you are unhappy with the design direction halfway through. We structure it so the question does not arise: use our in-house design team, bring your own designer, or use one of ours, and the construction side is identical either way. You are choosing a builder and choosing a designer as two separate decisions."},
      {q:"How much does a whole-home renovation cost in Hamilton County, Indiana?",a:"A whole-home renovation with HomeStar runs $100,000 to $750,000 and up. Multi-room work starts lower: two connected rooms — typically a kitchen opened into a living space — run $50,000 to $100,000, and a full main level or upper level runs $100,000 to $250,000. A true whole-home renovation, every room in scope, runs $250,000 to $750,000+, with the largest projects involving structural changes, additions and high-end finish packages. Where your project lands depends on how many rooms are in scope, whether walls move, and the finish level. Doing rooms together always costs less than commissioning them separately because demolition, permitting, rough-in and flooring are shared."},
      {q:"Should I hire one contractor or separate contractors for a multi-room remodel?",a:"For almost any project involving more than one room, one general contractor is better. Multi-room renovations share demolition, permitting, inspections, plumbing and electrical rough-in, flooring and finish carpentry. When separate contractors own separate rooms, those shared phases have to be negotiated between companies with different schedules and no obligation to each other — and the homeowner ends up as project manager. The exception is a single self-contained room with no structural, plumbing or electrical changes, where a specialist is fine."},
      {q:"What actually goes wrong when different contractors do different rooms?",a:"Three things, consistently. First, schedule collision: the kitchen contractor's plumber and the bathroom contractor's plumber are different people with different calendars, so rough-in stalls and drywall waits. Second, warranty gaps: when something fails where two scopes met, each company points at the other. Third, finish mismatch — flooring, trim and paint that were selected separately rarely read as one house, and correcting it afterward means redoing finished work."},
      {q:"How much does a whole-home renovation cost in Hamilton County, Indiana?",a:"It depends entirely on which rooms are in scope, which is why we publish real per-room ranges instead of a single whole-home figure: bathrooms run $15,000–$50,000+, kitchens start at $40,000 and typically run $50,000–$100,000 with premium custom kitchens $100,000+, and basement finishing runs $45,000–$200,000+. A multi-room project is the sum of its rooms minus the efficiencies of doing them together — shared demolition, one permitting cycle, and single trade mobilizations. We quote whole-home projects individually after walking the space."},
      {q:"What order should rooms be remodeled in?",a:"Work top-down and dirty-to-clean. Structural changes and anything involving the roof or upper floors come first, then plumbing and electrical rough-in across every room at once, then drywall, then flooring, then cabinetry and trim, then paint and fixtures last. The most common and costly mistake homeowners make is finishing one room completely before starting the next — the second room's dust, demolition and trade work then damages the finished one, and flooring installed in two phases rarely lines up."},
      {q:"Can I live in my house during a whole-home renovation?",a:"Usually yes for a multi-room project, and often no for a true whole-home renovation. The deciding factors are whether you retain a working kitchen, a working bathroom, and heat. We routinely phase projects specifically so a family can stay — finishing one bathroom before starting the next, or holding the old kitchen usable until the new one is close. Tell us early if staying in the home matters, because it changes the sequence, not just the schedule."},
      {q:"How long does a multi-room renovation take?",a:"Roughly, a multi-room project takes less time than its rooms would take end-to-end but more than the largest single room. Two connected rooms commonly run 8–12 weeks, a main-level renovation 12–20 weeks, and a whole-home renovation several months depending on scope and phasing. The dominant variable is not construction speed — it is material lead times, particularly cabinetry at 6–10 weeks, which is why we finalize selections for every room before demolition starts on any of them."},
      {q:"Can you do a kitchen and bathrooms at the same time?",a:"Yes, and it is one of the most common projects we take on. Doing them together means one plumbing rough-in phase instead of two, one permit cycle, one inspection sequence, and finishes coordinated across the house rather than matched after the fact. If you are considering both within a couple of years of each other, doing them in one project is normally the less expensive and less disruptive route."},
      {q:"Do I need a general contractor to remove a wall between my kitchen and living room?",a:"Yes. Removing a wall means determining whether it is load-bearing, installing a beam and proper support if it is, rerouting any electrical, plumbing or HVAC inside it, and then carrying ceiling, flooring and trim finishes across both rooms so the result reads as one space. That is structural, mechanical, electrical and multi-room finish work, it requires permits and inspections, and it sits outside what a cabinet or bath specialist can perform."},
      {q:"Can a renovation be phased to spread out the cost?",a:"Yes, and it is often the smart approach. The key is designing the entire scope up front even if it is built in stages — that way the plumbing and electrical rough-in for later phases can be roughed in during earlier ones while walls are already open, flooring is ordered as a single continuous run, and finishes are chosen once. Phasing a project that was never planned as a whole is where homeowners end up paying twice to open the same wall."},
      {q:"How do I keep track of a renovation this size?",a:"Through the project portal every HomeStar client gets. On a multi-room or whole-home renovation there are more phases, more trades and far more selections than a single room, and that is where projects normally lose the thread. The portal shows every phase with live status, key dates for inspections and deliveries, every selection tracked in real time against its allowance, progress photos as the work happens, and a single message thread to the people actually building it. Scope changes are priced and electronically signed before work continues, and the final invoice reconciles every allowance line by line — including money credited back to you if you came in under. Your interior designer or architect can be given access to the same view."},
      {q:"What makes HomeStar different for a whole-project renovation?",a:"We are a licensed general contractor with licensed plumbers and licensed electricians as employees rather than subcontractors. On a single-room job that is a nice-to-have. On a multi-room renovation it is the whole difference, because the schedule is the project — and we control our trades' calendars instead of competing for them. You also work directly with owners Eric and Robb throughout, get 3D renderings before demolition, and one 1-year workmanship warranty covering the entire scope."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
  "insurance-restoration": {
    service: "Insurance Restoration",
    title: "Insurance Restoration & Damage Repair in Hamilton County, IN",
    metaDesc: "Water damage, fire damage, storm damage repair in Hamilton County. We work directly with your insurance adjuster as your advocate. Detailed damage assessments, Schluter Pro Certified rebuilds, licensed contractors. (317) 279-4798",
    heroHeading: "Insurance Restoration & Damage Repair in Hamilton County",
    heroSub: "When disaster strikes, you need more than a contractor — you need an advocate. HomeStar works directly with your insurance adjuster, provides detailed damage assessments, and rebuilds your home better than before with certified craftsmanship.",
    intro: "A burst pipe, kitchen leak, house fire, or storm can turn your life upside down overnight. You're dealing with damage, displacement, and an insurance process that feels overwhelming. At HomeStar Services & Contracting, we do more than fix what's broken — we become your advocate throughout the entire restoration. We work directly with your insurance adjuster, providing the meticulous damage documentation and detailed scopes of work that get your claim fully approved. Then we rebuild your space with Schluter Pro Certified quality and licensed tradespeople — not a patch job, but a restoration that makes your home better than it was before the damage.",
    highlights: [
      {title:"Your Insurance Advocate",desc:"We work directly with your insurance adjuster from day one. We walk the damaged area together, document every detail with photos, moisture readings, and measurements, and provide line-item scopes of work in the exact format adjusters need. We advocate for the full scope of restoration your home requires — not the minimum the carrier wants to pay. You shouldn't have to fight your insurance company alone."},
      {title:"Meticulous Damage Assessment",desc:"Insurance claims live and die on documentation. We photograph every surface, test moisture levels behind walls, identify hidden damage that a quick walkthrough misses, and produce detailed reports that leave nothing to interpretation. Our assessments regularly identify 20-40% more damage than the initial adjuster estimate — damage that would have been missed without a thorough contractor inspection."},
      {title:"Schluter Pro Certified Rebuild",desc:"When your bathroom or kitchen needs to be rebuilt after water damage, we install the complete Schluter waterproofing system — Ditra on floors, Kerdi on walls — so the restored space is genuinely better protected than the original. Your insurance is paying for the rebuild. We make sure what goes back is built to last 25+ years."},
      {title:"Licensed Trades, Code Compliant",desc:"Water and fire damage often compromise plumbing and electrical systems. All repair work is performed by licensed plumbers and licensed electricians — critical for both safety and insurance compliance. Every restoration passes inspection because every trade is done by licensed professionals."},
    ],
    whatWeDoIntro: "We handle every type of insurance restoration — from a single water-damaged bathroom to a whole-home rebuild after fire. Throughout the process, we communicate directly with your adjuster so you don't have to.",
    whatWeDo: [
      "Direct adjuster coordination — we attend inspections, present documentation, and advocate for full restoration scope",
      "Comprehensive damage assessment with photo documentation, moisture mapping, and hidden damage identification",
      "Water damage restoration — burst pipes, supply line failures, appliance leaks, flooding",
      "Fire and smoke damage repair — kitchen fires, electrical fires, structural damage",
      "Storm damage repair — roof leaks leading to interior water damage, wind damage, hail damage",
      "Complete bathroom rebuilds with Schluter waterproofing system (25-year warranty)",
      "Kitchen restoration after fire or water damage",
      "Basement restoration after flooding or sewer backup",
      "Supplement negotiation — we work with your adjuster when the initial scope underestimates the needed repairs",
      "Detailed progress documentation throughout the project for your insurance file",
    ],
    costIntro: "Insurance restoration costs are typically covered by your homeowner's insurance policy. We work directly with your adjuster to ensure your claim reflects the true scope of needed repairs:",
    costs: [
      {level:"Minor Water Damage",range:"$5,000 – $15,000",desc:"Single room affected — drywall, flooring, paint. We document and present to your adjuster for full coverage."},
      {level:"Major Water / Fire Damage",range:"$15,000 – $50,000",desc:"Multiple rooms — full bathroom or kitchen rebuild, structural drying, complete restoration. Our detailed assessment ensures nothing is missed in the claim."},
      {level:"Catastrophic Damage",range:"$50,000 – $150,000+",desc:"Whole-floor or whole-home restoration. We manage the entire adjuster relationship and rebuild process from start to finish."},
    ],
    projectCats: ["Bathroom","Kitchen","Basement"],
    faq: [
      {q:"Do you work directly with insurance adjusters?",a:"Yes — this is one of our core strengths. We attend the adjuster inspection with you, walk the damage together, and present our detailed documentation and scope of work directly. We speak the adjuster's language and provide everything they need in the format they require. Many homeowners tell us this is the most valuable part of working with HomeStar — you have a knowledgeable advocate in the room who understands both construction and insurance."},
      {q:"What if the adjuster's estimate is too low?",a:"It happens frequently. Initial adjuster estimates often miss hidden damage — moisture behind walls, compromised subfloors, affected areas in adjacent rooms. Our meticulous damage assessment catches what a quick walkthrough misses. We present a detailed supplement to the adjuster with photo evidence and measurements, and in most cases, the scope is approved at the correct level. We advocate for you — that's what we do."},
      {q:"How quickly can you respond to damage?",a:"We typically schedule an initial assessment within 24-48 hours. For active water damage, we'll guide you through immediate steps over the phone to minimize further damage while we mobilize. Time matters in water damage — the sooner we document and begin mitigation, the better the outcome for both your home and your claim."},
      {q:"Will my home be better than before after restoration?",a:"That's our commitment. When insurance covers a bathroom rebuild after water damage, we install the complete Schluter waterproofing system — something most homes never had. Your restored bathroom will have a 25-year waterproofing warranty. Licensed plumbers handle all plumbing. Licensed electricians handle all wiring. The rebuilt space is genuinely superior to what was there before."},
      {q:"Do I need to find a separate remediation company?",a:"For significant mold or structural issues, a dedicated remediation company handles the initial cleanup and drying. Once the space is cleared and certified, we handle the complete rebuild. We work alongside remediation companies regularly and can recommend trusted partners in Hamilton County. We coordinate the handoff so there are no gaps in the process."},
      {q:"What should I do immediately after water damage?",a:"First, stop the water — shut off the valve for that fixture or your main water supply. Second, document everything with photos and video BEFORE touching anything — your adjuster needs to see the original damage. Third, call your insurance company to open a claim. Fourth, call HomeStar at (317) 279-4798. We'll guide you through next steps and schedule our assessment. Do NOT throw away damaged materials until your adjuster has documented them."},
      {q:"How long does an insurance restoration take?",a:"Minor water damage: 1-3 weeks. Major bathroom or kitchen rebuild: 3-6 weeks. Whole-home restoration: 2-4 months. The biggest variable is insurance approval timing, which is why our detailed upfront documentation matters — thorough submissions get approved faster."},
      {q:"Do you handle the insurance paperwork?",a:"We handle everything on the construction side — detailed scopes of work, line-item estimates, photo documentation, moisture reports, supplement requests, and direct communication with your adjuster. You handle the policy side (filing the initial claim with your carrier). Once the claim is open, we take it from there."},
    ],
    cities: ["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"],
  },
};


/* ─── Client Portal demo ──────────────────────────────
   Shown on the long, multi-trade services - basements and whole-home - where
   the real objection is not price but losing control of the money and the
   schedule over several months.

   Every figure, name and date below is INVENTED. Nothing here is read from a
   job. Putting a real project on a marketing page would expose a client's
   name, address and contract value, which is a worse risk than a competitor
   seeing a layout they already understand.

   It shows the client's view only - schedule, allowances, documents. It does
   not show how budgets are built, production recipes, crew scheduling or
   margins, which is the part that is actually proprietary and which no
   prospect cares about anyway. */
const PORTAL_DEMO = {
  phases: [
    { name: "Demolition",            state: "done",    note: "Completed Mar 4" },
    { name: "Framing & rough-in",    state: "done",    note: "Completed Mar 21" },
    { name: "Electrical & plumbing", state: "current", note: "Inspection booked Apr 2" },
    { name: "Drywall & paint",       state: "todo",    note: "Starts Apr 8" },
    { name: "Flooring & trim",       state: "todo",    note: "Starts Apr 22" },
    { name: "Final walkthrough",     state: "todo",    note: "Target May 6" },
  ],
  allowances: [
    { item: "Tile",            budget: 6000, actual: 5240 },
    { item: "Plumbing fixtures", budget: 4500, actual: 4500 },
    { item: "Lighting",        budget: 3200, actual: 2615 },
    { item: "Cabinetry",       budget: 9000, actual: 9180 },
  ],
};

function PortalDemo({service}){
  const a = PORTAL_DEMO.allowances;
  const credited = a.reduce((t,r)=>t + Math.max(0, r.budget - r.actual), 0);
  const money = n => "$" + n.toLocaleString("en-US");
  return (
    <section className="sec" style={{background:C.navy}}>
      <div className="sec-in">
        <div style={{textAlign:"center",marginBottom:36}}>
          <div className="lab" style={{color:C.green}}>THE CLIENT PORTAL</div>
          <h2 className="ttl" style={{color:"#fff"}}>You can see where your {service} actually is</h2>
          <p style={{color:"rgba(255,255,255,.6)",fontSize:16,lineHeight:1.7,maxWidth:620,margin:"14px auto 0"}}>
            Every HomeStar project runs on our client portal — the schedule, the budget, every
            allowance and every document in one place. No chasing anyone for an update, and
            anything left in an allowance is credited back to you.
          </p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:20,maxWidth:980,margin:"0 auto"}}>
          {/* Schedule */}
          <div style={{background:"#fff",borderRadius:16,padding:"26px 24px"}}>
            <div style={{fontSize:12,fontWeight:700,letterSpacing:".06em",color:C.gray,marginBottom:18}}>SCHEDULE</div>
            {PORTAL_DEMO.phases.map(ph=>(
              <div key={ph.name} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:14}}>
                <div style={{width:10,height:10,borderRadius:"50%",marginTop:5,flexShrink:0,
                  background: ph.state==="done" ? C.green : ph.state==="current" ? C.navy : C.sand,
                  border: ph.state==="current" ? `3px solid ${C.green}` : "none"}}/>
                <div>
                  <div style={{color:C.navy,fontWeight:ph.state==="current"?700:600,fontSize:14.5}}>{ph.name}</div>
                  <div style={{color:C.gray,fontSize:12.5}}>{ph.note}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Allowances */}
          <div style={{background:"#fff",borderRadius:16,padding:"26px 24px"}}>
            <div style={{fontSize:12,fontWeight:700,letterSpacing:".06em",color:C.gray,marginBottom:18}}>ALLOWANCES</div>
            {a.map(r=>{
              const under = r.budget - r.actual;
              return (
                <div key={r.item} style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:13}}>
                  <div style={{color:C.navy,fontWeight:600,fontSize:14.5}}>{r.item}</div>
                  <div style={{textAlign:"right",fontVariantNumeric:"tabular-nums"}}>
                    <div style={{color:C.navy,fontSize:14}}>{money(r.actual)} <span style={{color:C.gray,fontSize:12.5}}>of {money(r.budget)}</span></div>
                    {under>0 && <div style={{color:C.green,fontSize:12,fontWeight:700}}>{money(under)} back to you</div>}
                    {under<0 && <div style={{color:C.gray,fontSize:12}}>{money(-under)} over — approved first</div>}
                  </div>
                </div>
              );
            })}
            <div style={{borderTop:`1px solid ${C.sand}`,marginTop:16,paddingTop:14,display:"flex",justifyContent:"space-between"}}>
              <div style={{color:C.navy,fontWeight:700,fontSize:14.5}}>Credited back so far</div>
              <div style={{color:C.green,fontWeight:800,fontSize:16,fontVariantNumeric:"tabular-nums"}}>{money(credited)}</div>
            </div>
          </div>
        </div>

        <p style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:12,marginTop:22}}>
          Sample project shown for illustration. Figures and dates are examples, not a real client.
        </p>
        <div style={{textAlign:"center",marginTop:18}}>
          <a href="/client-portal" className="btn-g" style={{fontSize:15,padding:"15px 32px"}}>See how the portal works {I.arrow}</a>
        </div>
      </div>
    </section>
  );
}

function ServicePage({data,slug}){
  const[faqOpen,setFaqOpen]=useState(null);
  /* A project has one primary `cat`, but genuinely multi-room jobs also carry a secondary
     `cats` array so they can surface on the whole-home pillar without being re-filed. */
  const filteredProjects=sortForCat(PROJECTS.filter(p=>data.projectCats.includes(p.cat)||(p.cats||[]).some(c=>data.projectCats.includes(c))),data.projectCats[0]);
  const[activeProject,setActiveProject]=useState(0);
  const[activeImg,setActiveImg]=useState(0);
  useCanonical(slug);

  useEffect(()=>{
    document.title=fitTitle(data.title+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(data.metaDesc));
  },[data]);

  useJobberForm();

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:data.service,provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798",url:"https://www.thehomestarservice.com",address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}},areaServed:data.cities.map(c=>({"@type":"City",name:c})),description:data.metaDesc})}}/>
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Services",url:"/#services"},{name:data.service}]}/>
      <FaqSchema faqs={data.faq}/>

      <Nav isCity/>

      {/* Hero */}
      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.025,backgroundImage:"linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",backgroundSize:"64px 64px"}}/>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>SCHLUTER PRO CERTIFIED</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(32px,5vw,52px)",lineHeight:1.1,marginBottom:20}}>{data.heroHeading}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.6)",fontSize:17,lineHeight:1.7,maxWidth:600,margin:"0 auto 32px"}}>{data.heroSub}</p>
          <div className="fu d4" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="#service-estimate" className="btn-g" style={{fontSize:15,padding:"16px 34px"}}>Get a Free Estimate {I.arrow}</a>
            <a href="#service-projects" className="btn-o">View Our Work</a>
          </div>
          <div className="fu d5" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:32,marginTop:44}}>
            {[{n:"5.0★",l:"Google Rating"},{n:"25-Year",l:"Schluter Warranty"},{n:"100%",l:"Licensed & Insured"}].map(b=>
              <div key={b.l}><div className="display" style={{color:C.green,fontSize:24,fontWeight:800}}>{b.n}</div><div style={{color:"rgba(255,255,255,.4)",fontSize:11,fontWeight:600}}>{b.l}</div></div>
            )}
          </div>
        </div>
      </section>

      {/* AI Quick Answer block (GEO — front-loaded extractable answer) */}
      {data.quickAnswer&&(
        <section style={{background:"#fff",padding:"48px 24px 0"}}>
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div style={{background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0",padding:"24px 28px"}}>
              <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Quick Answer</div>
              <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>{data.quickAnswer}</p>
            </div>
          </div>
        </section>
      )}

      {/* Intro */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <h2 className="ttl" style={{textAlign:"center"}}>Why Hamilton County Homeowners Choose HomeStar</h2>
          <p style={{color:C.gray,fontSize:16,lineHeight:1.85,textAlign:"center"}}>{data.intro}</p>
        </div>
      </section>

      {/* Highlights */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">What Sets Us Apart</div>
            <h2 className="ttl">The HomeStar Difference</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:20}}>
            {data.highlights.map(h=>
              <div key={h.title} style={{padding:"28px 24px",borderRadius:14,background:"#fff",border:`1px solid ${C.sand}`,transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>{I.check}<h3 style={{color:C.navy,fontWeight:700,fontSize:16}}>{h.title}</h3></div>
                <p style={{color:C.gray,fontSize:14,lineHeight:1.7}}>{h.desc}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Our Expertise</div>
            <h2 className="ttl">What We Do</h2>
            <p style={{color:C.gray,fontSize:15,lineHeight:1.8,marginTop:16}}>{data.whatWeDoIntro}</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:14}}>
            {data.whatWeDo.map(item=>
              <div key={item} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"14px 18px",borderRadius:10,background:C.cream}}>
                {I.check}<span style={{color:C.navy,fontSize:14,fontWeight:600,lineHeight:1.5}}>{item}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cost Guide */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Investment Guide</div>
            <h2 className="ttl ttl-w">How Much Does It Cost?</h2>
            <p style={{color:"rgba(255,255,255,.45)",fontSize:15,lineHeight:1.8,maxWidth:600,margin:"12px auto 0"}}>{data.costIntro}</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
            {data.costs.map(c=>
              <div key={c.level} style={{padding:"32px 28px",borderRadius:14,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)"}}>
                <div style={{color:C.green,fontWeight:700,fontSize:13,marginBottom:8,letterSpacing:".04em"}}>{c.level.toUpperCase()}</div>
                <div className="display" style={{color:"#fff",fontSize:28,fontWeight:800,marginBottom:14}}>{c.range}</div>
                <p style={{color:"rgba(255,255,255,.45)",fontSize:14,lineHeight:1.7}}>{c.desc}</p>
              </div>
            )}
          </div>
          {data.addOns&&(
            <div style={{marginTop:40,maxWidth:760,marginLeft:"auto",marginRight:"auto"}}>
              {data.addOnsIntro&&<p style={{color:"rgba(255,255,255,.55)",fontSize:15,lineHeight:1.7,textAlign:"center",marginBottom:24}}>{data.addOnsIntro}</p>}
              <div style={{borderRadius:14,overflow:"hidden",border:"1px solid rgba(255,255,255,.1)"}}>
                {data.addOns.map((a,i)=>
                  <div key={a.name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,padding:"16px 24px",background:i%2===0?"rgba(255,255,255,.03)":"transparent",borderBottom:i<data.addOns.length-1?"1px solid rgba(255,255,255,.07)":"none"}}>
                    <span style={{color:"rgba(255,255,255,.8)",fontSize:15,fontWeight:500}}>{a.name}</span>
                    <span className="display" style={{color:C.green,fontSize:17,fontWeight:700,whiteSpace:"nowrap"}}>{a.range}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          {slug==="whole-home-renovation"&&(
            <div style={{marginTop:40}}>
              <div style={{textAlign:"center",marginBottom:26}}><div className="lab">Your Design, Your Choice</div><h3 className="display" style={{color:C.navy,fontSize:24,margin:"6px 0 0"}}>Three Ways to Design Your Renovation</h3></div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:16}}>
                {[
                  {n:"1",t:"Our in-house design team",d:"Full design-build under one contract — space planning, selections and 3D renderings before demolition, then construction. One company accountable end to end.",tag:"Design-build"},
                  {n:"2",t:"Your own designer or architect",d:"Already engaged someone? We build faithfully to their drawings and finish schedule. Three completed projects with Dovetail Group on exactly this basis.",tag:"You bring the designer"},
                  {n:"3",t:"An introduction to one of ours",d:"Need design help but no relationship yet? We introduce you to a design firm we already work with, and they represent you — not us.",tag:"We introduce you"},
                ].map(o=>
                  <div key={o.n} style={{border:`1px solid ${C.sand}`,borderRadius:14,padding:"22px 24px",background:"#fff"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                      <div style={{width:28,height:28,borderRadius:"50%",background:C.green,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:13}}>{o.n}</div>
                      <span style={{background:C.greenMuted,color:C.green,fontWeight:700,fontSize:10.5,letterSpacing:".05em",padding:"3px 9px",borderRadius:50,textTransform:"uppercase"}}>{o.tag}</span>
                    </div>
                    <h4 style={{color:C.navy,fontWeight:700,fontSize:16,margin:"0 0 8px"}}>{o.t}</h4>
                    <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.7,margin:0}}>{o.d}</p>
                  </div>
                )}
              </div>
              <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,textAlign:"center",maxWidth:720,margin:"22px auto 0"}}>Most design-build companies offer exactly one of these — their own designer. If their aesthetic is not yours, your options are to compromise or start over. We keep the design decision and the construction decision separate, so you are never forced to accept one to get the other. Whichever route you take, you and your designer track the whole build in the same <a href="/client-portal" style={{color:C.green,fontWeight:700}}>project portal</a>. <a href="/working-with-your-designer" style={{color:C.green,fontWeight:700}}>How we work with outside designers →</a></p>
            </div>
          )}
          {["kitchen-remodeling","bathroom-remodeling","basement-finishing"].includes(slug)&&(
            <div style={{marginTop:36,padding:"22px 26px",background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0"}}>
              <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,margin:0}}>Already working with an interior designer or architect? We build to their drawings and finish schedules, and we have completed four projects with <a href="https://dovetailgroupindy.com/" target="_blank" rel="noopener noreferrer" style={{color:C.green,fontWeight:600}}>Dovetail Group</a> on exactly that basis. <a href="/working-with-your-designer" style={{color:C.green,fontWeight:700}}>See how we collaborate with design firms →</a></p>
            </div>
          )}
          {slug==="whole-home-renovation"&&(
            <div style={{marginTop:36,textAlign:"center"}}>
              <a href="/tools/renovation-sequence-planner" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"15px 30px",borderRadius:12,background:C.green,color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>Plan Your Renovation Sequence {I.arrow}</a>
              <div style={{marginTop:14}}><a href="/guide/renovation-sequencing-guide" style={{color:C.green,fontWeight:600,fontSize:14,textDecoration:"underline"}}>Read the Renovation Sequencing Guide — what order to remodel, and how to live through it →</a></div>
            </div>
          )}
          {slug==="kitchen-remodeling"&&(
            <div style={{marginTop:36,textAlign:"center"}}>
              <a href="/tools/kitchen-cost-calculator" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"15px 30px",borderRadius:12,background:C.green,color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>Try Our Free Kitchen Cost Calculator {I.arrow}</a>
              <div style={{marginTop:14}}><a href="/guide/kitchen-remodeling-cost-report-2026" style={{color:C.green,fontWeight:600,fontSize:14,textDecoration:"underline"}}>Read the 2026 Hamilton County Kitchen Cost Report →</a></div>
            </div>
          )}
          {slug==="basement-finishing"&&(
            <div style={{marginTop:36,textAlign:"center"}}>
              <a href="/tools/basement-cost-calculator" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"15px 30px",borderRadius:12,background:C.green,color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>Try Our Free Basement Cost Calculator {I.arrow}</a>
              <div style={{marginTop:14}}><a href="/guide/basement-finishing-cost-report-2026" style={{color:C.green,fontWeight:600,fontSize:14,textDecoration:"underline"}}>Read the 2026 Hamilton County Basement Cost Report →</a></div>
            </div>
          )}
        </div>
      </section>

      {(slug==="basement-finishing"||slug==="whole-home-renovation")&&(
        <PortalDemo service={slug==="basement-finishing"?"basement":"renovation"}/>
      )}

      {/* Projects */}
      <section id="service-projects" className="sec" style={{background:"#fff"}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Our Work</div>
            <h2 className="ttl">{data.service} Projects</h2>
          </div>
          {filteredProjects.length>0&&(
            <div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",marginBottom:28}}>
                {filteredProjects.map((p,i)=>
                  <button key={p.title} onClick={()=>{setActiveProject(i);setActiveImg(0);}} style={{padding:"8px 18px",borderRadius:50,border:`1px solid ${activeProject===i?C.green:C.sand}`,background:activeProject===i?C.greenMuted:"#fff",color:activeProject===i?C.green:C.gray,fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{p.title.replace(/remodel|project|build/gi,"").replace(/in\s\w+$/i,"").trim()}</button>
                )}
              </div>
              <div style={{position:"relative",borderRadius:16,overflow:"hidden",background:C.navyDark,maxWidth:700,margin:"0 auto"}}>
                <img src={filteredProjects[activeProject].images[activeImg].src} alt={filteredProjects[activeProject].images[activeImg].alt} style={{width:"100%",height:420,objectFit:"cover",display:"block"}}/>
                <div style={{position:"absolute",bottom:16,left:"50%",transform:"translateX(-50%)",display:"flex",gap:6}}>
                  {filteredProjects[activeProject].images.map((_,i)=>
                    <button key={i} onClick={()=>setActiveImg(i)} style={{width:activeImg===i?20:8,height:8,borderRadius:4,background:activeImg===i?"#fff":"rgba(255,255,255,.4)",border:"none",cursor:"pointer",transition:"all .3s"}}/>
                  )}
                </div>
              </div>
              <div style={{textAlign:"center",marginTop:20}}>
                <h3 className="display" style={{color:C.navy,fontSize:18}}>{filteredProjects[activeProject].title}</h3>
                <p style={{color:C.gray,fontSize:14,marginTop:6}}>{filteredProjects[activeProject].desc}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Service Areas */}
      {/* Near Me — service-area block (all services) */}
      {(()=>{
        const nearMe={
          "bathroom-remodeling":{prefix:"bathroom-remodeling",label:"Bathroom Remodeling",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "kitchen-remodeling":{prefix:"kitchen-remodeling",label:"Kitchen Remodeling",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "basement-finishing":{prefix:"basement-finishing",label:"Basement Finishing",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "flooring-services":{prefix:"flooring-services",label:"Flooring",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "painting-services":{prefix:"painting-services",label:"Painting",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "decks-outdoor-living":{prefix:"deck-builder",label:"Deck & Outdoor Living",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
          "insurance-restoration":{prefix:"insurance-restoration",label:"Insurance Restoration",cities:["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"]},
        };
        const nm=nearMe[slug];
        if(!nm)return null;
        return(
          <section className="sec" style={{background:C.navyDark}}>
            <div className="sec-in" style={{maxWidth:900}}>
              <div style={{textAlign:"center",marginBottom:28}}>
                <div className="lab" style={{color:C.green}}>{nm.label} Near You</div>
                <h2 className="ttl ttl-w">Looking for {nm.label} Near You in Hamilton County?</h2>
                <p style={{color:"rgba(255,255,255,.55)",fontSize:16,lineHeight:1.8,maxWidth:680,margin:"14px auto 0"}}>HomeStar Services & Contracting is based right here in Fishers, Indiana — in the heart of Hamilton County. Unlike the big Central Indiana and Indianapolis-based firms, we're your genuinely local {nm.label.toLowerCase()} contractor. When you search "{nm.label.toLowerCase()} near me," you want a team that knows your community, pulls your local permits, and is just minutes away. Choose your city:</p>
              </div>
              <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:12}}>
                {nm.cities.map(c=>
                  <a key={c} href={`/${nm.prefix}-${c.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"12px 22px",borderRadius:50,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.15)",color:"#fff",fontWeight:600,fontSize:14,textDecoration:"none",transition:"all .3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.background="rgba(92,184,50,.15)"}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.15)";e.currentTarget.style.background="rgba(255,255,255,.06)"}}>
                    {nm.label} in {c}, IN
                  </a>
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Service Areas */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:36}}>
            <div className="lab">Where We Work</div>
            <h2 className="ttl">{data.service} Across Hamilton County</h2>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:12}}>
            {data.cities.map(c=>
              <a key={c} href={`/home-remodeling-${c.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"12px 22px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:14,textDecoration:"none",transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.navy}}>
                {c}, IN
              </a>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:720}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">{data.service} FAQ</h2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {data.faq.map((f,i)=>
              <div key={i} style={{borderRadius:12,border:`1px solid ${C.sand}`,overflow:"hidden",background:C.cream}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?300:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA + Lead Form */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:48}}>
            <div>
              <div className="lab">Get Started</div>
              <h2 className="ttl ttl-w">Ready to Remodel Your Bathroom?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:28}}>Request a free, no-obligation estimate. We'll visit your home, discuss your vision, and provide a detailed quote with transparent pricing.</p>
              <div style={{display:"flex",flexDirection:"column",gap:18}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.phone}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>(317) 279-4798</div></div>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.mail}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>eric@thehomestarservice.com</div></div>
              </div>
              <div style={{marginTop:28}}>
                <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Back to main site</a>
              </div>
            </div>
            <div id="service-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      {/* Link to Guide */}
      {(()=>{
        const guideMap={"bathroom-remodeling":"bathroom-remodeling-hamilton-county","basement-finishing":"basement-finishing-hamilton-county","kitchen-remodeling":"kitchen-remodeling-hamilton-county","decks-outdoor-living":"outdoor-living-hamilton-county","insurance-restoration":"insurance-restoration-hamilton-county"};
        const guideSlug=guideMap[slug];
        if(!guideSlug)return null;
        return(
          <section className="sec" style={{background:"#fff"}}>
            <div className="sec-in" style={{textAlign:"center"}}>
              <a href={`/guide/${guideSlug}`} style={{display:"inline-flex",alignItems:"center",gap:10,padding:"16px 32px",borderRadius:12,background:C.cream,border:`1px solid ${C.sand}`,color:C.navy,fontWeight:700,fontSize:15,textDecoration:"none",transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.navy}}>
                📖 Read Our Complete {data.service} Guide {I.arrow}
              </a>
            </div>
          </section>
        );
      })()}

      {/* Insurance Restoration Cross-Link (for bathroom, kitchen, basement) */}
      {["bathroom-remodeling","kitchen-remodeling","basement-finishing"].includes(slug)&&(
        <section className="sec" style={{background:`linear-gradient(135deg,${C.navyDark},${C.navy})`}}>
          <div className="sec-in" style={{maxWidth:800,textAlign:"center"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(214,106,106,.15)",borderRadius:50,padding:"7px 16px",marginBottom:16}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:"#D46A6A"}}/>
              <span style={{color:"#D46A6A",fontWeight:700,fontSize:12,letterSpacing:".06em"}}>INSURANCE RESTORATION</span>
            </div>
            <h3 className="display" style={{color:"#fff",fontSize:22,marginBottom:12}}>Had Water or Fire Damage?</h3>
            <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.7,marginBottom:24,maxWidth:600,margin:"0 auto 24px"}}>We work directly with your insurance adjuster as your advocate — providing detailed damage assessments, meticulous documentation, and certified rebuilds that make your {slug==="bathroom-remodeling"?"bathroom":slug==="kitchen-remodeling"?"kitchen":"basement"} better than before.</p>
            <a href="/insurance-restoration" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"14px 28px",borderRadius:10,background:"#D46A6A",color:"#fff",fontWeight:700,fontSize:14,textDecoration:"none",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,.2)"}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
              Learn About Insurance Restoration {I.arrow}
            </a>
          </div>
        </section>
      )}

      <ServiceCityLinks currentService={data.service}/>

      <Footer isCity/>
    </div>
  );
}

/* ─── Service-City Pages (42 unique pages) ────────── */
const SERVICE_SLUG_MAP = {
  "bathroom-remodeling":"bathroom-remodeling",
  "basement-finishing":"basement-finishing",
  "kitchen-remodeling":"kitchen-remodeling",
  "flooring-services":"flooring-services",
  "painting-services":"painting-services",
  "deck-builder":"decks-outdoor-living",
  "insurance-restoration":"insurance-restoration",
};

const SVC_CITY_TPL = {
  "bathroom-remodeling":{
    adj:"Expert",badge:"SCHLUTER PRO CERTIFIED",schemaType:"BathroomRemodeler",
    intro:(c,n)=>`Looking for expert bathroom remodeling in ${c}, Indiana? HomeStar Services & Contracting is the Schluter Pro Certified bathroom renovation specialist trusted by homeowners in ${n.slice(0,3).join(", ")} and throughout ${c}. From walk-in showers and custom tile to complete spa-level transformations, we build bathrooms in ${c} that are 100% waterproof — backed by a 25-year manufacturer's warranty that most contractors simply can't offer.`,
    whyUs:(c,pCount)=>pCount>0?`We've already completed multiple bathroom remodeling projects in the ${c} area, each built on the complete Schluter waterproofing system — Ditra for floors, Kerdi for walls, and Schluter shower pans. Every ${c} bathroom project includes licensed plumbers for all water supply and drainage, licensed electricians for lighting and ventilation, and our 1-year workmanship warranty.`:`Our team has completed bathroom renovations throughout Hamilton County and brings the same Schluter Pro Certified craftsmanship to every ${c} project. All plumbing by licensed plumbers, all electrical by licensed electricians, with our 1-year workmanship warranty on every job.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in a bathroom remodel:`,
  },
  "basement-finishing":{
    adj:"Professional",badge:"COMPLETE TURNKEY BUILDS",schemaType:"GeneralContractor",
    intro:(c,n)=>`Ready to unlock the full potential of your ${c} home? HomeStar Services & Contracting transforms unfinished basements across ${c} — from ${n.slice(0,3).join(", ")} and beyond — into the most-used rooms in the house. Family entertainment areas, guest suites, home offices, kids' playrooms, and home gyms — we handle the entire build from framing to final walkthrough, all with licensed tradespeople.`,
    whyUs:(c,pCount)=>pCount>0?`We've already completed basement finishing projects in the ${c} area that demonstrate our ability to deliver quality results on smart budgets. Every basement we finish includes proper moisture management, licensed electricians for all wiring and panels, and our 1-year workmanship warranty. If your ${c} home has an unfinished basement, you're sitting on untapped square footage and serious resale value.`:`Our basement finishing work across Hamilton County showcases the quality we bring to every project. We address moisture upfront with proper vapor barriers and drainage, use licensed electricians and plumbers for all rough-in work, and back everything with our 1-year workmanship warranty. ${c} homes with finished basements consistently outperform in resale.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in a basement finish:`,
  },
  "kitchen-remodeling":{
    adj:"Quality",badge:"LICENSED CONTRACTORS",schemaType:"GeneralContractor",
    intro:(c,n)=>`The kitchen is the heart of your ${c} home — and it deserves a remodeling team that treats it that way. HomeStar Services & Contracting brings thoughtful design, quality materials, and licensed craftsmanship to kitchen renovations across ${c}, from ${n.slice(0,3).join(", ")} to every neighborhood in between. Whether you're updating countertops and cabinets or gutting the entire space, we build kitchens that balance function and beauty.`,
    whyUs:(c,pCount)=>`Every kitchen remodel in ${c} involves gas lines, water supply, drainage, and electrical circuits — work that should only be done by licensed professionals. At HomeStar, all plumbing is handled by licensed plumbers and all electrical by licensed electricians. We provide 3D design renderings so you see your new ${c} kitchen before construction begins, and every project comes with our 1-year workmanship warranty.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in a kitchen remodel:`,
  },
  "flooring-services":{
    adj:"Professional",badge:"PRECISION INSTALLATION",schemaType:"GeneralContractor",
    intro:(c,n)=>`New flooring transforms the entire feel of your ${c} home. HomeStar Services & Contracting installs hardwood, luxury vinyl plank, tile, and carpet for homeowners across ${c} — from ${n.slice(0,3).join(", ")} to every corner of the community. We help you choose the right material for each room based on traffic, moisture, pets, kids, and style, then install it with the precision that ensures it looks great and lasts for years.`,
    whyUs:(c,pCount)=>`Flooring installation in ${c} is only as good as the prep work beneath it. Our team ensures proper subfloor preparation, material acclimation, tight seams, and clean transitions between rooms. We handle everything — old flooring removal, subfloor repair, installation, trim work, and cleanup. One contractor, one seamless project, backed by our 1-year workmanship warranty.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in new flooring:`,
  },
  "painting-services":{
    adj:"Professional",badge:"EXPERT PREP & FINISH",schemaType:"Painter",
    intro:(c,n)=>`A professional paint job does more than change a color — it transforms your ${c} home. HomeStar Services & Contracting delivers clean edges, smooth finishes, and expert prep work for homeowners across ${c}, from ${n.slice(0,3).join(", ")} and throughout the area. The difference between a good paint job and a great one is all in the preparation — and that's where we invest the time that shows in the results.`,
    whyUs:(c,pCount)=>`Every painting project in ${c} starts with thorough surface preparation — filling holes, sanding, priming, caulking, and careful masking. We use premium paints from Sherwin-Williams and Benjamin Moore, selected for durability and color accuracy. Interior and exterior, single rooms to whole homes — backed by our 1-year workmanship warranty.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in professional painting:`,
  },
  "decks-outdoor-living":{
    adj:"Custom",badge:"BUILT FOR INDIANA WEATHER",schemaType:"GeneralContractor",
    intro:(c,n)=>`Your ${c} backyard should be an extension of your home. HomeStar Services & Contracting designs and builds custom decks, covered pavilions, stamped concrete patios, and outdoor living spaces for homeowners across ${c} — from ${n.slice(0,3).join(", ")} and throughout the community. We build with materials and methods specifically suited for Indiana's four-season climate.`,
    whyUs:(c,pCount)=>pCount>0?`We've already completed outdoor living projects in the ${c} area — from composite deck builds to custom pavilions with stone columns and covered bar areas. Every exterior project is built with proper footings, weather-resistant hardware, and materials chosen to handle Indiana's freeze-thaw cycles, humidity, and heavy rains. Licensed electricians handle all landscape lighting and outdoor outlets.`:`Our outdoor living projects across Hamilton County showcase the quality we bring to every deck, patio, and pavilion we build. From composite decking to stamped concrete to covered structures, we select materials and construction methods that stand up to Indiana weather year after year. Licensed electricians handle all outdoor electrical work.`,
    costIntro:(c)=>`Here's what ${c} homeowners typically invest in outdoor living:`,
  },
  "insurance-restoration":{
    adj:"Emergency",badge:"INSURANCE ADJUSTER ADVOCACY",schemaType:"GeneralContractor",
    intro:(c,n)=>`When water damage, fire, or storm damage strikes your ${c} home, you need more than a repair crew — you need an advocate. HomeStar Services & Contracting works directly with your insurance adjuster, providing meticulous damage assessments and detailed scopes of work that ensure your claim is fully covered. We serve homeowners in ${n.slice(0,3).join(", ")} and all of ${c} with Schluter Pro Certified rebuilds and licensed tradespeople. Your adjuster gets the documentation they need. Your home gets the restoration it deserves.`,
    whyUs:(c,pCount)=>`Most contractors show up, give a number, and wait for the check. We show up with moisture meters, cameras, and a detailed eye for damage your adjuster might miss. We attend the adjuster inspection with you, walk every affected area together, and present a comprehensive scope of work that captures the full extent of the damage — including hidden moisture behind walls, compromised subfloors, and affected adjacent areas. When we rebuild a water-damaged bathroom in ${c}, we install the complete Schluter waterproofing system that your home never had before. All plumbing by licensed plumbers, all electrical by licensed electricians. Your restored home isn't just repaired — it's upgraded.`,
    costIntro:(c)=>`Insurance restoration costs in ${c} are typically covered by your homeowner's policy. Here are typical project ranges:`,
  },
};

const BASEMENT_CITY_CONTEXT = {
  "Fishers":"Fishers is one of the fastest-growing communities in Indiana, and many homes built in the last 20-30 years have full, unfinished basements with the ceiling height and egress potential ideal for finishing. Growing Fishers families most often finish their basements for entertainment areas, kids' play and teen hangout spaces, home gyms, and guest suites. Most Fishers basement projects land in our Premium tier ($65,000–$95,000), often with a full bathroom added.",
  "Carmel":"Carmel consistently ranks among the best places to live in America, and its larger luxury homes lend themselves to higher-end basement builds. Carmel homeowners frequently invest in our Premium and Luxury Custom tiers — full custom bars, home theaters, wine areas, golf simulators, and designer finishes throughout. A finished basement in a Carmel home is often the feature that sets it apart at resale in this competitive market.",
  "Westfield":"Westfield is booming, with new neighborhoods like Chatham Hills and Bridgewater driving demand for premium basement finishes. Our Westfield Masterpiece project (~$150,000) — a full custom build with a bar, kegerator, theater, gym, and a 14-foot red oak mantle — is a showcase of what's possible in a Westfield lower level. Westfield families value spaces built for entertaining and multi-generational living.",
  "Noblesville":"Noblesville blends established neighborhoods with new construction, and its homes offer excellent basement-finishing potential. Noblesville homeowners typically finish basements for family rooms, home offices, guest suites, and dedicated hobby or workout spaces. Most Noblesville projects fall in our Essential to Premium range ($45,000–$95,000).",
  "Zionsville":"Zionsville's upscale homes and strong property values make basement finishing a smart investment. Zionsville homeowners lean toward Premium and Luxury Custom builds — guest suites, home theaters, wet bars, and refined entertainment spaces. A finished basement adds significant livable square footage to these already-desirable homes.",
  "Geist":"Geist-area homes, many on or near the reservoir, are prime candidates for premium basement finishes that take advantage of walkout levels and lake views. Geist homeowners frequently invest in entertainment-focused builds — bars, theaters, and lounge spaces — in our Premium and Luxury Custom tiers.",
  "Fortville":"Fortville's mix of established and newer homes offers great basement-finishing potential at strong value. Fortville homeowners typically finish basements for family living space, home offices, and recreation areas in our Essential to Premium range ($45,000–$95,000).",
  "McCordsville":"McCordsville is one of the area's fastest-growing communities, with many newer homes featuring full basements ready to finish. McCordsville families most often add entertainment areas, guest suites, and home gyms, with most projects landing in our Essential to Premium tiers.",
  "Pendleton":"Pendleton homeowners enjoy the space and value of the area, and finishing a basement is a smart way to add functional square footage. Pendleton basement projects most often fall in our Essential to Premium range, finished for family rooms, offices, and recreation spaces.",
};

const CITY_SVC_CONTENT = {
  "deck-builder-Fishers":{
    quick:"Decks and patios in Fishers, Indiana typically run $10,000 to $40,000 depending on size, material and features. HomeStar is based in Fishers and has built both a composite deck and a stamped concrete patio here, with licensed trades on every job and a 1-year workmanship warranty.",
    body:["Fishers is where HomeStar is based, which is the plain reason most of our outdoor work has happened here. The housing stock east of Allisonville Road and out toward Geist is the kind that came with a builder deck twenty years ago: pressure-treated, undersized for the way people actually use a back yard now, and at the stage where the boards cup and the railing moves when you lean on it.","The composite deck we built in Fishers is the direct answer to that. White railing, dual staircases and a layout sized for a table and a seating area at the same time rather than one or the other, in low-maintenance composite that does not need sanding and staining every spring. Our stamped concrete patio in Fishers took the other route — decorative patterning with clean borders, at grade, for a yard where a raised structure was never the point.","Which of the two is right is mostly decided by your grade and your door height, not by taste, and that is a conversation to have standing in the yard. Every estimate is walked in person. All electrical for outdoor lighting and receptacles is run by our licensed electricians, and the work carries our 1-year workmanship warranty."],
  },
  "deck-builder-Noblesville":{
    quick:"Decks and patios in Noblesville, Indiana typically run $10,000 to $40,000 depending on size, material and features. HomeStar has built a stamped concrete patio in Noblesville and works across the city from Morse Reservoir down to the Finch Creek side, with a 1-year workmanship warranty on every job.",
    body:["Noblesville is the town where HomeStar has completed the most work overall, and its back yards vary more than anywhere else we build. The established streets near the downtown square sit on mature, level lots. The newer developments out past Finch Creek and Prairie Lakes are still settling, and the ground conditions there decide what can be built before any design conversation starts.","Our stamped concrete patio in Noblesville is the example we point people to: a decorative finish with clean edges, laid at grade to extend the living space straight out of the house rather than raising it onto a structure. On a level lot that is usually both the better result and the lower-maintenance one, because there is no railing to re-stain and no framing underneath to inspect.","On a lot with a drop, a deck is the honest answer instead, and we will say so. The estimate is walked in person before anything is quoted, which on outdoor work matters more than it does inside — drainage, grade and where water goes in a hard spring are not things you can assess from a photograph."],
  },
  "deck-builder-Fortville":{
    quick:"Decks, patios and outdoor structures in Fortville, Indiana typically run $10,000 to $40,000 depending on size, material and features. HomeStar built the pavilion and patio in Fortville shown in our portfolio, with licensed trades on every job and a 1-year workmanship warranty.",
    body:["Fortville sits far enough out that lots are generally larger than they are in Fishers or Carmel, and the briefs we get here reflect that. There is usually room for a structure rather than just a surface, and the question is less about squeezing a deck onto a small yard than about what the space should be used for across a whole year.","The Fortville pavilion is the clearest example of that in our portfolio. A covered structure with stained wood beams, a stone column bar area and seating built in underneath — designed to be used in October and April, not only in July. A covered build is a different job from an open deck: it carries roof load, it needs footings sized for that load, and the electrical for lighting and outlets has to be planned before the posts go up rather than added afterwards.","That electrical is run by our licensed electricians, like every other job we take. Every estimate is walked in person, and the work carries our 1-year workmanship warranty."],
  },
  "bathroom-remodeling-Fishers":{
    quick:"Bathroom remodeling in Fishers, Indiana typically costs $15,000 to $50,000+, with most homeowners investing $20,000 to $35,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler based right in Fishers, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty. Ten of the bathroom projects in our portfolio are in Fishers, including a full gut rebuilt around a walk-in shower, a wet room, a white oak primary bath and three bathrooms in one Geist home.",
    meta:"Bathroom remodeling in Fishers, IN by a Fishers-based, Schluter Pro Certified remodeler. See the Fishers bathrooms we have built. Free estimates.",
    body:["HomeStar is a bathroom remodeling contractor based in Fishers, and more of the bathrooms in our portfolio are here than in any other town we serve: ten projects, from a single primary bath to three bathrooms in one Geist home. The photos and write-ups below are all from those Fishers jobs.","One of them shows what we often find when we open up an original builder bath here. In our white oak primary bath (the master bath, as most people still call it), every surface was still the one the house came with: a corner whirlpool tub in a tiled deck under the window, taking the best light and a big share of the floor; a framed shower enclosure with obscure glass in the corner; a long dark vanity under a one-piece cultured-marble top with a single builder mirror; and beige ceramic tile across the floor, the tub deck and the wainscot. The vaulted ceiling and the wide window were good bones working against finishes that had not aged with them.","The first real decision is whether the layout stays. In the white oak primary bath it did: the vanity, the tub and the shower kept their places, and the budget went into what you see and touch. In the full gut bath it did not, because the shower was moving, so the room went back to the studs and the waterproofing started from nothing. In the Geist three-bathroom project we moved the master's entry door and reconfigured the linen closet to make room for the large shower the homeowners wanted. Which of those your bathroom needs is something we settle standing in the room, because every estimate is walked in person."],
    hero:{
      eyebrow:"Based in Fishers · Schluter Pro Certified",
      sub:"Ten bathroom projects in Fishers, from a full gut rebuilt around a walk-in shower to three bathrooms in one Geist home. Here is what they look like.",
      stats:[{n:"5.0★",l:"Google Rating"},{n:"10",l:"Fishers Bathroom Projects"},{n:"25-Year",l:"Schluter Warranty"}],
      slides:[
        {src:"/images/geist-three-bath-1.jpg",pos:"center 62%",slug:"three-bathroom-remodel-geist",label:"Three Bathrooms in One Geist Home",alt:"Primary bathroom with navy crackle-glaze picket tile and freestanding soaking tub Geist Fishers IN"},
        {src:"/images/white-oak-primary-bath-fishers-2.jpg",pos:"center 80%",slug:"white-oak-primary-bath-fishers",label:"The Builder's Original Master Bath, Same Footprint",alt:"Primary bathroom with freestanding soaking tub and frameless glass shower Fishers Indiana"},
        {src:"/images/modern-farmhouse-3.jpg",pos:"center 50%",slug:"modern-farmhouse-bathroom-fishers",label:"Modern Farmhouse, Built Properly Underneath",alt:"Modern farmhouse bathroom with freestanding tub, glass shower and wood-tone double vanity Fishers IN"},
        {src:"/images/fishers-wetroom-3.jpg",pos:"center 50%",slug:"wet-room-bathroom-fishers",label:"A Tub Out, a Wet Room In",alt:"Champagne bronze faucet, oval mirrors and stacked vertical tile in a Fishers wet room bathroom"},
        {src:"/images/fishers-full-gut-walk-in-1.jpg",pos:"center 70%",slug:"fishers-full-gut-walk-in",label:"Full Gut, Rebuilt Around a Walk-in Shower",alt:"Full gut bathroom remodel with walk-in shower and dark stained double vanity Fishers Indiana"},
      ],
    },
    video:{id:"2gHi1dCsuUk",title:"Three-Bathroom Remodel in Geist, Fishers IN | Master Bath + Two Kids' Baths Tour",desc:"Tour a complete whole-home bathroom remodel near Geist in Fishers, Indiana — master bathroom with navy crackle-glaze picket tile, freestanding soaker tub, and reconfigured layout, plus two children's bathroom remodels with coordinated finishes. By HomeStar Services & Contracting.",date:"2026-06-28",heading:"Walk Through a Fishers Bathroom Remodel",note:"The master and both children's bathrooms from our Geist three-bathroom project, start to finish."},
    testimonial:{id:"k6XhQcUEHh0",title:"HomeStar Client Testimonial — Three-Bathroom Remodel in Geist, Fishers IN",desc:"A HomeStar Services & Contracting client shares her experience with a whole-home, three-bathroom remodel near Geist in Fishers, Indiana — from the master bath to the two children's bathrooms.",date:"2026-06-29",who:"The homeowner from our Geist three-bathroom project"},
    reviews:[
      {name:"Katelyn M.",slug:"fishers-full-gut-walk-in",job:"Full gut walk-in shower bath, Fishers",text:"Homestar redid our primary bathroom and we are so happy with the outcome. They collaborated with me on different layouts and showed them in renderings which was so helpful. They finished the project quickly and the tile work is so well done! We will be using them again for other projects."},
      {name:"Wendy S.",slug:"white-oak-primary-bath-fishers",job:"White oak primary bath, Fishers",text:"Homestar hit a home run with my bathroom remodel! I love how it turned out! The experience was wonderful. The team was professional and skilled. My project was delivered on time and on budget. Every detail was taken care of to my satisfaction. Highly recommend Homestar! Thank you!!❤️"},
    ],
    jobsTitle:"Fishers Bathrooms, Room by Room",
    jobs:[
      {slug:"fishers-full-gut-walk-in",h:"Full Gut, Rebuilt Around a Walk-in Shower",p:"The shower was moving, so the room went back to the studs. Every wall in the wet area is Schluter Kerdi-Board, bonded and sealed at the seams and fasteners before a tile went on, and a half wall keeps the glass short so the room stays open. Hexagon marble mosaic on the shower floor for grip, a dark stained vanity on furniture legs under a marble top, champagne bronze faucets and two octagonal mirrors."},
      {slug:"white-oak-primary-bath-fishers",h:"The Builder's Original Master Bath, Same Footprint",p:"The corner whirlpool and its tiled deck came out, and a freestanding soaker went back into the same window bay on a wall-mounted filler. The framed obscure-glass enclosure became clear frameless glass with a full-width bench and two niches. The dark vanity and cultured-marble top became white oak and quartz, and beige ceramic became large-format porcelain up to a tiled wainscot under the vaulted ceiling."},
      {slug:"wet-room-bathroom-fishers",h:"A Tub Out, a Wet Room In",p:"These homeowners kept their existing vanity and put the budget into the shower. The tub came out and the space opened into a full wet room: stacked vertical tile from floor to ceiling, including the shower ceiling, floor-to-ceiling frameless glass, a penny mosaic floor, a Delta raincan dual showerhead system and a heated vent fan inside the shower, all in champagne bronze trim."},
      {slug:"three-bathroom-remodel-geist",h:"Three Bathrooms in One Geist Home",p:"The master bathroom and both children's bathrooms, run as one project. In the master bath we moved the entry door and reconfigured the linen closet to fit a large shower, then added navy crackle-glaze picket tile, a freestanding soaker, heated floors and herringbone floor tile. The two kids' baths got warm wood-tone vanities and coordinated finishes. There is a video tour and a client testimonial on the project page."},
      {slug:"marble-master-bathroom-fishers",h:"Builder-Basic to Carrara Marble",p:"A Carrara marble subway surround with a marble floor, and a mosaic flower-pattern accent used in the niche and again on the shower floor to tie the room together. Frameless glass keeps the stone in view, with a rainfall head and handheld, a double vanity under marble tops, and warm neutral floor tile to balance the cool marble."},
      {slug:"double-shower-fishers",h:"A Double Shower Built for Two",p:"An outdated single shower and a cramped layout, reconfigured around a large double shower with custom tile and a frameless glass enclosure. New lines run for the dual showerheads, and the whole shower sits on the complete Schluter system."},
      {slug:"spa-retreat-bathroom-fishers",img:{src:"/images/fishers-spa-retreat-2.jpg",alt:"Double vanity with gold oval mirrors and brushed gold faucets spa retreat bathroom Fishers IN"},h:"A Builder-Grade Bath Turned Spa Retreat",p:"A freestanding soaking tub, a walk-in shower in custom tile and an updated vanity, with dimmable lighting and a properly sized exhaust fan. Every tiled surface is on Schluter waterproofing."},
      {slug:"modern-farmhouse-bathroom-fishers",h:"Modern Farmhouse, Built Properly Underneath",p:"Shiplap accent walls, a warm wood-tone vanity and classic black fixtures. The farmhouse look is on the surface; behind it, every tiled surface sits on the complete Schluter system."},
      {slug:"kids-bathroom-fishers",h:"A Teenager's Bathroom, Designed With Them",p:"Designed with the teenager's input: durable materials that stand up to daily use, a design with some personality, modern fixtures and updated lighting, and Schluter waterproofing on every tiled surface so it outlasts the teenage years."},
    ],
    faq:[
      {q:"Do you do tub-to-shower conversions in Fishers?",a:"Yes. In our Fishers wet room the existing tub came out and the space opened into a full walk-in wet room, with floor-to-ceiling tile, frameless glass and a dual showerhead system. Moving from a tub to a shower usually means new drain and valve locations, so it is a plumbing job before it is a tile job, and every shower we build sits on the complete Schluter waterproofing system."},
      {q:"Can I keep my existing vanity?",a:"Yes. The Fishers homeowners behind our wet room kept their vanity and put the money into the shower: floor-to-ceiling tile, frameless glass and a dual showerhead system. We will tell you honestly whether your vanity is worth keeping when we walk the room."},
      {q:"Can you remodel more than one bathroom at a time?",a:"Yes. Our Geist three-bathroom project in Fishers covered the master and both children's bathrooms as one project, with the Schluter waterproofing system installed across all three."},
      {q:"Will you come out and see my Fishers bathroom before you quote it?",a:"Yes. HomeStar is based in Fishers, and every estimate is walked in person. Whether the layout can stay, whether the shower can move and what is behind the tile are things we settle standing in the room, not from a photo."},
    ],
  },
  "bathroom-remodeling-Carmel":{
    quick:"Bathroom remodeling in Carmel, Indiana typically costs $18,000 to $60,000+, with most homeowners investing $25,000 to $45,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler serving Carmel, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty. In Carmel we have rebuilt a primary suite designed by Dovetail Group, a bathroom in bold green tile, a twenty-year-old basement bath, and a bathroom where a Jacuzzi tub became a double shower.",
    meta:"Bathroom remodeling in Carmel, IN by a Schluter Pro Certified remodeler. See our Carmel bathrooms, from a designer primary suite to a basement bath.",
    body:["HomeStar is based in Fishers, a short drive from every Carmel job on this page, and each of them started from a different place: a primary suite reworked to a designer's brief, a homeowner who wanted a bathroom unlike anything else on the street, a basement bath that had simply worn out, and a bathroom built around a Jacuzzi tub that its owners traded for a double shower.","The primary suite, master bath and bedroom together, was one part of a five-room project for a single Carmel family. Everything in the bath came out except the vanity and its granite top, which were masked off, kept and spray-finished in place. We framed a new shower threshold, two niches and the supports for a floating bench, wrapped the shower in a full Schluter membrane and pan, and then set about 95 square feet of flagstone-pattern porcelain up the walls and split-face travertine ledgestone across the vanity wall. LED tape under the bench, on its own dimmer, lights it from beneath.","The basement bath had been in place for twenty years when its owners decided to surprise their kids, home from college for the summer, with a new one. The old tub and its shower curtain came out and a glass shower with brushed gold accents went in, with a marble-look polished porcelain floor, a dark vanity under a quartz top, and Schluter waterproofing throughout, which matters more below grade, not less. Which of these starting points your bathroom is closest to is easier to judge in the room than from a photo, which is why Eric or Robb walks every estimate."],
    hero:{
      eyebrow:"Carmel Bathrooms · Schluter Pro Certified",
      sub:"From a primary suite designed by Dovetail Group to a Jacuzzi tub turned into a double shower. These are the Carmel bathrooms we have built.",
      stats:[{n:"5.0★",l:"Google Rating"},{n:"25-Year",l:"Schluter Warranty"},{n:"1-Year",l:"Workmanship Warranty"}],
      slides:[
        {src:"/images/bathroom-green-tile-3.jpg",pos:"center 58%",slug:"green-tile-bathroom-carmel",label:"A Full Gut in Bold Green Tile",alt:"Green tile bathroom with glass shower, freestanding tub and wood vanity Carmel Indiana"},
        {src:"/images/primary-suite-remodel-carmel-3.jpg",pos:"center 45%",slug:"primary-suite-remodel-carmel",label:"A Designer Primary Suite, the Bench Lit From Beneath",alt:"Floating shower bench lit from beneath above a pebble mosaic floor Carmel IN"},
        {src:"/images/carmel-basement-bath-1.jpg",pos:"center 55%",slug:"basement-bathroom-carmel",label:"A 20-Year-Old Basement Bath, Rebuilt",alt:"Basement bathroom with glass shower, brushed gold accents and dark vanity Carmel Indiana"},
        {src:"/images/carmel-double-shower-2.jpg",pos:"center 45%",slug:"double-shower-carmel",label:"A Jacuzzi Tub Out, a Double Shower In",alt:"Double vanity with LED backlit mirror and matte black faucets Carmel IN"},
      ],
    },
    video:{id:"OauuZVYCbYY",vertical:true,title:"Luxurious Bathroom Remodel in Carmel, IN | Jupiter Green Tile, Freestanding Tub | HomeStar Services",desc:"A short walkthrough of a Carmel, Indiana bathroom remodel in bold green tile with a freestanding tub, by HomeStar Services & Contracting.",date:"2026-03-08",heading:"See the Green Tile Bath in Motion",note:"A half-minute walkthrough of the green tile bathroom from this page."},
    jobsTitle:"Carmel Bathrooms, Room by Room",
    jobsCols:2,
    jobs:[
      {slug:"primary-suite-remodel-carmel",ba:1,h:"A Designer Primary Suite, Taken Back to the Framing",p:"Built to Dovetail Group's design. In the master bath, under the tile, the shower was framed with a new threshold, two niches and the supports for a floating bench, then wrapped in a full Schluter membrane and pan. On top of that: flagstone-pattern porcelain walls, the bench lit from beneath, a fixed head and a handheld on a slide bar, split-face travertine across the vanity wall, and the original vanity kept and refinished in place. Next door, the bedroom gained a fireplace."},
      {slug:"green-tile-bathroom-carmel",h:"A Full Gut in Bold Green Tile",p:"The homeowner wanted a bathroom unlike anything else on the street. The old room, standard white tile and a worn vanity, came out entirely, and the complete Schluter system went in, Ditra on the floor and Kerdi on the walls, before the green tile that became the signature of the space. A custom vanity with a stone countertop was designed around the green palette."},
      {slug:"basement-bathroom-carmel",h:"A 20-Year-Old Basement Bath, Rebuilt",p:"Twenty years old and overdue. The old tub and its shower curtain came out, and a glass shower with brushed gold accents went in beside a dark vanity under a quartz top and a round mirror with soft lighting, all on a marble-look polished porcelain floor. Schluter waterproofing went in throughout."},
      {slug:"double-shower-carmel",img:{src:"/images/carmel-double-shower-3.jpg",alt:"Walk-in tile shower with rain head and window double shower bathroom Carmel IN"},h:"A Jacuzzi Tub Out, a Double Shower In",p:"The Jacuzzi tub came out and a double walk-in shower went in, in custom tile over a hexagonal tile floor, with a modern vanity beneath an LED mirror and premium fixtures throughout."},
    ],
    faq:[
      {q:"Can I keep my existing vanity?",a:"Often, yes. In our Carmel primary suite the vanity and its granite top were masked off through demolition and spray-finished in place in Sherwin-Williams Anonymous, while the shower, the floor and the vanity wall around them were rebuilt. Whether yours can stay depends on the cabinet box and the top, and it is one of the first things we look at."},
      {q:"Do you work with interior designers in Carmel?",a:"Yes. Our Carmel primary suite was built to Dovetail Group's design. Dovetail's trades supplied and installed the pebble mosaic, the quartz bench top, the frameless glass and the mirror, on top of our framing and Schluter waterproofing."},
      {q:"Do you remodel basement bathrooms in Carmel?",a:"Yes. The Carmel basement bath on this page was twenty years old. Below grade, moisture is the thing to design around, so the Schluter waterproofing system went in throughout, before the new floor, the glass shower and the vanity."},
      {q:"Do you do tub-to-shower conversions in Carmel?",a:"Yes. In one Carmel bathroom a Jacuzzi tub came out and a double walk-in shower went in, and in a Carmel basement bath an old tub and shower curtain gave way to a glass shower. A tub's drain and valve sit in different places from a shower's, so a conversion starts with the plumbing rough-in, well before the tile is chosen."},
      {q:"Will you come out and see my Carmel bathroom before you quote it?",a:"Yes, and the estimate is free. Carmel is a short drive from our base in Fishers, and Eric or Robb walks every estimate in person, because the layout, the condition of what is behind the tile and whether anything can be kept only show up on site."},
    ],
  },
  "bathroom-remodeling-Westfield":{
    quick:"Bathroom remodeling in Westfield, Indiana typically costs $16,000 to $55,000+, with most homeowners investing $22,000 to $40,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler serving Westfield, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty.",
    body:["Westfield is booming, with premier developments like Chatham Hills, Bridgewater, and Viking Meadows driving demand for high-quality home renovations. Many Westfield homes are newer builds, which means bathroom remodels here are often about elevating builder-grade spaces into custom, spa-level retreats — larger tile showers, freestanding tubs, upgraded vanities, and modern finishes.","Westfield families value spaces built for comfort and longevity, and they want a contractor whose work matches the quality of their growing neighborhoods. That's exactly what our Schluter Pro Certification delivers: bathrooms that are 100% waterproof and backed by a 25-year manufacturer's warranty — protection most contractors in the area simply can't offer.","Every Westfield bathroom is built by our in-house team of licensed plumbers, licensed electricians, and Schluter Pro Certified tile installers, with a 1-year workmanship warranty on top of the Schluter waterproofing warranty. You work directly with owners Eric and Robb from design through final walkthrough."],
  },
  "bathroom-remodeling-Noblesville":{
    quick:"Bathroom remodeling in Noblesville, Indiana typically costs $15,000 to $50,000+, with most homeowners investing $20,000 to $35,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler serving Noblesville, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty.",
    body:["Noblesville blends historic charm with rapid new growth — from the character homes near the downtown square and Old Town to newer developments like Harbour Trees and Deer Path. This means Noblesville bathroom remodels range from careful updates that respect an older home's character to full modern transformations in newer builds.","Noblesville is where we have built the most, and the three bathrooms there show the range. The floor-to-ceiling tile remodel shows the precision our Schluter Pro Certified installers bring to a full wall of tile. One primary bath was rebuilt around a curbless shower — 152 square feet of heated floor tile over Schluter DITRA-HEAT, 165 square feet of wall tile, a penny-round mosaic pan that finishes flush with the bathroom floor, and no curb to step over. A third was finished in a single travertine-look porcelain used three ways — 12x24 on the floor and shower walls, a 3-inch hex in the pan, 230 square feet in one room — around a half wall that lets the tub and the shower share one window. Noblesville families most often come to us for master bathroom transformations and hall bath updates, and because Noblesville offers strong value relative to Carmel and Fishers, homeowners here are typically making smart long-term investments.","Every Noblesville bathroom uses the complete Schluter waterproofing system backed by a 25-year warranty, with licensed plumbers and electricians on every job and our 1-year workmanship warranty. You get one accountable team and direct owner involvement from start to finish."],
  },
  "bathroom-remodeling-Zionsville":{
    quick:"Bathroom remodeling in Zionsville, Indiana typically costs $18,000 to $60,000+, with most homeowners investing $25,000 to $45,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler serving Zionsville, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty.",
    body:["Zionsville is two housing markets wearing one name. The village streets off Main carry homes old enough that the bathroom you want to remodel was added to the house decades after it was built, often over a crawl space and almost always with plumbing that was never meant to move. Out at Holliday Farms, Promontory and Bradley Ridge the problem is the opposite: the bathrooms are new, sound, and completely generic. Those two jobs need different contractors on paper and the same one in practice, because both come down to what is behind the tile.","Our Jack & Jill bathroom remodel in Zionsville is the one we point people to, and the floor is the reason. It is a marble star, cut and repeated across the entire room, which only works if the substrate underneath is dead flat and the layout is set out before a single piece is bonded. A pattern like that is unforgiving — one course drifting a few millimetres is visible from the doorway for the life of the floor. That is the level our Schluter Pro Certified installers set out to.","Shared and children's bathrooms are a Zionsville speciality for us, and they are harder than a primary bath, not easier. Two doors, two vanities, a wet zone used twice every morning, and a waterproofing envelope that has to survive a decade of children rather than two careful adults. We build them on the full Schluter system — Ditra underfoot, Kerdi on the walls, bonded seams and detailed corners — carrying the 25-year manufacturer waterproofing warranty.","Every Zionsville bathroom is built by HomeStar employees: licensed plumbers for the supply, drain and any fixture that moves, licensed electricians for circuits, fans and lighting, and our own tile crew. You work directly with Eric and Robb, you see the room in 3D before demolition, and the work carries our 1-year workmanship warranty on top of the Schluter warranty."],
  },
  "basement-finishing-Zionsville":{
    quick:"Basement finishing in Zionsville, Indiana typically costs $55,000 to $200,000+, with most homeowners investing $70,000 to $110,000 for a fully finished lower level. HomeStar built a custom basement bar, wine room and lounge in Zionsville, and handles design, framing, licensed electrical and plumbing, and permits in-house.",
    body:["The basements worth finishing in Zionsville are big, and that changes what the project actually is. On the newer estates around Holliday Farms and Promontory you are typically working with nine-foot pours, egress already in place, and enough square footage that the real question is not whether it can be finished but how many rooms it should become. Getting that wrong is expensive in a way that is hard to undo — a lower level chopped into too many small rooms never recovers.","Our Zionsville basement is a bar, a wine room and a lounge, and it is the clearest example we have of why the plan matters more than the finishes. A wine room needs its own thermal envelope and its own mechanical consideration, not just a glass door. A bar needs supply and drainage run to a point that may be thirty feet from the nearest existing line, plus dedicated circuits for refrigeration. Those two decisions set the framing for the whole floor, which is why they get made at the design stage with Eric and Robb rather than discovered during rough-in.","Stone and tile carry a lot of these Zionsville lower levels — slab surfaces on the bar, tile through the wet areas — and large-format material is where basement floors punish a sloppy contractor. A slab that was never intended as a finished surface has to be assessed, prepared and levelled before anything goes down. Any basement bathroom is built on the complete Schluter system with its 25-year waterproofing warranty.","Framing, licensed electrical, licensed plumbing, HVAC, flooring and final finishes are all HomeStar employees on one schedule, with permits pulled and inspections passed by the same team. Every Zionsville basement includes 3D renderings before demolition, direct owner involvement throughout, and our 1-year workmanship warranty."],
  },
  "bathroom-remodeling-Geist":{
    quick:"Bathroom remodeling around Geist typically costs $15,000 to $50,000+, with most homeowners investing $20,000 to $35,000 for a full bathroom renovation. HomeStar is a Schluter Pro Certified bathroom remodeler based minutes from Geist Reservoir, with licensed plumbers and electricians on every job and a 25-year waterproofing warranty.",
    body:["Geist is the part of our service area we work in most, and it is close enough to the HomeStar office that we are on site in minutes rather than driving up from Indianapolis. The waterfront homes, The Estates at Geist, Admirals Pointe and Hamilton Proper were largely built through the 1990s and early 2000s, which puts their original bathrooms at the age where the finishes are dated and the waterproofing behind them — if there was any — is at the end of its life.","We have done more multi-bathroom projects around Geist than anywhere else we work, including a three-bathroom remodel and two children's bathrooms in the same home. Doing several at once is a different job from doing one. The house has to stay livable, so the sequence matters: which bathroom comes out first, which one the family keeps, and how the trades move between them without anyone losing a shower for a fortnight. We schedule that up front rather than discovering it in week two.","Geist homes of this era share a specific set of problems we now expect — builder-grade fiberglass surrounds, garden tubs nobody has used in fifteen years, and a primary bath laid out around a corner tub that eats the floor space a proper walk-in shower needs. Replacing that tub with a large tile shower is the single most common Geist project we take on, and it is always a plumbing job before it is a tile job, which is why our licensed plumbers are on payroll rather than booked in.","Every bathroom we build near Geist uses the complete Schluter waterproofing system with its 25-year manufacturer warranty, installed by our own Schluter Pro Certified crew. Upper-level bathrooms get particular attention, because a failure up there damages the floor below as well — which is exactly what a bonded, properly detailed waterproof envelope is for. Our 1-year workmanship warranty sits on top, and you deal with Eric and Robb throughout."],
  },
  "basement-finishing-Carmel":{
    quick:"Basement finishing in Carmel, Indiana typically costs $55,000 to $200,000+, with most homeowners investing $70,000 to $110,000 for a fully finished lower level. HomeStar is a licensed, full-service basement contractor serving Carmel with in-house design, framing, electrical, plumbing, and permits.",
    body:["Carmel's larger luxury homes lend themselves to high-end basement builds, and Carmel homeowners frequently invest in our Premium and Luxury Custom tiers — full custom bars, home theaters, wine rooms, golf simulators, gyms, and designer finishes throughout. In a competitive resale market like Carmel, a beautifully finished basement is often the feature that sets a home apart.","Because Carmel homes command premium values, the quality of the finish matters enormously. We handle every trade in-house — framing, licensed electrical, licensed plumbing, HVAC, flooring, and final finishes — so your Carmel basement is built to the same standard as the rest of your home. Basement bathrooms use our Schluter waterproofing system with a 25-year warranty.","From an entertainment-focused lower level to a full luxury build-out, every Carmel basement includes 3D design renderings, complete permitting and inspections, a 1-year workmanship warranty, and direct involvement from owners Eric and Robb."],
  },
  "basement-finishing-Westfield":{
    quick:"Basement finishing in Westfield, Indiana typically costs $55,000 to $200,000+, with most homeowners investing $70,000 to $110,000 for a fully finished lower level. HomeStar built a ~$150,000 custom basement masterpiece in Westfield and handles design, framing, licensed trades, and permits in-house.",
    body:["Westfield's rapid growth — with developments like Chatham Hills and Bridgewater — means many homes have full, unfinished basements with the ceiling height and layout ideal for premium finishing. Our signature Westfield Masterpiece (~$150,000) is a showcase of what's possible: a full custom bar with kegerator, a home theater, a gym, a 14-foot stained red oak mantle, and tongue-and-groove ceilings, designed in partnership with Dovetail Group.","Westfield families value spaces built for entertaining and multi-generational living, and they want a builder whose craftsmanship matches their growing neighborhoods. We deliver exactly that — every trade handled in-house by licensed professionals, with proper moisture management and Schluter-waterproofed basement bathrooms backed by a 25-year warranty.","Whether it's an essential open-concept finish or a full luxury custom build like our Masterpiece, every Westfield basement includes 3D renderings, complete permitting, a 1-year workmanship warranty, and direct owner involvement from Eric and Robb."],
  },
  "basement-finishing-Fishers":{
    quick:"Basement finishing in Fishers, Indiana typically costs $45,000 to $200,000+, with most homeowners investing $55,000 to $95,000 for a fully finished lower level. HomeStar is a locally based, full-service basement contractor handling design, framing, licensed electrical and plumbing, and permits in-house.",
    body:["HomeStar is based right here in Fishers, making us your genuinely local basement finishing contractor. Many Fishers homes — from the neighborhoods off 116th Street to the developments near Geist Reservoir — have full, unfinished basements that represent the single biggest opportunity to add living space to the home. Growing Fishers families most often finish their basements for entertainment areas, kids' and teen spaces, home gyms, and guest suites.","Most Fishers basement projects land in our Premium tier ($65,000–$95,000), often with a full bathroom added. Because we're local, we know the common home layouts and moisture considerations in Fishers basements, and we address them upfront with proper vapor barriers and drainage before finishing begins.","Every Fishers basement is a complete turnkey build — framing, licensed electrical, licensed plumbing, HVAC, flooring, permits, and finishes all handled in-house. Basement bathrooms use the Schluter waterproofing system with a 25-year warranty, and everything is backed by our 1-year workmanship warranty with direct owner involvement from Eric and Robb."],
  },
  "kitchen-remodeling-Fishers":{
    quick:"Kitchen remodeling in Fishers, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. HomeStar is a licensed, full-service kitchen remodeler based right in Fishers, with licensed plumbers and licensed electricians in-house on every job, 3D design renderings, and a 1-year workmanship warranty.",
    body:["HomeStar is headquartered in Fishers, so the kitchens we remodel here are in our own backyard — the established homes off 116th Street, the lakeside properties around Geist, and the 1990s and 2000s subdivisions whose original kitchens have now aged past their useful life. What those homes share is a closed-off kitchen footprint that no longer matches how Fishers families actually live: everyone ends up in the kitchen, and the kitchen was never designed to hold everyone.","That is why most Fishers kitchen projects we take on are not really kitchen projects. They are main-floor projects. Removing the wall between the kitchen and the family room changes structure, HVAC runs, electrical circuits, and often the flooring across two or three rooms at once. A cabinet-and-countertop specialist has to stop at the edge of the kitchen or hand those trades to a subcontractor. We do not — HomeStar is a general contractor with licensed plumbers and licensed electricians in-house, which is what lets us take on the whole opening rather than just the pretty part of it.","Kitchens are the most plumbing-and-electrical-heavy room in a house. Gas lines, water supply, drain relocation for a moved sink or island, dedicated circuits for the range and microwave, under-cabinet lighting, and pendant runs all have to be permitted and inspected. Because those licensed trades are our own employees rather than the lowest available sub, the sequencing holds, the inspections pass the first time, and the schedule you were given at the start is the schedule you get.","Major Projects. Master Craftsmanship. Every Fishers kitchen begins with 3D renderings so the layout, cabinet runs, counter surfaces, and lighting are settled before demolition, and it is managed start-to-finish by owners Eric and Robb with our 1-year workmanship warranty behind it. If your kitchen remodel is one piece of a larger renovation — a connected living room, a mudroom, new flooring throughout the main level, or a bathroom in the same phase — that is exactly the kind of project we are built for."],
  },
  "kitchen-remodeling-Zionsville":{
    quick:"Kitchen remodeling in Zionsville, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. HomeStar is a licensed, full-service kitchen remodeler serving Zionsville with in-house design, licensed plumbers and licensed electricians on every job, and a 1-year workmanship warranty.",
    body:["Zionsville pairs a walkable, historic brick-street village with upscale newer neighborhoods like Holliday Farms, Promontory, and Bradley Ridge — and the kitchens in these homes span everything from character-filled older layouts that need a smart modern reconfiguration to builder-grade kitchens in newer estates that are ready to be elevated. HomeStar approaches each one the same way: we start with how your family actually cooks, gathers, and entertains, then design a Zionsville kitchen around that reality.","The kitchen remodels Zionsville homeowners ask us for most are open-concept reconfigurations — taking down the wall between the kitchen and the living space, adding a large island for prep and seating, and upgrading to custom cabinetry with quartz or natural-stone countertops. That work reaches well past cabinetry: it is structural, electrical, mechanical, and finish carpentry across multiple rooms. As a full general contractor rather than a kitchen specialist, we carry the entire scope instead of stopping at the kitchen doorway and handing the rest to someone else.","Kitchens are the most plumbing-and-electrical-intensive room in the house, and in older Zionsville village homes that is where the surprises live — undersized service, original supply lines, drains that were never meant to move. Our own licensed plumbers and licensed electricians handle every bit of it, so problems found behind the plaster get solved by the same team that is already on site rather than becoming a two-week scheduling hole.","You will see 3D renderings of your new Zionsville kitchen before demolition begins, so cabinet layout, counter runs, lighting, and finishes are all settled on paper first. Every project is managed directly by owners Eric and Robb and backed by our 1-year workmanship warranty — one accountable general contractor from design through the final punch list."],
  },
  "kitchen-remodeling-Westfield":{
    quick:"Kitchen remodeling in Westfield, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. HomeStar is a licensed, full-service kitchen remodeler serving Westfield with in-house design, licensed plumbers and licensed electricians on every job, and a 1-year workmanship warranty.",
    body:["Westfield is one of the fastest-growing communities in Hamilton County, and neighborhoods like Chatham Hills, Bridgewater, Harmony, and Centennial are full of newer homes with kitchens finished to a builder's budget rather than the homeowner's taste. Most Westfield kitchen projects we take on are about elevating those spaces — swapping stock cabinetry for custom, upgrading laminate to quartz, and rethinking the island and lighting to match how the family really lives.","Because so many Westfield homes are already open-concept, the kitchen sets the tone for the entire main floor — which means a Westfield kitchen remodel rarely stops at the kitchen. New flooring wants to run continuously into the great room, lighting and paint need to carry across the whole space, and the trim and built-ins have to match on both sides of the opening. That is a multi-room general contracting job, not a cabinet swap, and it is exactly the scope we are set up to run with one crew and one schedule.","Kitchens carry more plumbing and electrical than any other room, and our licensed plumbers and licensed electricians are in-house employees rather than subcontractors. Sink and dishwasher supply and drainage, gas for the range, dedicated appliance circuits, under-cabinet LEDs, and island pendants are all permitted, installed, and inspected by our own licensed trades — which is why our Westfield projects hold their timelines.","Every Westfield kitchen starts with a 3D design so you can see the layout before a single cabinet is ordered. You work directly with owners Eric and Robb from the first walkthrough to the final reveal, with our 1-year workmanship warranty behind the work. Major Projects. Master Craftsmanship."],
  },
  "kitchen-remodeling-Carmel":{
    quick:"Kitchen remodeling in Carmel, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom Carmel kitchens $100,000+. HomeStar is a licensed, full-service kitchen remodeler serving Carmel with in-house design, licensed plumbers and licensed electricians on every job, and a 1-year workmanship warranty.",
    body:["Carmel consistently ranks among the best places to live in America, and its kitchens are held to that standard — from the estates of Bridgewater Club and the Village of WestClay to the neighborhoods around Jackson's Grant, Springmill, and City Center. Carmel kitchen remodels tend toward the premium end of our range: full custom cabinetry, large islands with waterfall quartz or natural stone, designer lighting, integrated premium appliances, and layouts opened up for entertaining.","The Carmel kitchens worth doing are almost never standalone. They are the anchor of a larger renovation — the kitchen opens into the hearth room, the butler's pantry connects to the dining room, the mudroom and back stair get pulled in, and the flooring has to run clean through all of it. Coordinating that across structural, mechanical, electrical, and finish trades is general contracting, and it is where a kitchen-only specialist has to start subcontracting the parts of your house that matter most. HomeStar carries the whole scope with its own licensed trades.","Because Carmel homeowners hold their homes to a premium standard, the details a lower bid cuts are exactly the ones that matter here — precise cabinetry runs, level counters, clean tile lines, and appliance integration that looks built-in rather than added on. Our licensed plumbers handle the sink, gas, and dishwasher lines and any drain relocation an island demands; our licensed electricians handle dedicated appliance circuits, under-cabinet LEDs, and pendant runs. Both are our own people, on our own payroll.","Every Carmel kitchen begins with 3D renderings so the design is dialed in before demolition, and the entire build is managed directly by owners Eric and Robb with our 1-year workmanship warranty. Major Projects. Master Craftsmanship. — a kitchen finished to the caliber Carmel homes are known for, without the subcontractor roulette that so often derails high-end remodels."],
  },
};

/* Full-bleed photo hero for town pages that have their own photographed work.
   Slides cross-fade with a slow push-in; each one names and links its project. */
function CityPhotoHero({hero,title,city}){
  const[cur,setCur]=useState(0);
  const n=hero.slides.length;
  useEffect(()=>{
    const reduce=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduce||n<2)return;
    const t=setInterval(()=>setCur(c=>(c+1)%n),6500);
    return()=>clearInterval(t);
  },[n]);
  const s=hero.slides[cur];
  return(
    <section style={{position:"relative",minHeight:"min(94vh,900px)",display:"flex",alignItems:"flex-end",overflow:"hidden",background:C.navyDark}}>
      <style dangerouslySetInnerHTML={{__html:`
        @keyframes cphKb{from{transform:scale(1)}to{transform:scale(1.06)}}
        @keyframes cphBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        .cph-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.4s ease;will-change:opacity,transform}
        .cph-img.on{opacity:1;animation:cphKb 8s ease-out forwards}
        .cph-bar{flex:1;height:3px;border:none;padding:0;background:rgba(255,255,255,.25);cursor:pointer;position:relative;overflow:hidden;border-radius:2px}
        .cph-bar i{position:absolute;inset:0;background:#fff;transform-origin:left;transform:scaleX(0)}
        .cph-bar.done i{transform:scaleX(1)}
        .cph-bar.on i{animation:cphBar 6.5s linear forwards}
        .cph-cap{transition:opacity .5s ease}
        .cph-h1{color:#fff;font-size:clamp(40px,6.4vw,84px);line-height:1.02;letter-spacing:-.025em;margin:0 0 22px;text-wrap:balance}
        .cph-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,14,30,.88) 0%,rgba(8,14,30,.62) 38%,rgba(8,14,30,.18) 70%,rgba(8,14,30,.05) 100%)}
        .cph-stats{display:flex;flex-wrap:wrap;gap:36px;margin-top:40px}
        @media(max-width:760px){.cph-card{display:none!important}.cph-shade{background:linear-gradient(180deg,rgba(8,14,30,.35) 0%,rgba(8,14,30,.5) 45%,rgba(8,14,30,.72) 100%)}.cph-stats{gap:18px;flex-wrap:nowrap}.cph-stats .display{font-size:21px!important}}
        @media(prefers-reduced-motion:reduce){.cph-img.on{animation:none}.cph-bar.on i{animation:none;transform:scaleX(1)}}
      `}}/>
      {hero.slides.map((x,i)=>
        <img key={x.src} src={x.src} alt={x.alt} className={"cph-img"+(i===cur?" on":"")} style={{objectPosition:x.pos||"center"}} loading={i===0?"eager":"lazy"} fetchpriority={i===0?"high":undefined} aria-hidden={i===cur?undefined:"true"}/>
      )}
      <div className="cph-shade"/>
      <div style={{position:"absolute",inset:0,background:"linear-gradient(0deg,rgba(8,14,30,.85) 0%,rgba(8,14,30,0) 42%),linear-gradient(180deg,rgba(8,14,30,.55) 0%,rgba(8,14,30,0) 22%)"}}/>
      <div style={{position:"relative",zIndex:2,width:"100%",maxWidth:1240,margin:"0 auto",padding:"170px 24px 44px"}}>
        <div style={{maxWidth:720}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:10,marginBottom:22}}>
            <span style={{width:28,height:2,background:C.green}}/>
            <span style={{color:"#fff",fontWeight:700,fontSize:12.5,letterSpacing:".18em",textTransform:"uppercase"}}>{hero.eyebrow}</span>
          </div>
          <h1 className="display cph-h1">{title}</h1>
          <p style={{color:"rgba(255,255,255,.82)",fontSize:"clamp(16px,1.6vw,19px)",lineHeight:1.65,maxWidth:560,margin:"0 0 32px"}}>{hero.sub}</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:14}}>
            <a href="#svc-city-estimate" className="btn-g" style={{fontSize:15,padding:"16px 32px"}}>Get a Free Estimate in {city} {I.arrow}</a>
            <a href="#local-projects" className="btn-o">See Our {city} Bathrooms</a>
          </div>
          <div className="cph-stats">
            {hero.stats.map(b=>
              <div key={b.l}><div className="display" style={{color:"#fff",fontSize:26,fontWeight:800}}>{b.n}</div><div style={{color:"rgba(255,255,255,.6)",fontSize:11.5,fontWeight:600,letterSpacing:".04em"}}>{b.l}</div></div>
            )}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:24,marginTop:48,flexWrap:"wrap"}}>
          <div style={{display:"flex",gap:8,width:"min(100%,360px)"}} role="tablist" aria-label={`${city} bathroom photos`}>
            {hero.slides.map((x,i)=>
              <button key={x.src} role="tab" aria-selected={i===cur} aria-label={x.label} onClick={()=>setCur(i)} className={"cph-bar"+(i===cur?" on":i<cur?" done":"")}><i key={i===cur?cur:"x"}/></button>
            )}
          </div>
          <a href={`/projects/${s.slug}`} className="cph-card" style={{display:"flex",alignItems:"center",gap:14,background:"rgba(255,255,255,.1)",backdropFilter:"blur(10px)",WebkitBackdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,.18)",borderRadius:12,padding:"14px 18px",textDecoration:"none",maxWidth:420}}>
            <span className="cph-cap" key={cur}>
              <span style={{display:"block",color:C.green,fontSize:11,fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",marginBottom:3}}>{city} project {cur+1} of {n}</span>
              <span style={{display:"block",color:"#fff",fontWeight:700,fontSize:15}}>{s.label}</span>
            </span>
            <span style={{color:"#fff",flexShrink:0}}>{I.arrow}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ServiceCityPage({svcData,cityData,svcKey}){
  const tpl=SVC_CITY_TPL[svcKey]||SVC_CITY_TPL["bathroom-remodeling"];
  const city=cityData.city;
  const hoods=cityData.neighborhoods||[];
  const[faqOpen,setFaqOpen]=useState(null);
  const[activeProject,setActiveProject]=useState(0);
  const[activeImg,setActiveImg]=useState(0);
  const pageSlug=svcKey+"-"+city.toLowerCase().replace(/ /g,"-")+"-in";
  useCanonical(pageSlug);

  /* Filter projects by service category AND city name in title */
  const cityProjects=PROJECTS.filter(p=>svcData.projectCats.includes(p.cat)&&p.title.toLowerCase().includes(city.toLowerCase()));
  const allSvcProjects=PROJECTS.filter(p=>svcData.projectCats.includes(p.cat));
  const displayProjects=cityProjects.length>0?cityProjects:allSvcProjects.slice(0,3);

  const local=CITY_SVC_CONTENT[`${svcKey}-${city}`];
  const pageTitle=`${svcData.service} in ${city}, IN`;
  const metaDesc=local&&local.meta?local.meta:`${tpl.adj} ${svcData.service.toLowerCase()} in ${city}, Indiana. ${svcData.highlights[0].desc.split(".")[0]}. Free estimates. (317) 279-4798`;

  useEffect(()=>{
    document.title=fitTitle(pageTitle+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(metaDesc));
  },[city]);

  useJobberForm();

  /* City-ify the FAQs by replacing "Hamilton County" with city name in answers */
  const cityFaqs=[...((local&&local.faq)||[]),...svcData.faq.map(f=>({q:f.q.replace(/Hamilton County/g,city),a:f.a.replace(/Hamilton County/g,`the ${city} area`)}))];
  /* Town pages with their own written-up jobs show those instead of the generic carousel. */
  const localJobsAll=local&&local.jobs?local.jobs.map(j=>({...j,project:PROJECTS.find(p=>p.slug===j.slug)})).filter(j=>j.project&&(j.img||(j.project.beforeAfter&&j.project.beforeAfter[0])||(j.project.images&&j.project.images[0]))):[];
  const localJobs=localJobsAll.length?localJobsAll:null;
  const moreJobs=local&&local.moreJobs?local.moreJobs.map(sl=>PROJECTS.find(p=>p.slug===sl)).filter(Boolean):[];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":tpl.schemaType||"Service",name:`${svcData.service} in ${city}, IN`,provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798",url:"https://www.thehomestarservice.com",address:{"@type":"PostalAddress",addressLocality:city,addressRegion:"IN",addressCountry:"US"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}},areaServed:{"@type":"City",name:city},description:metaDesc})}}/>
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:svcData.service,url:"/"+SERVICE_SLUG_MAP[svcKey]},{name:`${city}, IN`}]}/>
      <FaqSchema faqs={cityFaqs}/>

      <Nav isCity/>

      {/* Hero */}
      {local&&local.hero?<CityPhotoHero hero={local.hero} title={`${svcData.service} in ${city}, Indiana`} city={city}/>:(
      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.025,backgroundImage:"linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",backgroundSize:"64px 64px"}}/>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>{tpl.badge}</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(32px,5vw,48px)",lineHeight:1.1,marginBottom:20}}>{tpl.adj} {svcData.service} in {city}, Indiana</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.6)",fontSize:17,lineHeight:1.7,maxWidth:600,margin:"0 auto 32px"}}>{svcData.heroSub.replace(/Hamilton County/g,city)}</p>
          <div className="fu d4" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="#svc-city-estimate" className="btn-g" style={{fontSize:15,padding:"16px 34px"}}>Get a Free Estimate in {city} {I.arrow}</a>
            <a href={`/home-remodeling-${city.toLowerCase().replace(/ /g,"-")}-in`} className="btn-o">All {city} Services</a>
          </div>
          <div className="fu d5" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:32,marginTop:44}}>
            {[{n:"5.0★",l:"Google Rating"},{n:"25-Year",l:"Schluter Warranty"},{n:"100%",l:"Licensed & Insured"}].map(b=>
              <div key={b.l}><div className="display" style={{color:C.green,fontSize:24,fontWeight:800}}>{b.n}</div><div style={{color:"rgba(255,255,255,.4)",fontSize:11,fontWeight:600}}>{b.l}</div></div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Quick Answer + Unique City Content */}
      {CITY_SVC_CONTENT[`${svcKey}-${city}`]&&(
        <>
          <section style={{background:"#fff",padding:"48px 24px 0"}}>
            <div style={{maxWidth:800,margin:"0 auto"}}>
              <div style={{background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0",padding:"24px 28px"}}>
                <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Quick Answer</div>
                <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>{CITY_SVC_CONTENT[`${svcKey}-${city}`].quick}</p>
              </div>
            </div>
          </section>
          <section className="sec" style={{background:"#fff"}}>
            <div className="sec-in" style={{maxWidth:800}}>
              <h2 className="ttl" style={{textAlign:"center",marginBottom:28}}>{svcData.service} in {city}, Indiana</h2>
              {CITY_SVC_CONTENT[`${svcKey}-${city}`].body.map((p,i)=>
                <p key={i} style={{color:C.grayDark,fontSize:16,lineHeight:1.9,marginBottom:20}}>{p}</p>
              )}
            </div>
          </section>
        </>
      )}

      {/* Written-up local jobs */}
      {localJobs&&(
      <section id="local-projects" className="sec" style={{background:"#fff",scrollMarginTop:80}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:44}}>
            <div className="lab">Our Work in {city}</div>
            <h2 className="ttl">{local.jobsTitle||`${svcData.service} Projects in ${city}`}</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:local.jobsCols===2?"repeat(auto-fit,minmax(min(100%,420px),1fr))":"repeat(auto-fit,minmax(300px,1fr))",gap:24}}>
            {localJobs.map(j=>{
              const ba=!j.img&&j.project.beforeAfter&&j.project.beforeAfter[j.ba||0];
              const img=j.img||(ba?{src:ba.after,alt:ba.alt}:j.project.images[0]);
              return(
              <article key={j.slug} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`,background:"#fff",display:"flex",flexDirection:"column"}}>
                <a href={`/projects/${j.slug}`} style={{display:"grid",gridTemplateColumns:ba?"1fr 1fr":"1fr",gap:2,background:C.navyDark}}>
                  {ba?[{src:ba.before,t:"BEFORE"},{src:ba.after,t:"AFTER"}].map(x=>
                    <span key={x.t} style={{position:"relative",display:"block"}}>
                      <img src={x.src} alt={`${ba.alt}, ${x.t.toLowerCase()}`} loading="lazy" style={{width:"100%",height:240,objectFit:"cover",display:"block"}}/>
                      <span style={{position:"absolute",top:10,left:10,background:x.t==="AFTER"?C.green:"rgba(17,29,53,.82)",color:"#fff",fontSize:10.5,fontWeight:700,letterSpacing:".08em",padding:"4px 9px",borderRadius:50}}>{x.t}</span>
                    </span>
                  ):<img src={img.src} alt={img.alt} loading="lazy" style={{width:"100%",height:240,objectFit:"cover",display:"block"}}/>}
                </a>
                <div style={{padding:"22px 22px 24px",display:"flex",flexDirection:"column",gap:10,flex:1}}>
                  <h3 className="display" style={{color:C.navy,fontSize:18,lineHeight:1.3,margin:0}}>{j.h}</h3>
                  <p style={{color:C.gray,fontSize:14.5,lineHeight:1.75,margin:0,flex:1}}>{j.p}</p>
                  <a href={`/projects/${j.slug}`} style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:6}}>See the full project {I.arrow}</a>
                </div>
              </article>);
            })}
          </div>
          {moreJobs.length>0&&(
            <p style={{textAlign:"center",color:C.gray,fontSize:15,lineHeight:1.8,marginTop:32}}>
              Also in {city}:{" "}
              {moreJobs.map((p,i)=><span key={p.slug}><a href={`/projects/${p.slug}`} style={{color:C.green,fontWeight:700,textDecoration:"none"}}>{p.title.replace(new RegExp(` in ${city}$`),"").replace(new RegExp(`^${city} `),"")}</a>{i<moreJobs.length-1?", ":"."}</span>)}
            </p>
          )}
        </div>
      </section>
      )}

      {/* Local proof: client words and the video tour */}
      {local&&(local.reviews||local.testimonial)&&(
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">In Their Words</div>
            <h2 className="ttl">What {city} Homeowners Say</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:24,alignItems:"start"}}>
            {local.testimonial&&(
              <div>
                <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"VideoObject",name:local.testimonial.title,description:local.testimonial.desc,thumbnailUrl:`https://img.youtube.com/vi/${local.testimonial.id}/hqdefault.jpg`,uploadDate:local.testimonial.date,contentUrl:`https://www.youtube.com/watch?v=${local.testimonial.id}`,embedUrl:`https://www.youtube.com/embed/${local.testimonial.id}`,publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>
                <div style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`,boxShadow:"0 10px 40px rgba(27,42,74,.08)"}}>
                  <YouTubeFacade id={local.testimonial.id} title={local.testimonial.title} vertical={false}/>
                </div>
                <p style={{color:C.gray,fontSize:14,marginTop:12}}>{local.testimonial.who}.</p>
              </div>
            )}
            {local.reviews&&(
              <div style={{display:"flex",flexDirection:"column",gap:16}}>
                {local.reviews.map(r=>
                  <figure key={r.name} style={{margin:0,background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14,padding:"22px 24px"}}>
                    <div aria-label="5 out of 5 stars" style={{color:"#F5B301",fontSize:16,letterSpacing:2,marginBottom:10}}>★★★★★</div>
                    <blockquote style={{margin:0,color:C.navy,fontSize:15.5,lineHeight:1.75}}>“{r.text}”</blockquote>
                    <figcaption style={{marginTop:12,fontSize:13.5,color:C.gray}}>
                      <strong style={{color:C.navy}}>{r.name}</strong> · Google review · <a href={`/projects/${r.slug}`} style={{color:C.green,fontWeight:700,textDecoration:"none"}}>{r.job}</a>
                    </figcaption>
                  </figure>
                )}
                <p style={{color:C.gray,fontSize:13.5,margin:"2px 0 0"}}>5.0 from 90+ Google reviews across all our projects.</p>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {local&&local.video&&(
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"VideoObject",name:local.video.title,description:local.video.desc,thumbnailUrl:`https://img.youtube.com/vi/${local.video.id}/hqdefault.jpg`,uploadDate:local.video.date,contentUrl:`https://www.youtube.com/watch?v=${local.video.id}`,embedUrl:`https://www.youtube.com/embed/${local.video.id}`,publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab" style={{color:C.green}}>Video Tour</div>
            <h2 className="ttl ttl-w">{local.video.heading}</h2>
            <p style={{color:"rgba(255,255,255,.6)",fontSize:15,margin:"10px auto 0",maxWidth:560}}>{local.video.note}</p>
          </div>
          <div style={{maxWidth:local.video.vertical?340:760,margin:"0 auto",borderRadius:16,overflow:"hidden",border:"1px solid rgba(255,255,255,.1)"}}>
            <YouTubeFacade id={local.video.id} title={local.video.title} vertical={!!local.video.vertical}/>
          </div>
        </div>
      </section>
      )}

      {/* Unique Intro */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <h2 className="ttl" style={{textAlign:"center"}}>Why {city} Homeowners Choose HomeStar for {svcData.service}</h2>
          <p style={{color:C.gray,fontSize:16,lineHeight:1.85,textAlign:"center",marginBottom:24}}>{tpl.intro(city,hoods)}</p>
          <p style={{color:C.gray,fontSize:16,lineHeight:1.85,textAlign:"center"}}>{tpl.whyUs(city,cityProjects.length)}</p>
        </div>
      </section>

      {/* Highlights */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">{svcData.service} in {city}</div>
            <h2 className="ttl">The HomeStar Difference</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:20}}>
            {svcData.highlights.map(h=>
              <div key={h.title} style={{padding:"28px 24px",borderRadius:14,background:"#fff",border:`1px solid ${C.sand}`,transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.transform="translateY(0)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>{I.check}<h3 style={{color:C.navy,fontWeight:700,fontSize:16}}>{h.title}</h3></div>
                <p style={{color:C.gray,fontSize:14,lineHeight:1.7}}>{h.desc}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Our {city} Expertise</div>
            <h2 className="ttl">{svcData.service} Services in {city}</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:14}}>
            {svcData.whatWeDo.map(item=>
              <div key={item} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"14px 18px",borderRadius:10,background:C.cream}}>
                {I.check}<span style={{color:C.navy,fontSize:14,fontWeight:600,lineHeight:1.5}}>{item}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cost Guide */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">{svcData.service} Cost in {city}</div>
            <h2 className="ttl ttl-w">How Much Does {svcData.service} Cost in {city}?</h2>
            <p style={{color:"rgba(255,255,255,.45)",fontSize:15,lineHeight:1.8,maxWidth:600,margin:"12px auto 0"}}>{tpl.costIntro(city)}</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
            {svcData.costs.map(c=>
              <div key={c.level} style={{padding:"32px 28px",borderRadius:14,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)"}}>
                <div style={{color:C.green,fontWeight:700,fontSize:13,marginBottom:8,letterSpacing:".04em"}}>{c.level.toUpperCase()}</div>
                <div className="display" style={{color:"#fff",fontSize:28,fontWeight:800,marginBottom:14}}>{c.range}</div>
                <p style={{color:"rgba(255,255,255,.45)",fontSize:14,lineHeight:1.7}}>{c.desc}</p>
              </div>
            )}
          </div>
          {svcKey==="basement-finishing"&&BASEMENT_CITY_CONTEXT[city]&&(
            <div style={{maxWidth:760,margin:"32px auto 0",textAlign:"center"}}>
              <p style={{color:"rgba(255,255,255,.6)",fontSize:15.5,lineHeight:1.85}}>{BASEMENT_CITY_CONTEXT[city]}</p>
              <a href="/tools/basement-cost-calculator" style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:20,padding:"13px 26px",borderRadius:10,background:C.green,color:"#fff",fontWeight:700,fontSize:14,textDecoration:"none"}}>Estimate Your {city} Basement Cost {I.arrow}</a>
            </div>
          )}
        </div>
      </section>

      {/* Projects */}
      {!localJobs&&displayProjects.length>0&&(
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Our Work</div>
            <h2 className="ttl">{svcData.service} Projects{cityProjects.length>0?` in ${city}`:""}</h2>
          </div>
          <div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",marginBottom:28}}>
              {displayProjects.map((p,i)=>
                <button key={p.title} onClick={()=>{setActiveProject(i);setActiveImg(0);}} style={{padding:"8px 18px",borderRadius:50,border:`1px solid ${activeProject===i?C.green:C.sand}`,background:activeProject===i?C.greenMuted:"#fff",color:activeProject===i?C.green:C.gray,fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{p.title.replace(/remodel|project|build/gi,"").replace(/in\s\w+$/i,"").trim()}</button>
              )}
            </div>
            <div style={{position:"relative",borderRadius:16,overflow:"hidden",background:C.navyDark,maxWidth:700,margin:"0 auto"}}>
              <img src={displayProjects[activeProject].images[activeImg].src} alt={displayProjects[activeProject].images[activeImg].alt} style={{width:"100%",height:420,objectFit:"cover",display:"block"}}/>
              <div style={{position:"absolute",bottom:16,left:"50%",transform:"translateX(-50%)",display:"flex",gap:6}}>
                {displayProjects[activeProject].images.map((_,i)=>
                  <button key={i} onClick={()=>setActiveImg(i)} style={{width:activeImg===i?20:8,height:8,borderRadius:4,background:activeImg===i?"#fff":"rgba(255,255,255,.4)",border:"none",cursor:"pointer",transition:"all .3s"}}/>
                )}
              </div>
            </div>
            <div style={{textAlign:"center",marginTop:20}}>
              <h3 className="display" style={{color:C.navy,fontSize:18}}>{displayProjects[activeProject].title}</h3>
              <p style={{color:C.gray,fontSize:14,marginTop:6}}>{displayProjects[activeProject].desc}</p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Neighborhoods */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:36}}>
            <div className="lab">{svcData.service} Near You</div>
            <h2 className="ttl">{city} Neighborhoods We Serve</h2>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:12}}>
            {hoods.map(n=>
              <span key={n} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:14}}>{n}</span>
            )}
          </div>
          <div style={{textAlign:"center",marginTop:28}}>
            <a href={`/home-remodeling-${city.toLowerCase().replace(/ /g,"-")}-in`} style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:6}}>View all services in {city} {I.arrow}</a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:720}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">{svcData.service} FAQ for {city} Homeowners</h2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {cityFaqs.map((f,i)=>
              <div key={i} style={{borderRadius:12,border:`1px solid ${C.sand}`,overflow:"hidden",background:C.cream}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?300:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA + Lead Form */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:48}}>
            <div>
              <div className="lab">Get Started in {city}</div>
              <h2 className="ttl ttl-w">Ready for {svcData.service} in {city}?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:28}}>Request a free, no-obligation estimate for your {city} {svcData.service.toLowerCase()} project. We'll visit your home, discuss your vision, and provide a detailed quote with transparent pricing.</p>
              <div style={{display:"flex",flexDirection:"column",gap:18}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.phone}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>(317) 279-4798</div></div>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.mail}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>eric@thehomestarservice.com</div></div>
              </div>
              <div style={{marginTop:28,display:"flex",gap:20}}>
                <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Main site</a>
                <a href={`/home-remodeling-${city.toLowerCase().replace(/ /g,"-")}-in`} style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← All {city} services</a>
              </div>
            </div>
            <div id="svc-city-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <ServiceCityLinks currentService={svcData.service} currentCity={city}/>

      <Footer isCity/>
    </div>
  );
}

/* ─── Project Case Study Stories ──────────────────── */
const PROJECT_STORIES = {
  "green-tile-bathroom-carmel":{challenge:"This Carmel homeowner wanted a bathroom that would stand out — something bold, personal, and unlike anything their neighbors had. The existing bathroom was dated with standard white tile and a worn vanity.",approach:"We worked with the homeowner to select a distinctive green tile that would become the signature of the space. The complete Schluter waterproofing system was installed — Ditra on floors, Kerdi on walls — before any tile was set. A custom vanity with stone countertop was designed to complement the green palette. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"The finished bathroom is one of our most striking transformations — a bold, one-of-a-kind space that perfectly reflects the homeowner's personality while being built on a waterproofing system that will protect their investment for 25+ years."},
  "double-shower-fishers":{challenge:"The homeowners wanted a spacious, luxurious master bathroom with a double shower large enough for two. The existing bathroom had an outdated single shower and cramped layout that didn't match the home's quality.",approach:"We reconfigured the layout to accommodate a large double shower with custom tile and frameless glass enclosure. The complete Schluter waterproofing system was installed throughout — critical for a shower this size. New plumbing lines were run by our licensed plumber to support dual showerheads and updated drainage.",result:"The finished space feels like a luxury hotel — a generous double shower with seamless tile, modern fixtures, and frameless glass that opens up the entire bathroom. Built to last with Schluter waterproofing and a 25-year warranty."},
  "spa-retreat-bathroom-fishers":{challenge:"After years of living with a builder-grade bathroom, this Fishers homeowner wanted a spa-like retreat — a space for unwinding at the end of the day with premium finishes and a calming design.",approach:"We designed a serene spa-inspired space with a freestanding soaking tub, walk-in shower with custom tile, updated vanity, and modern lighting. The Schluter waterproofing system protects every tile surface. Our licensed electrician installed dimmable lighting and a properly sized exhaust fan for the spa atmosphere.",result:"The transformation turned a dated, uninspiring bathroom into a private spa retreat. The homeowner describes it as their favorite room in the house — a space that feels like a resort without leaving home."},
  "geist-upper-level-remodel":{challenge:"This Geist waterfront homeowner wanted to modernize the entire upper level — multiple bathrooms, updated finishes throughout, and a cohesive design that matched the beauty of their reservoir views.",approach:"We managed a comprehensive upper-level renovation across multiple rooms. Every bathroom received the complete Schluter waterproofing system. Modern design elements were coordinated across all spaces for a cohesive look. Licensed plumbers and electricians handled all trade work across the entire upper floor.",result:"The entire upper level was transformed — multiple bathrooms with premium tile work, updated finishes, and modern design elements that feel cohesive and intentional. A whole-level renovation that elevated the entire home to match its stunning Geist setting."},
  "floor-to-ceiling-tile-noblesville":{challenge:"The homeowner wanted a dramatic, modern bathroom with tile covering every surface — floor to ceiling — creating a seamless, high-end hotel look in their Noblesville home.",approach:"Floor-to-ceiling tile requires flawless substrate preparation and the Schluter waterproofing system is essential. We installed Ditra on the floor and Kerdi on every wall surface, creating a completely waterproof envelope before setting a single tile. Large-format tiles were precision-cut and installed with meticulous attention to alignment.",result:"The result is one of our most dramatic transformations — a seamless, modern bathroom where custom tile flows from floor through shower surround and accent walls. It looks like a high-end boutique hotel, but it's built on a waterproofing system that will protect it for decades."},
  "laundry-room-noblesville":{challenge:"A cramped, dated laundry room near Noblesville that lacked storage and felt like an afterthought in an otherwise well-maintained home.",approach:"We maximized every square foot with smart storage solutions — custom shelving, improved countertop space, and a clean modern layout. New flooring and fresh finishes transformed the space from a chore room into a functional, polished space.",result:"The finished laundry room proves that even the smallest spaces can be transformed. Smart design and quality materials turned a neglected room into one of the most functional spaces in the home."},
  "childrens-bathrooms-geist":{challenge:"Two children's bathrooms in a Geist home needed a complete overhaul — they needed to be fun and kid-friendly while also being durable enough to handle daily use by active kids.",approach:"We designed both bathrooms with durability as the priority — the Schluter waterproofing system on all tile surfaces, easy-to-clean materials, and layouts that work for kids. Licensed plumbing on both bathrooms ensured proper function. The designs are playful yet timeless, so they'll still look great as the kids grow.",result:"Two completely redesigned bathrooms that are fun, functional, and built to handle anything kids throw at them. The Schluter waterproofing system means these bathrooms will look this good for 25+ years — long after the kids have grown up."},
  "jack-and-jill-zionsville":{challenge:"A shared Jack & Jill bathroom in Zionsville that needed to work for siblings — dual access points, enough space for two, and a design that didn't feel like a compromise.",approach:"We redesigned the layout with dual vanities, modern finishes, and a smart configuration that gives both users their own space. The Schluter waterproofing system was installed throughout, and all plumbing was updated by our licensed plumber to support the dual-vanity setup.",result:"One of our most popular project walkthroughs — a shared bathroom that doesn't feel shared. Dual vanities, modern finishes, and a layout that works for the whole family. It's become a go-to example of how thoughtful design solves real family challenges."},
  "basement-finish-fishers":{challenge:"An unfinished Fishers basement — raw concrete, exposed framing, and wasted square footage in a home that needed more living space.",approach:"We designed and built a complete basement finish with proper moisture management, insulation, drywall, flooring, and lighting. The space was configured as a multi-use entertainment area. Our licensed electrician installed a complete electrical system with recessed lighting and dedicated circuits.",result:"The basement went from empty concrete to a fully finished living space that added significant usable square footage to the home — all at a fraction of the cost of a home addition."},
  "bathroom-renovation-fishers":{challenge:"A dated Fishers bathroom with worn tile, old fixtures, and a vanity that had seen better days. The homeowner wanted a fresh, modern update without a complete gut renovation.",approach:"We replaced the vanity and countertop, updated all fixtures, installed new tile in the shower and floor area with the Schluter waterproofing system, and added modern lighting. All plumbing connections by our licensed plumber.",result:"A clean, modern bathroom that feels brand new — updated finishes, modern fixtures, and proper waterproofing that protects the investment for decades. Proof that a well-executed renovation doesn't have to mean a complete gut job."},
  "kids-bathroom-fishers":{challenge:"A teenager's bathroom in Fishers that needed an update — something with more personality that could handle daily use while still being durable and easy to maintain.",approach:"We designed a bathroom with the teenager's input — durable materials that can handle daily use, a design with personality, and the Schluter waterproofing system on all tile surfaces. Modern fixtures and updated lighting complete the look.",result:"A stylish, functional bathroom designed for a teenager — durable enough for daily use, modern enough to impress friends, and properly waterproofed to last well beyond the teenage years."},
  "laundry-room-geist":{challenge:"A dated laundry room near Geist that wasn't keeping up with the rest of this Fishers home's quality and style.",approach:"We transformed the space with modern storage solutions, new countertops, updated flooring, and a fresh, clean design that matches the quality of the rest of the home.",result:"A compact laundry room transformed with smart storage and a clean, modern design — proving that every room in your home deserves attention to detail."},
  "modern-farmhouse-bathroom-fishers":{challenge:"The homeowner wanted a warm, modern farmhouse aesthetic — shiplap accents, wood-tone vanity, classic fixtures — but built with proper waterproofing and quality materials, not just the look.",approach:"We designed a modern farmhouse bathroom with shiplap accent walls, a warm wood-tone vanity, and classic black fixtures. Behind the farmhouse charm, the complete Schluter waterproofing system protects every tile surface. Licensed plumbing and electrical ensure everything functions perfectly.",result:"A warm, inviting modern farmhouse bathroom that balances rustic charm with certified craftsmanship — shiplap, wood tones, and classic fixtures, all built on a 25-year waterproofing foundation."},
  "basement-finish-westfield":{challenge:"A Westfield family wanted their unfinished basement turned into usable living space — but on a smart budget. They needed proof that quality doesn't require overspending.",approach:"We designed an efficient layout that maximized the available space without unnecessary extras. Quality materials, proper insulation, professional electrical work, and clean finishes — all focused on delivering the best result within the budget.",result:"A fast, efficient basement finish that added usable living space without breaking the budget. This project demonstrates our ability to deliver quality results at every price point — you don't need to overspend to get a great space."},
  "double-shower-carmel":{challenge:"A Carmel master bathroom that needed a premium upgrade — the homeowners wanted a spacious shower, modern finishes, and a design that matched the quality of their neighborhood.",approach:"We installed a luxurious double shower with custom tile work, frameless glass enclosure, and premium fixtures. The complete Schluter waterproofing system was installed throughout. An LED backlit mirror and updated vanity with modern hardware complete the transformation.",result:"A stunning Carmel bathroom with a spacious double shower, custom tile, frameless glass, and premium finishes throughout. Built on the Schluter waterproofing system with a 25-year manufacturer's warranty."},
  "pavilion-patio-fortville":{challenge:"A Fortville homeowner wanted a custom outdoor living space — a covered pavilion that could serve as an extension of their indoor living area for entertaining, family gatherings, and enjoying the property.",approach:"We designed and built a custom pavilion with a durable structure, quality roofing, and a layout designed for outdoor entertaining. The project showcases our ability to deliver custom outdoor living spaces that extend how families use their homes.",result:"A beautiful custom pavilion that transformed the backyard into a true outdoor living space — perfect for everything from family dinners to weekend entertaining. One of our most popular project showcases."},
  "stamped-concrete-fishers":{challenge:"The backyard needed a durable, attractive patio surface that could handle Indiana weather while providing a great space for outdoor entertaining.",approach:"We designed and installed a stamped concrete patio with a pattern and color that complements the home's exterior. Proper grading ensures water drainage away from the foundation.",result:"A beautiful stamped concrete patio that provides years of low-maintenance outdoor living space — durable enough for Indiana weather, attractive enough for weekend entertaining."},
  "stamped-concrete-noblesville":{challenge:"A Noblesville homeowner wanted a patio that looked like natural stone without the maintenance — a durable surface for outdoor living.",approach:"We installed stamped concrete with a natural stone pattern, proper drainage grading, and a durable sealer to protect against Indiana's freeze-thaw cycles.",result:"A stamped concrete patio that delivers the look of natural stone with the durability and low maintenance of concrete — a smart investment for Indiana outdoor living."},
  "composite-deck-fishers":{challenge:"The homeowner wanted a spacious outdoor space for entertaining but was tired of the annual staining and maintenance that comes with a wood deck.",approach:"We designed and built a premium composite deck with white railing, dual staircases, and a layout optimized for entertaining. Composite decking requires zero staining or sealing and lasts 25-30 years.",result:"A beautiful, spacious composite deck that will look this good for 25+ years — zero annual maintenance, no staining, no sealing. Just outdoor living space the homeowner can actually enjoy instead of maintain."},
  "wet-room-bathroom-fishers":{challenge:"These Fishers homeowners built their home several years ago and plan to stay — but their master bathroom needed a massive upgrade. They wanted a true wet room experience with premium finishes while being smart about where to invest, choosing to retain their existing vanity and focus the budget on the shower transformation.",approach:"We removed the existing tub and opened the space into a full wet room with floor-to-ceiling stacked vertical tile — including the shower ceiling. Floor-to-ceiling frameless glass panels open the space wide while containing water. A penny mosaic tile floor adds texture underfoot. We installed a Delta raincan dual showerhead system plus a dedicated heated vent fan inside the shower. Champagne bronze Delta trim ties everything together. Outside the shower, a full tile splash climbs from countertop to ceiling behind the double vanity. Oval mirrors and brass-accented sconces complete the look. The complete Schluter waterproofing system was installed throughout — critical for a wet room. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"This is what a true master bath should feel like — a complete wet room transformation that turned a dated builder-grade bathroom into a spa-worthy retreat. The homeowners saved smart by keeping their vanity while investing where it matters most: the shower experience, premium tile work, and proper Schluter waterproofing that protects their investment for 25+ years."},
  "three-bathroom-remodel-geist":{challenge:"This Geist-area family wanted to upgrade all three bathrooms at once — the master bath plus both bathrooms for their teenage and college-aged children. The kids' bathrooms were dated, and the master layout wasn't conducive to a large shower with an awkward entry door and linen closet eating up valuable space.",approach:"We modified the master's entry door location and reconfigured the linen closet to unlock room for the large shower. The master became a top-to-bottom transformation: vaulted ceilings, double vanities with backlit mirrors, a custom storage tower, freestanding soaker tub, navy crackle-glaze picket tile, champagne bronze fixtures, matte black hardware, herringbone floor tile, heated floors, and a vintage pendant over the tub. The children's bathrooms received complete remodels with warm wood-tone vanities and coordinated finishes. The complete Schluter waterproofing system was installed across all three bathrooms. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"Three beautifully remodeled bathrooms that transformed the entire home — a stunning master bath with navy crackle-glaze tile, freestanding tub, and a layout that finally works, plus two refreshed bathrooms for the kids. Every surface protected by Schluter waterproofing and 25-year warranty."},
  "basement-bathroom-carmel":{challenge:"After 20 years, this Carmel basement bathroom was long overdue for an upgrade. With their kids coming home from college for the summer, the homeowners wanted to surprise them with a completely refreshed space.",approach:"We gave this basement bathroom a full glow-up with marble-look polished porcelain tile flooring, a glass shower with brushed gold accents, a rich dark vanity with crisp quartz top, round mirror, and soft lighting. The complete Schluter waterproofing system was installed — especially critical in a below-grade basement bathroom. All plumbing by licensed plumber, all electrical by licensed electrician.",result:"A cohesive, luxury basement bath that feels both fresh and timeless — the perfect surprise for kids coming home from college. Built on proper Schluter waterproofing with a 25-year warranty."},
};

/* ─── Project Case Study Pages (19 pages) ─────────── */
function ProjectPage({project}){
  useCanonical("projects/"+project.slug);
  const[activeImg,setActiveImg]=useState(0);
  const story=project.story||PROJECT_STORIES[project.slug];

  useEffect(()=>{
    document.title=fitTitle(project.title+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(project.desc+" Schluter Pro Certified. Free estimates. (317) 279-4798"));
    window.scrollTo(0,0);
  },[project]);

  useJobberForm();

  const related=PROJECTS.filter(p=>p.slug!==project.slug&&(p.cat===project.cat||p.city===project.city)).slice(0,3);
  const serviceSlug=project.service==="Bathroom Remodeling"?"bathroom-remodeling":project.service==="Basement Finishing"?"basement-finishing":project.service==="Kitchen Remodeling"?"kitchen-remodeling":project.service==="Whole-Home & Multi-Room Renovation"?"whole-home-renovation":project.service==="Flooring Services"?"flooring-services":project.service==="Painting Services"?"painting-services":"decks-outdoor-living";

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Projects",url:"/#projects"},{name:project.title}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:project.title,description:project.desc,author:{"@type":"Organization",name:"HomeStar Services & Contracting"},publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"},image:project.images[0]?.src})}}/>

      <Nav isCity/>

      {/* Hero */}
      <section style={{position:"relative",padding:"140px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:10,marginBottom:18}}>
            <span style={{fontSize:11,fontWeight:700,letterSpacing:".07em",color:C.green,textTransform:"uppercase",background:C.greenMuted,padding:"4px 12px",borderRadius:50}}>{project.cat}</span>
            {project.city&&<span style={{fontSize:11,fontWeight:700,letterSpacing:".07em",color:"rgba(255,255,255,.4)",textTransform:"uppercase"}}>{project.city}, IN</span>}
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(26px,4vw,40px)",lineHeight:1.2,marginBottom:16}}>{project.title}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:16,lineHeight:1.7}}>{project.desc}</p>
        </div>
      </section>

      {/* Photo Gallery */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,marginBottom:16,background:"#f8f8f8",textAlign:"center"}}>
            <img src={project.images[activeImg]?.src} alt={project.images[activeImg]?.alt} style={{width:"100%",height:"auto",maxHeight:700,objectFit:"contain",display:"block"}} loading="lazy"/>
          </div>
          {project.images.length>1&&(
            <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:8}}>
              {project.images.map((img,i)=>
                <img key={i} src={img.src} alt={img.alt} onClick={()=>setActiveImg(i)} loading="lazy"
                  style={{width:80,height:60,objectFit:"cover",borderRadius:8,cursor:"pointer",border:activeImg===i?`2px solid ${C.green}`:`2px solid ${C.sand}`,opacity:activeImg===i?1:.6,transition:"all .2s"}}/>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Project Video */}
      {project.videoId&&(
        <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"VideoObject",name:project.videoTitle||project.title,description:project.videoDesc||project.desc,thumbnailUrl:`https://img.youtube.com/vi/${project.videoId}/hqdefault.jpg`,uploadDate:project.videoDate||"2026-06-01",contentUrl:`https://www.youtube.com/watch?v=${project.videoId}`,embedUrl:`https://www.youtube.com/embed/${project.videoId}`,publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>
          <div className="sec-in" style={{maxWidth:900}}>
            <div style={{textAlign:"center",marginBottom:36}}>
              <div className="lab" style={{color:C.green}}>Video Tour</div>
              <h2 className="ttl ttl-w">Watch the Full Walkthrough</h2>
            </div>
            <div style={{maxWidth:project.videoVertical===false?720:360,margin:"0 auto",borderRadius:16,overflow:"hidden",border:"1px solid rgba(255,255,255,.1)"}}>
              <YouTubeFacade id={project.videoId} title={project.videoTitle||project.title} vertical={project.videoVertical!==false}/>
            </div>
          </div>
        </section>
      )}

      {/* Client Testimonial Video */}
      {project.testimonialId&&(
        <section className="sec" style={{background:"#fff"}}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"VideoObject",name:project.testimonialTitle||`${project.title} — Client Testimonial`,description:project.testimonialDesc||`A HomeStar client shares her experience with the ${project.title} project.`,thumbnailUrl:`https://img.youtube.com/vi/${project.testimonialId}/hqdefault.jpg`,uploadDate:project.testimonialDate||"2026-06-01",contentUrl:`https://www.youtube.com/watch?v=${project.testimonialId}`,embedUrl:`https://www.youtube.com/embed/${project.testimonialId}`,publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>
          <div className="sec-in" style={{maxWidth:900}}>
            <div style={{textAlign:"center",marginBottom:36}}>
              <div className="lab" style={{color:C.green}}>In Their Words</div>
              <h2 className="ttl">Hear From This Client</h2>
              <p className="sub" style={{margin:"12px auto 0"}}>A homeowner shares her experience working with HomeStar on this project.</p>
            </div>
            <div style={{maxWidth:720,margin:"0 auto",borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,boxShadow:"0 10px 40px rgba(27,42,74,.08)"}}>
              <YouTubeFacade id={project.testimonialId} title={project.testimonialTitle||`${project.title} — Client Testimonial`} vertical={false}/>
            </div>
          </div>
        </section>
      )}

      {/* Project Story */}
      {story&&(
        <section className="sec" style={{background:C.cream}}>
          <div className="sec-in" style={{maxWidth:800}}>
            <div style={{display:"grid",gap:32}}>
              <div>
                <div className="lab">The Challenge</div>
                <h3 className="display" style={{color:C.navy,fontSize:20,marginBottom:12}}>What the Homeowner Wanted</h3>
                <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85}}>{story.challenge}</p>
              </div>
              <div>
                <div className="lab">Our Approach</div>
                <h3 className="display" style={{color:C.navy,fontSize:20,marginBottom:12}}>How We Built It</h3>
                {/* Split on blank lines so longer, multi-room approaches can run as real paragraphs.
                    Single-paragraph entries are unaffected. */}
                {String(story.approach).split(/\n\n+/).map((para,i)=><p key={i} style={{color:C.grayDark,fontSize:15,lineHeight:1.85}}>{para}</p>)}
              </div>
              <div>
                <div className="lab">The Result</div>
                <h3 className="display" style={{color:C.navy,fontSize:20,marginBottom:12}}>The Finished Space</h3>
                <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85}}>{story.result}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Before & After. Optional per project: `beforeAfter` holds pairs shot from the
          same position. Both images render into the same 3:4 box with object-fit:cover, so a
          near-square phone snap and a 3:4 camera frame still line up beside each other rather
          than one standing taller than the other. */}
      {project.beforeAfter?.length>0&&(
        <section className="sec" style={{background:"#fff"}}>
          <div className="sec-in" style={{maxWidth:900}}>
            <div className="lab">{"Before & After"}</div>
            <h3 className="display" style={{color:C.navy,fontSize:20,marginBottom:8}}>The Same Room, Rebuilt</h3>
            <p style={{color:C.gray,fontSize:14,lineHeight:1.7,marginBottom:26,maxWidth:580}}>Each pair is framed from roughly the same position, so what changed is the work rather than the camera angle.</p>
            <div style={{display:"grid",gap:30}}>
              {project.beforeAfter.map((pair,i)=>(
                <div key={i}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[["Before",pair.before],["After",pair.after]].map(([tag,src])=>(
                      <figure key={tag} style={{margin:0,position:"relative",borderRadius:12,overflow:"hidden",border:`1px solid ${C.sand}`,background:C.cream}}>
                        <img src={src} alt={`${pair.alt} \u2014 ${tag.toLowerCase()}`} loading="lazy" style={{display:"block",width:"100%",aspectRatio:"3 / 4",objectFit:"cover"}}/>
                        <figcaption style={{position:"absolute",top:9,left:9,padding:"4px 10px",borderRadius:999,fontSize:10,fontWeight:800,letterSpacing:".08em",textTransform:"uppercase",color:"#fff",background:tag==="Before"?"rgba(27,42,74,.82)":C.green}}>{tag}</figcaption>
                      </figure>
                    ))}
                  </div>
                  {pair.label&&<div style={{color:C.gray,fontSize:13,lineHeight:1.6,marginTop:10,textAlign:"center",maxWidth:640,marginLeft:"auto",marginRight:"auto"}}>{pair.label}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Project Details Card */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{background:C.cream,borderRadius:14,padding:"32px 36px",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:20}}>
            <div><div style={{color:C.gray,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Service</div><div style={{color:C.navy,fontWeight:700,fontSize:15}}>{project.service}</div></div>
            <div><div style={{color:C.gray,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Location</div><div style={{color:C.navy,fontWeight:700,fontSize:15}}>{project.city}, Indiana</div></div>
            <div><div style={{color:C.gray,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Waterproofing</div><div style={{color:C.navy,fontWeight:700,fontSize:15}}>Schluter Pro Certified</div></div>
            <div><div style={{color:C.gray,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Licensed Trades</div><div style={{color:C.navy,fontWeight:700,fontSize:15}}>Plumbing & Electrical</div></div>
            {project.investment&&<div><div style={{color:C.gray,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Investment</div><div style={{color:C.green,fontWeight:800,fontSize:15}}>{project.investment}</div></div>}
          </div>
          {project.designPartner&&(
            <div style={{marginTop:20,padding:"20px 24px",borderRadius:12,background:`linear-gradient(135deg,${C.navyDark},${C.navy})`,display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
              <div style={{flex:"1 1 300px"}}>
                <div style={{color:C.green,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Design Partner</div>
                <p style={{color:"rgba(255,255,255,.85)",fontSize:14,lineHeight:1.6,margin:0}}>Designed in collaboration with {project.designPartner.url?<a href={project.designPartner.url} target="_blank" rel="noopener noreferrer" style={{color:"#fff",fontWeight:700,textDecoration:"underline"}}>{project.designPartner.name}</a>:<strong style={{color:"#fff",fontWeight:700}}>{project.designPartner.name}</strong>}{project.designPartner.blurb||", one of the premier interior design firms in the Indianapolis area. HomeStar is proud to be one of their preferred contractors."}</p>
                <p style={{color:"rgba(255,255,255,.6)",fontSize:13.5,lineHeight:1.6,margin:"10px 0 0"}}><a href="/working-with-your-designer" style={{color:C.green,fontWeight:700,textDecoration:"none"}}>Learn how we collaborate with design firms →</a></p>
              </div>
            </div>
          )}
          {project.relatedPhase&&(()=>{
            /* Two-phase whole-home projects (e.g. the Zionsville basement and the main level above it)
               cross-link each other so a visitor landing on either phase can see the rest of the home. */
            const rp=project.relatedPhase;
            const other=PROJECTS.find(p=>p.slug===rp.slug);
            const thumb=other&&other.images&&other.images[0];
            return(
              <a href={`/projects/${rp.slug}`} style={{marginTop:20,padding:"20px 24px",borderRadius:12,background:"#fff",border:`2px solid ${C.green}`,display:"flex",alignItems:"center",gap:18,flexWrap:"wrap",textDecoration:"none",boxShadow:"0 2px 10px rgba(0,0,0,.05)"}}>
                {thumb&&<img src={thumb.src} alt={thumb.alt} loading="lazy" style={{width:96,height:96,objectFit:"cover",borderRadius:10,flexShrink:0}}/>}
                <div style={{flex:"1 1 260px"}}>
                  <div style={{color:C.green,fontSize:11,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:6}}>Same Home · {rp.label}</div>
                  <div style={{color:C.navy,fontWeight:800,fontSize:17,marginBottom:6}}>{rp.title}</div>
                  <p style={{color:C.grayDark,fontSize:14,lineHeight:1.6,margin:0}}>{rp.note}</p>
                  <div style={{color:C.green,fontWeight:700,fontSize:13.5,marginTop:10}}>See {rp.label.toLowerCase()} →</div>
                </div>
              </a>
            );
          })()}
          {(()=>{
            const svcSlugMap={"Bathroom Remodeling":"bathroom-remodeling","Kitchen Remodeling":"kitchen-remodeling","Basement Finishing":"basement-finishing","Flooring Services":"flooring-services","Painting Services":"painting-services","Decks & Outdoor Living":"deck-builder"};
            const svcSlug=svcSlugMap[project.service];
            const cityHubs=["Fishers","Carmel","Westfield","Noblesville","Zionsville","Geist","Fortville","McCordsville","Pendleton"];
            if(!svcSlug||!cityHubs.includes(project.city))return null;
            const url=`/${svcSlug}-${project.city.toLowerCase().replace(/ /g,"-")}-in`;
            const townContent=CITY_SVC_CONTENT[`${svcSlug}-${project.city}`];
            const featured=!!(townContent&&townContent.jobs&&townContent.jobs.some(j=>j.slug===project.slug));
            return(
              <div style={{marginTop:20,padding:"24px 28px",borderRadius:12,border:`1.5px solid ${C.green}`,background:C.greenMuted,display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
                <div style={{flex:"1 1 320px"}}>
                  <div style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:4}}>{featured?`See all our ${project.city} ${project.cat==="Bathroom"||project.cat==="Children's Bathroom"?"bathrooms":"projects"}`:`Looking for ${project.service} in ${project.city}?`}</div>
                  <p style={{color:C.grayDark,fontSize:14,lineHeight:1.6,margin:0}}>{featured?`This project is one of the ${project.city} jobs on our ${project.service.toLowerCase()} in ${project.city} page, with photos, write-ups and client reviews for each.`:`See our full ${project.service.toLowerCase()} services in ${project.city}, Indiana — costs, process, FAQs, and more.`}</p>
                </div>
                <a href={url} className="btn-g" style={{whiteSpace:"nowrap"}}>{project.service} in {project.city} {I.arrow}</a>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Related Projects */}
      {related.length>0&&(
        <section className="sec" style={{background:C.cream}}>
          <div className="sec-in">
            <div style={{textAlign:"center",marginBottom:32}}>
              <div className="lab">More Projects</div>
              <h2 className="ttl">Related Work</h2>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:18}}>
              {related.map(r=>
                <a key={r.slug} href={`/projects/${r.slug}`} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${C.sand}`,background:"#fff",textDecoration:"none",transition:"all .3s"}}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 36px rgba(0,0,0,.06)"}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                  <img src={r.images[0]?.src} alt={r.images[0]?.alt} style={{width:"100%",height:180,objectFit:"cover"}} loading="lazy"/>
                  <div style={{padding:"16px 18px"}}>
                    <span style={{fontSize:10,fontWeight:700,letterSpacing:".06em",color:C.green,textTransform:"uppercase"}}>{r.cat}</span>
                    <h4 className="display" style={{color:C.navy,fontSize:14,marginTop:4}}>{r.title}</h4>
                  </div>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"start"}}>
            <div style={{padding:"20px 0"}}>
              <div className="lab" style={{color:C.green}}>Start Your Project</div>
              <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3vw,32px)",marginBottom:16}}>Want Results Like This?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.7,marginBottom:24}}>We'd love to bring this level of craftsmanship to your home. Request a free estimate and let's talk about your vision.</p>
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                <a href="tel:+13172794798" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.phone} (317) 279-4798</a>
                <a href="mailto:eric@thehomestarservice.com" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.mail||"✉"} eric@thehomestarservice.com</a>
              </div>
              <div style={{marginTop:24,display:"flex",gap:16}}>
                <a href={`/${serviceSlug}`} style={{color:C.green,fontWeight:600,fontSize:13,textDecoration:"none"}}>← {project.service}</a>
                <a href="/#projects" style={{color:"rgba(255,255,255,.4)",fontWeight:600,fontSize:13,textDecoration:"none"}}>All Projects</a>
              </div>
            </div>
            <div style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── The Team ────────────────────────────────────
   One entry per person. To add someone: append an object here — nothing else in
   the page needs touching. `photo` is optional; anyone without one renders a
   monogram tile in the same shape, so the grid stays even while headshots trickle
   in. `authorSlug` links to an existing /about/<slug> E-E-A-T page where one
   exists. `knowsAbout` feeds the Person schema, which is what AI answers read. */
const TEAM = [
  {
    name:"Eric Farr", slug:"eric-farr", role:"Co-Founder",
    photo:"/images/team-eric-farr.jpg",
    photoAlt:"Eric Farr, Co-Founder of HomeStar Services & Contracting, Fishers Indiana",
    authorSlug:"eric-farr",
    focus:"Estimating, business planning and development, and client relationships",
    bio:"Eric built HomeStar alongside Co-Founder Robb Rice — a friend of more than 20 years — on a simple idea: homeowners deserve a remodeling experience that is transparent, well managed, and delivers craftsmanship they can count on. He oversees estimating, business planning and development, and client relationships, guiding homeowners through everything from kitchen and bathroom remodels to full basement finishes and whole-home renovations. His attention to detail, from scope development through material selections, is what keeps a project priced fairly, planned thoroughly and built to a high standard. A seasoned entrepreneur, Eric has founded and operated multiple successful businesses across central Indiana.",
    personal:"Above all a devoted husband and father — it is why he treats every client's home with the same care he would give his own. Outside work you will find him staying active with his wife and son, or cheering on the Indiana Hoosiers.",
    knowsAbout:["remodeling estimating","business planning and development","scope development","material selection","kitchen remodeling","bathroom remodeling","basement finishing","whole-home renovation"],
  },
  {
    name:"Robb Rice", slug:"robb-rice", role:"Co-Founder",
    photo:"/images/team-robb-rice.jpg",
    photoAlt:"Robb Rice, Co-Founder of HomeStar Services & Contracting, Fishers Indiana",
    authorSlug:"robb-rice",
    focus:"Real estate expertise, client success and operations support",
    bio:"Robb is a lifelong Fishers native with over 25 years of roots in the community and co-owner of HomeStar Services & Contracting. At HomeStar he is the company's real estate expert and its client success champion, making sure every homeowner's experience is as good as the finished room, and he supports the operations team in keeping every job moving. His experience in real estate runs deep — a licensed real estate agent and investor with nearly 10 years in the business, he has built a sharp eye for what makes a home both beautiful and valuable, from the studs up to the closing table.",
    personal:"A husband and proud father of two. He coaches his kids' sports teams, travels with his family, and is always up for trying a new restaurant around town. His commitment to the community shows up not just in the homes HomeStar transforms but in the relationships he has built here over two decades.",
    knowsAbout:["real estate","home resale value","real estate investment","client success","customer experience","remodeling operations","Fishers Indiana housing"],
  },
  {
    name:"Kristina W.", slug:"kristina-w", role:"Director of Operations",
    photo:"/images/team-kristina-w.jpg",
    photoAlt:"Kristina W., Director of Operations at HomeStar Services & Contracting, Fishers Indiana",
    focus:"Jobsite operations, trade coordination and scheduling",
    bio:"Kristina brings years of hands-on experience in residential remodeling, built through owning and operating her own remodeling business. What began with a specialization in tile grew into managing complete kitchen, bathroom and whole-home renovations, giving her a deep working knowledge of the construction process, trade coordination, materials, and the many details required to bring a renovation together successfully. As Director of Operations she turns each project from a plan into reality — coordinating schedules, managing jobsite operations, troubleshooting challenges and keeping work moving efficiently from start to finish. Once construction begins she is also a key point of communication for homeowners, helping navigate the day-to-day details and changes that naturally arise. With a strong appreciation for design, she collaborates with the team on revisions and solutions when a project needs adjusting in the field.",
    personal:"A proud mom of two boys who loves traveling, trying new restaurants and spending time with her family. She brings the same energy to her work that she does to life — driven, creative, detail-oriented and always ready for the next project.",
    knowsAbout:["construction operations","trade coordination","project scheduling","tile installation","jobsite management","kitchen and bathroom renovation"],
  },
  {
    name:"Summer S.", slug:"summer-s", role:"Project Coordinator",
    photo:"/images/team-summer-s.jpg",
    photoAlt:"Summer S., Project Coordinator at HomeStar Services & Contracting, Fishers Indiana",
    focus:"Client, designer and vendor coordination",
    bio:"With nearly 10 years of experience in residential design and project coordination, Summer has a passion for creating beautiful, functional spaces that truly feel like home. As Project Coordinator she works closely with clients, designers, contractors and vendors to carry projects from initial concept through completion. Her experience spans kitchens, bathrooms, laundry rooms, flooring and whole-home renovations, with a strong focus on organization, communication, attention to detail and thoughtful design.",
    personal:"A proud wife and girl mom who treasures time with her family. Her love of creating welcoming spaces extends well beyond work — she believes a home should reflect the people who live there, and be where life's most meaningful moments happen.",
    knowsAbout:["residential design","project coordination","selections and vendor management","kitchen and bathroom design","flooring","whole-home renovation"],
  },
  {
    name:"Miguel V.", slug:"miguel-v", role:"Carpenter",
    photo:"/images/team-miguel-v.jpg",
    photoAlt:"Miguel V., Carpenter at HomeStar Services & Contracting, Fishers Indiana",
    focus:"Custom carpentry, finish work and on-site problem solving",
    bio:"Miguel brings nine years of experience in remodeling and carpentry, and a strong passion for quality craftsmanship, to every project. He specializes in custom carpentry, finish work and bringing unique ideas to life, working on high-end remodels throughout Fishers and the surrounding area — kitchens, bathrooms, basements and custom renovations. His hands-on experience lets him approach each project with confidence and creativity, and he is known for working independently, solving problems on the job and adapting when a project calls for a creative solution. Whether it is precise finish work or a custom carpentry detail, he takes pride in craftsmanship that meets the standard of the home and the homeowner.",
    personal:"Miguel believes a successful remodel is about more than building — it is about building trust. He values clear communication and professionalism, and making sure homeowners feel confident throughout the process.",
    knowsAbout:["custom carpentry","finish carpentry","trim and millwork","remodeling craftsmanship","kitchen remodeling","bathroom remodeling","basement finishing"],
  },
  {
    /* Bio from Ben's own words, sent by Eric 2026-12-07 */
    name:"Ben W.", slug:"ben-w", role:"Project Manager",
    photo:"/images/team-ben-w.jpg",
    photoAlt:"Ben W., Project Manager at HomeStar Services & Contracting, Fishers Indiana",
    focus:"Keeping projects organized, on schedule and moving forward",
    bio:"Ben is all about keeping things organized, on schedule and moving in the right direction. As Project Manager he enjoys taking on new challenges and solving problems, and he makes sure every detail of a project comes together smoothly. Easygoing and dependable, he is always excited to meet new clients and help turn their vision into reality.",
    personal:"Ben believes the best experiences come from good communication, trust, and enjoying the journey along the way.",
    knowsAbout:["project management","project scheduling","problem solving","client communication","residential remodeling"],
  },
  {
    /* Bio from the description Eric sent 2026-12-07. It names no title, so the
       role stays general until Eric gives one. */
    name:"Audiel M.", slug:"audiel-m", role:"Team Member",
    photo:"/images/team-audiel-m.jpg",
    photoAlt:"Audiel M., Team Member at HomeStar Services & Contracting, Fishers Indiana",
    focus:"Dedication, attention to detail and a good result on every project",
    bio:"Audiel is dedicated, responsible and committed, and he takes pride in every project he is part of. When he is working on something he gives it his best, pays close attention to detail and always looks for a good result, and when a challenge comes up he enjoys finding the solution and does not give up easily. He enjoys learning new things and working across different areas of a project, developing his skills with every job.",
    personal:"Audiel enjoys what he does and is proud to keep learning and improving with every project, contributing work that both he and the team can be proud of.",
    knowsAbout:["residential remodeling","attention to detail","problem solving"],
  },
];

const TEAM_FAQ = [
  {q:"Who owns HomeStar Services & Contracting?",
   a:"HomeStar Services & Contracting is co-owned by Eric Farr and Robb Rice, friends of more than 20 years who founded the company together. Eric leads estimating, business planning and development, and client relationships. Robb, a lifelong Fishers native and licensed real estate agent with nearly 10 years as an agent and investor, is the company's real estate expert and client success champion, and supports operations. Both are based in Fishers, Indiana."},
  {q:"Who manages my remodel day to day?",
   a:"Kristina W., Director of Operations, coordinates schedules, jobsite operations and the trades once construction begins, and is a key point of contact for homeowners through the build. Summer S., Project Coordinator, works with clients, designers and vendors to carry the project from initial concept through completion. Ben W., Project Manager, keeps each job organized, on schedule and moving in the right direction. You are not handed off to a stranger — the same people stay with your project start to finish."},
  {q:"What certifications and credentials does the HomeStar team hold?",
   a:"HomeStar is Schluter Pro Certified for tile and waterproofing, licensed and insured, accredited by the Better Business Bureau, and a member of the Builders Association of Greater Indianapolis (BAGI). Plumbing and electrical work is performed by licensed plumbers and licensed electricians."},
  {q:"How much remodeling experience does the HomeStar team have?",
   a:"The team combines decades of residential remodeling experience: a Director of Operations who previously owned and operated her own remodeling business and specialized in tile, a Project Coordinator with nearly 10 years in residential design and coordination, a carpenter with nine years in remodeling and finish carpentry, and two founders with backgrounds in real estate and small-business ownership. HomeStar has completed 100+ projects across Hamilton County, Indiana."},
  {q:"Where is the HomeStar team based?",
   a:"HomeStar Services & Contracting is based in Fishers, Indiana and serves Hamilton County and the greater Indianapolis area, including Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville and Pendleton."},
];

const teamInitials=n=>n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

/* Portrait plate. Anyone without a headshot yet gets a monogram on the same 4:5
   plate, in the same warm palette — so a half-photographed roster still reads as
   one deliberate set rather than a row of broken images. */
function TeamPortrait({m,rounded=18}){
  if(m.photo) return <img src={m.photo} alt={m.photoAlt||`${m.name}, ${m.role} at HomeStar Services & Contracting`} loading="lazy" width="1200" height="1500" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",borderRadius:rounded}}/>;
  return(
    <div aria-hidden="true" style={{width:"100%",height:"100%",borderRadius:rounded,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",background:`linear-gradient(150deg,${C.cream} 0%,${C.sand} 100%)`,border:`1px solid ${C.sand}`,overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,background:`radial-gradient(circle at 30% 25%,${C.greenMuted} 0%,transparent 55%)`}}/>
      <span className="display" style={{position:"relative",color:C.navy,opacity:.22,fontSize:"clamp(56px,7vw,84px)",fontWeight:800,letterSpacing:".02em"}}>{teamInitials(m.name)}</span>
    </div>
  );
}

function ExpertiseChips({items,limit=4}){
  return(
    <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
      {items.slice(0,limit).map(k=>
        <span key={k} style={{background:"rgba(92,184,50,.07)",color:C.grayDark,fontSize:11.5,fontWeight:600,padding:"6px 12px",borderRadius:20,border:"1px solid rgba(92,184,50,.22)"}}>{k}</span>)}
    </div>
  );
}

/* Founder row — big portrait, generous air, quote pulled from the same
   AUTHORS.philosophy string the /about pages publish, so the two never drift. */
function FounderRow({m,flip}){
  const[ref,vis]=useVis(0.15);
  const quote=m.authorSlug&&AUTHORS[m.authorSlug]?AUTHORS[m.authorSlug].philosophy:null;
  return(
    <div ref={ref} className="team-row" style={{display:"grid",gridTemplateColumns:"minmax(0,5fr) minmax(0,7fr)",gap:"clamp(28px,5vw,64px)",alignItems:"center",marginBottom:"clamp(48px,7vw,92px)"}}>
      <div style={{order:flip?2:1,opacity:vis?1:0,transform:vis?"none":"translateY(26px)",transition:"opacity .7s ease-out,transform .7s ease-out"}}>
        <div style={{aspectRatio:"4 / 5",borderRadius:18,overflow:"hidden",boxShadow:"0 34px 70px -34px rgba(17,29,53,.55)"}}>
          <TeamPortrait m={m}/>
        </div>
      </div>
      <div style={{order:flip?1:2,opacity:vis?1:0,transform:vis?"none":"translateY(26px)",transition:"opacity .7s ease-out .12s,transform .7s ease-out .12s"}}>
        <div className="lab" style={{marginBottom:10}}>{m.role}</div>
        <h3 className="display" style={{color:C.navy,fontSize:"clamp(26px,3.2vw,36px)",lineHeight:1.12,margin:"0 0 14px"}}>{m.name}</h3>
        <p style={{color:C.navy,fontSize:16.5,fontWeight:600,lineHeight:1.65,margin:"0 0 20px"}}>{m.focus}</p>
        {quote&&
          <blockquote style={{borderLeft:`3px solid ${C.green}`,padding:"2px 0 2px 20px",margin:"0 0 22px"}}>
            <p className="display" style={{color:C.navy,fontSize:"clamp(17px,1.9vw,20px)",lineHeight:1.55,margin:0,fontWeight:600}}>“{quote}”</p>
          </blockquote>}
        <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.85,margin:"0 0 16px"}}>{m.bio}</p>
        <p style={{color:C.gray,fontSize:15,lineHeight:1.8,margin:"0 0 22px"}}>{m.personal}</p>
        <ExpertiseChips items={m.knowsAbout} limit={5}/>
        {m.authorSlug&&
          <a href={"/about/"+m.authorSlug} style={{marginTop:22,color:C.green,fontWeight:700,fontSize:14.5,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:8}}>More about {m.name.split(" ")[0]} {I.arrow}</a>}
      </div>
    </div>
  );
}

function TeamMemberCard({m}){
  const[hov,setHov]=useState(false);
  const[ref,vis]=useVis(0.12);
  return(
    <article ref={ref}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:"#fff",border:`1px solid ${hov?"rgba(92,184,50,.35)":C.sand}`,borderRadius:18,overflow:"hidden",display:"flex",flexDirection:"column",height:"100%",
        transform:vis?(hov?"translateY(-6px)":"none"):"translateY(24px)",opacity:vis?1:0,
        boxShadow:hov?"0 26px 54px -26px rgba(17,29,53,.4)":"0 1px 2px rgba(17,29,53,.04)",
        transition:"opacity .7s ease-out,transform .35s ease-out,box-shadow .35s ease-out,border-color .35s ease-out"}}>
      {m.photo&&
        <div style={{padding:14,paddingBottom:0}}>
          <div style={{aspectRatio:"4 / 5",overflow:"hidden",borderRadius:14}}><TeamPortrait m={m} rounded={14}/></div>
        </div>}
      <div style={{padding:m.photo?"20px 24px 26px":"28px 24px 26px",display:"flex",flexDirection:"column",flex:1}}>
        {m.photo
          ? <>
              <h3 className="display" style={{color:C.navy,fontSize:22,margin:"0 0 5px",lineHeight:1.2}}>{m.name}</h3>
              <div style={{color:C.green,fontSize:11.5,fontWeight:800,letterSpacing:".12em",textTransform:"uppercase",marginBottom:14}}>{m.role}</div>
            </>
          : <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:18}}>
              <div aria-hidden="true" style={{width:66,height:66,flexShrink:0,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:`linear-gradient(145deg,${C.navy},${C.navyLight})`,boxShadow:`0 0 0 4px ${C.greenMuted}`}}>
                <span className="display" style={{color:"#fff",fontSize:22,fontWeight:800,letterSpacing:".03em"}}>{teamInitials(m.name)}</span>
              </div>
              <div style={{minWidth:0}}>
                <h3 className="display" style={{color:C.navy,fontSize:22,margin:"0 0 4px",lineHeight:1.2}}>{m.name}</h3>
                <div style={{color:C.green,fontSize:11.5,fontWeight:800,letterSpacing:".12em",textTransform:"uppercase"}}>{m.role}</div>
              </div>
            </div>}
        <p style={{color:C.navy,fontSize:15,fontWeight:600,lineHeight:1.6,margin:"0 0 14px"}}>{m.focus}</p>
        <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.8,margin:"0 0 14px"}}>{m.bio}</p>
        <p style={{color:C.gray,fontSize:14,lineHeight:1.78,margin:"0 0 20px"}}>{m.personal}</p>
        <div style={{marginTop:"auto"}}><ExpertiseChips items={m.knowsAbout}/></div>
      </div>
    </article>
  );
}

function TeamPage(){
  const[faqOpen,setFaqOpen]=useState(null);
  useCanonical("team");
  useEffect(()=>{
    document.title=fitTitle("Meet the HomeStar Team | Remodeling Experts in Fishers, Indiana");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Meet the people behind HomeStar Services & Contracting — co-founders Eric Farr and Robb Rice, Director of Operations Kristina W. and Project Coordinator Summer S. Schluter Pro Certified remodeling in Fishers, Carmel, Westfield and Hamilton County, Indiana. (317) 279-4798"));
    window.scrollTo(0,0);
  },[]);

  const founders=TEAM.filter(m=>m.role==="Co-Founder");
  const staff=TEAM.filter(m=>m.role!=="Co-Founder");

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Our Team"}]}/>
      <FaqSchema faqs={TEAM_FAQ}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":"AboutPage",
        name:"Meet the HomeStar Team",
        url:"https://www.thehomestarservice.com/team",
        description:"The people behind HomeStar Services & Contracting, a Schluter Pro Certified remodeling company in Fishers, Indiana.",
        mainEntity:{
          "@type":"HomeAndConstructionBusiness",
          name:"HomeStar Services & Contracting",
          url:"https://www.thehomestarservice.com",
          telephone:"+1-317-279-4798",
          address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},
          aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"},
          founder:founders.map(m=>({"@type":"Person",name:m.name,jobTitle:m.role,url:"https://www.thehomestarservice.com/about/"+m.authorSlug})),
          employee:TEAM.map(m=>({
            "@type":"Person",name:m.name,jobTitle:m.role,
            description:m.focus,
            knowsAbout:m.knowsAbout,
            ...(m.photo?{image:"https://www.thehomestarservice.com"+m.photo}:{}),
            ...(m.authorSlug?{url:"https://www.thehomestarservice.com/about/"+m.authorSlug}:{}),
            worksFor:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"},
          })),
        },
      })}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"156px 24px 200px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`,overflow:"hidden"}}>
        <div aria-hidden="true" style={{position:"absolute",top:-160,right:-120,width:520,height:520,borderRadius:"50%",background:"radial-gradient(circle,rgba(92,184,50,.16) 0%,transparent 68%)"}}/>
        <div style={{position:"relative",maxWidth:860,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:24}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>THE PEOPLE BEHIND THE WORK</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(32px,5.4vw,52px)",lineHeight:1.08,marginBottom:20,letterSpacing:"-.01em"}}>Meet the HomeStar Team</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.58)",fontSize:"clamp(16px,1.9vw,18.5px)",lineHeight:1.65,maxWidth:660,margin:"0 auto"}}>A remodel is only ever as good as the people running it. These are the people who price your project, schedule your trades, pick up the phone, and stand in your house until the work is right.</p>
        </div>
      </section>

      {/* Group shot, lifted into the hero so the page opens on faces */}
      <section style={{background:"#fff",padding:"0 24px"}}>
        <figure style={{maxWidth:1160,margin:"-150px auto 0",position:"relative"}}>
          <div style={{position:"relative",borderRadius:22,overflow:"hidden",boxShadow:"0 46px 90px -40px rgba(17,29,53,.62)"}}>
            <img src="/images/team-group.jpg" alt="The HomeStar Services & Contracting team in a finished lower level in Zionsville, Indiana" width="2000" height="1333" style={{width:"100%",height:"auto",display:"block"}}/>
            <div style={{position:"absolute",left:0,right:0,bottom:0,height:"46%",background:"linear-gradient(to top,rgba(17,29,53,.82) 0%,rgba(17,29,53,.35) 45%,transparent 100%)"}}/>
            <figcaption style={{position:"absolute",left:0,right:0,bottom:0,padding:"clamp(18px,3vw,30px)",color:"rgba(255,255,255,.9)",fontSize:"clamp(13px,1.5vw,15px)",fontWeight:500,textAlign:"center"}}>
              Office and field together, in a lower level we finished in Zionsville.
            </figcaption>
          </div>
        </figure>
      </section>

      <section style={{background:"#fff",padding:"clamp(48px,7vw,76px) 24px 0"}}>
        <div style={{maxWidth:820,margin:"0 auto"}}>
          <div style={{background:C.cream,border:`1px solid ${C.sand}`,borderRadius:18,padding:"clamp(26px,4vw,36px)"}}>
            <div className="lab" style={{marginBottom:12}}>Quick Answer</div>
            <p style={{color:C.navy,fontSize:"clamp(15.5px,1.8vw,17px)",lineHeight:1.8,margin:0,fontWeight:500}}>HomeStar Services &amp; Contracting is co-owned by <strong>Eric Farr</strong> and <strong>Robb Rice</strong>, friends of more than 20 years, and based in Fishers, Indiana. Eric leads estimating, business planning and development, and client relationships; Robb, with nearly 10 years as a licensed real estate agent and investor, is the company's real estate expert and client success champion, and supports operations. <strong>Kristina W.</strong>, Director of Operations, previously owned her own remodeling business and runs jobsite operations and trade coordination. <strong>Summer S.</strong>, Project Coordinator, brings nearly 10 years in residential design and carries projects from concept through completion. <strong>Miguel V.</strong>, Carpenter, has nine years in remodeling and carpentry and handles custom carpentry and finish work. <strong>Ben W.</strong>, Project Manager, keeps every job organized and on schedule, and <strong>Audiel M.</strong> rounds out the crew. The company is Schluter Pro Certified, licensed and insured, BBB accredited, and has completed 100+ projects across Hamilton County, Indiana.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:1120}}>
          <div style={{textAlign:"center",marginBottom:"clamp(40px,6vw,64px)"}}><div className="lab">Ownership</div><h2 className="ttl" style={{marginBottom:0}}>The Founders</h2></div>
          {founders.map((m,i)=><FounderRow key={m.slug} m={m} flip={i%2===1}/>)}
        </div>
      </section>

      {/* Founders together — full-bleed split, image to the edge */}
      <section style={{background:C.navyDark,overflow:"hidden"}}>
        <div className="team-split" style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)",alignItems:"stretch"}}>
          {/* Square source + a face-biased focal point. The cell's height is driven by the
              text column beside it, so it can end up short and wide on large screens; anchoring
              at 24% keeps both faces in frame instead of cropping heads off. */}
          <img className="team-split-img" src="/images/team-founders.jpg" alt="HomeStar co-founders Eric Farr and Robb Rice in a finished basement bar in Zionsville, Indiana" loading="lazy" width="1400" height="1400" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center 24%",display:"block",minHeight:400,maxHeight:660}}/>
          <div style={{padding:"clamp(40px,6vw,76px) clamp(26px,5vw,64px)",display:"flex",flexDirection:"column",justifyContent:"center"}}>
            <div className="lab" style={{marginBottom:12}}>Why HomeStar Exists</div>
            <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3.4vw,34px)",lineHeight:1.15,margin:"0 0 20px"}}>Two friends, one standard</h2>
            <p style={{color:"rgba(255,255,255,.62)",fontSize:"clamp(15px,1.8vw,16.5px)",lineHeight:1.85,margin:"0 0 16px"}}>Eric and Robb started HomeStar after watching too many homeowners get burned by contractors who cut corners, went quiet mid-project, or priced work they never intended to honor. Their answer was to run it the other way around: itemized pricing before demolition, licensed tradespeople on every trade, and a warranty that means something.</p>
            <p style={{color:"rgba(255,255,255,.62)",fontSize:"clamp(15px,1.8vw,16.5px)",lineHeight:1.85,margin:0}}>Every client gets a <a href="/client-portal" style={{color:C.greenLight,fontWeight:700,textDecoration:"none"}}>private project portal</a> — live phase status, selections tracked against allowances in real time, and change orders signed before any scope change proceeds.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:1120}}>
          <div style={{textAlign:"center",marginBottom:"clamp(36px,5vw,52px)"}}><div className="lab">Who Runs Your Project</div><h2 className="ttl" style={{marginBottom:14}}>Operations, Coordination &amp; Craft</h2>
            <p style={{color:C.grayDark,fontSize:16,lineHeight:1.8,maxWidth:660,margin:"0 auto"}}>Estimating gets a project priced. These are the people who get it built — the ones you talk to once work starts, and the ones with the tools in their hands.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:28}}>
            {staff.map(m=><TeamMemberCard key={m.slug} m={m}/>)}
          </div>
          <p style={{color:C.gray,fontSize:14.5,textAlign:"center",marginTop:34}}>More of the team — field leads and trade partners — is being added here as photos and profiles are finalized.</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{textAlign:"center",marginBottom:"clamp(32px,5vw,46px)"}}><div className="lab">Credentials</div><h2 className="ttl" style={{marginBottom:0}}>What the Team Is Certified In</h2></div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:20}}>
            {[
              {t:"Schluter Pro Certified",d:"Certified on the Schluter waterproofing system — Ditra for floors, Kerdi for walls — with a 25-year manufacturer warranty behind the assembly."},
              {t:"Licensed & Insured",d:"Licensed and insured contractor. Plumbing and electrical work is performed by licensed plumbers and licensed electricians."},
              {t:"BBB Accredited",d:"Accredited by the Better Business Bureau, with a 5.0 rating across 90 Google reviews."},
              {t:"BAGI Member",d:"Member of the Builders Association of Greater Indianapolis."},
            ].map(c=>
              <div key={c.t} style={{background:"#fff",border:`1px solid ${C.sand}`,borderRadius:16,padding:"26px 24px",display:"flex",flexDirection:"column"}}>
                <div style={{width:38,height:38,borderRadius:10,background:C.greenMuted,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16}}>{I.check}</div>
                <h3 style={{color:C.navy,fontSize:16,fontWeight:800,margin:"0 0 9px"}}>{c.t}</h3>
                <p style={{color:C.grayDark,fontSize:14,lineHeight:1.75,margin:0}}>{c.d}</p>
              </div>)}
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:820}}>
          <div style={{textAlign:"center",marginBottom:34}}><div className="lab">Common Questions</div><h2 className="ttl">About Our Team</h2></div>
          {TEAM_FAQ.map((f,i)=>
            <div key={f.q} style={{background:"#fff",border:`1px solid ${C.sand}`,borderRadius:12,marginBottom:10,overflow:"hidden"}}>
              <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",textAlign:"left",padding:"18px 22px",background:"none",border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",gap:14,color:C.navy,fontSize:15.5,fontWeight:700,fontFamily:"inherit"}}>
                {f.q}<span style={{flexShrink:0,transform:faqOpen===i?"rotate(180deg)":"none",transition:"transform .25s",display:"flex"}}>{I.chevDown}</span>
              </button>
              {faqOpen===i&&<div style={{padding:"0 22px 20px"}}><p style={{color:C.grayDark,fontSize:15,lineHeight:1.8,margin:0}}>{f.a}</p></div>}
            </div>)}
        </div>
      </section>

      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in" style={{maxWidth:760,textAlign:"center"}}>
          <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3.4vw,32px)",marginBottom:14}}>Talk to the people who will build it</h2>
          <p style={{color:"rgba(255,255,255,.55)",fontSize:16,lineHeight:1.7,marginBottom:28}}>No call center, no rotating project managers. You meet the team that prices your remodel and the team that runs it.</p>
          <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
            <a href="/#estimate" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"16px 32px",borderRadius:12,background:C.green,color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>Request a Free Estimate {I.arrow}</a>
            <a href="tel:+13172794798" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"16px 32px",borderRadius:12,background:"rgba(255,255,255,.08)",border:"1px solid rgba(255,255,255,.18)",color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>{I.phone} (317) 279-4798</a>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Author / E-E-A-T Pages ─────────────────────── */
const AUTHORS = {
  "eric-farr":{
    name:"Eric Farr",slug:"eric-farr",role:"Co-Founder",
    bio:"Eric co-founded HomeStar Services & Contracting with a clear mission: deliver the kind of remodeling quality that homeowners in Hamilton County deserve — honest pricing, certified craftsmanship, and results that last. With a background in real estate and small business, Eric brings a homeowner's perspective to every project. He understands that a remodeling project isn't just about tile and fixtures — it's about trust, communication, and protecting one of your biggest investments.",
    credentials:["Schluter Pro Certified","Licensed & Insured Contractor","Member, Better Business Bureau","100+ Hamilton County Projects Completed"],
    philosophy:"Every home we work on gets treated like it's our own. That means no shortcuts on waterproofing, no unlicensed tradespeople, and no vague estimates. We show you exactly what you're getting before we start — with 3D renderings, itemized pricing, and a timeline we actually stick to.",
    email:"eric@thehomestarservice.com",
  },
  "robb-rice":{
    name:"Robb Rice",slug:"robb-rice",role:"Co-Founder",
    bio:"Robb co-founded HomeStar Services & Contracting alongside Eric with a shared commitment to quality and integrity. Together, they've built HomeStar into a trusted name across Hamilton County — known for bathroom transformations, basement finishes, and kitchen remodels that are built to last. Robb's hands-on approach and attention to detail ensure that every project meets the high standard HomeStar is known for.",
    credentials:["Schluter Pro Certified","Licensed & Insured Contractor","Experienced in Residential Construction","Serving Hamilton County Communities"],
    philosophy:"We started HomeStar because we saw too many homeowners getting burned by contractors who cut corners. Our promise is simple: we use the best materials, hire licensed professionals for every trade, and stand behind our work with real warranties — not empty promises.",
    email:"thehomestarservice@gmail.com",
  },
};

function AuthorPage({author}){
  useCanonical("about/"+author.slug);

  useEffect(()=>{
    document.title=fitTitle(author.name+" — "+author.role+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(`${author.name}, ${author.role} of HomeStar Services & Contracting. Schluter Pro Certified home remodeling in Hamilton County, Indiana.`));
    window.scrollTo(0,0);
  },[author]);

  const authorPosts=BLOG.filter(()=>true); /* All posts attributed to both founders */

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"About",url:"/#about"},{name:author.name}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Person",name:author.name,jobTitle:author.role,worksFor:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"},knowsAbout:["bathroom remodeling","kitchen remodeling","basement finishing","Schluter waterproofing system","home renovation"],email:author.email})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:700,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>{author.role.toUpperCase()}</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(32px,5vw,48px)",lineHeight:1.1,marginBottom:16}}>{author.name}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:17,lineHeight:1.7}}>{author.role}, HomeStar Services & Contracting</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">Background</div>
            <h2 className="ttl">About {author.name}</h2>
          </div>
          <p style={{color:C.grayDark,fontSize:16,lineHeight:1.85,marginBottom:24}}>{author.bio}</p>
          <div style={{background:C.cream,borderRadius:14,padding:"28px 32px",marginBottom:24}}>
            <h3 className="display" style={{color:C.navy,fontSize:17,marginBottom:16}}>Credentials & Certifications</h3>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:10}}>
              {author.credentials.map(c=>
                <div key={c} style={{display:"flex",alignItems:"center",gap:10,color:C.grayDark,fontSize:14}}>{I.check} {c}</div>
              )}
            </div>
          </div>
          <div style={{background:C.cream,borderRadius:14,padding:"28px 32px"}}>
            <h3 className="display" style={{color:C.navy,fontSize:17,marginBottom:12}}>Philosophy</h3>
            <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,margin:0,fontStyle:"italic"}}>"{author.philosophy}"</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">Articles</div>
            <h2 className="ttl">Written by {author.name}</h2>
          </div>
          <div style={{display:"grid",gap:12}}>
            {authorPosts.map(b=>
              <a key={b.slug} href={`/blog/${b.slug}`} style={{padding:"20px 24px",borderRadius:12,background:"#fff",border:`1px solid ${C.sand}`,textDecoration:"none",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"all .3s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand}}>
                <div>
                  <span style={{fontSize:10,fontWeight:700,letterSpacing:".06em",color:C.green,textTransform:"uppercase"}}>{b.cat} · {b.read}</span>
                  <h4 className="display" style={{color:C.navy,fontSize:15,marginTop:4}}>{b.title}</h4>
                </div>
                <span style={{color:C.green,flexShrink:0,marginLeft:16}}>{I.arrow}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{textAlign:"center"}}>
          <h2 className="ttl">Work With {author.name}</h2>
          <p className="sub" style={{margin:"0 auto 28px"}}>Ready to start your remodeling project? {author.name} and the HomeStar team are here to help.</p>
          <div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="/#estimate" className="btn-g">Get a Free Estimate {I.arrow}</a>
            <a href="tel:+13172794798" className="btn-w">{I.phone} (317) 279-4798</a>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Pillar/Hub Guide Pages (5 pages) ────────────── */
const GUIDES = {
  "bathroom-remodeling-hamilton-county":{
    title:"Bathroom Remodeling in Hamilton County, Indiana: 2026 Costs & Contractor Guide",
    metaDesc:"2026 bathroom remodeling guide for Hamilton County, Indiana — serving Fishers, Carmel, Noblesville & Westfield, IN. Real Indiana costs ($15K–$50K+), week-by-week timeline, Schluter waterproofing, and how to pick a local contractor.",
    service:"Bathroom Remodeling",serviceSlug:"bathroom-remodeling",
    sections:[
      {h:"What Does a Bathroom Remodel Cost in Hamilton County?",p:["Bathroom remodeling costs in Hamilton County vary significantly by scope. A basic refresh — new vanity, faucet, mirror, light fixture, and paint — typically runs $8,000 to $12,000. A mid-range remodel with full gut, new tile shower, vanity, fixtures, and lighting runs $15,000 to $30,000. High-end spa-level renovations with custom tile, frameless glass, freestanding tubs, heated floors, and premium fixtures range from $30,000 to $50,000+.","The biggest cost variable is tile. A standard subway tile shower costs significantly less than a floor-to-ceiling large-format installation. The scope of plumbing changes also matters — relocating a shower valve or adding a drain line costs more than replacing fixtures in place."]},
      {h:"How Long Does a Bathroom Remodel Take?",p:["Most mid-range bathroom remodels in Hamilton County take 3-4 weeks from demolition to walkthrough. A basic refresh takes 1-1.5 weeks. Spa-level renovations with layout changes take 4-5 weeks. The most common cause of delays isn't construction — it's material lead times. Specialty tile and custom vanities can have 2-3 week lead times, so start the planning process 4-6 weeks before you want construction to begin."]},
      {h:"Why Waterproofing Is the Most Important Decision",p:["The material behind your tile matters more than the tile itself. Standard cement board is water-resistant, not waterproof — it absorbs moisture over time, leading to mold, rot, and tile failure within 3-7 years. The Schluter waterproofing system (Kerdi for walls, Ditra for floors) is 100% waterproof and absorbs structural movement that would otherwise crack grout and loosen tiles.","At HomeStar, every bathroom uses the complete Schluter system — not as an upgrade, but as our standard. Our installers are Schluter Pro Certified, qualifying every project for a 25-year manufacturer's warranty. This is the single most important quality differentiator in bathroom remodeling."]},
      {h:"Choosing the Right Tile for Your Shower",p:["Porcelain tile is the gold standard for showers — dense, low-porosity, and available in virtually any style. Large-format porcelain (12x24 and larger) is the dominant choice in Hamilton County because fewer grout lines mean a cleaner look and easier maintenance. Natural stone is beautiful but requires regular sealing. For shower floors, small mosaic tiles provide essential slip resistance."]},
      {h:"Walk-In Showers vs Bathtubs: The Hamilton County Trend",p:["The most consistent trend in Hamilton County bathrooms is the conversion of tub/shower combos to walk-in showers. Homeowners in their 40s-60s are choosing spacious, curbless or low-curb showers that are easier to use, easier to clean, and age-in-place friendly. Freestanding soaking tubs remain popular in luxury remodels as a design feature, but the standard built-in tub is disappearing from master bathrooms."]},
      {h:"Licensed Trades: Why It Matters",p:["Every bathroom remodel involves plumbing and electrical work. At HomeStar, all plumbing is performed by licensed plumbers and all electrical by licensed electricians. Many contractors use general laborers for these tasks to save money. The difference shows up during inspection — and in the safety and longevity of the work. Always ask your contractor if their plumbers and electricians are individually licensed."]},
      {h:"How to Get Started",p:["Call HomeStar at (317) 279-4798 or request a free estimate at thehomestarservice.com. We'll visit your home, walk the space with you, create 3D design renderings, and provide a detailed, itemized estimate. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, Fortville, McCordsville, and Pendleton."]},
    ],
    faq:[
      {q:"What's the average bathroom remodel cost in Fishers?",a:"Mid-range bathroom remodels in Fishers typically cost $15,000-$30,000. Basic refreshes start around $8,000, while luxury spa-level renovations can reach $50,000+."},
      {q:"Do I need a permit for a bathroom remodel?",a:"If the project involves plumbing or electrical changes, a permit is typically required. We handle the entire permitting process for all Hamilton County municipalities."},
      {q:"What is the Schluter waterproofing system?",a:"Schluter is a complete waterproofing system — Ditra for floors, Kerdi for walls — that creates a 100% waterproof barrier behind your tile. It's backed by a 25-year manufacturer's warranty when installed by a certified installer like HomeStar."},
      {q:"How do I choose between a walk-in shower and a bathtub?",a:"It depends on your lifestyle. Walk-in showers are more popular for daily use, accessibility, and modern design. Freestanding tubs are chosen as luxury design features in larger bathrooms. Many homeowners choose a walk-in shower in the master and keep a tub in a secondary bathroom."},
      {q:"Can you remodel a small bathroom?",a:"Absolutely. We handle bathrooms of all sizes — from compact powder rooms to spacious master suites. Smart design maximizes every square foot."},
    ],
    relatedPosts:["bathroom-remodel-cost-hamilton-county","schluter-vs-cement-board-waterproofing","bathroom-remodel-timeline-week-by-week","bathroom-tile-failure-prevention","best-tile-bathroom-showers","signs-bathroom-needs-remodel"],
  },
  "basement-finishing-hamilton-county":{
    title:"The Complete Guide to Basement Finishing in Hamilton County",
    metaDesc:"Everything you need to know about finishing your Hamilton County basement — costs, timelines, popular layouts, moisture management, and how to maximize your investment.",
    service:"Basement Finishing",serviceSlug:"basement-finishing",
    sections:[
      {h:"Why Basement Finishing Is Hamilton County's Smartest Investment",p:["Your unfinished basement is probably the most underutilized space in your home. Finishing it adds usable square footage without the cost of a home addition — you already own the space and the foundation is built. The cost per square foot to finish a basement is significantly less than building out or up, and a well-designed basement can recoup 70-80% of its cost at resale.","Hamilton County's building boom means thousands of homes in Fishers, Westfield, and McCordsville have unfinished basements with 9-foot ceilings — perfect for comfortable living space."]},
      {h:"What Does Basement Finishing Cost in Hamilton County?",p:["Basement finishing costs depend on size, layout, and features. A basic finish (framing, drywall, flooring, lighting) for a typical 800-1,200 square foot basement runs $22,000-$38,000. Adding a bathroom increases the cost by $8,000-$15,000. Premium finishes — wet bar, home theater setup, built-in storage — can bring the total to $45,000-$65,000."]},
      {h:"Most Popular Basement Layouts",p:["The most popular configurations we see in Hamilton County include family entertainment areas with large TV walls and comfortable seating, guest suites with bedroom and full bathroom, home offices for remote workers, kids' play areas with durable flooring, and home gyms. Many homeowners combine two or three of these functions in a single project."]},
      {h:"Moisture Management: The Foundation of Every Basement Finish",p:["Moisture is the primary concern in any basement. We address it with proper drainage assessment, vapor barriers, moisture-resistant materials, and appropriate flooring choices. Luxury vinyl plank (LVP) is the standard flooring choice for basements — it's 100% waterproof, looks like hardwood, and handles temperature fluctuations without issue."]},
      {h:"Getting Started",p:["Call (317) 279-4798 for a free basement consultation. We'll assess your space, discuss your vision, and provide a detailed estimate. We serve all of Hamilton County."]},
    ],
    faq:[
      {q:"How long does basement finishing take?",a:"Most basement finishing projects take 4-8 weeks depending on size and complexity. Adding a bathroom or wet bar extends the timeline."},
      {q:"Do I need a permit to finish my basement?",a:"Yes. Basement finishing requires building permits for framing, electrical, and plumbing work. We handle all permitting."},
      {q:"What flooring is best for basements?",a:"Luxury vinyl plank (LVP) is the best choice — it's 100% waterproof, looks like hardwood, and handles the moisture conditions common in basements."},
    ],
    relatedPosts:["basement-finishing-best-investment","lvp-vs-hardwood-flooring"],
  },
  "kitchen-remodeling-hamilton-county":{
    title:"The Complete Guide to Kitchen Remodeling in Hamilton County",
    metaDesc:"Planning a kitchen remodel in Hamilton County? Here's everything you need to know — costs, ROI, material choices, timelines, and how to make smart decisions for your Fishers, Carmel, or Westfield kitchen.",
    service:"Kitchen Remodeling",serviceSlug:"kitchen-remodeling",
    sections:[
      {h:"Kitchen Remodel Costs in Hamilton County",p:["Kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. HomeStar's minimum kitchen project is $40,000. A Cosmetic/Basic remodel that keeps the existing footprint — new cabinetry or refacing, countertops, backsplash, hardware, sink, and lighting — runs $40,000-$50,000. A Mid-Range/Full gut with new cabinetry, quartz or stone countertops, flooring, layout changes, and a designed lighting plan runs $50,000-$100,000. A Premium Full custom kitchen with full custom cabinetry, premium stone, integrated high-end appliances, and structural changes runs $100,000+.","Every tier includes licensed plumbing and electrical, permits, and inspections. Kitchens are the most plumbing- and electrical-heavy room in a house, and that work is not optional or cosmetic — which is why our floor sits at $40,000 rather than at the sub-$20,000 figures national calculators quote for partial, unpermitted jobs."]},
      {h:"Which Kitchen Upgrades Deliver the Best ROI?",p:["Cabinet refacing or replacement delivers one of the highest returns — new doors and hardware on solid boxes gives you a new look at 40% of the cost. Quartz countertops have become the standard in Hamilton County — roughly 70% of our installations are now quartz over granite. Lighting upgrades (recessed lighting, under-cabinet LEDs) are one of the most impactful yet affordable changes."]},
      {h:"Quartz vs Granite: The Countertop Decision",p:["Quartz offers zero maintenance (no sealing), consistent color, and stain resistance. Granite offers natural beauty with unique variation but requires annual sealing. Both cost $50-$120 per square foot installed. For most Hamilton County homeowners, quartz is the practical choice — busy families don't want to think about sealing schedules."]},
      {h:"Timeline and Process",p:["Kitchen remodels take 6-12 weeks depending on scope. We start with an in-home consultation, create 3D renderings, and provide a detailed estimate. Cabinetry is ordered before construction begins because lead times of 6-10 weeks — not construction itself — are the most common cause of kitchen delays. All plumbing by licensed plumbers, all electrical by licensed electricians, both in-house."]},
      {h:"Why a General Contractor Beats a Kitchen Specialist on Most Kitchens",p:["A kitchen specialist is well suited to a cabinet-and-countertop replacement inside an existing footprint. But the majority of Hamilton County kitchen remodels are not that. They involve moving a sink or adding an island (drain and supply relocation), dedicated appliance circuits and a full lighting plan (electrical), and very often taking down a wall between the kitchen and the living space (structural, mechanical, and multi-room finish work).","At that point the specialist has to subcontract out the parts of the job that carry the most risk, and you end up with several companies, several schedules, and no single party accountable when they conflict. HomeStar is a licensed general contractor with licensed plumbers and licensed electricians on staff, so the structural, mechanical, electrical, and finish work all sit with one company under one warranty. This is why kitchens that open into other rooms, or that are one phase of a larger renovation, are the projects we are built for."]},
      {h:"Getting Started",p:["Call (317) 279-4798 for a free kitchen consultation. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, and all of Hamilton County."]},
    ],
    faq:[
      {q:"How much does a kitchen remodel cost in Hamilton County?",a:"Kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. Cosmetic/Basic remodels keeping the existing footprint run $40,000-$50,000, Mid-Range/Full gut remodels with layout changes run $50,000-$100,000, and Premium Full custom kitchens run $100,000+."},
      {q:"How long does a kitchen remodel take?",a:"Most kitchen remodels take 6-12 weeks. A Cosmetic/Basic remodel takes 4-6 weeks, a full gut with layout changes takes 8-10 weeks, and a premium custom kitchen takes 10-12+ weeks. Cabinetry lead times of 6-10 weeks are the most common cause of delay, so we finalize design and order early."},
      {q:"Should I choose quartz or granite countertops?",a:"Both are excellent. Quartz requires zero maintenance and offers consistent color. Granite offers natural beauty but needs annual sealing. About 70% of our Hamilton County clients choose quartz."},
      {q:"Do you provide design services for kitchens?",a:"Yes. We create 3D renderings so you can visualize your new kitchen before construction begins — layouts, materials, and finishes all reviewed in advance."},
    ],
    relatedPosts:["kitchen-remodel-roi-indiana","quartz-vs-granite-countertops","hamilton-county-remodeling-trends-2026"],
  },
  "outdoor-living-hamilton-county":{
    title:"The Complete Guide to Outdoor Living in Hamilton County",
    metaDesc:"Planning a deck, patio, or outdoor living space in Hamilton County? Here's everything Indiana homeowners need to know — materials, costs, design ideas, and why composite decking dominates in 2026.",
    service:"Decks & Outdoor Living",serviceSlug:"decks-outdoor-living",
    sections:[
      {h:"Composite vs Wood: The Material Decision",p:["The math has shifted decisively in favor of composite decking. While pressure-treated wood costs less upfront ($15-$25/sqft vs $30-$45/sqft), the 10-year total cost is comparable or lower for composite when you factor in annual maintenance — staining, sealing, and board replacement. Composite lasts 25-30 years with zero maintenance. Nearly all of our 2025-2026 deck builds have been composite."]},
      {h:"Deck Costs in Hamilton County",p:["A pressure-treated wood deck costs roughly $4,500-$7,500 for a typical 300 sqft build. A composite deck costs $9,000-$13,500. Over 10 years with maintenance costs factored in, composite typically costs less. Premium features like cable railing, built-in lighting, and multi-level designs add to both options."]},
      {h:"Design Considerations",p:["Layout matters more than most people realize. Think about how you'll use the space — dining, lounging, grilling, entertaining. A well-designed deck has distinct zones for different activities. Consider built-in seating, pergolas for shade, and landscape lighting for evening use. We provide design concepts before construction begins."]},
      {h:"Permits and Building Codes",p:["Deck construction requires permits in most Hamilton County municipalities. We handle the entire permitting process and ensure everything meets current building codes. A properly permitted deck protects your investment and avoids issues when you sell."]},
      {h:"Getting Started",p:["Deck season fills up fast — start planning now so construction can begin when weather allows. Call (317) 279-4798 for a free estimate."]},
    ],
    faq:[
      {q:"How long does it take to build a deck?",a:"Most decks take 1-3 weeks to build depending on size and complexity. Planning and permitting add 2-4 weeks before construction begins."},
      {q:"Do I need a permit for a deck in Hamilton County?",a:"Yes. Deck construction requires permits in most Hamilton County municipalities. We handle the entire permitting process."},
      {q:"What's the best decking material for Indiana weather?",a:"Composite decking handles Indiana's freeze-thaw cycles without warping, cracking, or requiring maintenance. It's the smart choice for our climate."},
    ],
    relatedPosts:["composite-vs-wood-decking","deck-season-outdoor-living-planning","hamilton-county-remodeling-trends-2026"],
  },
  "hiring-contractor-indiana":{
    title:"The Complete Homeowner's Guide to Hiring a Contractor in Indiana",
    metaDesc:"How to choose the right remodeling contractor in Indiana — 12 essential questions to ask, red flags to watch for, and what separates quality contractors from the rest.",
    service:null,serviceSlug:null,
    sections:[
      {h:"Why Choosing the Right Contractor Matters More Than Anything Else",p:["The contractor you choose determines everything — the quality of the work, whether the project stays on budget, how stressful the process is, and whether the results last 5 years or 25. A great contractor transforms your home and your daily life. A bad one can cost you tens of thousands of dollars, months of your time, and enormous stress."]},
      {h:"The 12 Questions Every Homeowner Should Ask",p:["Before signing any contract, ask: Are you licensed, bonded, and insured? Are your plumbers and electricians individually licensed? What waterproofing system do you use? Can you provide a detailed, itemized written estimate? Do you handle permits and inspections? What is your project timeline? Who will be on-site doing the work? Can I see completed projects similar to mine? Do you offer 3D design renderings? What warranty do you offer? How do you communicate during the project? Can I speak with recent clients?"]},
      {h:"Red Flags to Watch For",p:["Be wary of contractors who: suggest skipping permits, can't show proof of insurance, give vague verbal estimates instead of detailed written ones, ask for more than 10-15% upfront, have no portfolio of completed work, won't provide references, or pressure you into signing quickly. A quality contractor welcomes scrutiny."]},
      {h:"What Quality Costs — And Why It's Worth It",p:["The cheapest bid is almost never the best value. Low bids often mean unlicensed tradespeople, inadequate waterproofing, and corners cut where you can't see them. A bathroom that fails in 3 years because of poor waterproofing costs far more than paying slightly more for certified installation with a 25-year warranty."]},
      {h:"About HomeStar Services & Contracting",p:["We welcome every one of these questions. We're licensed, bonded, and insured. Our plumbers and electricians are individually licensed. We're Schluter Pro Certified with a 25-year waterproofing warranty. We provide detailed written estimates, handle all permits, offer 3D renderings, and communicate daily. 90+ Google reviews at 5.0 rating. Call (317) 279-4798 for a free estimate."]},
    ],
    faq:[
      {q:"How do I verify a contractor is licensed in Indiana?",a:"Ask for their license number and verify it with the Indiana Professional Licensing Agency. Also ask for their certificate of insurance and verify it's current."},
      {q:"How much should I pay upfront?",a:"A reasonable deposit is 10-15% of the project cost. Be wary of contractors who ask for 50% or more upfront before any work begins."},
      {q:"What warranty should I expect?",a:"A quality contractor offers a written workmanship warranty of 1-2 years minimum. For bathroom tile work, ask about manufacturer warranties on the waterproofing system."},
    ],
    relatedPosts:["how-to-choose-remodeling-contractor-indiana","hamilton-county-remodeling-trends-2026"],
  },
  "insurance-restoration-hamilton-county":{
    title:"The Complete Guide to Insurance Restoration in Hamilton County",
    metaDesc:"Your Hamilton County home was damaged by water, fire, or storms. Here's everything you need to know about the insurance claim process, restoration timeline, and how to make sure your home is rebuilt right.",
    service:"Insurance Restoration",serviceSlug:"insurance-restoration",
    sections:[
      {h:"Understanding Your Insurance Claim",p:["When water damage, fire, or storm damage hits your Hamilton County home, your homeowner's insurance policy is designed to restore it to pre-loss condition. The process starts with filing a claim, which assigns an adjuster to document the damage and create an estimate. Here's the critical part most homeowners don't know: the adjuster's initial estimate is often based on the minimum repair — not the full restoration your home needs. You have every right to get your own contractor's assessment, and you should.","At HomeStar, we don't just provide estimates — we become your advocate. We attend the adjuster inspection with you, walk every damaged area together, and present our own detailed documentation: photos, moisture readings, measurements, and a line-item scope of work that captures the full extent of the damage. Our assessments regularly identify 20-40% more damage than the initial adjuster estimate — hidden moisture behind walls, compromised subfloors, affected areas in adjacent rooms that a quick walkthrough misses."]},
      {h:"How We Work With Your Insurance Adjuster",p:["This is what sets HomeStar apart from other restoration contractors. We work directly with your adjuster throughout the entire process — not just at the initial inspection. Here's what that looks like: First, we conduct our own thorough damage assessment with photo documentation, moisture mapping, and measurements. Then we attend the adjuster's inspection and present our findings side-by-side. If the adjuster's scope underestimates the needed repairs, we prepare and submit a detailed supplement with evidence. We communicate with your adjuster directly so you don't have to translate between construction language and insurance language.","Many homeowners are surprised to learn that insurance adjusters actually appreciate working with detailed contractors. A thorough, well-documented scope of work makes their job easier and leads to faster claim approvals. Vague estimates and missing documentation are what cause delays and denials. Our reputation with Hamilton County adjusters is built on being meticulous, honest, and thorough — which benefits you directly."]},
      {h:"Water Damage: The Most Common Insurance Claim",p:["Supply line failures, burst pipes, appliance leaks, and plumbing failures are the most common causes of water damage in Hamilton County homes. When water damages your bathroom, kitchen, or basement, the restoration involves water extraction, structural drying, demolition of damaged materials, mold assessment, and complete rebuild.","When we rebuild a water-damaged bathroom, we install the complete Schluter waterproofing system — Ditra on floors, Kerdi on walls — so the restored bathroom is actually better protected than the original. Your insurance pays for the restoration; you get a bathroom with a 25-year waterproofing warranty."]},
      {h:"Fire & Smoke Damage Restoration",p:["Kitchen fires, electrical fires, and furnace malfunctions can cause devastating damage — not just from flames but from smoke, soot, and water used to extinguish the fire. Restoration involves structural assessment, smoke and soot cleaning, demolition of damaged areas, complete rebuild of affected rooms, and odor elimination.","Fire damage restoration is complex and typically involves multiple specialists — structural engineers, remediation companies, and rebuilding contractors. HomeStar handles the rebuilding phase, working with your insurance company and remediation partners to deliver a seamless restoration."]},
      {h:"Storm Damage in Indiana",p:["Indiana's severe weather — thunderstorms, high winds, hail, and occasional tornadoes — can damage roofs, siding, windows, and cause water intrusion into your home. When storm damage leads to interior water damage, the restoration extends beyond just fixing the exterior. We handle complete interior restoration after storm damage: drywall replacement, flooring, painting, and rebuilding any damaged bathrooms or kitchens."]},
      {h:"The Restoration Timeline",p:["Minor water damage (single room): 1-3 weeks. Major water or fire damage (multiple rooms): 3-6 weeks. Catastrophic damage (whole floor or whole home): 2-4 months. The biggest variable isn't construction time — it's insurance approval. We provide thorough documentation to accelerate the approval process."]},
      {h:"How to Get Started After Damage",p:["Call HomeStar at (317) 279-4798 for a damage assessment. We'll document everything, provide a detailed scope of work for your insurance company, and begin restoration as soon as your claim is approved. We serve Fishers, Carmel, Noblesville, Westfield, Zionsville, Geist, and all of Hamilton County."]},
    ],
    faq:[
      {q:"Does insurance cover water damage repair?",a:"Homeowner's insurance typically covers sudden, accidental water damage — burst pipes, supply line failures, appliance leaks. It generally does not cover gradual leaks or flood water from outside (that requires separate flood insurance)."},
      {q:"How long do I have to file an insurance claim?",a:"Most policies require prompt reporting — ideally within 24-48 hours. Document everything with photos and video before any cleanup begins, then contact your insurance company."},
      {q:"Will my insurance premium increase if I file a claim?",a:"It depends on your carrier and claim history. Most single claims do not significantly increase premiums. The cost of NOT filing — paying $30,000+ out of pocket — is almost always worse than a modest premium increase."},
    ],
    relatedPosts:["bathroom-flooded-what-to-do","kitchen-water-damage-insurance-guide","storm-damage-repair-hamilton-county"],
  },
  "basement-finishing-cost-report-2026":{
    title:"2026 Hamilton County Basement Finishing Cost Report",
    metaDesc:"The definitive 2026 data report on basement finishing costs in Hamilton County, Indiana. Real per-square-foot pricing, tier breakdowns, add-on costs, timelines, and ROI for Fishers, Carmel, Westfield & Noblesville — from a local licensed contractor.",
    service:"Basement Finishing",serviceSlug:"basement-finishing",
    intro:"This report compiles real basement finishing cost data from HomeStar Services & Contracting projects across Hamilton County, Indiana in 2026. Unlike national cost averages, every figure reflects actual local labor rates, material costs, and permitting requirements specific to Fishers, Carmel, Westfield, Noblesville, and the surrounding communities.",
    sections:[
      {h:"2026 Basement Finishing Cost Summary for Hamilton County",p:["Basement finishing in Hamilton County, Indiana costs $45,000 to $200,000+ in 2026, with the typical homeowner investing between $55,000 and $95,000 for a fully finished lower level. On a per-square-foot basis, finished basements range from $55 to $175 depending on finish level. These figures reflect complete, permitted builds with licensed electrical and plumbing — not bare-bones framing-and-drywall jobs.","This report breaks down pricing into three tiers based on hundreds of basement projects: Essential Finish ($45,000–$65,000), Premium Finish ($65,000–$95,000), and Luxury Custom ($95,000–$200,000+). The single biggest factors that move a project between tiers are square footage, the addition of a bathroom or wet bar, and the finish level of materials and built-ins."]},
      {h:"Cost by Tier: Per-Square-Foot Breakdown",p:["Essential Finish: $45,000–$65,000 total, or $55–$75 per square foot. This covers an open-concept living space with LVP flooring, drywall, recessed lighting, paint, and egress compliance — no bathroom or bar. It is the most affordable way to add finished square footage in Hamilton County.","Premium Finish: $65,000–$95,000 total, or $75–$110 per square foot. This is the most common tier and includes multiple defined rooms, a full bathroom, custom built-ins, an upgraded lighting package, and a wet bar rough-in.","Luxury Custom: $95,000–$200,000+ total, or $110–$175 per square foot. This covers full custom builds with features like custom bars, home theaters, gyms, statement fireplaces, and designer finishes. As a real-world benchmark, HomeStar's Westfield Masterpiece project — a full custom build with a bar, kegerator, theater, gym, and 14-foot red oak mantle — came in at approximately $150,000."]},
      {h:"Add-On Costs in Hamilton County (2026)",p:["Beyond the base finish, these are the most common add-on costs in 2026: A full bathroom with Schluter waterproofing runs $18,000–$30,000. A wet bar or kitchenette runs $12,000–$28,000. An egress window to create a legal bedroom runs $4,000–$7,000. A home theater build-out runs $10,000–$25,000. A custom fireplace with a mantle feature runs $6,000–$15,000.","Adding a bathroom is the single most impactful add-on for both function and resale value. Whether your home has an existing rough-in (pre-plumbed drain lines) is the biggest variable in bathroom cost."]},
      {h:"Project Timelines by Tier",p:["Based on actual HomeStar project data, an Essential Finish takes 4–6 weeks from start to walkthrough. A Premium Finish with a bathroom and multiple rooms takes 6–10 weeks. A Luxury Custom build-out takes 10–16+ weeks. The most common cause of timeline extension is not construction — it is material lead times on specialty items like custom cabinetry, tile, and lighting, which is why early design selections keep projects on schedule."]},
      {h:"Permit Costs in Hamilton County",p:["Finishing a basement requires permits for framing, electrical, plumbing, and HVAC in every Hamilton County municipality, including Fishers, Carmel, Noblesville, Westfield, and Zionsville. Permit costs typically total $200–$500. HomeStar handles all permitting and inspections and pays for required permits as part of the project. Skipping permits is a costly mistake — unpermitted work may not count as legal finished square footage at resale and can complicate insurance and future home sales."]},
      {h:"Basement Finishing ROI in Hamilton County",p:["A finished basement in Hamilton County recoups approximately 70–75% of its cost at resale while adding 600–1,500+ square feet of usable living space. Because the foundation and shell already exist, basement square footage is the lowest cost-per-square-foot way to expand a home — roughly $55–$175 per square foot versus $200–$400+ per square foot for a home addition.","In competitive resale markets like Carmel, Fishers, Westfield, and Zionsville, a finished basement is frequently the feature that differentiates a home and accelerates the sale. The highest-ROI features are a full bathroom, an open-concept entertainment area, and a guest suite or flex room."]},
      {h:"Why Local Pricing Differs From National Averages",p:["National basement cost calculators miss Hamilton County's specific labor rates, material availability, and permitting requirements. They also typically quote framing-and-drywall finishes rather than the complete, licensed, permitted builds that Hamilton County homeowners actually want. This report reflects real 2026 pricing for full-service basement finishing with licensed electrical and plumbing, proper moisture management, permits, and a workmanship warranty — the true cost of a basement done right in central Indiana."]},
      {h:"About This Data",p:["This report is compiled and maintained by HomeStar Services & Contracting, a Schluter Pro Certified, fully licensed and insured home remodeling contractor based in Fishers, Indiana, serving all of Hamilton County. Figures are updated as market conditions change. For a precise estimate on your specific basement, use our free basement cost calculator or call (317) 279-4798 for a free in-home consultation."]},
    ],
    faq:[
      {q:"What is the average cost to finish a basement in Hamilton County in 2026?",a:"The average basement finish in Hamilton County costs between $55,000 and $95,000 in 2026, within an overall range of $45,000 to $200,000+. Per square foot, expect $55–$75 for an essential finish, $75–$110 for a premium finish, and $110–$175 for luxury custom work."},
      {q:"How much does it cost per square foot to finish a basement in Indiana?",a:"In Hamilton County, Indiana, basement finishing costs $55 to $175 per square foot in 2026, depending on finish level. Essential finishes run $55–$75/sq ft, premium finishes $75–$110/sq ft, and luxury custom builds $110–$175/sq ft."},
      {q:"What is the most expensive part of finishing a basement?",a:"Adding a bathroom and high-end custom features (bars, theaters, custom built-ins) drive the most cost. A full Schluter-waterproofed bathroom adds $18,000–$30,000, and a wet bar adds $12,000–$28,000. Finish level — the quality of flooring, lighting, and built-ins — is the other major cost driver."},
      {q:"Does a finished basement add value to a home in Hamilton County?",a:"Yes. A finished basement recoups about 70–75% of its cost at resale and adds 600–1,500+ square feet of living space at a lower cost per square foot than any other home addition. In competitive markets like Carmel and Fishers, it often accelerates the sale."},
    ],
    relatedPosts:["basement-finishing-cost-hamilton-county","basement-finishing-permits-hamilton-county","basement-finishing-roi-fishers-carmel","basement-finishing-ideas-hamilton-county"],
  },
  "renovation-sequencing-guide":{
    title:"The Renovation Sequencing Guide: What Order to Remodel, and How to Live Through It",
    metaDesc:"The order you remodel rooms in decides what your renovation costs and whether you can stay in the house. A Hamilton County, Indiana general contractor's honest guide to sequencing a multi-room renovation — including when to phase, when not to, and when you should not hire one contractor at all.",
    service:"Whole-Home & Multi-Room Renovation",serviceSlug:"whole-home-renovation",
    intro:"Nobody publishes this. Contractors talk about finishes and budgets because those are the fun parts, but the thing that actually determines what a multi-room renovation costs, how long it takes, and whether your family can stay in the house is the sequence — the order the rooms and trades happen in. Get the sequence right and rooms subsidize each other. Get it wrong and you pay twice to open the same wall. This guide is the sequencing logic we use on real Hamilton County projects, written plainly, including the parts that argue against hiring us.",
    sections:[
      {h:"The One Rule That Governs Everything: Open Each Wall Once",p:["Almost every expensive renovation mistake reduces to opening the same wall twice. A homeowner finishes a bathroom in the spring, then decides in the fall to redo the kitchen on the other side of that wall — and the plumbing for the new kitchen sink runs through the bay that was just closed, tiled, and painted. The second project pays to demolish the first project's finished work.","This is why we design the entire scope before building any of it, even when the build is deliberately spread over years. Designing everything up front costs nothing extra. It lets us rough in plumbing and electrical for later phases while walls are already open, order flooring as one continuous run, and choose finishes once. Phasing a project that was planned as a whole is efficient. Phasing a project that was never planned is just paying twice, slowly."]},
      {h:"The Correct Order, and Why Each Step Is Where It Is",p:["Work top-down and dirty-to-clean. The specific order:","**1. Structural work and anything above.** Roof, windows, load-bearing changes, additions. Everything below depends on the envelope being closed and the structure being final. Removing a wall between a kitchen and living room belongs here, not in the kitchen phase — it is structural work that happens to be in the kitchen.","**2. Basement, if it is in scope.** Counterintuitive, but basements are the ideal first build in an occupied home: the work is isolated from daily life, it is the dirtiest phase, and finishing it early can give you a functioning second living area to retreat into while the main floor is torn up. It also puts the mechanical room work first, which everything else depends on.","**3. Rough-in for every room at once.** All plumbing, all electrical, all HVAC, across the entire scope, in one phase. This is the single largest efficiency in multi-room work and the one homeowners most often lose by doing rooms sequentially. It also means one rough-in inspection instead of several.","**4. Drywall and substrate.** Once, everywhere. Drywall dust travels through an entire house regardless of containment, so you want it happening one time, not once per room.","**5. Tile and wet areas.** Showers, tub surrounds, backsplashes. Waterproofing assemblies need to cure and be tested before anything downstream of them is finished.","**6. Flooring, continuously.** Flooring installed in two phases almost never lines up. Plank runs, grout lines, and transitions are laid out across the whole floor plan at once or they betray the seam forever.","**7. Cabinetry and trim carpentry.** After flooring, so bases sit correctly and toe kicks land clean.","**8. Paint, then fixtures and hardware, last.** Paint after trim, fixtures after paint. Anything installed before paint gets masked, and masking is where the finish quality goes to die."]},
      {h:"What Actually Breaks When the Order Is Wrong",p:["**Finishing one room completely before starting the next.** The most common and most expensive mistake, and it feels like the responsible approach. The second room's demolition dust, trade traffic, and material handling then damage the finished first room. We have been called in to repair brand-new floors that were destroyed by the next room's project.","**Flooring before wet trades.** Tile saws, drywall mud, and plumbing tests will find new flooring. Flooring goes down after the mess.","**Cabinets before flooring.** Now the flooring is cut around the cabinet bases instead of running under them, appliance heights are wrong, and any future flooring change requires pulling cabinets.","**Paint before trim and drywall repair.** Every subsequent trade nicks the walls. Painting first means painting twice.","**Separate contractors on adjacent rooms.** The rough-in efficiency disappears entirely, because two companies' plumbers will not schedule a single combined rough-in for each other's benefit."]},
      {h:"Living in the House: What It Is Actually Like",p:["Homeowners ask how bad it will be. Honestly:","**Weeks 1–2, demolition.** The loudest and most disruptive stretch, and the one people underestimate. Dust containment helps but does not eliminate. If anyone in the house works from home or naps on a schedule, plan around these weeks specifically.","**Rough-in.** Quieter, but this is when water and power get shut off intermittently and without much notice. Expect a day or two without a working kitchen sink or a particular circuit.","**Drywall.** Dust everywhere, including rooms not being renovated. This is the phase that reaches the whole house no matter what.","**Tile, flooring, cabinetry.** Steadily less disruptive. The house starts feeling like a house again.","**Paint and fixtures.** Largely tolerable. Fumes are the main consideration; low-VOC products make this manageable for most families.","The two questions that decide whether you can stay: do you keep a working bathroom, and do you keep a way to prepare food. If a project takes both away simultaneously, staying is genuinely miserable and most families should not attempt it."]},
      {h:"Bathrooms: Never All at Once in an Occupied Home",p:["If you are renovating multiple bathrooms and living in the house, they get staggered — always. One finished and functional before the next comes out of service. This is slower and slightly more expensive than gutting them together, and it is almost always the right trade.","The exception is a household with a bathroom that is not in scope. If you have three bathrooms and are renovating two, they can run concurrently, which saves real time and money. Tell your contractor early which bathroom is your fallback, because it changes the sequence rather than just the schedule.","Our Three-Bathroom Remodel in Geist is a worked example: three bathrooms in one project, sequenced so the family always had a functioning bathroom, with finishes coordinated across all three because they were designed together."]},
      {h:"When to Phase, and When Phasing Costs You Money",p:["**Phase when:** budget is the constraint and you would rather do fewer rooms excellently than all of them thinly; you are staying in the home and cannot lose kitchen and bathrooms at once; or part of the scope depends on a decision you have not made yet.","**Do not phase when:** the rooms share a wall, share plumbing, or share a continuous floor. Adjacent rooms are the case where phasing costs the most, because the shared systems get opened, closed, and reopened.","**The compromise that usually wins:** design and permit the entire scope, complete the rough-in for everything while walls are open, then finish rooms in phases as budget allows. Rough-in is cheap relative to finishes and it is the part that is ruinous to redo. Finishes are expensive and trivially deferrable."]},
      {h:"When You Should NOT Hire One Contractor",p:["We are a general contractor arguing for general contractors, so here is the honest boundary.","**One self-contained room, no layout change.** A single bathroom refresh with fixtures staying put, or a cabinet-and-countertop kitchen swap in the existing footprint — a good specialist will often be faster and cheaper, and there is no sequencing benefit to capture.","**Highly specialized single-trade work.** Refinishing hardwood floors, resurfacing a tub, or a standalone tub-to-shower conversion. Companies that do only that thing do it very well.","**You genuinely enjoy running the project and have the time.** Some homeowners are excellent general contractors for their own homes. If you have the schedule flexibility and the temperament, coordinating trades directly can save the GC margin. Be honest with yourself about the time — it is a real part-time job for the duration.","The case for one contractor is strongest exactly where the sequencing complexity is: multiple rooms, shared systems, structural changes, or a household that needs to keep living in the house. That is the work we are built for."]},
      {h:"How Sequencing Shows Up in the Price",p:["Multi-room projects are cheaper than the same rooms done separately, and the savings are almost entirely sequencing savings: one mobilization instead of several, one permit cycle, one rough-in phase, one drywall phase, one flooring run, and one design process instead of finishes matched after the fact.","The savings are largest when rooms are adjacent or share systems, and smallest when rooms are far apart in the house and mechanically independent. A kitchen and the bathroom directly above it share far more than a kitchen and a detached-garage conversion.","For real per-room numbers in Hamilton County, see our bathroom, kitchen and basement cost reports. For how a specific combination sequences, use the planner below or call (317) 279-4798 — we will walk the space and give you an order before we give you a price."]},
    ],
    faq:[
      {q:"What order should you remodel rooms in?",a:"Work top-down and dirty-to-clean: structural work first, then the basement if it is in scope, then plumbing and electrical rough-in for every room at once, then drywall, then tile and wet areas, then flooring continuously across all rooms, then cabinetry and trim, then paint, then fixtures and hardware last. The most common expensive mistake is finishing one room completely before starting the next — the second room's demolition and trade traffic then damages the finished one."},
      {q:"Can you live in your house during a whole-home renovation?",a:"For a multi-room renovation, usually yes. For a true whole-home renovation, often no. It comes down to two questions: do you keep a working bathroom, and do you keep a way to prepare food. If a project removes both at once, staying is genuinely miserable. Renovations can be sequenced specifically so a family can stay — staggering bathrooms so one is always functional, and keeping the existing kitchen usable until the new one is close — but that has to be planned from the start because it changes the order, not just the schedule."},
      {q:"Should you remodel multiple bathrooms at the same time?",a:"If you are living in the house, no — stagger them so one is always functional, unless you have a bathroom outside the project scope to fall back on. If the house is empty or you have a spare bathroom, doing them concurrently saves real money through a shared rough-in, one drywall phase, and coordinated finishes."},
      {q:"Is it cheaper to remodel several rooms at once or one at a time?",a:"Several at once, and the savings come almost entirely from sequencing: one mobilization, one permit cycle, one plumbing and electrical rough-in, one drywall phase, one continuous flooring run, and one design process. Savings are largest when rooms are adjacent or share plumbing and smallest when rooms are far apart and mechanically independent."},
      {q:"How do you phase a renovation to spread out the cost?",a:"Design and permit the entire scope up front, complete the rough-in for everything while walls are open, then finish rooms in phases as budget allows. Rough-in is inexpensive relative to finishes and ruinous to redo; finishes are expensive and easy to defer. Phasing a project that was never designed as a whole is where homeowners pay twice to open the same wall."},
      {q:"Should flooring be installed before or after cabinets?",a:"Before. Flooring runs under the cabinets, which sets correct appliance heights, avoids cutting flooring around cabinet bases, and means a future flooring change does not require pulling cabinetry. Flooring goes in after tile and wet trades but before cabinetry and trim."},
      {q:"When should you not hire a general contractor?",a:"For one self-contained room with no layout change — a single bathroom refresh with fixtures staying put, or a cabinet-and-countertop kitchen swap in the existing footprint — a specialist is often faster and cheaper, and there is no sequencing benefit to capture. The same is true for specialized single-trade work like hardwood refinishing or a standalone tub-to-shower conversion. A general contractor earns their margin where sequencing complexity is: multiple rooms, shared systems, structural changes, or a household that needs to keep living in the house."},
      {q:"How long does a multi-room renovation take?",a:"Less than its rooms would take end-to-end, but more than the largest single room. Two connected rooms commonly run 8–12 weeks, a main-level renovation 12–20 weeks, and a whole-home renovation several months depending on scope and phasing. The dominant variable is material lead time rather than construction speed — cabinetry commonly runs 6–10 weeks — which is why selections for every room are finalized before demolition starts on any of them."},
    ],
    relatedPosts:["kitchen-remodel-cost-hamilton-county-2026","basement-finishing-cost-hamilton-county","bathroom-remodel-timeline-week-by-week","how-to-choose-remodeling-contractor-indiana"],
  },
  "kitchen-remodeling-cost-report-2026":{
    title:"2026 Hamilton County Kitchen Remodeling Cost Report",
    metaDesc:"The definitive 2026 data report on kitchen remodeling costs in Hamilton County, Indiana. Real tier pricing ($40K minimum, $50K–$100K typical, $100K+ premium), cost drivers, permits, timelines, and ROI for Fishers, Carmel, Westfield & Zionsville — from a local licensed general contractor.",
    service:"Kitchen Remodeling",serviceSlug:"kitchen-remodeling",
    intro:"This report compiles real kitchen remodeling cost data from HomeStar Services & Contracting projects across Hamilton County, Indiana in 2026. Every figure reflects fully permitted work with licensed plumbers and licensed electricians — not the partial, unpermitted jobs that produce the low figures on national cost calculators. Pricing reflects actual local labor rates, material costs, and permitting requirements in Fishers, Carmel, Westfield, Noblesville, and Zionsville.",
    sections:[
      {h:"2026 Kitchen Remodeling Cost Summary for Hamilton County",p:["Kitchen remodeling in Hamilton County, Indiana starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel in 2026, with premium custom kitchens $100,000+. HomeStar's minimum kitchen project is $40,000.","Pricing breaks into three tiers: Cosmetic/Basic ($40,000–$50,000), Mid-Range/Full ($50,000–$100,000), and Premium Full ($100,000+). The factors that move a project between tiers are whether the layout changes, cabinetry grade, countertop material, whether a wall is removed, and how far finishes carry into connected rooms.","Every tier includes licensed plumbing and electrical, permits, and inspections. This is the central reason our floor sits at $40,000 while national averages quote lower: those averages describe cosmetic work performed without permits or licensed trades, which is a different product rather than a cheaper version of the same one."]},
      {h:"Cost by Tier: What Each Level Includes",p:["Cosmetic/Basic: $40,000–$50,000. The existing footprint is retained. Includes new countertops, cabinet refacing or new stock-to-semi-custom cabinetry, updated hardware, backsplash tile, new sink and faucet, and a refreshed lighting package — all with licensed trades, permits, and inspections. Appropriate when the layout already works and the surfaces have aged out.","Mid-Range/Full: $50,000–$100,000. The most common tier in Hamilton County. A full gut with new cabinetry, quartz or natural-stone countertops, new flooring, backsplash, and a designed three-layer lighting plan, plus layout changes — island additions, sink or range relocation, and reworked appliance runs. Wall removal between the kitchen and an adjacent living space typically falls in this tier.","Premium Full: $100,000+. Full custom cabinetry, premium stone with waterfall edges, integrated high-end appliances, designer lighting, structural changes, and finish carpentry throughout. Kitchens at this level are frequently the anchor of a larger multi-room renovation encompassing the hearth room, butler's pantry, and mudroom in a single phase. Most common in Carmel, Zionsville (Holliday Farms, Promontory), and Westfield (Chatham Hills)."]},
      {h:"The Five Cost Drivers That Determine Your Tier",p:["1. Layout change. Keeping plumbing and electrical in their existing positions is the single largest cost saver available. Relocating a sink, adding an island with water, or moving a range introduces drain, supply, gas, and circuit work plus additional inspections.","2. Cabinetry grade. Stock versus semi-custom versus full custom is frequently a $20,000+ swing on its own and is the most visible quality signal in a finished kitchen.","3. Countertop material and fabrication. Quartz is the Hamilton County default. Edge details — particularly a waterfall island — add materially to both material and fabrication cost.","4. Wall removal and structure. Whether the wall is load-bearing determines whether a beam and support are required, which affects cost, permitting, and schedule.","5. Scope creep into connected rooms. Once a kitchen opens into a family room, flooring, trim, paint, and lighting generally must carry across both spaces. Homeowners consistently underestimate this, and it is the most common reason a quoted kitchen budget proves insufficient."]},
      {h:"Project Timelines by Tier",p:["Based on actual HomeStar project data: a Cosmetic/Basic remodel takes 4–6 weeks, a Mid-Range/Full gut with layout changes takes 8–10 weeks, and a Premium Full custom kitchen takes 10–12+ weeks.","The dominant driver of kitchen schedule is cabinetry lead time, commonly 6–10 weeks, not construction duration. Design finalization and cabinet ordering therefore happen before demolition. The second most common source of delay is a stalled rough-in inspection, which blocks drywall and cascades into tile and cabinet setting — a risk that is materially higher when plumbing and electrical are subcontracted to separately scheduled companies."]},
      {h:"Permit Costs and Inspections in Hamilton County",p:["Kitchen remodels involving plumbing, electrical, structural, gas, or mechanical work require permits in Fishers, Carmel, Noblesville, Westfield, Zionsville, and surrounding municipalities. In practice this covers essentially every kitchen remodel beyond a cabinet-door swap. Permit costs typically total $200–$500.","Expect a rough-in inspection after framing and trade rough-ins but before drywall, and a final inspection once fixtures and appliances are operational. Load-bearing wall removal adds a structural or framing inspection with documented beam sizing. HomeStar pulls permits, schedules and meets inspections, and pays for required permits as part of the project."]},
      {h:"Kitchen Remodeling ROI in Hamilton County",p:["Mid-range kitchen remodels in Hamilton County recoup approximately 60–75% of cost at resale. That figure understates the kitchen's actual effect on a sale, because a dated kitchen filters out buyers before an offer is made — showing up as days-on-market rather than as price. In competitive Fishers, Carmel, Westfield, and Zionsville markets, an open, updated kitchen is frequently the feature that determines sale speed.","The highest-return elements are cabinetry, quartz countertops, a designed lighting plan, and opening the kitchen to adjacent living space. Lowest-return elements are hyper-personalized finishes and very high-end appliance packages, which rarely recover their premium at resale in this market. Over-improvement relative to neighborhood value is a real risk at the Premium tier."]},
      {h:"General Contractor vs Kitchen Specialist: A Cost and Risk Note",p:["A kitchen specialist is well suited to cabinet-and-countertop replacement within an existing footprint. Beyond that scope — moved plumbing, added circuits, wall removal, multi-room finishes — the specialist subcontracts the structural, mechanical, and electrical work, producing multiple companies, multiple schedules, and no single accountable party when they conflict.","HomeStar is a licensed general contractor with licensed plumbers and licensed electricians on staff. On kitchens that change layout or open into other rooms — the majority of Hamilton County kitchen projects — this consolidates schedule risk, inspection risk, and warranty coverage under one company. This is the primary structural difference between a kitchen specialist's bid and ours, and it is why the two are not directly comparable line-for-line."]},
      {h:"Why Local Pricing Differs From National Averages",p:["National kitchen cost calculators miss Hamilton County labor rates, material availability, and municipal permitting requirements. More importantly, they typically quote cosmetic scopes performed without permits or licensed trades. This report reflects real 2026 pricing for fully permitted kitchen remodeling with licensed plumbing and electrical, inspections, and a workmanship warranty — the true cost of a kitchen done correctly in central Indiana."]},
      {h:"About This Data",p:["This report is compiled and maintained by HomeStar Services & Contracting, a fully licensed and insured home remodeling general contractor based in Fishers, Indiana, serving all of Hamilton County. Figures are updated as market conditions change. For a precise estimate on your specific kitchen, use our free kitchen cost calculator or call (317) 279-4798 for a free in-home consultation."]},
    ],
    faq:[
      {q:"What is the average cost of a kitchen remodel in Hamilton County in 2026?",a:"Kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel in 2026, with premium custom kitchens $100,000+. Cosmetic/Basic remodels retaining the existing footprint run $40,000–$50,000, Mid-Range/Full gut remodels with layout changes run $50,000–$100,000, and Premium Full custom kitchens run $100,000+."},
      {q:"Why do kitchen remodels have a $40,000 minimum?",a:"Because a kitchen is the most plumbing- and electrical-heavy room in a house. Even a modest remodel involves water supply and drainage, gas lines, dedicated appliance circuits, lighting, and range hood venting — all requiring licensed trades, permits, and inspections. Figures below $40,000 typically describe unpermitted cosmetic work using general laborers rather than licensed professionals."},
      {q:"What is the most expensive part of a kitchen remodel?",a:"Cabinetry is usually the single largest line item, with stock versus semi-custom versus full custom representing a $20,000+ swing. Layout changes are the next largest driver, because relocating plumbing and adding circuits introduces licensed trade work, permits, and inspections. Structural wall removal and finishes carrying into connected rooms follow."},
      {q:"How long does a kitchen remodel take in Hamilton County?",a:"A Cosmetic/Basic remodel takes 4–6 weeks, a Mid-Range/Full gut with layout changes takes 8–10 weeks, and a Premium Full custom kitchen takes 10–12+ weeks. Cabinetry lead times of 6–10 weeks — not construction duration — are the most common cause of schedule extension."},
      {q:"Do kitchen remodels require permits in Fishers and Carmel?",a:"Yes. Any plumbing, electrical, structural, gas, or mechanical change triggers a permit requirement in Fishers, Carmel, Noblesville, Westfield, and Zionsville, which covers essentially every kitchen remodel beyond a cabinet-door swap. Permit costs typically total $200–$500 and HomeStar handles the entire process."},
    ],
    relatedPosts:["kitchen-remodel-cost-hamilton-county-2026","kitchen-remodel-permits-hamilton-county","kitchen-remodel-roi-fishers-carmel","kitchen-design-ideas-hamilton-county-2026"],
  },
};

function GuidePage({guide}){
  const[faqOpen,setFaqOpen]=useState(null);
  const slug=Object.keys(GUIDES).find(k=>GUIDES[k]===guide);
  useCanonical("guide/"+slug);

  useEffect(()=>{
    document.title=fitTitle(guide.title+" | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(guide.metaDesc));
    window.scrollTo(0,0);
  },[guide]);

  useJobberForm();

  const relatedBlogPosts=guide.relatedPosts?BLOG.filter(b=>guide.relatedPosts.includes(b.slug)):[];
  const cities=["Fishers","Carmel","Noblesville","Westfield","Zionsville","Geist","Fortville","McCordsville","Pendleton"];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Guides",url:"/#guides"},{name:guide.title}]}/>
      <FaqSchema faqs={guide.faq}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.metaDesc,author:{"@type":"Person",name:"Eric Farr",url:"https://www.thehomestarservice.com/about/eric-farr"},publisher:{"@type":"Organization",name:"HomeStar Services & Contracting",url:"https://www.thehomestarservice.com"}})}}/>

      <Nav isCity/>

      {/* Hero */}
      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>COMPREHENSIVE GUIDE</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.2,marginBottom:16}}>{guide.title}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:16,lineHeight:1.7,maxWidth:620,margin:"0 auto"}}>{guide.metaDesc}</p>
        </div>
      </section>

      {/* Table of Contents */}
      <section style={{background:"#fff",padding:"32px 24px"}}>
        <div style={{maxWidth:700,margin:"0 auto"}}>
          <div style={{background:C.cream,borderRadius:14,padding:"24px 28px"}}>
            <h3 className="display" style={{color:C.navy,fontSize:16,marginBottom:14}}>In This Guide</h3>
            {guide.sections.map((s,i)=>
              <a key={i} href={`#guide-section-${i}`} style={{display:"block",color:C.green,fontSize:14,fontWeight:600,textDecoration:"none",padding:"6px 0",transition:"color .2s"}}
                onMouseEnter={e=>e.currentTarget.style.color=C.navy}
                onMouseLeave={e=>e.currentTarget.style.color=C.green}>
                {i+1}. {s.h}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Guide Sections */}
      <section className="sec" style={{background:"#fff"}}>
        <div style={{maxWidth:750,margin:"0 auto",padding:"0 24px"}}>
          {guide.sections.map((s,i)=>
            <div key={i} id={`guide-section-${i}`} style={{marginBottom:48}}>
              <h2 className="display" style={{color:C.navy,fontSize:22,marginBottom:16,lineHeight:1.3}}>{s.h}</h2>
              {s.p.map((para,j)=>
                <p key={j} style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:16}}>{para}</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Service-City Links */}
      {guide.serviceSlug&&(
        <section className="sec" style={{background:C.cream}}>
          <div className="sec-in">
            <div style={{textAlign:"center",marginBottom:32}}>
              <div className="lab">{guide.service} by City</div>
              <h2 className="ttl">{guide.service} Across Hamilton County</h2>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>
              {cities.map(c=>{
                // City pages exist for eight service slugs only. A guide naming a
                // service without them linked to URLs that were never built —
                // /whole-home-renovation-fishers-in and eight siblings. The catch-all
                // rewrite hid that by answering 200 with the homepage, which is also
                // how Google ended up crawling nine copies of the homepage.
                const svcSlug=guide.serviceSlug==="decks-outdoor-living"?"deck-builder"
                  :guide.serviceSlug==="whole-home-renovation"?"home-remodeling"
                  :guide.serviceSlug;
                return <a key={c} href={`/${svcSlug}-${c.toLowerCase().replace(/ /g,"-")}-in`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none",transition:"all .3s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=C.sand;e.currentTarget.style.color=C.navy}}>
                  {guide.service} in {c}
                </a>;
              })}
            </div>
          </div>
        </section>
      )}

      {/* Related Blog Posts */}
      {relatedBlogPosts.length>0&&(
        <section className="sec" style={{background:"#fff"}}>
          <div className="sec-in" style={{maxWidth:800}}>
            <div style={{textAlign:"center",marginBottom:32}}>
              <div className="lab">Related Reading</div>
              <h2 className="ttl">Articles You'll Find Helpful</h2>
            </div>
            <div style={{display:"grid",gap:12}}>
              {relatedBlogPosts.map(b=>
                <a key={b.slug} href={`/blog/${b.slug}`} style={{padding:"20px 24px",borderRadius:12,background:C.cream,border:`1px solid ${C.sand}`,textDecoration:"none",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"all .3s"}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor=C.green}
                  onMouseLeave={e=>e.currentTarget.style.borderColor=C.sand}>
                  <div>
                    <span style={{fontSize:10,fontWeight:700,letterSpacing:".06em",color:C.green,textTransform:"uppercase"}}>{b.cat} · {b.read}</span>
                    <h4 className="display" style={{color:C.navy,fontSize:15,marginTop:4}}>{b.title}</h4>
                  </div>
                  <span style={{color:C.green,flexShrink:0,marginLeft:16}}>{I.arrow}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">Frequently Asked Questions</h2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {guide.faq.map((f,i)=>
              <div key={i} style={{background:"#fff",borderRadius:12,overflow:"hidden",border:`1px solid ${faqOpen===i?C.green:C.sand}`,transition:"border-color .3s"}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?260:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"start"}}>
            <div style={{padding:"20px 0"}}>
              <div className="lab" style={{color:C.green}}>Ready to Start?</div>
              <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3vw,32px)",marginBottom:16}}>Get a Free Estimate</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.7,marginBottom:24}}>We'll visit your home, discuss your vision, and provide a detailed, itemized estimate with transparent pricing. No pressure, no vague ranges.</p>
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                <a href="tel:+13172794798" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.phone} (317) 279-4798</a>
                <a href="mailto:eric@thehomestarservice.com" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.mail||"✉"} eric@thehomestarservice.com</a>
              </div>
            </div>
            <div style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Cost Calculator ─────────────────────────────── */
function BasementCostCalculator(){
  const[sqft,setSqft]=useState(800);
  const[finish,setFinish]=useState("premium");
  const[bathroom,setBathroom]=useState("none");
  const[wetbar,setWetbar]=useState(false);
  const[egress,setEgress]=useState(false);
  const[theater,setTheater]=useState(false);
  const[fireplace,setFireplace]=useState(false);
  useCanonical("tools/basement-cost-calculator");

  useEffect(()=>{
    document.title=fitTitle("Basement Finishing Cost Calculator | Hamilton County, IN | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Free basement finishing cost calculator for Fishers, Carmel, Westfield & Hamilton County, Indiana. Estimate your basement cost by square footage, finish level, bathroom, wet bar & more. Built by a local licensed contractor."));
    window.scrollTo(0,0);
  },[]);

  /* Per-sq-ft ranges by finish tier (HomeStar real pricing) */
  const finishRates={
    essential:{lo:55,hi:75,name:"Essential Finish",desc:"Open-concept living space, LVP flooring, drywall, recessed lighting, paint, egress compliance."},
    premium:{lo:75,hi:110,name:"Premium Finish",desc:"Multiple defined rooms, full bathroom rough-in, custom built-ins, upgraded lighting, wet bar rough-in."},
    luxury:{lo:110,hi:175,name:"Luxury Custom",desc:"Custom bar, statement fireplace, home theater, gym, tongue-and-groove ceilings, designer finishes."},
  };
  const addOnCosts={
    bathroom:{none:[0,0],half:[12000,18000],full:[18000,30000]},
    wetbar:[12000,28000],
    egress:[4000,7000],
    theater:[10000,25000],
    fireplace:[6000,15000],
  };

  const base=[Math.round(sqft*finishRates[finish].lo),Math.round(sqft*finishRates[finish].hi)];
  let lo=base[0],hi=base[1];
  const lineItems=[{label:`${finishRates[finish].name} (${sqft} sq ft)`,range:base}];
  if(bathroom!=="none"){const b=addOnCosts.bathroom[bathroom];lo+=b[0];hi+=b[1];lineItems.push({label:bathroom==="full"?"Full Bathroom (Schluter waterproofed)":"Half Bathroom",range:b});}
  if(wetbar){lo+=addOnCosts.wetbar[0];hi+=addOnCosts.wetbar[1];lineItems.push({label:"Wet Bar / Kitchenette",range:addOnCosts.wetbar});}
  if(egress){lo+=addOnCosts.egress[0];hi+=addOnCosts.egress[1];lineItems.push({label:"Egress Window (legal bedroom)",range:addOnCosts.egress});}
  if(theater){lo+=addOnCosts.theater[0];hi+=addOnCosts.theater[1];lineItems.push({label:"Home Theater Build-Out",range:addOnCosts.theater});}
  if(fireplace){lo+=addOnCosts.fireplace[0];hi+=addOnCosts.fireplace[1];lineItems.push({label:"Custom Fireplace + Mantle",range:addOnCosts.fireplace});}

  const fmt=n=>"$"+n.toLocaleString();

  const calcFaq=[
    {q:"How much does it cost to finish a basement in Hamilton County?",a:"Basement finishing in Hamilton County typically costs $45,000 to $200,000+, with most homeowners investing between $55,000 and $95,000. An essential open-concept finish runs $55–$75 per square foot, a premium finish with a bathroom runs $75–$110 per square foot, and a luxury custom build runs $110–$175 per square foot. Use the calculator above to estimate your specific project."},
    {q:"How much does it cost to add a bathroom to a basement?",a:"A full Schluter-waterproofed basement bathroom in Hamilton County typically costs $18,000 to $30,000, depending on whether your home has existing rough-in plumbing. A half bath runs $12,000 to $18,000."},
    {q:"Does this basement calculator include permits?",a:"Permit costs in Hamilton County typically run $200 to $500 and are handled by HomeStar as part of your project. The calculator estimates construction cost; permits are included in your final detailed quote."},
    {q:"How accurate is the basement cost calculator?",a:"This calculator provides a realistic planning-level estimate based on HomeStar's actual Hamilton County project pricing. Your final cost depends on the specific condition of your basement, finish selections, and structural needs. For an exact figure, request a free in-home consultation."},
  ];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Tools",url:"/tools/basement-cost-calculator"},{name:"Basement Cost Calculator"}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:"Hamilton County Basement Finishing Cost Calculator",applicationCategory:"HomeImprovement",operatingSystem:"Web",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},provider:{"@type":"Organization",name:"HomeStar Services & Contracting"}})}}/>
      <FaqSchema faqs={calcFaq}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:760,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>FREE TOOL · BUILT BY A LOCAL CONTRACTOR</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.15,marginBottom:16}}>Basement Finishing Cost Calculator</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.55)",fontSize:17,lineHeight:1.6}}>Estimate your basement finishing cost in Fishers, Carmel, Westfield, and Hamilton County. Built with HomeStar's real 2026 project pricing — not generic national averages.</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}} className="hero-grid">
            {/* Inputs */}
            <div>
              <div style={{marginBottom:28}}>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Basement Size: {sqft} sq ft</label>
                <input type="range" min="300" max="2500" step="50" value={sqft} onChange={e=>setSqft(Number(e.target.value))} style={{width:"100%",accentColor:C.green}}/>
                <div style={{display:"flex",justifyContent:"space-between",color:C.gray,fontSize:12,marginTop:4}}><span>300</span><span>2,500 sq ft</span></div>
              </div>

              <div style={{marginBottom:28}}>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Finish Level</label>
                {Object.entries(finishRates).map(([k,v])=>
                  <button key={k} onClick={()=>setFinish(k)} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",marginBottom:8,borderRadius:10,border:`1.5px solid ${finish===k?C.green:C.sand}`,background:finish===k?C.greenMuted:"#fff",cursor:"pointer",transition:"all .2s"}}>
                    <div style={{fontWeight:700,fontSize:14,color:finish===k?C.green:C.navy}}>{v.name} · ${v.lo}–${v.hi}/sq ft</div>
                    <div style={{fontSize:12.5,color:C.gray,lineHeight:1.5,marginTop:3}}>{v.desc}</div>
                  </button>
                )}
              </div>

              <div style={{marginBottom:24}}>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Bathroom</label>
                <div style={{display:"flex",gap:8}}>
                  {[{k:"none",l:"None"},{k:"half",l:"Half Bath"},{k:"full",l:"Full Bath"}].map(o=>
                    <button key={o.k} onClick={()=>setBathroom(o.k)} style={{flex:1,padding:"10px",borderRadius:8,border:`1.5px solid ${bathroom===o.k?C.green:C.sand}`,background:bathroom===o.k?C.greenMuted:"#fff",color:bathroom===o.k?C.green:C.gray,fontWeight:600,fontSize:13,cursor:"pointer"}}>{o.l}</button>
                  )}
                </div>
              </div>

              <div>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Add-Ons</label>
                {[{k:wetbar,set:setWetbar,l:"Wet Bar / Kitchenette"},{k:egress,set:setEgress,l:"Egress Window (legal bedroom)"},{k:theater,set:setTheater,l:"Home Theater"},{k:fireplace,set:setFireplace,l:"Custom Fireplace + Mantle"}].map(o=>
                  <button key={o.l} onClick={()=>o.set(!o.k)} style={{display:"flex",alignItems:"center",gap:12,width:"100%",textAlign:"left",padding:"12px 14px",marginBottom:8,borderRadius:8,border:`1.5px solid ${o.k?C.green:C.sand}`,background:o.k?C.greenMuted:"#fff",cursor:"pointer"}}>
                    <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${o.k?C.green:C.sand}`,background:o.k?C.green:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{o.k&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}</div>
                    <span style={{fontSize:14,fontWeight:600,color:o.k?C.green:C.navy}}>{o.l}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Estimate Output */}
            <div>
              <div style={{position:"sticky",top:100,borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
                <div style={{padding:"28px 28px 20px"}}>
                  <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",marginBottom:8}}>ESTIMATED PROJECT COST</div>
                  <div className="display" style={{color:"#fff",fontSize:32,fontWeight:800,lineHeight:1.1}}>{fmt(lo)} – {fmt(hi)}</div>
                  <div style={{color:"rgba(255,255,255,.5)",fontSize:13,marginTop:6}}>{finishRates[finish].name} · {sqft} sq ft in Hamilton County</div>
                </div>
                <div style={{padding:"0 28px 8px"}}>
                  {lineItems.map((li,i)=>
                    <div key={i} style={{display:"flex",justifyContent:"space-between",gap:12,padding:"10px 0",borderTop:i===0?"none":"1px solid rgba(255,255,255,.08)"}}>
                      <span style={{color:"rgba(255,255,255,.7)",fontSize:13.5}}>{li.label}</span>
                      <span style={{color:"#fff",fontSize:13.5,fontWeight:600,whiteSpace:"nowrap"}}>{fmt(li.range[0])}–{fmt(li.range[1])}</span>
                    </div>
                  )}
                </div>
                <div style={{padding:"18px 28px 28px"}}>
                  <a href="/#estimate" className="btn-g" style={{display:"block",textAlign:"center",width:"100%",boxSizing:"border-box"}}>Get My Exact Quote {I.arrow}</a>
                  <p style={{color:"rgba(255,255,255,.4)",fontSize:11.5,lineHeight:1.5,marginTop:14,textAlign:"center"}}>Planning estimate based on HomeStar's real Hamilton County pricing. Permits ($200–$500) handled by us. Final cost confirmed with a free in-home consultation.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Context / SEO content */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <h2 className="ttl" style={{textAlign:"center",marginBottom:32}}>How Much Does It Cost to Finish a Basement in Hamilton County?</h2>
          <div style={{color:C.grayDark,fontSize:16,lineHeight:1.9}}>
            <p style={{marginBottom:18}}>Basement finishing in Hamilton County typically costs <strong>$45,000 to $200,000+</strong>, with most Fishers, Carmel, and Westfield homeowners investing between <strong>$55,000 and $95,000</strong> for a fully finished lower level. The calculator above uses HomeStar's actual 2026 project pricing — not generic national averages that miss our local labor and material costs.</p>
            <p style={{marginBottom:18}}>Your final cost comes down to five factors: square footage, finish level, the number of rooms, whether you add a bathroom or wet bar, and any structural needs like egress windows. An essential open-concept finish runs $55–$75 per square foot, a premium finish with a bathroom and built-ins runs $75–$110 per square foot, and a luxury custom build like our <a href="/projects/westfield-basement-masterpiece" style={{color:C.green,fontWeight:600}}>Westfield Masterpiece</a> (~$150,000) runs $110–$175 per square foot.</p>
            <p style={{marginBottom:0}}>Every HomeStar basement includes design and 3D renderings, framing, licensed electrical, licensed plumbing, HVAC, flooring, permits, and inspections — all handled in-house and backed by our 1-year workmanship warranty. Basement bathrooms use the Schluter waterproofing system with a 25-year manufacturer's warranty. <a href="/basement-finishing" style={{color:C.green,fontWeight:600}}>Learn more about our basement finishing services</a> or <a href="/blog/basement-finishing-cost-hamilton-county" style={{color:C.green,fontWeight:600}}>read our full cost breakdown</a>.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">Calculator FAQ</div><h2 className="ttl">Common Questions</h2></div>
          {calcFaq.map((f,i)=>
            <div key={i} style={{padding:"22px 0",borderBottom:i<calcFaq.length-1?`1px solid ${C.sand}`:"none"}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:8}}>{f.q}</h3>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.8}}>{f.a}</p>
            </div>
          )}
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Client Portal / Customer Experience ───────────────
   The system behind what our reviews already credit us for: communication,
   staying on schedule, clean job sites. Designers and architects get access too. */
const PORTAL_PAGE = {
  stages: [
    {k:"Your estimate, readable and permanent",d:"Not a line item on a carbon copy. A detailed scope of work you can open any time — every phase spelled out, allowances marked, and options priced separately so you decide what is in and what is out. Photorealistic renderings show the finished space before we swing a hammer. Revisions live at the same link, so you are never comparing three PDFs wondering which is current. It stays available for the life of the project, so when you are mid-remodel asking “was that included?” the answer is one tap away."},
    {k:"Your Design Studio",d:"When the project is approved, your portal opens a guided selections experience built from your actual scope. Every decision — tile, vanity, fixtures, finishes, color — becomes a card with your exact allowance on it and plain-English math. Go over the allowance and you pay only the difference. Come in under and that money is credited back to you at final invoice. Showroom selections happen in person with our designer alongside you — we work regularly with the Ferguson showroom in Carmel, where we have a dedicated representative who knows our projects, and with Virginia Tile for tile selections. Your appointment shows right on the card. Everything else you can shop from your couch: paste a product link and watch the budget update in real time. Our own recommendations sit on each card so you are not staring at the whole internet."},
    {k:"Deadlines that explain themselves",d:"Every decision date carries its reason: “Decide by Aug 7 — your tile takes two weeks to arrive before installation starts.” No arbitrary pressure, just the honest physics of your schedule. When the last selection lands, the Studio flips into an arrivals timeline so you can watch your tub, tile and fixtures converge on your start date."},
    {k:"The road to construction",d:"Between signing and demo day most contractors go quiet. Your portal lays out the pre-construction roadmap — deposit, design, permits, ordering, scheduling — so you always know which mile marker you are at and what happens next."},
    {k:"Construction with nothing hidden",d:"Every phase live with dates and real-time status. Inspections, deliveries and walkthroughs visible from day one. “On my way” messages when the crew heads to your home rather than a four-hour window. Messages go straight to the people building your project, with the full history in one thread. Progress photos land in the portal as the work happens."},
    {k:"Change orders in writing, always",d:"If the scope changes you see it priced, in writing, and signed electronically before work continues. No surprise invoices. It is in our terms and it is enforced by our software rather than by memory."},
    {k:"Money with no mysteries",d:"Your payment schedule lives in the portal — every milestone tied to real progress. You always know what has been paid, what is next, and what triggers it. Because selections tracked every dollar against every allowance, the final invoice arrives with a line-by-line reconciliation, including any allowance money coming back to you."},
    {k:"The finish line, and after",d:"Final walkthrough and punch list run through the portal — you flag it, we fix it, you watch it clear. Your warranties live where everything else does: 25 years on Schluter waterproofing, one year on workmanship, documented and accessible for good."},
  ],
  faq: [
    {q:"How do I know what my remodel is actually costing as it goes?",a:"Every selection you make is tracked against its allowance in real time, so the budget is never a surprise you discover at the end. Go over an allowance and you pay only the difference; come in under and that money is credited back to you at final invoice — it does not stay with the contractor. Your payment schedule is tied to real construction milestones, and the final invoice arrives with a line-by-line reconciliation of every allowance. HomeStar clients see all of this in a private project portal from the estimate onward."},
    {q:"How do remodeling contractors handle change orders?",a:"Badly, in the common case — a verbal agreement on site that becomes a disputed line on the final invoice. The standard you should insist on is that no change proceeds until it is priced in writing and you have approved it. At HomeStar that is contractual and enforced in software: a change order is drafted, priced, and electronically signed in your portal before the work continues. If a contractor cannot show you how they document changes, assume they do not."},
    {q:"Will I get updates during my remodel, or do I have to chase the contractor?",a:"You should not have to chase anyone. HomeStar clients get a private project portal showing every phase with live status, key dates for inspections and deliveries, progress photos as the work happens, and a single message thread that goes to the people actually building the project. You also get an “on my way” message when the crew heads to your home instead of a four-hour window."},
    {q:"What is a remodeling allowance, and what happens if I spend less than mine?",a:"An allowance is a budgeted amount for a category you have not chosen yet — tile, fixtures, vanity. Many contractors keep the difference if you come in under. We credit it back to you at final invoice. If you go over, you pay only the difference, and you can see exactly where you stand before you commit, because every selection updates your budget in real time."},
    {q:"Can my interior designer or architect access the project portal?",a:"Yes. Designers and architects working with us get portal access on the projects they are involved in — the same selections, allowances, schedule, phase status and message thread the homeowner sees. It removes the usual friction of a designer working blind to the construction schedule, or finding out about a substitution after it has been installed. This applies to every project size, from a single bathroom to a whole-home renovation."},
    {q:"Where do I pick out tile, fixtures and finishes for my remodel?",a:"Both in person and from home, depending on the category. For plumbing fixtures we work regularly with the Ferguson showroom in Carmel, where we have a dedicated representative who knows our projects and our clients — so you are not starting from scratch with whoever is on the floor that day. Tile selections are typically made at Virginia Tile. Our designer attends showroom appointments with you, and the appointment appears on your selection card in the portal. For everything else you can shop from home, paste a product link into the portal, and see immediately how it affects your allowance."},
      {q:"Do I need to download an app to use the portal?",a:"No. It opens from a link in your browser on a phone, tablet or laptop — nothing to install and nothing to keep updated."},
  ],
};

/* ─── Designer / Architect Collaboration ────────────────
   Data for /working-with-your-designer. Anchored on the real Dovetail Group partnership —
   every project referenced here has an existing case study page with designPartner set. */
const DESIGNER_PAGE = {
  partner: {name:"Dovetail Group", url:"https://dovetailgroupindy.com/"},
  projects: [
    {slug:"westfield-basement-masterpiece", title:"Luxury Basement Transformation — Westfield", city:"Westfield", cityHref:"/home-remodeling-westfield-in",
     blurb:"Dovetail developed the vision for this expansive lower level and brought HomeStar in as one of their preferred contractors to execute it. A 14-foot stained red oak mantle, custom bar with kegerator and porcelain brick backsplash, tongue-and-groove ceilings with faux beam wraps, theater, gym, and a full lighting package — approximately $150,000. All electrical by our licensed electrician, all bar plumbing by our licensed plumber.",
     service:"Basement Finishing", serviceHref:"/basement-finishing"},
    {slug:"geist-upper-level-remodel", title:"Full Upper Level Remodel — Geist", city:"Geist", cityHref:"/home-remodeling-geist-in",
     blurb:"An entire upper level reimagined room by room with Dovetail — the kind of multi-room scope where a designer's finish schedule has to hold consistently across bedrooms, bathrooms and hallways at once. Sequencing every trade under one contractor is what keeps a whole-floor design coherent.",
     service:"Whole-Home & Multi-Room", serviceHref:"/whole-home-renovation"},
    {slug:"lounge-living-room-theatre-carmel", title:"Five-Room Interior — Carmel", city:"Carmel", cityHref:"/home-remodeling-carmel-in",
     blurb:"Five rooms on two floors to one Dovetail design: a lounge with a wood-wrapped coffered ceiling and X-panel walls, a two-story living room with a new mantle, a coffee bar arch, a basement theatre, and a primary suite with a flagstone-pattern shower and a new bedroom fireplace. Dovetail's own trades installed the glass, wallpaper, carpet and stone tops alongside ours, which is exactly the coordination a designer-led job runs on.",
     service:"Whole-Home & Multi-Room", serviceHref:"/whole-home-renovation"},
    {slug:"jack-and-jill-zionsville", title:"Jack & Jill Bathroom Remodel — Zionsville", city:"Zionsville", cityHref:"/home-remodeling-zionsville-in",
     blurb:"A shared Jack & Jill bathroom rebuilt with dual vanities and modern finishes. Smaller scope, same discipline: the designer's tile and fixture selections executed exactly, over a complete Schluter waterproofing assembly that carries a 25-year manufacturer's warranty.",
     service:"Bathroom Remodeling", serviceHref:"/bathroom-remodeling"},
  ],
  faq: [
    {q:"Should I hire an interior designer or a remodeler first?",a:"Either order works, but engaging both early works best. If you hire the designer first, bring your contractor in before the drawings are final — a builder reviewing the plan at that stage catches what is structurally or mechanically expensive before it is committed to paper, which is far cheaper than redesigning after bids come back. If you hire the contractor first, they can tell you whether your scope genuinely needs a designer at all. What consistently costs homeowners money is a fully finished design that no builder has ever looked at."},
    {q:"Do remodeling contractors work with outside interior designers?",a:"Good ones do, routinely. HomeStar has completed four projects in partnership with Dovetail Group, one of the premier interior design firms in the Indianapolis area — a luxury basement in Westfield, a full upper-level remodel in Geist, a Jack & Jill bathroom in Zionsville, and a five-room interior in Carmel. On the Westfield project we were brought in as one of Dovetail's preferred contractors specifically to execute their design. Be cautious of any contractor who resists working alongside a designer; it usually means they intend to substitute their own preferences for the design you paid for."},
    {q:"What is the difference between design-build and hiring a separate designer and contractor?",a:"Design-build means one company both designs and builds, so there is a single contract and no coordination gap — but the design is only as strong as that firm's in-house design capability, and you lose the independent check on the builder. Hiring a separate designer and contractor gives you specialist design talent and a genuine second set of eyes on the build, at the cost of coordinating two relationships. HomeStar works both ways: we handle full design and 3D renderings in-house when a homeowner wants one contract, and we build faithfully to an outside designer's drawings when a homeowner has already engaged one."},
    {q:"Who is responsible if the designer's plan has a problem?",a:"Responsibility follows the contract, and this is exactly why the builder should review the drawings before construction. The designer is responsible for the design intent — layout, selections, aesthetics. The contractor is responsible for means, methods, code compliance and workmanship. If a drawing specifies something that is not buildable, is not to code, or conflicts with what is actually behind the wall, the contractor's job is to flag it before building it, not to build it and bill for the fix. We raise those conflicts in writing during pre-construction review, propose alternatives that preserve the design intent, and let the designer and homeowner decide."},
    {q:"Will you build exactly to my designer's drawings and specifications?",a:"Yes, with one condition: we review the drawings and material schedule first and flag anything that will not perform. We build to the specified layout, finishes and fixtures as drawn. Where we push back it is on performance rather than taste — for example, a tile assembly that needs a proper waterproofing membrane behind it, or a fixture location that requires a drain line where a joist sits. Every HomeStar bathroom is built on the complete Schluter system regardless of what the finish schedule specifies, because that sits behind the designer's tile, not in place of it."},
    {q:"Can you work with my designer if they are out of state?",a:"Yes, and we have. Families relocating to Hamilton County often already have a designer they trust in the city they came from, and there is no reason to start that relationship over. We recently finished a Zionsville lower level for a family who moved here from Denver and kept working with their Denver-based designer, Holly Johnson — we built to her drawings and finish schedule from 1,000 miles away, routing selections, substitutions and site photos to her for approval before anything was installed. The project portal makes this work: your designer gets the same live view of selections, allowances, schedule and progress photos that you do, so distance stops mattering. We work with designers in Indiana and out of state, and we do not require you to use ours."},
      {q:"Do you work with architects as well as interior designers?",a:"Yes. The distinction matters mainly in scope: architects typically drive structural changes, additions and permitting-heavy work, while interior designers drive layout within the existing envelope, finishes and selections. Our role is the same in both cases — review the drawings during pre-construction, build to them faithfully, run every licensed trade in-house so the schedule holds, and raise conflicts before they become change orders."},
    {q:"Can you work from my designer's drawings and material schedule?",a:"Yes, and we prefer it in writing. Give us the floor plans, elevations, finish schedule and any fixture cut sheets, and we will produce a scope and price against exactly that. Where a drawing is silent we ask rather than assume. During construction we track substitutions formally, so if a specified item is discontinued or back-ordered, the designer approves the alternate rather than discovering it at final walkthrough."},
    {q:"Do I get visibility into the build schedule as the designer?",a:"Yes. Designers and architects working with us get access to the same project portal the homeowner uses — every phase with live status, key dates for inspections and deliveries, every selection tracked against its allowance, progress photos, and one shared message thread. It removes the two things that most often damage a designer-contractor relationship: working blind to the construction schedule, and discovering a material substitution after it has been installed. If a specified item goes back-ordered you see it when we do, and you approve the alternate."},
      {q:"Do you offer a referral or trade partnership for designers in Hamilton County?",a:"Yes. We work with design firms across Fishers, Carmel, Westfield, Zionsville, Noblesville and Geist, and the Dovetail Group relationship is the model: they develop the vision, we execute it, and their client's finished space reflects their work rather than ours. We do not compete with our design partners for design fees, we credit them publicly on completed project pages, and we bring them in when a homeowner comes to us needing design help. Call (317) 279-4798 to start a conversation."},
  ],
};

function ClientPortalPage(){
  const[faqOpen,setFaqOpen]=useState(null);
  const P=PORTAL_PAGE;
  useCanonical("client-portal");
  useEffect(()=>{
    document.title=fitTitle("The HomeStar Client Portal | Your Project, In Your Pocket");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Every HomeStar client gets a private project portal — live phase status, selections with real-time allowance tracking, progress photos, e-signed change orders and a line-by-line final reconciliation. Unused allowance money is credited back to you. Interior designers get access too. Fishers, Indiana. (317) 279-4798"));
    window.scrollTo(0,0);
  },[]);

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"The Client Portal"}]}/>
      <FaqSchema faqs={P.faq}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:"HomeStar Client Project Portal",serviceType:"Remodeling project management and client communication",provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798",url:"https://www.thehomestarservice.com",address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}},areaServed:["Fishers","Carmel","Noblesville","Westfield","Zionsville","Geist"].map(c=>({"@type":"City",name:c})),description:"A private project portal given to every HomeStar remodeling client, covering estimate, selections with allowance tracking, construction phase status, change orders and final reconciliation."})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:820,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>EVERY PROJECT · EVERY CLIENT</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.15,marginBottom:16}}>Your Project, In Your Pocket</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.55)",fontSize:17,lineHeight:1.6}}>Most contractors hand you a paper quote and a phone number. Every HomeStar client gets a private project portal — from first estimate to final walkthrough. Your designer gets access too.</p>
        </div>
      </section>

      <section style={{background:"#fff",padding:"48px 24px 0"}}>
        <div style={{maxWidth:800,margin:"0 auto"}}>
          <div style={{background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0",padding:"24px 28px"}}>
            <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Quick Answer</div>
            <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>Every HomeStar remodeling client gets a private project portal covering the whole job — a detailed estimate that stays available, a guided selections studio where every choice is tracked against its allowance in real time, live construction phase status, progress photos, electronically signed change orders before any scope change proceeds, and a final invoice with line-by-line allowance reconciliation. <strong>If you come in under an allowance, that money is credited back to you</strong> rather than kept by the contractor. It works the same on a single bathroom or a whole-home renovation, and interior designers and architects working with us get access too.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:840}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">Start to Finish</div><h2 className="ttl">What You Actually See</h2></div>
          {P.stages.map((s,i)=>
            <div key={s.k} style={{display:"flex",gap:18,marginBottom:4}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
                <div style={{width:34,height:34,borderRadius:"50%",background:C.green,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:14}}>{i+1}</div>
                {i<P.stages.length-1&&<div style={{width:2,flex:1,background:C.sand,minHeight:22}}/>}
              </div>
              <div style={{paddingBottom:26,flex:1}}>
                <h3 style={{color:C.navy,fontWeight:700,fontSize:16.5,margin:"4px 0 6px"}}>{s.k}</h3>
                <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,margin:0}}>{s.d}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:840}}>
          <div style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,borderRadius:16,padding:"34px 38px"}}>
            <div className="lab" style={{color:C.green}}>For Designers &amp; Architects</div>
            <h2 className="ttl ttl-w" style={{marginTop:6}}>Your Clients' Projects, Visible to You</h2>
            <p style={{color:"rgba(255,255,255,.82)",fontSize:16,lineHeight:1.85}}>Designers and architects working with us get portal access on their projects — the same selections, allowances, schedule, phase status and message thread the homeowner sees. No working blind to the construction schedule. No discovering a substitution after it is installed. If a specified item goes back-ordered, you see it when we do and you approve the alternate.</p>
            <p style={{color:"rgba(255,255,255,.82)",fontSize:16,lineHeight:1.85,marginBottom:0}}>We have completed four projects with <a href="https://dovetailgroupindy.com/" target="_blank" rel="noopener noreferrer" style={{color:"#fff",fontWeight:700,textDecoration:"underline"}}>Dovetail Group</a> on this basis. <a href="/working-with-your-designer" style={{color:C.green,fontWeight:700}}>See how we collaborate with design firms →</a></p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">FAQ</div><h2 className="ttl">Common Questions</h2></div>
          {P.faq.map((f,i)=>
            <div key={i} style={{background:"#fff",borderRadius:12,marginBottom:10,border:`1px solid ${C.sand}`,overflow:"hidden"}}>
              <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",textAlign:"left",padding:"18px 22px",background:"none",border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",gap:14}}>
                <span style={{color:C.navy,fontWeight:700,fontSize:15.5}}>{f.q}</span>
                <span style={{color:C.green,fontWeight:800,fontSize:20,flexShrink:0}}>{faqOpen===i?"−":"+"}</span>
              </button>
              {faqOpen===i&&<div style={{padding:"0 22px 20px"}}><p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,margin:0}}>{f.a}</p></div>}
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <h2 className="ttl" style={{textAlign:"center",marginBottom:24}}>Why We Built It</h2>
          <div style={{color:C.grayDark,fontSize:16,lineHeight:1.9}}>
            <p style={{marginBottom:18}}>A remodel should not feel like handing a stranger your house keys and hoping. It should feel like what it is — a professional team working a clear plan, with you informed and in control the whole way.</p>
            <p style={{marginBottom:0}}>The portal runs on every project we take, from a single <a href="/bathroom-remodeling" style={{color:C.green,fontWeight:600}}>bathroom</a> to a <a href="/whole-home-renovation" style={{color:C.green,fontWeight:600}}>whole-home renovation</a>. On multi-room work it matters most, because that is where schedule and selections get complicated — see the <a href="/guide/renovation-sequencing-guide" style={{color:C.green,fontWeight:600}}>renovation sequencing guide</a> for how we order the work.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:48}}>
            <div>
              <div className="lab">Get Started</div>
              <h2 className="ttl ttl-w">See It On Your Own Project</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:28}}>Request a free, no-obligation estimate. Your detailed scope arrives in the portal — readable, itemised, and yours to keep.</p>
              <div style={{display:"flex",flexDirection:"column",gap:18}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.phone}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>(317) 279-4798</div></div>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.mail}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>eric@thehomestarservice.com</div></div>
              </div>
              <div style={{marginTop:28}}>
                <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Back to main site</a>
              </div>
            </div>
            <div id="portal-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* Design-build service page.

   Built 2026-09-07 after the AI sweep found HomeStar absent from every
   "design build firm" query while Nicholas Design Build — whose NAME carries the
   category — led whole-home almost everywhere. Before this page, exactly one
   built page carried "design-build" in its title and it was a neutral blog
   comparison that never claimed the category. The material was all on the
   homepage at #design, an anchor that cannot rank on its own.

   The argument is the three paths, because that is the true differentiator:
   most design-build firms give you one designer, theirs. */
const DESIGN_BUILD_FAQ=[
  {q:"What is design-build, and how is it different from hiring a designer and a contractor separately?",a:"Design-build means one company is responsible for both the design and the construction, under one contract. The alternative is to hire a designer, have them produce drawings, then bid those drawings to builders — which gives you specialist design talent and an independent set of eyes on the build, at the cost of holding two contracts and owning the gap between them. HomeStar works both ways, which is unusual: we design in-house when you want a single contract, and we build to an outside designer's drawings when one is already engaged."},
  {q:"Do I have to use HomeStar's designer?",a:"No, and this is the main way we differ from most design-build firms. There are three routes: our in-house design-build team, your own designer or architect, or an introduction to a design firm we have already built for. Most design-build companies offer exactly one — their own designer. If their aesthetic is not yours, your options are to compromise or start over."},
  {q:"Is design-build cheaper than hiring a designer and contractor separately?",a:"Usually somewhat, because you are paying one company rather than two and there is no coordination overhead between them. But cheaper is not automatically better value. On a large or design-led project, a separate designer gives you specialist talent and an independent review of the builder's work, which can be worth more than the fee difference. On a smaller, well-understood scope, design-build is normally the more efficient choice."},
  {q:"Which design firms has HomeStar built for?",a:"We have completed four projects with Dovetail Group, including a luxury basement in Westfield where we were brought in as one of their preferred contractors. Completed collaborations are published on our project pages crediting and linking the design firm."},
  {q:"Can you handle a whole-home renovation in phases?",a:"Yes, and we have. One Zionsville family had us finish their lower level first — a wet bar, a wine room built in beneath the stairs, and a media lounge — then brought the same crews back for the entire main floor: kitchen, butler's bar, dining room, study and great room. Same homeowners, same designer, same crews across both phases, with the full-height stone slab detail from the basement carried upstairs in light marble."},
  {q:"What does a design-build project cost in Hamilton County?",a:"We publish our bands rather than guarding them. Bathrooms run $15,000 to $50,000, with most landing around $35,000 depending on size and finishes. Kitchens start at $40,000 and typically run $50,000 to $100,000. Basement finishing runs $45,000 to $200,000+. Every estimate is itemized, every permit is pulled and paid, and Eric or Robb walks every estimate personally."},
];

function DesignBuildPage(){
  const[faqOpen,setFaqOpen]=useState(null);
  useCanonical("design-build-fishers-in");
  useEffect(()=>{
    document.title=fitTitle("Design-Build in Fishers, Indiana — Three Ways to Design It | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Design-build remodeling in Fishers and Hamilton County, Indiana. Use our in-house design team, bring your own designer or architect, or take an introduction to a firm we have built for. Most design-build companies offer only their own designer. Three projects with Dovetail Group. Free in-home estimates. (317) 279-4798"));
    window.scrollTo(0,0);
  },[]);

  const paths=[
    {t:"Our in-house design-build team",
     d:"One contract, one point of contact, from first sketch to final inspection. We produce the drawings and 3D renderings, price them, pull the permits and build it. This is the fastest route when you can picture the finished room but do not want to manage two companies to get there.",
     best:"Best when you want a single contract and a single number."},
    {t:"Your own designer or architect",
     d:"Already working with someone? We build to their drawings and finish schedules. We read the floor plans, elevations and cut sheets before pricing anything, flag in writing whatever will not build as drawn, and bring substitutions back to the designer for approval rather than choosing one ourselves. Three completed projects with Dovetail Group ran exactly this way.",
     best:"Best when the design talent is already engaged and the drawings exist."},
    {t:"An introduction to a firm we have built for",
     d:"If the project needs a designer and you do not have one, we will introduce you to a firm we have actually worked with rather than a name off a list. You hold that relationship directly — we are not marking it up or standing between you.",
     best:"Best when the project needs design help and you are starting cold."},
  ];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Design-Build in Fishers"}]}/>
      <FaqSchema faqs={DESIGN_BUILD_FAQ}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:"Design-Build Remodeling",serviceType:"Design-build residential remodeling",provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798",url:"https://www.thehomestarservice.com",address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}},areaServed:["Fishers","Carmel","Noblesville","Westfield","Zionsville","Geist"].map(c=>({"@type":"City",name:c})),description:"Design-build remodeling in Fishers and Hamilton County, Indiana, with three routes to design: an in-house team, the homeowner's own designer or architect, or an introduction to a partner firm."})}}/>
      <Nav/>

      <section className="sec" style={{background:C.navy,paddingTop:100}}>
        <div className="sec-in">
          <div className="lab" style={{color:C.greenLight}}>Design-Build · Hamilton County, Indiana</div>
          <h1 className="display" style={{color:"#fff",fontSize:"clamp(30px,5vw,50px)",lineHeight:1.1,margin:"10px 0 18px",maxWidth:900}}>Design-build in Fishers, three ways to design it.</h1>
          <p style={{color:"rgba(255,255,255,.72)",fontSize:17,lineHeight:1.8,maxWidth:760,margin:0}}>Most design-build companies offer exactly one way to design your project: their designer. If that aesthetic is not yours, your options are to compromise or start over. We keep the design decision and the construction decision separate, so you are never forced to accept one in order to get the other.</p>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:28}}>
            <a href="/#estimate" className="btn-g" style={{textDecoration:"none"}}>Request a Free Estimate {I.arrow}</a>
            <a href="tel:+13172794798" style={{display:"inline-flex",alignItems:"center",gap:10,padding:"16px 32px",borderRadius:12,background:"rgba(255,255,255,.08)",border:"1px solid rgba(255,255,255,.18)",color:"#fff",fontWeight:700,fontSize:15,textDecoration:"none"}}>{I.phone} (317) 279-4798</a>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:44}}>
            <div className="lab">The three routes</div>
            <h2 className="ttl">Design your way, built by one team</h2>
            <p className="sub" style={{margin:"0 auto"}}>Whichever route you take, the construction side does not change — the same crews, the same schedule, the same warranty, and the same project portal for you and your designer to watch it in.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:18}}>
            {paths.map((p,i)=>(
              <div key={p.t} style={{background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14,padding:"26px 24px"}}>
                <div style={{width:34,height:34,borderRadius:9,background:C.greenMuted,color:C.green,display:"grid",placeItems:"center",fontWeight:800,fontSize:15,marginBottom:14}}>{i+1}</div>
                <h3 className="display" style={{color:C.navy,fontSize:19,fontWeight:700,margin:"0 0 10px"}}>{p.t}</h3>
                <p style={{color:C.grayDark,fontSize:15,lineHeight:1.75,margin:"0 0 14px"}}>{p.d}</p>
                <p style={{color:C.green,fontSize:13.5,fontWeight:700,margin:0}}>{p.best}</p>
              </div>
            ))}
          </div>
          <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,textAlign:"center",maxWidth:760,margin:"30px auto 0"}}>Already have a designer? <a href="/working-with-your-designer" style={{color:C.green,fontWeight:700}}>How we work with outside designers and architects →</a></p>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Proof, not adjectives</div>
            <h2 className="ttl">Projects that ran this way</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:18}}>
            <div style={{background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14,padding:"26px 24px"}}>
              <h3 className="display" style={{color:C.navy,fontSize:18,fontWeight:700,margin:"0 0 10px"}}>A whole home in two phases — Zionsville</h3>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.75,margin:0}}>We finished the lower level first: a wet bar under soaring ceilings, a wine room built in beneath the stairs, a media lounge and a guest bath. When it was done the same family brought us back for the entire main floor — kitchen, butler's bar, dining room, study and great room. Same homeowners, same designer, same crews, and the full-height stone slab detail carried upstairs in light marble. <a href="/projects/zionsville-kitchen-main-level" style={{color:C.green,fontWeight:700}}>See phase two →</a></p>
            </div>
            <div style={{background:"#fff",border:`1px solid ${C.sand}`,borderRadius:14,padding:"26px 24px"}}>
              <h3 className="display" style={{color:C.navy,fontSize:18,fontWeight:700,margin:"0 0 10px"}}>Three projects with Dovetail Group</h3>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.75,margin:0}}>We have completed four projects built to <a href="https://dovetailgroupindy.com/" target="_blank" rel="noopener noreferrer" style={{color:C.green,fontWeight:600}}>Dovetail Group's</a> drawings, including a luxury basement in Westfield where we were brought in as one of their preferred contractors. Be wary of a contractor who resists working alongside a designer — it usually means they intend to substitute their own preferences for the design you paid for.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-in" style={{maxWidth:860}}>
          <div style={{textAlign:"center",marginBottom:36}}>
            <div className="lab">Questions</div>
            <h2 className="ttl">Design-build, answered plainly</h2>
          </div>
          {DESIGN_BUILD_FAQ.map((f,i)=>(
            <div key={f.q} style={{background:"#fff",borderRadius:12,overflow:"hidden",border:`1px solid ${faqOpen===i?C.green:C.sand}`,marginBottom:10,transition:"border-color .3s"}}>
              <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",textAlign:"left",padding:"18px 22px",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:15.5,fontWeight:700,color:C.navy,display:"flex",justifyContent:"space-between",gap:14,alignItems:"center"}}>
                {f.q}<span style={{color:C.green,fontSize:20,flex:"none"}}>{faqOpen===i?"−":"+"}</span>
              </button>
              {faqOpen===i&&<div style={{padding:"0 22px 20px",color:C.grayDark,fontSize:15,lineHeight:1.8}}>{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

      <section className="sec" style={{background:C.cream}} id="estimate">
        <div className="sec-in">
          <div style={{textAlign:"center",marginBottom:34}}>
            <div className="lab">Start here</div>
            <h2 className="ttl">Tell us what you are planning</h2>
            <p className="sub" style={{margin:"0 auto"}}>Eric or Robb walks every estimate personally. If your budget does not fit, we will say so on the phone rather than booking a visit.</p>
          </div>
          <LeadForm/>
        </div>
      </section>
      <Footer/>
    </div>
  );
}

function DesignerCollaborationPage(){
  const[faqOpen,setFaqOpen]=useState(null);
  const D=DESIGNER_PAGE;
  useCanonical("working-with-your-designer");
  useEffect(()=>{
    document.title=fitTitle("Working With Your Designer or Architect | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("HomeStar builds to outside interior designers' and architects' drawings across Hamilton County, Indiana. Three completed projects with Dovetail Group. Licensed plumbers and electricians, Schluter Pro Certified waterproofing, faithful execution of your designer's specifications. (317) 279-4798"));
    window.scrollTo(0,0);
  },[]);

  const steps=[
    {n:"Pre-construction drawing review",d:"Before we price anything we read the floor plans, elevations, finish schedule and fixture cut sheets, and walk the actual space against them. Anything that will not build as drawn gets flagged here — in writing, with alternatives that preserve the design intent — rather than becoming a change order in week six."},
    {n:"3D renderings as a shared language",d:"We produce 3D renderings of the space as we intend to build it. For a designer this is the fastest way to confirm we have read the drawings correctly; for the homeowner it is the moment everyone confirms they are picturing the same room. Disagreements are cheap here and expensive after demolition."},
    {n:"One schedule across every trade",d:"Every trade works to one calendar, with one contractor accountable for all of it — plumbing by licensed plumbers, electrical by licensed electricians. A designer's schedule survives contact with reality only if someone owns it end to end, rather than each trade arriving whenever it happens to be free."},
    {n:"Faithful execution of the specification",d:"Specified finishes, fixtures and layouts get built as drawn. Where an item is discontinued or back-ordered we bring the substitution to the designer for approval rather than choosing one ourselves and revealing it at walkthrough."},
    {n:"Waterproofing behind the design",d:"Every bathroom we build uses the complete Schluter system — Ditra for floors, Kerdi for walls — with a 25-year manufacturer's warranty. That sits behind the designer's tile selection, never in place of it. It is the layer nobody sees and the one that decides whether the design still looks right in a decade."},
    {n:"Public credit on the finished project",d:"Completed collaborations are published on our project pages crediting and linking the design firm. Our three Dovetail Group projects all carry that credit."},
  ];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Working With Your Designer or Architect"}]}/>
      <FaqSchema faqs={D.faq}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:"Designer & Architect Collaboration — Remodeling Construction Services",serviceType:"General contracting for interior designers and architects",provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798",url:"https://www.thehomestarservice.com",address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"}},areaServed:["Fishers","Carmel","Noblesville","Westfield","Zionsville","Fortville","McCordsville","Geist","Pendleton"].map(c=>({"@type":"City",name:c})),description:"HomeStar Services & Contracting builds to outside interior designers' and architects' drawings across Hamilton County, Indiana, with licensed plumbers and electricians in-house and Schluter Pro Certified waterproofing."})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:820,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>3 COMPLETED PROJECTS WITH DOVETAIL GROUP</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.15,marginBottom:16}}>Working With Your Designer or Architect</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.55)",fontSize:17,lineHeight:1.6}}>Already hired an interior designer or architect? We build to their drawings — faithfully, with licensed trades and one schedule that holds. Major Projects. Master Craftsmanship.</p>
        </div>
      </section>

      <section style={{background:"#fff",padding:"48px 24px 0"}}>
        <div style={{maxWidth:800,margin:"0 auto"}}>
          <div style={{background:C.cream,borderLeft:`4px solid ${C.green}`,borderRadius:"0 12px 12px 0",padding:"24px 28px"}}>
            <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",marginBottom:8}}>Quick Answer</div>
            <p style={{color:C.navy,fontSize:16.5,lineHeight:1.75,margin:0,fontWeight:500}}>Yes — HomeStar regularly builds to outside interior designers' and architects' drawings across Hamilton County, Indiana. We have completed three projects in partnership with <a href={D.partner.url} target="_blank" rel="noopener noreferrer" style={{color:C.green,fontWeight:700}}>{D.partner.name}</a>, one of the premier interior design firms in the Indianapolis area, including a luxury basement in Westfield where we were brought in as one of Dovetail's preferred contractors. We review your designer's drawings before pricing, produce 3D renderings so everyone confirms the same room, execute the specified finishes and layout faithfully, and run every licensed trade in-house so the schedule holds. Your designer keeps the design credit; we build it.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:840}}>
          <div style={{textAlign:"center",marginBottom:14}}><div className="lab">Proven Partnership</div><h2 className="ttl">Three Projects Built With Dovetail Group</h2></div>
          <p style={{color:C.grayDark,fontSize:16,lineHeight:1.85,textAlign:"center",maxWidth:700,margin:"0 auto 40px"}}>This is not a claim that we are open to working with designers. It is three completed Hamilton County projects, each with a published case study crediting the design firm.</p>
          {D.projects.map((p,i)=>
            <div key={p.slug} style={{padding:"26px 30px",marginBottom:16,border:`1px solid ${C.sand}`,borderRadius:14,background:i===0?C.cream:"#fff"}}>
              <div style={{display:"flex",alignItems:"baseline",gap:12,flexWrap:"wrap",marginBottom:8}}>
                <h3 style={{color:C.navy,fontWeight:700,fontSize:18,margin:0}}>{p.title}</h3>
                {i===0&&<span style={{background:C.greenMuted,color:C.green,fontWeight:700,fontSize:11,letterSpacing:".05em",padding:"3px 10px",borderRadius:50}}>PREFERRED CONTRACTOR</span>}
              </div>
              <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,margin:"0 0 14px"}}>{p.blurb}</p>
              <div style={{display:"flex",gap:18,flexWrap:"wrap",fontSize:14,fontWeight:600}}>
                <a href={`/projects/${p.slug}`} style={{color:C.green,textDecoration:"none"}}>→ See the full case study</a>
                <a href={p.serviceHref} style={{color:C.green,textDecoration:"none"}}>→ {p.service}</a>
                <a href={p.cityHref} style={{color:C.green,textDecoration:"none"}}>→ Remodeling in {p.city}</a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:840}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">How It Works</div><h2 className="ttl">Our Collaboration Process</h2></div>
          {steps.map((s,i)=>
            <div key={s.n} style={{display:"flex",gap:18,marginBottom:4}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
                <div style={{width:34,height:34,borderRadius:"50%",background:C.green,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:14}}>{i+1}</div>
                {i<steps.length-1&&<div style={{width:2,flex:1,background:C.sand,minHeight:22}}/>}
              </div>
              <div style={{paddingBottom:26,flex:1}}>
                <h3 style={{color:C.navy,fontWeight:700,fontSize:16.5,margin:"4px 0 6px"}}>{s.n}</h3>
                <p style={{color:C.grayDark,fontSize:15.5,lineHeight:1.8,margin:0}}>{s.d}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:840}}>
          <div style={{textAlign:"center",marginBottom:32}}><div className="lab">For Designers & Architects</div><h2 className="ttl">Looking for a Build Partner in Hamilton County?</h2></div>
          <div style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,borderRadius:16,padding:"34px 38px"}}>
            <p style={{color:"rgba(255,255,255,.82)",fontSize:16,lineHeight:1.85,marginTop:0}}>If you are a designer or architect looking for a contractor who will build your drawings rather than quietly redesign them, the Dovetail Group relationship is the model. They develop the vision; we execute it; their client's finished space reflects their work.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:18,margin:"24px 0 6px"}}>
              {[
                {t:"We don't compete for design fees",d:"We are a general contractor. We are not trying to sell your client design services on the side."},
                {t:"You get public credit",d:"Completed projects are published crediting and linking your firm — as all three Dovetail projects are."},
                {t:"Licensed trades, one schedule",d:"Plumbing by licensed plumbers, electrical by licensed electricians, and one contractor holding the schedule together."},
                {t:"We refer work back",d:"When a homeowner reaches us needing design help beyond our scope, we bring in a design partner."},
                {t:"Portal access on your projects",d:"You see the same selections, allowances, schedule and message thread the homeowner sees — no working blind to the build, and substitutions come to you for approval rather than surfacing at walkthrough."},
              ].map(b=>
                <div key={b.t} style={{background:"rgba(255,255,255,.06)",borderRadius:12,padding:"18px 20px"}}>
                  <div style={{color:C.green,fontWeight:700,fontSize:14.5,marginBottom:6}}>{b.t}</div>
                  <div style={{color:"rgba(255,255,255,.6)",fontSize:14,lineHeight:1.65}}>{b.d}</div>
                </div>
              )}
            </div>
            <p style={{color:"rgba(255,255,255,.82)",fontSize:15.5,lineHeight:1.8,marginBottom:0}}>We work across Fishers, Carmel, Westfield, Zionsville, Noblesville and Geist. Call <strong style={{color:"#fff"}}>(317) 279-4798</strong> or use the form below to start a conversation about a project or an ongoing referral relationship.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">FAQ</div><h2 className="ttl">Designers, Architects & Contractors</h2></div>
          {D.faq.map((f,i)=>
            <div key={i} style={{background:"#fff",borderRadius:12,marginBottom:10,border:`1px solid ${C.sand}`,overflow:"hidden"}}>
              <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",textAlign:"left",padding:"18px 22px",background:"none",border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",gap:14}}>
                <span style={{color:C.navy,fontWeight:700,fontSize:15.5}}>{f.q}</span>
                <span style={{color:C.green,fontWeight:800,fontSize:20,flexShrink:0}}>{faqOpen===i?"−":"+"}</span>
              </button>
              {faqOpen===i&&<div style={{padding:"0 22px 20px"}}><p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,margin:0}}>{f.a}</p></div>}
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <h2 className="ttl" style={{textAlign:"center",marginBottom:28}}>Where This Applies</h2>
          <div style={{color:C.grayDark,fontSize:16,lineHeight:1.9}}>
            <p style={{marginBottom:18}}>Designer-led work reaches us most often in three places. <a href="/kitchen-remodeling" style={{color:C.green,fontWeight:600}}>Kitchens</a>, where cabinetry, stone and appliance integration are specified in detail and the tolerances are unforgiving. <a href="/bathroom-remodeling" style={{color:C.green,fontWeight:600}}>Bathrooms</a>, where a designer's tile layout only survives if the waterproofing beneath it was built correctly. And <a href="/basement-finishing" style={{color:C.green,fontWeight:600}}>basement finishing</a>, where a designer is shaping a blank volume and the millwork, lighting and built-ins carry the entire result — exactly the Westfield project.</p>
            <p style={{marginBottom:0}}>Throughout the build you and your client work from the same <a href="/client-portal" style={{color:C.green,fontWeight:600}}>project portal</a> — live phase status, selections tracked against allowances, and substitutions routed to you for approval. When a designer's scope spans several rooms at once, sequencing becomes the real constraint. See <a href="/whole-home-renovation" style={{color:C.green,fontWeight:600}}>how we run whole-home and multi-room projects</a>, or read the <a href="/guide/renovation-sequencing-guide" style={{color:C.green,fontWeight:600}}>renovation sequencing guide</a> for the order we build in and why.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:48}}>
            <div>
              <div className="lab">Get Started</div>
              <h2 className="ttl ttl-w">Bring Us Your Designer's Drawings</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.8,marginBottom:28}}>Send the plans, elevations and finish schedule and we will price against exactly that — flagging anything that will not build as drawn before you commit. Free, no-obligation estimate.</p>
              <div style={{display:"flex",flexDirection:"column",gap:18}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.phone}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>(317) 279-4798</div></div>
                <div style={{display:"flex",gap:14,alignItems:"center"}}><div style={{color:C.green}}>{I.mail}</div><div style={{color:"#fff",fontWeight:700,fontSize:14}}>eric@thehomestarservice.com</div></div>
              </div>
              <div style={{marginTop:28}}>
                <a href="/" style={{color:C.green,fontWeight:700,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",gap:6}}>← Back to main site</a>
              </div>
            </div>
            <div id="designer-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* Renovation Sequence Planner — takes a room selection and returns the real construction
   order a GC would build it in, what is unusable during each phase, and where the schedule
   changes because the family is staying in the house. */
function SequencePlanner(){
  const[rooms,setRooms]=useState({kitchen:true,masterBath:true,hallBath:false,kidsBath:false,basement:false,flooring:true,painting:false,deck:false});
  const[wallRemoval,setWallRemoval]=useState(true);
  const[living,setLiving]=useState(true);
  useCanonical("tools/renovation-sequence-planner");

  useEffect(()=>{
    document.title=fitTitle("Renovation Sequence Planner | What Order to Remodel | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Free renovation sequence planner for Hamilton County, Indiana. Choose your rooms and get the real construction order a general contractor would build them in — what happens when, what's unusable during each phase, and how the plan changes if you're living in the house."));
    window.scrollTo(0,0);
  },[]);

  const toggle=k=>setRooms(r=>({...r,[k]:!r[k]}));
  const baths=["masterBath","hallBath","kidsBath"].filter(k=>rooms[k]);
  const wet=[...baths,...(rooms.kitchen?["kitchen"]:[])];
  const any=Object.values(rooms).some(Boolean)||wallRemoval;

  /* Build the phase list from the real dependency order. */
  const phases=[];
  if(wallRemoval)phases.push({n:"Structural & Openings",wks:"1–2 weeks",what:"Confirm whether the wall is load-bearing, install the beam and support, reroute anything running inside it, then structural inspection.",out:"The connected rooms are unusable and the house is at its loudest.",why:"Structure is first because everything downstream sits on it. Wall removal belongs here, not in the kitchen phase — it is structural work that happens to be in the kitchen."});
  if(rooms.basement)phases.push({n:"Basement Build-Out",wks:"4–8 weeks",what:"Framing, moisture management, licensed electrical and plumbing, drywall, flooring and finishes in the lower level.",out:"Basement only. Main-floor living is unaffected.",why:"Basements go early in an occupied home: the work is isolated from daily life, it is the dirtiest phase, and finishing it first can give you somewhere to retreat while the main floor is torn up."});
  if(wet.length)phases.push({n:"Rough-In — All Rooms Together",wks:"1–2 weeks",what:`Plumbing, electrical and HVAC rough-in for ${wet.length===1?"the ":"all "}${wet.length} wet room${wet.length>1?"s":""} in one pass, then a single rough-in inspection.`,out:"Intermittent water and power shutoffs, often with little notice.",why:"This is the single largest efficiency in multi-room work, and the one homeowners lose by doing rooms one at a time. One trade mobilization, one inspection."});
  if(wet.length||rooms.basement)phases.push({n:"Drywall",wks:"1–2 weeks",what:"Hang, tape, mud and sand across the entire scope at once.",out:"Dust reaches the whole house regardless of containment — including rooms not being renovated.",why:"Done once, everywhere. Drywall dust travels, so you want to live through it a single time."});
  if(baths.length){
    if(living&&baths.length>1)phases.push({n:`Bathrooms — Staggered (${baths.length})`,wks:`${baths.length*2}–${baths.length*3} weeks`,what:"Waterproofing, tile, fixtures and glass — one bathroom fully finished and back in service before the next comes out.",out:"One bathroom at a time. You always keep a working one.",why:"STAGGERED BECAUSE YOU ARE STAYING IN THE HOUSE. Slower and slightly more expensive than gutting them together — and almost always the right trade.",flag:true});
    else phases.push({n:`Bathrooms — Concurrent (${baths.length})`,wks:baths.length>1?"3–5 weeks":"2–3 weeks",what:"Waterproofing, tile, fixtures and glass across all bathrooms in scope at once.",out:baths.length>1?"All selected bathrooms simultaneously.":"The bathroom in scope.",why:baths.length>1?"Running them together is the cheaper, faster option and it works here because you are not depending on these bathrooms day to day.":"Single bathroom — no staggering needed."});
  }
  if(rooms.kitchen)phases.push({n:"Kitchen Tile & Wet Areas",wks:"1 week",what:"Backsplash and any tiled surfaces, after waterproofing assemblies have cured.",out:"Kitchen unusable. Temporary kitchen needed from demolition onward.",why:"Wet areas cure and get tested before anything downstream of them is finished."});
  if(rooms.flooring)phases.push({n:"Flooring — Continuous Run",wks:"1–2 weeks",what:"Laid out and installed across every room in one continuous run, after wet trades and before cabinetry.",out:"Rooms are walked minimally while it sets.",why:"Flooring installed in two phases almost never lines up. Plank runs and transitions get laid out across the whole plan at once — and it runs under the cabinets, not around them."});
  if(rooms.kitchen)phases.push({n:"Cabinetry & Trim Carpentry",wks:"1–2 weeks",what:"Cabinet set, countertop template and install, trim and finish carpentry.",out:"Kitchen still out of service; countertop template adds a gap of 1–2 weeks mid-phase.",why:"After flooring so bases sit correctly and toe kicks land clean. Cabinet lead times of 6–10 weeks are ordered long before this phase."});
  if(rooms.painting)phases.push({n:"Paint",wks:"1 week",what:"Prep, patch and paint after all trim and drywall repair is complete.",out:"Room-by-room access; fumes are the main consideration.",why:"After trim, because every trade before this nicks the walls. Painting first means painting twice."});
  phases.push({n:"Fixtures, Hardware & Punch List",wks:"3–5 days",what:"Fixtures, hardware, final adjustments and the walkthrough punch list.",out:"Minimal.",why:"Last, so nothing finished gets masked, scratched or worked around."});
  if(rooms.deck)phases.push({n:"Deck / Outdoor — Parallel Track",wks:"2–3 weeks",what:"Exterior build running alongside interior work, weather permitting.",out:"Nothing indoors.",why:"Exterior work is mechanically independent of the interior, so it runs in parallel rather than adding to the critical path.",parallel:true});

  /* Duration: interior phases are sequential; the deck runs alongside. */
  const interior=phases.filter(p=>!p.parallel);
  const lo=interior.reduce((s,p)=>s+(parseFloat(p.wks)||0.7),0);
  const hi=interior.reduce((s,p)=>{const m=p.wks.match(/–(\d+)/);return s+(m?+m[1]:1);},0);

  const warnings=[];
  if(living&&rooms.kitchen&&baths.length&&baths.length===3)warnings.push("You have selected every bathroom plus the kitchen while staying in the house. That removes both food preparation and bathroom capacity at points in the schedule. Most families should either keep one bathroom out of scope or plan to be elsewhere for part of the project.");
  else if(living&&rooms.kitchen)warnings.push("Staying in the house with the kitchen in scope means a temporary kitchen — microwave, coffee maker, portable cooktop — from demolition until cabinetry and appliances are in. Plan for roughly the full project duration, not a few days.");
  if(living&&baths.length>1)warnings.push("Your bathrooms are staggered rather than concurrent because you are staying in the house. If you have a bathroom outside this scope to fall back on, tell us — running them together would save real time and money.");
  if(!rooms.flooring&&rooms.kitchen&&wallRemoval)warnings.push("You are opening a wall between rooms but flooring is not in scope. Where the wall was, the two floors will meet — and existing floors on either side rarely match. Worth pricing continuous flooring before you commit.");
  if(phases.length<=1)warnings.push("Select at least one room to see a sequence.");

  const planFaq=[
    {q:"What order should you remodel rooms in?",a:"Top-down and dirty-to-clean: structural work first, then the basement if in scope, then plumbing and electrical rough-in for every room at once, then drywall, then tile and wet areas, then flooring continuously, then cabinetry and trim, then paint, then fixtures last. The most common expensive mistake is finishing one room completely before starting the next — the second room's demolition and trade traffic then damages the finished one."},
    {q:"Why does this planner stagger bathrooms when I say I'm living in the house?",a:"Because you need a working bathroom every day of the project. Staggering means one bathroom is finished and back in service before the next comes out. It is slower and slightly more expensive than gutting them together, and it is almost always the right trade — unless you have a bathroom outside the project scope to fall back on, in which case running them concurrently saves real money."},
    {q:"How accurate are these timelines?",a:"They are realistic planning bands from actual Hamilton County projects, not guarantees. The dominant variable is material lead time rather than construction speed — cabinetry commonly runs 6–10 weeks — which is why selections for every room are finalized before demolition starts on any of them. Your exact schedule comes from a walkthrough."},
    {q:"Can I do these rooms in phases instead of all at once?",a:"Yes, and it is often smart. The key is designing and permitting the entire scope up front, completing rough-in for everything while walls are open, then finishing rooms as budget allows. Rough-in is inexpensive relative to finishes and ruinous to redo. Phasing a project that was never designed as a whole is where homeowners pay twice to open the same wall."},
  ];

  const opts=[{k:"kitchen",l:"Kitchen"},{k:"masterBath",l:"Master Bathroom"},{k:"hallBath",l:"Hall / Guest Bathroom"},{k:"kidsBath",l:"Children's Bathroom"},{k:"basement",l:"Basement Finishing"},{k:"flooring",l:"Flooring (continuous)"},{k:"painting",l:"Interior Painting"},{k:"deck",l:"Deck / Outdoor Living"}];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Tools",url:"/tools/renovation-sequence-planner"},{name:"Renovation Sequence Planner"}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:"Renovation Sequence Planner — Hamilton County, Indiana",applicationCategory:"HomeImprovement",operatingSystem:"Web",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},provider:{"@type":"Organization",name:"HomeStar Services & Contracting"}})}}/>
      <FaqSchema faqs={planFaq}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:800,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>FREE TOOL · BUILT BY A LOCAL GENERAL CONTRACTOR</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.15,marginBottom:16}}>Renovation Sequence Planner</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.55)",fontSize:17,lineHeight:1.6}}>Pick your rooms and see the order a general contractor would actually build them in — what happens when, what's unusable during each phase, and how the plan changes if your family is staying in the house.</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:36}} className="hero-grid">
            <div>
              <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Rooms in scope</label>
              {opts.map(o=>
                <button key={o.k} onClick={()=>toggle(o.k)} style={{display:"flex",alignItems:"center",gap:12,width:"100%",textAlign:"left",padding:"11px 14px",marginBottom:7,borderRadius:8,border:`1.5px solid ${rooms[o.k]?C.green:C.sand}`,background:rooms[o.k]?C.greenMuted:"#fff",cursor:"pointer"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${rooms[o.k]?C.green:C.sand}`,background:rooms[o.k]?C.green:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{rooms[o.k]&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}</div>
                  <span style={{fontSize:14,fontWeight:600,color:rooms[o.k]?C.green:C.navy}}>{o.l}</span>
                </button>
              )}

              <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,margin:"22px 0 10px"}}>Project conditions</label>
              {[{v:wallRemoval,set:setWallRemoval,l:"Removing a wall / opening rooms up"},{v:living,set:setLiving,l:"We'll be living in the house"}].map(o=>
                <button key={o.l} onClick={()=>o.set(!o.v)} style={{display:"flex",alignItems:"center",gap:12,width:"100%",textAlign:"left",padding:"11px 14px",marginBottom:7,borderRadius:8,border:`1.5px solid ${o.v?C.green:C.sand}`,background:o.v?C.greenMuted:"#fff",cursor:"pointer"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${o.v?C.green:C.sand}`,background:o.v?C.green:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{o.v&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}</div>
                  <span style={{fontSize:14,fontWeight:600,color:o.v?C.green:C.navy}}>{o.l}</span>
                </button>
              )}
            </div>

            <div>
              <div style={{borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,padding:"24px 28px",marginBottom:24}}>
                <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",marginBottom:6}}>ESTIMATED PROJECT DURATION</div>
                <div className="display" style={{color:"#fff",fontSize:30,fontWeight:800,lineHeight:1.1}}>{any?`${Math.round(lo)}–${Math.round(hi)} weeks`:"—"}</div>
                <div style={{color:"rgba(255,255,255,.5)",fontSize:13,marginTop:6}}>{interior.length} sequential phase{interior.length===1?"":"s"}{rooms.deck?" + exterior running in parallel":""}</div>
              </div>

              {warnings.map((w,i)=>
                <div key={i} style={{background:"#FFF8E6",border:"1px solid #E8CE8A",borderRadius:10,padding:"14px 18px",marginBottom:12}}>
                  <div style={{color:"#8A6A1F",fontSize:11.5,fontWeight:800,letterSpacing:".05em",marginBottom:5}}>WORTH KNOWING</div>
                  <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.65,margin:0}}>{w}</p>
                </div>
              )}

              <div style={{marginTop:20}}>
                {phases.map((p,i)=>
                  <div key={i} style={{display:"flex",gap:16,marginBottom:4}}>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
                      <div style={{width:32,height:32,borderRadius:"50%",background:p.parallel?C.sand:C.green,color:p.parallel?C.navy:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:14}}>{p.parallel?"∥":i+1}</div>
                      {i<phases.length-1&&<div style={{width:2,flex:1,background:C.sand,minHeight:24}}/>}
                    </div>
                    <div style={{paddingBottom:22,flex:1}}>
                      <div style={{display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap"}}>
                        <h3 style={{color:C.navy,fontWeight:700,fontSize:16.5,margin:0}}>{p.n}</h3>
                        <span style={{color:C.green,fontWeight:700,fontSize:13}}>{p.wks}</span>
                      </div>
                      <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.7,margin:"7px 0 0"}}>{p.what}</p>
                      <p style={{color:C.gray,fontSize:13.5,lineHeight:1.65,margin:"6px 0 0"}}><strong style={{color:C.navy}}>Out of service:</strong> {p.out}</p>
                      <p style={{color:p.flag?"#8A6A1F":C.gray,fontSize:13.5,lineHeight:1.65,margin:"6px 0 0",fontStyle:"italic"}}>{p.why}</p>
                    </div>
                  </div>
                )}
              </div>

              <div style={{marginTop:16,padding:"20px 24px",background:C.cream,borderRadius:12}}>
                <p style={{color:C.grayDark,fontSize:14.5,lineHeight:1.7,margin:0}}>This is a planning sequence, not a quote. The order is real — it is how we build — but your house will have its own constraints. <a href="/#estimate" style={{color:C.green,fontWeight:700}}>Get a free walkthrough</a> and we'll give you the order before we give you the price.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <h2 className="ttl" style={{textAlign:"center",marginBottom:28}}>Why Sequence Decides the Budget</h2>
          <div style={{color:C.grayDark,fontSize:16,lineHeight:1.9}}>
            <p style={{marginBottom:18}}>Almost every expensive renovation mistake reduces to <strong>opening the same wall twice</strong>. Finish a bathroom in the spring, decide in the fall to redo the kitchen on the other side of that wall, and the new plumbing runs through the bay you just tiled and painted. The second project pays to demolish the first.</p>
            <p style={{marginBottom:18}}>Multi-room projects cost less than the same rooms done separately, and the savings are almost entirely sequencing savings — one mobilization, one permit cycle, one rough-in phase, one drywall phase, one continuous flooring run. That is also why doing rooms one at a time feels responsible and quietly costs the most.</p>
            <p style={{marginBottom:0}}>The full logic, including when to phase and <a href="/guide/renovation-sequencing-guide" style={{color:C.green,fontWeight:600}}>when you should not hire a general contractor at all</a>, is in our sequencing guide. For real per-room numbers, see the <a href="/tools/kitchen-cost-calculator" style={{color:C.green,fontWeight:600}}>kitchen</a> and <a href="/tools/basement-cost-calculator" style={{color:C.green,fontWeight:600}}>basement</a> calculators, or <a href="/whole-home-renovation" style={{color:C.green,fontWeight:600}}>how we run whole-home projects</a>.</p>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">Planner FAQ</div><h2 className="ttl">Common Questions</h2></div>
          {planFaq.map((f,i)=>
            <div key={i} style={{padding:"22px 0",borderBottom:i<planFaq.length-1?`1px solid ${C.sand}`:"none"}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:8}}>{f.q}</h3>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.8}}>{f.a}</p>
            </div>
          )}
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

function KitchenCostCalculator(){
  const[sqft,setSqft]=useState(220);
  const[tier,setTier]=useState("mid");
  const[island,setIsland]=useState(false);
  const[appliances,setAppliances]=useState(false);
  const[layout,setLayout]=useState(false);
  const[lighting,setLighting]=useState(false);
  useCanonical("tools/kitchen-cost-calculator");

  useEffect(()=>{
    document.title=fitTitle("Kitchen Remodel Cost Calculator | Hamilton County, IN | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Free kitchen remodel cost calculator for Fishers, Carmel, Westfield & Hamilton County, Indiana. Estimate your kitchen cost by size, finish tier, island, appliance package, layout change & lighting. Built by a local licensed general contractor."));
    window.scrollTo(0,0);
  },[]);

  /* Per-sq-ft ranges by tier, derived from HomeStar's real Hamilton County kitchen tiers.
     Floor is enforced at $40,000 — our published minimum kitchen project. */
  /* clampLo/clampHi keep the sqft-scaled result inside the published tier band, so the
     estimate can never contradict the tier label at the extremes of the size slider.
     Premium is intentionally uncapped on the high side ($100,000+). */
  const tierRates={
    basic:{lo:115,hi:210,name:"Cosmetic / Basic",band:"$40,000 – $50,000",clampLo:[40000,42000],clampHi:[48000,50000],desc:"Existing footprint kept. New countertops, cabinet refacing or stock-to-semi-custom cabinetry, hardware, backsplash, sink, refreshed lighting. Licensed trades, permits, inspections included."},
    mid:{lo:230,hi:420,name:"Mid-Range / Full",band:"$50,000 – $100,000",clampLo:[50000,82000],clampHi:[64000,100000],desc:"Full gut. New cabinetry, quartz or stone counters, flooring, backsplash, designed lighting plan, and layout changes including island additions and sink or range relocation."},
    premium:{lo:440,hi:760,name:"Premium Full",band:"$100,000+",clampLo:[100000,220000],clampHi:[128000,380000],desc:"Full custom cabinetry, premium stone with waterfall edges, integrated high-end appliances, designer lighting, structural changes, finish carpentry throughout."},
  };
  const MIN_PROJECT=40000;
  const clamp=(v,[min,max])=>Math.min(Math.max(v,min),max);
  const addOnCosts={
    island:[8000,20000],
    appliances:[9000,25000],
    layout:[12000,30000],
    lighting:[3500,9000],
  };

  const t=tierRates[tier];
  const base=[
    Math.max(clamp(Math.round(sqft*t.lo),t.clampLo),MIN_PROJECT),
    Math.max(clamp(Math.round(sqft*t.hi),t.clampHi),MIN_PROJECT+8000),
  ];
  let lo=base[0],hi=base[1];
  const lineItems=[{label:`${tierRates[tier].name} (${sqft} sq ft)`,range:base}];
  if(island){lo+=addOnCosts.island[0];hi+=addOnCosts.island[1];lineItems.push({label:"Island Addition (plumbing + electrical)",range:addOnCosts.island});}
  if(layout){lo+=addOnCosts.layout[0];hi+=addOnCosts.layout[1];lineItems.push({label:"Layout Change / Wall Removal",range:addOnCosts.layout});}
  if(appliances){lo+=addOnCosts.appliances[0];hi+=addOnCosts.appliances[1];lineItems.push({label:"Appliance Package Upgrade",range:addOnCosts.appliances});}
  if(lighting){lo+=addOnCosts.lighting[0];hi+=addOnCosts.lighting[1];lineItems.push({label:"Designed Lighting Plan",range:addOnCosts.lighting});}

  const fmt=n=>"$"+n.toLocaleString();

  const calcFaq=[
    {q:"How much does a kitchen remodel cost in Hamilton County?",a:"Kitchen remodeling in Hamilton County starts at $40,000 and typically runs $50,000 to $100,000 for a full remodel, with premium custom kitchens $100,000+. A Cosmetic/Basic remodel keeping the existing footprint runs $40,000–$50,000, a Mid-Range/Full gut with layout changes runs $50,000–$100,000, and a Premium Full custom kitchen runs $100,000+. Use the calculator above to estimate your specific project."},
    {q:"Why is there a $40,000 minimum on kitchen projects?",a:"A kitchen is the most plumbing- and electrical-heavy room in a house. Even a modest remodel involves supply and drainage, gas lines, dedicated appliance circuits, lighting, and venting — all requiring licensed trades, permits, and inspections. Figures below $40,000 typically describe unpermitted cosmetic work performed by general laborers rather than licensed professionals."},
    {q:"Does this kitchen calculator include permits?",a:"Permit costs for a kitchen remodel in Hamilton County typically run $200 to $500 and are handled and paid by HomeStar as part of your project. The calculator estimates construction cost; permits are included in your final detailed quote."},
    {q:"How much does it cost to remove a wall between my kitchen and living room?",a:"Layout changes involving wall removal typically add $12,000 to $30,000, depending on whether the wall is load-bearing and what plumbing, electrical, or HVAC runs inside it. A load-bearing wall requires a beam, proper support, and a structural inspection. The estimate also needs to account for carrying ceiling, flooring, and trim finishes across both rooms."},
    {q:"How accurate is the kitchen cost calculator?",a:"This calculator provides a realistic planning-level estimate based on HomeStar's actual 2026 Hamilton County kitchen pricing. Your final cost depends on cabinetry grade, countertop selection, the condition of existing plumbing and electrical, and structural needs. For an exact figure, request a free in-home consultation."},
  ];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Tools",url:"/tools/kitchen-cost-calculator"},{name:"Kitchen Cost Calculator"}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:"Hamilton County Kitchen Remodeling Cost Calculator",applicationCategory:"HomeImprovement",operatingSystem:"Web",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},provider:{"@type":"Organization",name:"HomeStar Services & Contracting"}})}}/>
      <FaqSchema faqs={calcFaq}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:760,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>FREE TOOL · BUILT BY A LOCAL CONTRACTOR</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,42px)",lineHeight:1.15,marginBottom:16}}>Kitchen Remodel Cost Calculator</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.55)",fontSize:17,lineHeight:1.6}}>Estimate your kitchen remodel cost in Fishers, Carmel, Westfield, and Hamilton County. Built with HomeStar's real 2026 project pricing — fully permitted work with licensed trades, not generic national averages.</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}} className="hero-grid">
            {/* Inputs */}
            <div>
              <div style={{marginBottom:28}}>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Kitchen Size: {sqft} sq ft</label>
                <input type="range" min="100" max="600" step="10" value={sqft} onChange={e=>setSqft(Number(e.target.value))} style={{width:"100%",accentColor:C.green}}/>
                <div style={{display:"flex",justifyContent:"space-between",color:C.gray,fontSize:12,marginTop:4}}><span>100</span><span>600 sq ft</span></div>
              </div>

              <div style={{marginBottom:28}}>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Finish Tier</label>
                {Object.entries(tierRates).map(([k,v])=>
                  <button key={k} onClick={()=>setTier(k)} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",marginBottom:8,borderRadius:10,border:`1.5px solid ${tier===k?C.green:C.sand}`,background:tier===k?C.greenMuted:"#fff",cursor:"pointer",transition:"all .2s"}}>
                    <div style={{fontWeight:700,fontSize:14,color:tier===k?C.green:C.navy}}>{v.name} · {v.band}</div>
                    <div style={{fontSize:12.5,color:C.gray,lineHeight:1.5,marginTop:3}}>{v.desc}</div>
                  </button>
                )}
              </div>

              <div>
                <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:15,marginBottom:10}}>Add-Ons</label>
                {[{k:island,set:setIsland,l:"Island Addition (plumbing + electrical)"},{k:layout,set:setLayout,l:"Layout Change / Wall Removal"},{k:appliances,set:setAppliances,l:"Appliance Package Upgrade"},{k:lighting,set:setLighting,l:"Designed Lighting Plan"}].map(o=>
                  <button key={o.l} onClick={()=>o.set(!o.k)} style={{display:"flex",alignItems:"center",gap:12,width:"100%",textAlign:"left",padding:"12px 14px",marginBottom:8,borderRadius:8,border:`1.5px solid ${o.k?C.green:C.sand}`,background:o.k?C.greenMuted:"#fff",cursor:"pointer"}}>
                    <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${o.k?C.green:C.sand}`,background:o.k?C.green:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{o.k&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}</div>
                    <span style={{fontSize:14,fontWeight:600,color:o.k?C.green:C.navy}}>{o.l}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Estimate Output */}
            <div>
              <div style={{position:"sticky",top:100,borderRadius:16,overflow:"hidden",border:`1px solid ${C.sand}`,background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
                <div style={{padding:"28px 28px 20px"}}>
                  <div style={{color:C.green,fontSize:12,fontWeight:700,letterSpacing:".06em",marginBottom:8}}>ESTIMATED PROJECT COST</div>
                  <div className="display" style={{color:"#fff",fontSize:32,fontWeight:800,lineHeight:1.1}}>{fmt(lo)} – {fmt(hi)}</div>
                  <div style={{color:"rgba(255,255,255,.5)",fontSize:13,marginTop:6}}>{tierRates[tier].name} · {sqft} sq ft in Hamilton County</div>
                </div>
                <div style={{padding:"0 28px 8px"}}>
                  {lineItems.map((li,i)=>
                    <div key={i} style={{display:"flex",justifyContent:"space-between",gap:12,padding:"10px 0",borderTop:i===0?"none":"1px solid rgba(255,255,255,.08)"}}>
                      <span style={{color:"rgba(255,255,255,.7)",fontSize:13.5}}>{li.label}</span>
                      <span style={{color:"#fff",fontSize:13.5,fontWeight:600,whiteSpace:"nowrap"}}>{fmt(li.range[0])}–{fmt(li.range[1])}</span>
                    </div>
                  )}
                </div>
                <div style={{padding:"18px 28px 28px"}}>
                  <a href="/#estimate" className="btn-g" style={{display:"block",textAlign:"center",width:"100%",boxSizing:"border-box"}}>Get My Exact Quote {I.arrow}</a>
                  <p style={{color:"rgba(255,255,255,.4)",fontSize:11.5,lineHeight:1.5,marginTop:14,textAlign:"center"}}>Planning estimate based on HomeStar's real Hamilton County pricing. Our minimum kitchen project is $40,000. Permits ($200–$500) handled by us. Final cost confirmed with a free in-home consultation.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Context / SEO content */}
      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <h2 className="ttl" style={{textAlign:"center",marginBottom:32}}>How Much Does a Kitchen Remodel Cost in Hamilton County?</h2>
          <div style={{color:C.grayDark,fontSize:16,lineHeight:1.9}}>
            <p style={{marginBottom:18}}>Kitchen remodeling in Hamilton County <strong>starts at $40,000</strong> and typically runs <strong>$50,000 to $100,000</strong> for a full remodel, with premium custom kitchens <strong>$100,000+</strong>. The calculator above uses HomeStar's actual 2026 project pricing for fully permitted work with licensed plumbers and licensed electricians — not the unpermitted cosmetic scopes behind most national cost averages.</p>
            <p style={{marginBottom:18}}>Your final cost comes down to five factors: whether the layout changes, cabinetry grade, countertop material and edge detail, whether a wall comes down and whether it's load-bearing, and how far finishes carry into connected rooms. That last factor is the one homeowners most often miss — once a kitchen opens into the family room, flooring, trim, paint, and lighting generally need to run across both spaces, making it a multi-room scope. <a href="/guide/kitchen-remodeling-cost-report-2026" style={{color:C.green,fontWeight:600}}>Read the full 2026 Kitchen Cost Report</a> for the complete tier and driver breakdown.</p>
            <p style={{marginBottom:0}}>Kitchens are the most plumbing- and electrical-heavy room in a home, which is why HomeStar builds them as a licensed general contractor with licensed plumbers and licensed electricians in-house rather than as a cabinet specialist subcontracting the risky parts out. Every kitchen includes 3D design renderings, permits and inspections, and our 1-year workmanship warranty. <a href="/kitchen-remodeling" style={{color:C.green,fontWeight:600}}>Learn more about our kitchen remodeling services</a> or <a href="/blog/kitchen-remodel-cost-hamilton-county-2026" style={{color:C.green,fontWeight:600}}>read our full cost breakdown</a>.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}><div className="lab">Calculator FAQ</div><h2 className="ttl">Common Questions</h2></div>
          {calcFaq.map((f,i)=>
            <div key={i} style={{padding:"22px 0",borderBottom:i<calcFaq.length-1?`1px solid ${C.sand}`:"none"}}>
              <h3 style={{color:C.navy,fontWeight:700,fontSize:16,marginBottom:8}}>{f.q}</h3>
              <p style={{color:C.grayDark,fontSize:15,lineHeight:1.8}}>{f.a}</p>
            </div>
          )}
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

function CostCalculator(){
  const[service,setService]=useState("bathroom");
  const[scope,setScope]=useState("mid");
  const[size,setSize]=useState("medium");
  useCanonical("tools/remodel-cost-calculator");

  useEffect(()=>{
    document.title=fitTitle("Remodel Cost Calculator | HomeStar");
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc("Get an instant estimate for your bathroom, kitchen, basement, or deck project in Hamilton County, Indiana. Free remodel cost calculator from HomeStar Services & Contracting."));
    window.scrollTo(0,0);
  },[]);

  useJobberForm();

  const costs={
    bathroom:{basic:{s:[7000,10000],m:[8000,12000],l:[10000,14000]},mid:{s:[14000,22000],m:[18000,30000],l:[25000,38000]},high:{s:[28000,40000],m:[35000,55000],l:[45000,75000]}},
    kitchen:{basic:{s:[25000,32000],m:[28000,40000],l:[34000,50000]},mid:{s:[50000,62000],m:[58000,78000],l:[70000,100000]},high:{s:[100000,125000],m:[115000,150000],l:[135000,185000]}},
    basement:{basic:{s:[18000,26000],m:[22000,32000],l:[28000,40000]},mid:{s:[28000,38000],m:[32000,48000],l:[40000,58000]},high:{s:[40000,55000],m:[48000,68000],l:[58000,85000]}},
    deck:{basic:{s:[4000,6500],m:[6000,9000],l:[9000,13000]},mid:{s:[8000,12000],m:[11000,16000],l:[15000,22000]},high:{s:[14000,20000],m:[18000,28000],l:[24000,38000]}},
  };

  const range=costs[service]?.[scope]?.[size]||[0,0];
  const svcNames={bathroom:"Bathroom Remodeling",kitchen:"Kitchen Remodeling",basement:"Basement Finishing",deck:"Deck & Outdoor Living"};
  const scopeNames={basic:"Basic Refresh",mid:"Mid-Range Remodel",high:"High-End / Luxury"};
  const sizeNames={s:"Small",m:"Medium",l:"Large"};
  const scopeDescs={
    bathroom:{basic:"New vanity, faucet, mirror, light fixture, fresh paint. No layout changes.",mid:"Full gut, new tile shower, vanity, fixtures, lighting. May include plumbing updates.",high:"Spa-level — custom tile, frameless glass, freestanding tub, heated floors, premium everything."},
    kitchen:{basic:"Cosmetic/Basic — existing footprint kept. New countertops, cabinetry or refacing, backsplash, hardware, sink, lighting. Permitted, licensed trades. $40,000 minimum.",mid:"Mid-Range/Full — full gut with new cabinetry, quartz or stone counters, flooring, layout changes, island additions, designed lighting.",high:"Premium Full — full custom cabinetry, premium stone, integrated high-end appliances, structural changes, designer lighting and finish carpentry."},
    basement:{basic:"Framing, drywall, basic flooring, recessed lighting. Open layout.",mid:"Defined rooms, quality LVP flooring, bathroom rough-in or full bath, entertainment area.",high:"Full bathroom, wet bar, home theater, custom built-ins, premium finishes throughout."},
    deck:{basic:"Pressure-treated wood, standard railing, single level, basic design.",mid:"Composite decking (Trex/TimberTech), upgraded railing, design features.",high:"Premium composite, cable railing, multi-level, built-in lighting, pergola, custom design."},
  };

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Tools",url:"/tools/remodel-cost-calculator"},{name:"Cost Calculator"}]}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:"Hamilton County Remodel Cost Calculator",applicationCategory:"HomeImprovement",operatingSystem:"Web",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},provider:{"@type":"Organization",name:"HomeStar Services & Contracting"}})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 60px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:700,margin:"0 auto",textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>FREE TOOL</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(28px,4.5vw,40px)",lineHeight:1.2,marginBottom:16}}>Remodel Cost Calculator</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:16}}>Get an instant estimate for your Hamilton County remodeling project.</p>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:700}}>
          {/* Service Selection */}
          <div style={{marginBottom:32}}>
            <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:14,marginBottom:10}}>What are you remodeling?</label>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
              {Object.entries(svcNames).map(([k,v])=>
                <button key={k} onClick={()=>setService(k)} style={{padding:"14px 16px",borderRadius:10,border:`2px solid ${service===k?C.green:C.sand}`,background:service===k?C.greenMuted:"#fff",color:service===k?C.green:C.navy,fontWeight:700,fontSize:14,cursor:"pointer",transition:"all .2s",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</button>
              )}
            </div>
          </div>

          {/* Scope Selection */}
          <div style={{marginBottom:32}}>
            <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:14,marginBottom:10}}>Project scope</label>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
              {Object.entries(scopeNames).map(([k,v])=>
                <button key={k} onClick={()=>setScope(k)} style={{padding:"14px 16px",borderRadius:10,border:`2px solid ${scope===k?C.green:C.sand}`,background:scope===k?C.greenMuted:"#fff",color:scope===k?C.green:C.navy,fontWeight:700,fontSize:13,cursor:"pointer",transition:"all .2s",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</button>
              )}
            </div>
            <p style={{color:C.gray,fontSize:13,marginTop:10,lineHeight:1.6}}>{scopeDescs[service]?.[scope]}</p>
          </div>

          {/* Size Selection */}
          <div style={{marginBottom:32}}>
            <label style={{display:"block",color:C.navy,fontWeight:700,fontSize:14,marginBottom:10}}>Project size</label>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
              {Object.entries(sizeNames).map(([k,v])=>
                <button key={k} onClick={()=>setSize(k)} style={{padding:"14px 16px",borderRadius:10,border:`2px solid ${size===k?C.green:C.sand}`,background:size===k?C.greenMuted:"#fff",color:size===k?C.green:C.navy,fontWeight:700,fontSize:14,cursor:"pointer",transition:"all .2s",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</button>
              )}
            </div>
          </div>

          {/* Result */}
          <div style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`,borderRadius:16,padding:"36px 32px",textAlign:"center",marginBottom:32}}>
            <div style={{color:"rgba(255,255,255,.4)",fontSize:12,fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",marginBottom:8}}>Estimated Cost Range</div>
            <div className="display" style={{color:"#fff",fontSize:"clamp(32px,5vw,48px)",marginBottom:8}}>
              ${range[0].toLocaleString()} – ${range[1].toLocaleString()}
            </div>
            <div style={{color:"rgba(255,255,255,.4)",fontSize:13,marginBottom:20}}>
              {scopeNames[scope]} · {sizeNames[size]} {svcNames[service]} · Hamilton County, IN
            </div>
            <p style={{color:"rgba(255,255,255,.3)",fontSize:12,maxWidth:500,margin:"0 auto"}}>
              This is an estimate based on typical Hamilton County project costs. Your actual cost depends on specific materials, layout, and site conditions. Call for a free, detailed quote.
            </p>
          </div>

          {/* CTA */}
          <div style={{background:C.cream,borderRadius:14,padding:"28px 32px",textAlign:"center"}}>
            <h3 className="display" style={{color:C.navy,fontSize:18,marginBottom:8}}>Want an Exact Number?</h3>
            <p style={{color:C.gray,fontSize:14,marginBottom:16}}>Our free in-home consultation includes a detailed, itemized estimate — not a vague range.</p>
            <div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
              <a href="/#estimate" className="btn-g">Get a Free Estimate {I.arrow}</a>
              <a href="tel:+13172794798" className="btn-w">{I.phone} (317) 279-4798</a>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Neighborhood-Service Combo Pages (45 pages) ──── */
const LUXURY_HOODS=["hamilton-proper","geist-reservoir","estates-at-geist","admirals-pointe","laurelwood","jacksons-grant","reserve-at-springmill","laurel-lakes","village-of-westclay","bridgewater-club","promontory","holliday-farms","bradley-ridge","chatham-hills","bear-slide"];
const HOOD_SVCS=[
  {slug:"bathroom-remodeling",name:"Bathroom Remodeling",features:["Custom tile with Schluter Pro waterproofing and 25-year warranty","Frameless glass shower enclosures","Dual vanities with premium stone countertops","Heated tile floors","Freestanding soaking tubs","Licensed plumbing and electrical on every project"]},
  {slug:"kitchen-remodeling",name:"Kitchen Remodeling",features:["Custom cabinetry with soft-close hardware","Quartz or natural stone countertops","Designer backsplash tile","Under-cabinet and pendant lighting","Premium appliance integration","Licensed electrical for dedicated circuits"]},
  {slug:"basement-finishing",name:"Basement Finishing",features:["Custom entertainment and living areas","Guest suite with full bathroom","Home office with built-in storage","LVP flooring for moisture resistance","Recessed lighting throughout","Licensed electrical and plumbing"]},
];

function HoodServicePage({hood,svc}){
  const hoodKey=Object.keys(NEIGHBORHOODS).find(k=>NEIGHBORHOODS[k]===hood);
  const pageSlug=`${svc.slug}-${hoodKey}-${hood.city.toLowerCase().replace(/ /g,"-")}-in`;
  useCanonical(pageSlug);
  const[faqOpen,setFaqOpen]=useState(null);

  useEffect(()=>{
    document.title=fitTitle(`${svc.name} in ${hood.name}, ${hood.city}, IN | HomeStar`);
    const meta=document.querySelector('meta[name="description"]');
    if(meta)meta.setAttribute("content",fitDesc(`Expert ${svc.name.toLowerCase()} in ${hood.name}, ${hood.city}, Indiana. Schluter Pro Certified. Licensed plumbers & electricians. 25-year warranty. Free estimates. (317) 279-4798`));
    window.scrollTo(0,0);
  },[hood,svc]);

  useJobberForm();

  const isLuxury=hood.tier==="ultra"||hood.tier==="luxury";
  const citySlug=hood.city.toLowerCase().replace(/ /g,"-");
  const faq=[
    {q:`How much does ${svc.name.toLowerCase()} cost in ${hood.name}?`,a:`${svc.name} costs in ${hood.name} depend on scope, materials, and finishes. We provide free in-home consultations with detailed, itemized estimates — not vague ranges. Call (317) 279-4798 for a quote.`},
    {q:`Do you work in ${hood.name}, ${hood.city}?`,a:`Yes. HomeStar serves ${hood.name} and all neighborhoods in ${hood.city}. We're based locally in Hamilton County and know these communities well.`},
    {q:`What makes HomeStar different for ${hood.name} homes?`,a:`We're Schluter Pro Certified with a 25-year waterproofing warranty, use only licensed plumbers and electricians, and provide 3D design renderings before construction. ${isLuxury?"For luxury homes like those in "+hood.name+", our certified craftsmanship matches the quality these homes deserve.":"We bring the same certified quality to every project regardless of size."}`},
  ];

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:`${hood.city}, IN`,url:"/"+hood.citySlug},{name:hood.name,url:`/remodeling-${hoodKey}-${citySlug}-in`},{name:svc.name}]}/>
      <FaqSchema faqs={faq}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:`${svc.name} in ${hood.name}, ${hood.city}, Indiana`,provider:{"@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",telephone:"+1-317-279-4798"},areaServed:{"@type":"Place",name:`${hood.name}, ${hood.city}, IN`}})}}/>

      <Nav isCity/>

      <section style={{position:"relative",padding:"160px 24px 80px",background:`linear-gradient(145deg,${C.navyDark} 0%,${C.navy} 45%,${C.navyLight} 100%)`}}>
        <div style={{maxWidth:800,margin:"0 auto",position:"relative",zIndex:2,textAlign:"center"}}>
          <div className="fu d1" style={{display:"inline-flex",alignItems:"center",gap:8,background:C.greenMuted,borderRadius:50,padding:"7px 16px",marginBottom:22}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>
            <span style={{color:C.green,fontWeight:700,fontSize:12,letterSpacing:".06em"}}>SCHLUTER PRO CERTIFIED</span>
          </div>
          <h1 className="display fu d2" style={{color:"#fff",fontSize:"clamp(26px,4vw,40px)",lineHeight:1.2,marginBottom:20}}>{svc.name} in {hood.name}, {hood.city}</h1>
          <p className="fu d3" style={{color:"rgba(255,255,255,.5)",fontSize:16,lineHeight:1.7,maxWidth:620,margin:"0 auto 32px"}}>{isLuxury?`Premium ${svc.name.toLowerCase()} for one of ${hood.city}'s most prestigious neighborhoods. Certified craftsmanship that matches the quality of your home.`:`Expert ${svc.name.toLowerCase()} for ${hood.name} homeowners. Certified craftsmanship, licensed trades, and transparent pricing.`}</p>
          <div className="fu d4" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:14}}>
            <a href="#hsvc-estimate" className="btn-g">Get a Free Estimate {I.arrow}</a>
            <a href="tel:+13172794798" className="btn-w">{I.phone} (317) 279-4798</a>
          </div>
          <div className="fu d5" style={{display:"flex",justifyContent:"center",gap:36,marginTop:36}}>
            {[{val:"5.0★",lab:"Google Rating"},{val:"25-Year",lab:"Schluter Warranty"},{val:"100%",lab:"Licensed & Insured"}].map(t=>
              <div key={t.lab} style={{textAlign:"center"}}>
                <div className="display" style={{color:"#fff",fontSize:22}}>{t.val}</div>
                <div style={{color:"rgba(255,255,255,.35)",fontSize:11,letterSpacing:".04em"}}>{t.lab}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:800}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">{svc.name} in {hood.name}</div>
            <h2 className="ttl">Why {hood.name} Homeowners Choose HomeStar for {svc.name}</h2>
          </div>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:20}}>{hood.character}</p>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85,marginBottom:20}}>{isLuxury?`In a community like ${hood.name}, you need a ${svc.name.toLowerCase()} contractor who understands that the details matter. From the waterproofing behind your tile to the fixtures you touch every day, every element needs to match the quality of your home. HomeStar is Schluter Pro Certified — the same waterproofing system specified in luxury hotels and high-end residences — and we use licensed plumbers and electricians on every project without exception.`:`Whether you're updating a space that's served you well for years or creating something entirely new, HomeStar brings certified craftsmanship to every ${svc.name.toLowerCase()} project in ${hood.name}. We're Schluter Pro Certified with a 25-year waterproofing warranty, and every project is completed by licensed tradespeople.`}</p>
          <p style={{color:C.grayDark,fontSize:15,lineHeight:1.85}}><strong>Popular in {hood.name}:</strong> {hood.popular}</p>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{maxWidth:900}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="lab">What's Included</div>
            <h2 className="ttl">{svc.name} Features for {hood.name}</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14}}>
            {svc.features.map(f=>
              <div key={f} style={{padding:"18px 22px",borderRadius:12,background:"#fff",border:`1px solid ${C.sand}`,display:"flex",alignItems:"flex-start",gap:12}}>
                <div style={{color:C.green,flexShrink:0,marginTop:2}}>{I.check}</div>
                <p style={{color:C.grayDark,fontSize:14,lineHeight:1.6,margin:0}}>{f}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{background:"#fff"}}>
        <div className="sec-in" style={{maxWidth:780}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div className="lab">Common Questions</div>
            <h2 className="ttl">{svc.name} FAQ for {hood.name}</h2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {faq.map((f,i)=>
              <div key={i} style={{background:C.cream,borderRadius:12,overflow:"hidden",border:`1px solid ${faqOpen===i?C.green:C.sand}`,transition:"border-color .3s"}}>
                <button onClick={()=>setFaqOpen(faqOpen===i?null:i)} style={{width:"100%",padding:"20px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,fontSize:15,color:C.navy}}>
                  {f.q}<span style={{transform:faqOpen===i?"rotate(180deg)":"rotate(0)",transition:"transform .3s",flexShrink:0,marginLeft:14}}>{I.chevDown}</span>
                </button>
                <div style={{maxHeight:faqOpen===i?260:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <div style={{padding:"0 24px 20px",color:C.gray,lineHeight:1.75,fontSize:14}}>{f.a}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{background:C.cream}}>
        <div className="sec-in" style={{textAlign:"center"}}>
          <div className="lab">Explore More</div>
          <h2 className="ttl" style={{marginBottom:20}}>More Services & Areas</h2>
          <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10,marginBottom:16}}>
            <a href={`/remodeling-${hoodKey}-${citySlug}-in`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none"}}>All {hood.name} Services</a>
            <a href={`/${hood.citySlug}`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none"}}>All {hood.city} Services</a>
            <a href={`/${svc.slug}-${citySlug}-in`} style={{padding:"10px 20px",borderRadius:50,background:"#fff",border:`1px solid ${C.sand}`,color:C.navy,fontWeight:600,fontSize:13,textDecoration:"none"}}>{svc.name} in {hood.city}</a>
          </div>
        </div>
      </section>

      <section className="sec" style={{background:`linear-gradient(145deg,${C.navyDark},${C.navy})`}}>
        <div className="sec-in" style={{maxWidth:1000}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"start"}}>
            <div style={{padding:"20px 0"}}>
              <div className="lab" style={{color:C.green}}>Get Started</div>
              <h2 className="display" style={{color:"#fff",fontSize:"clamp(24px,3vw,32px)",marginBottom:16}}>Ready for {svc.name} in {hood.name}?</h2>
              <p style={{color:"rgba(255,255,255,.5)",fontSize:15,lineHeight:1.7,marginBottom:24}}>Request a free estimate. We'll visit your {hood.name} home, discuss your vision, and provide a detailed quote with transparent pricing.</p>
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                <a href="tel:+13172794798" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.phone} (317) 279-4798</a>
                <a href="mailto:eric@thehomestarservice.com" style={{color:"#fff",fontSize:15,textDecoration:"none",display:"flex",alignItems:"center",gap:10}}>{I.mail||"✉"} eric@thehomestarservice.com</a>
              </div>
            </div>
            <div id="hsvc-estimate" style={{background:"#fff",borderRadius:16,padding:"28px 24px"}}>
              <LeadForm/>
            </div>
          </div>
        </div>
      </section>

      <Footer isCity/>
    </div>
  );
}

/* ─── Router ──────────────────────────────────────
   PURE and synchronous, deliberately. This used to run inside a useEffect, which
   meant the very first render was always the homepage and the real page only
   appeared after JS executed. renderToString never runs effects, so prerendering
   was impossible and every crawler that does not execute JavaScript saw an empty
   shell. Resolving the route from the path directly lets the same function decide
   the page in the browser and in the build-time prerender.
   Returns every key the render below reads, so adding a route here is the only
   change needed. */
export function resolveRoute(rawPath){
  const path=String(rawPath||"").replace(/^\//,"").replace(/\/$/,"");
  const r={cityPage:null,servicePage:null,serviceCityPage:null,blogPost:null,neighborhoodPage:null,
    projectPage:null,authorPage:null,guidePage:null,calcPage:false,basementCalcPage:false,
    kitchenCalcPage:false,seqPlannerPage:false,designerPage:false,designBuildPage:false,portalPage:false,teamPage:false,
    hoodSvcPage:null};

  /* Blog posts */
  if(path.startsWith("blog/")){
    const post=BLOG.find(b=>b.slug===path.replace("blog/",""));
    if(post){r.blogPost=post;return r;}
  }
  /* Project case studies */
  if(path.startsWith("projects/")){
    const proj=PROJECTS.find(p=>p.slug===path.replace("projects/",""));
    if(proj){r.projectPage=proj;return r;}
  }
  /* Author pages */
  if(path.startsWith("about/")){
    const slug=path.replace("about/","");
    if(AUTHORS[slug]){r.authorPage=slug;return r;}
  }
  /* Guide pages */
  if(path.startsWith("guide/")){
    const slug=path.replace("guide/","");
    if(GUIDES[slug]){r.guidePage=slug;return r;}
  }
  /* Tools and standalone pages */
  if(path==="tools/remodel-cost-calculator"){r.calcPage=true;return r;}
  if(path==="tools/basement-cost-calculator"){r.basementCalcPage=true;return r;}
  if(path==="tools/kitchen-cost-calculator"){r.kitchenCalcPage=true;return r;}
  if(path==="tools/renovation-sequence-planner"){r.seqPlannerPage=true;return r;}
  if(path==="design-build-fishers-in"){r.designBuildPage=true;return r;}
  if(path==="working-with-your-designer"){r.designerPage=true;return r;}
  if(path==="client-portal"){r.portalPage=true;return r;}
  if(path==="team"){r.teamPage=true;return r;}
  /* Neighborhood pages */
  if(path.startsWith("remodeling-")){
    const hoodPath=path.replace(/^remodeling-/,"").replace(/-in$/,"");
    for(const[key,hood] of Object.entries(NEIGHBORHOODS)){
      const citySlug=hood.city.toLowerCase().replace(/ /g,"-");
      if(hoodPath===key+"-"+citySlug){r.neighborhoodPage=key;return r;}
    }
  }
  /* Service-city combos */
  const alias=SERVICE_CITY_ALIASES[path];
  if(alias&&alias.s&&alias.c&&CITIES[alias.c]&&SERVICE_PAGES[alias.s]){
    r.serviceCityPage={service:alias.s,city:alias.c,svcKey:Object.keys(SERVICE_SLUG_MAP).find(k=>SERVICE_SLUG_MAP[k]===alias.s)||alias.s};
    return r;
  }
  /* Neighborhood-service combos (e.g. bathroom-remodeling-hamilton-proper-fishers-in) */
  for(const svc of HOOD_SVCS){
    if(path.startsWith(svc.slug+"-")){
      const rest=path.slice(svc.slug.length+1);
      for(const hoodKey of LUXURY_HOODS){
        const hood=NEIGHBORHOODS[hoodKey];
        if(!hood)continue;
        const citySlug=hood.city.toLowerCase().replace(/ /g,"-");
        if(rest===hoodKey+"-"+citySlug+"-in"){r.hoodSvcPage={hood:hoodKey,svc:svc};return r;}
      }
    }
  }
  /* City pages */
  if(CITIES[path]){r.cityPage=path;return r;}
  /* Service pages */
  if(SERVICE_PAGES[path]){r.servicePage=path;}
  return r;
}

export default function HomestarSite({ssrPath}){
  const[legalPage,setLegalPage]=useState(null);
  /* Resolved once, synchronously, from the SSR path at build time or the real URL
     in the browser. Both paths run the same resolver, so the prerendered HTML and
     the client's first render agree. */
  const[rawPath]=useState(()=>
    typeof ssrPath==="string" ? ssrPath
      : (typeof window!=="undefined" ? window.location.pathname : "/")
  );
  const[route]=useState(()=>resolveRoute(rawPath));
  const{cityPage,servicePage,serviceCityPage,blogPost,neighborhoodPage,projectPage,authorPage,
    guidePage,calcPage,basementCalcPage,kitchenCalcPage,seqPlannerPage,designerPage,designBuildPage,portalPage,
    teamPage,hoodSvcPage}=route;
  /* Only the homepage declares the homepage canonical. Every other route sets
     its own, and the root must not stamp over it. Keyed off the path rather
     than off the route flags because a path that matches no page type (an old
     WordPress URL, a typo) should keep whatever the served HTML declared
     rather than be told it is the homepage. */
  useCanonical(rawPath.replace(/^\/+|\/+$/g,"")===""?"":null);

  useEffect(()=>{
    const handleHash=()=>{
      const hash=window.location.hash;
      if(hash==="#privacy"){setLegalPage("privacy");window.history.replaceState(null,"",window.location.pathname);}
      else if(hash==="#terms"){setLegalPage("terms");window.history.replaceState(null,"",window.location.pathname);}
    };
    handleHash();
    window.addEventListener("hashchange",handleHash);
    return()=>window.removeEventListener("hashchange",handleHash);
  },[]);

  if(blogPost){
    return <BlogPostPage post={blogPost}/>;
  }

  if(projectPage){
    return <ProjectPage project={projectPage}/>;
  }

  if(authorPage&&AUTHORS[authorPage]){
    return <AuthorPage author={AUTHORS[authorPage]}/>;
  }

  if(guidePage&&GUIDES[guidePage]){
    return <GuidePage guide={GUIDES[guidePage]}/>;
  }

  if(calcPage){
    return <CostCalculator/>;
  }

  if(basementCalcPage){
    return <BasementCostCalculator/>;
  }

  if(kitchenCalcPage){
    return <KitchenCostCalculator/>;
  }

  if(seqPlannerPage){
    return <SequencePlanner/>;
  }

  if(designBuildPage){
    return <DesignBuildPage/>;
  }

  if(designerPage){
    return <DesignerCollaborationPage/>;
  }

  if(portalPage){
    return <ClientPortalPage/>;
  }

  if(teamPage){
    return <TeamPage/>;
  }

  if(hoodSvcPage&&NEIGHBORHOODS[hoodSvcPage.hood]){
    return <HoodServicePage hood={NEIGHBORHOODS[hoodSvcPage.hood]} svc={hoodSvcPage.svc}/>;
  }

  if(neighborhoodPage&&NEIGHBORHOODS[neighborhoodPage]){
    return <NeighborhoodPage hood={NEIGHBORHOODS[neighborhoodPage]}/>;
  }

  if(serviceCityPage){
    return <ServiceCityPage svcData={SERVICE_PAGES[serviceCityPage.service]} cityData={CITIES[serviceCityPage.city]} svcKey={serviceCityPage.svcKey}/>;
  }

  if(cityPage&&CITIES[cityPage]){
    return <CityPage data={CITIES[cityPage]}/>;
  }

  if(servicePage&&SERVICE_PAGES[servicePage]){
    return <ServicePage data={SERVICE_PAGES[servicePage]} slug={servicePage}/>;
  }

  return(
    <div style={{overflowX:"hidden"}}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"HomeAndConstructionBusiness",name:"HomeStar Services & Contracting",description:"Schluter Pro Certified design-build remodeler based in Fishers, serving Hamilton County, Indiana. Four specialties, each run to the same depth: bathroom remodeling - more than half of every project we take - plus basement finishing, kitchen remodeling and whole-home renovation. Licensed plumbers and electricians in-house, 3D renderings before demolition, and a client portal on every project with unused allowance credited back.",url:"https://www.thehomestarservice.com",telephone:"+1-317-279-4798",address:{"@type":"PostalAddress",addressLocality:"Fishers",addressRegion:"IN",addressCountry:"US"},geo:{"@type":"GeoCoordinates",latitude:39.9568,longitude:-86.0131},areaServed:[{name:"Fishers"},{name:"Carmel"},{name:"Geist"},{name:"Westfield"},{name:"Noblesville"},{name:"Zionsville"},{name:"Brownsburg"},{name:"Pendleton"},{name:"McCordsville"},{name:"Fortville"}].map(c=>({"@type":"City",...c})),serviceArea:{"@type":"GeoCircle",geoMidpoint:{"@type":"GeoCoordinates",latitude:39.9568,longitude:-86.0131},geoRadius:"40000"},aggregateRating:{"@type":"AggregateRating",ratingValue:"5.0",reviewCount:"90"},openingHours:["Mo-Fr 08:00-17:00"],priceRange:"$$",sameAs:["https://www.facebook.com/people/HomeStar-Services-and-Contracting/61568970834535/","https://www.instagram.com/thehomestarservice/","https://www.bbb.org/us/in/fishers/profile/general-contractor/homestar-services-and-contracting-inc-0382-90065629","https://www.angi.com/companylist/us/in/carmel/homestar-services-and-contracting-construction-contracting-thehomestarservicecom-reviews-149521817.htm","https://directory.bagi.com/directory/Details/homestar-services-and-contracting-4883083","https://www.houzz.com/professionals/general-contractors/homestar-services-and-contracting-inc-pfvwus-pf~634607625"],founder:[{"@type":"Person",name:"Robb Rice"},{"@type":"Person",name:"Eric Farr"}],memberOf:{"@type":"Organization",name:"Builders Association of Greater Indianapolis (BAGI)",url:"https://bagi.com"},hasOfferCatalog:{"@type":"OfferCatalog",name:"Home Remodeling Services",itemListElement:SVC.map((s,i)=>({"@type":"Offer",itemOffered:{"@type":"Service",name:s.title,description:s.desc}}))}})}}/>
      <Nav/>
      <Hero/>
      <Services/>
      <Difference/>
      <OurProcess/>
      <DesignSection/>
      <Projects/>
      <Videos/>
      <Blog/>
      <GuidesAndTools/>
      <Testimonials/>
      <ServiceAreas/>
      <About/>
      <FAQ/>
      <Contact/>
      <Footer/>
      <LegalModal page={legalPage} onClose={()=>setLegalPage(null)}/>
    </div>
  );
}

/* ─── Build-time SEO data export ───────────────────────────────────────────────
   scripts/build-route-heads.mjs imports this to derive each route's <title> and
   <meta description> from the SAME data the runtime uses, so the static head and
   the rendered page cannot drift apart. Runtime behaviour is unaffected — this is
   a plain re-export of already-defined consts, evaluated at module load. */
export const SEO_SOURCE = {
  PROJECTS, BLOG, GUIDES, CITIES, SERVICE_PAGES, AUTHORS, NEIGHBORHOODS,
  SERVICE_SLUG_MAP, SVC_CITY_TPL, SERVICE_CITY_ALIASES, HOOD_SVCS, CITY_SVC_CONTENT,
};
