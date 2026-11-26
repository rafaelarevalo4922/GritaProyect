# Front-end specification (UX/UI)

## 1. Experience goals
- **Trust first**: it must feel like a serious safety tool made with care, not a toy. Kiroween flavor is a light seasoning (hook line, mascot moment on loading, subtle night tone on the landing hero), never on the result screen.
- **Five minutes, one hand**: one question per screen, big tappable cards, bottom-anchored primary button, autosave, back always available.
- **Explain everything**: every result line answers "why?".
- **Sellable**: the landing and the report look like a real product a municipality or lender would pay for.

## 2. Visual system
- **Personality**: calm, warm, precise. Think of a good public-health app crossed with an engineer's field notebook.
- **Color** (define as tokens, check AA contrast):
  - Ink: near-black blue for text; Paper: warm off-white surfaces; Concrete: neutral greys for structure lines.
  - Level colors, used ONLY for levels: green (deep, not neon), amber (yellow level, legible on white), red (brick red). Always paired with an icon + word, never color alone.
  - Brand accent: a single strong color for primary actions (e.g. deep teal or ultramarine), distinct from level colors.
  - Landing hero only: night-blue band with a subtle crack line across the house illustration (the Kiroween touch).
- **Type**: a sturdy grotesque/sans for headings, a highly legible sans for body; 16–17 px body, 28–40 px titles, numbers with tabular figures in reports.
- **Illustration**: simple flat line drawings for every choice card (adobe wall, brick wall with columns, open garage ground floor, water tank on roof, crack patterns). Consistent stroke, two-tone. These drawings are the key to intuitiveness.
- **Signature element**: the **crack line**: a thin hand-drawn crack used as divider, loading animation and in the logo (Grieta = crack).
- **Mascot (optional, small)**: "Grietín", a friendly ghost peeking through a crack, appears only on loading/empty states and the landing. Never on red results.
- **Motion**: one purposeful motion: the crack line "draws" during analysis; result gauge fills once. Disabled under reduced motion.

## 3. Information architecture
```
Landing ─▶ Start check ─▶ 1 Location ─▶ 2 Your home (6–10 cards) ─▶ 3 Cracks ─▶ 4 Confirm ─▶ Result
                                                                                          ├─▶ Share report / PDF
                                                                                          ├─▶ Find a professional
                                                                                          └─▶ Monitor a crack
Bottom nav (after first result): Home · Check · Map · Pros
```

## 4. Screens

### 4.1 Landing (`/`)
1. Hero: headline "Is your home ready for the next earthquake?" (es: "¿Tu casa está lista para el próximo sismo?"), sub "A free 5-minute check for homes built without an engineer. Know if you need one, and how urgently." Primary "Start my check", secondary "See a demo". Illustration: two-storey self-built house at dusk with a crack line; small "Kiroween" easter egg ghost peeking.
2. How it works: 3 steps with drawings (Map pin → Home cards → Crack photo with coin) and the traffic-light result.
3. What the result means / does not mean (two columns, honest).
4. Community map teaser (real component in demo data).
5. For professionals & institutions: three cards (Engineers & contractors: qualified requests · Microfinance & brands: know what to finance · Municipalities: anonymized vulnerability map) with indicative pricing and "Contact us" (email shown as text).
6. Data & methodology: hazard source, USGS, OpenStreetMap, inspired by rapid visual screening practice, reviewed-by line if available.
7. Footer: GitHub, MIT, OSM attribution, "Built with Kiro for Kiroween 2026".

### 4.2 Step 1 · Location
- Top: progress (1/5) and "≈ 5 min".
- Search field (debounced 600 ms) + "Use my location" button + map (60% of viewport height on mobile) with draggable pin.
- Privacy note under map: "We only keep an approximate area (~100 m). Never your address."
- After pin: context card slides up: hazard badge (Low / Moderate / High / Very high, with icon) + "Strong earthquakes recorded nearby" list (max 3 shown, "see more").
- Soil question as 5 illustrated cards: Firm flat ground · Slope · Filled ground · Near river/ravine · I don't know.
- States: geocoding no results; offline; outside coverage ("We'll use the most cautious setting for your area").

### 4.3 Step 2 · Your home
One question per screen, cards in a 2-column grid (1 column under 360 px), each with drawing + title + one line. "I don't know" is always the last card, visually equal. Optional "Help me with a photo" link opens camera; AI suggestion appears as a chip "Looks like: brick with columns. Is that right?".
Order: material/typology → floors (stepper 1–5+) → added floors later → open ground floor → (if columns) column thickness with drawing comparing thin vs. robust → irregular shape → heavy roof or water tank → attached to neighbor of different height → humidity/corrosion/exposed rebar → previous earthquake damage → plans/permit → age.
Microcopy example: "Was any floor added after the house was first built, without an engineer?"

### 4.4 Step 3 · Cracks
- Intro card: "Photograph the cracks that worry you. Put a coin or card next to each one." with a 3-frame illustrated guide (close photo with coin, photo from 2 m, good light).
- "I have no cracks" link (secondary, visible).
- Camera screen: live overlay frame with corner guides and a coin silhouette; shutter big at bottom; tips rotate at top.
- After capture: quality result (✓ Sharp, ✓ Bright, ⚠ No scale reference found → "Retake" / "Use anyway").
- Crack list: thumbnails with labels ("Crack 1 · living room wall"), add up to 8.
- Analysis state: crack-line drawing animation + "Reading your photo…" (≤ 10 s typical); failure → "We couldn't read it. Describe it in 2 taps."

### 4.5 Step 4 · Confirm
Per crack, a compact card: photo + AI suggestion as plain sentences with confirm/correct:
- "Is this crack on a wall that holds up the house (load-bearing), or on a light divider wall?" → illustrated options.
- "Its shape looks **diagonal**. Correct?" → Yes / pick another (illustrated: diagonal, X, horizontal, vertical, stair-step, web of fine lines).
- "Width looks **1–3 mm** compared to your coin. Correct?" → Yes / pick band (with life-size coin comparison).
Summary at bottom: "3 cracks confirmed". Primary "See my result".

### 4.6 Result (`/result/[id]`)
1. Level header: big icon + level word + one sentence (exact wording from product.md), semicircle gauge with risk index (0–100) labelled "risk index, not a probability".
2. "Why" — top 3 reasons as rows with icon and plain explanation, "See all factors" expands the full list with contributions as small horizontal bars.
3. "What to do" — tabs or stacked groups Now / This month / Plan; each action with a "because…" line.
4. Your cracks — thumbnails with damage level chips.
5. Seismic context — hazard badge, soil, nearby quakes.
6. Actions bar: "Share report" (copy link, WhatsApp share link, PDF), "Find a professional" (yellow/red), "Monitor this crack".
7. Disclaimer block (always, not hidden).
Red level: an extra top banner with immediate precautions and civil-defense link; no mascot, no playful copy.

### 4.7 Shared report (`/report/[token]`)
Print-first layout (A4), header with Grieta logo + "Pre-diagnosis report" + date + config version; sections mirror the result; footer disclaimer and methodology. Download PDF button. Read-only, no navigation to other data.

### 4.8 Home (`/home`)
Cards per home: last level, date, "Re-check" CTA, monitored cracks with trend arrows (stable / growing), reminder chip.

### 4.9 Crack timeline (`/cracks/[id]`)
Side-by-side photos by date, width band per record, trend line (bands as steps), "Add new photo" with the same overlay; growing → amber notice + re-scored level.

### 4.10 Community map (`/map`)
Full-height map, city switcher, filter chips (Level: yellow/red share · Typology), legend (5 steps), bottom sheet on cell tap with counts and top typologies, own home pin. Accessible list of the 5 cells with highest share below the map.

### 4.11 Professionals (`/pros`)
List by city with specialty chips, "Request a review" (requires a result; consent dialog explaining what is shared), sample badge in demo.

## 5. Components (design system)
Button (primary/secondary/tertiary/destructive; ≥ 48 px height) · ChoiceCard (drawing, title, hint, selected state, keyboard radio group) · Stepper · ProgressSteps · LevelBadge (icon+word+color) · RiskGauge · ReasonRow · ActionItem · CameraOverlay · PhotoQualityChips · CrackCard · MapPicker · HazardBadge · QuakeList · BottomSheet · ShareSheet · Disclaimer · EmptyState (with mascot) · Toast · Skeletons.

## 6. Content & tone rules
- Plain language, second person, sentences < 20 words, no jargon without a drawing.
- Never: safe/seguro, certified/certificado, approved/aprobado, "will collapse", fear-based copy.
- Always say what to do next.
- Spanish is the source language; English mirrors it.

## 7. Accessibility
AA contrast; level never by color only; all cards are radio groups with arrow-key navigation; focus visible; camera has a file-picker fallback; alt text for every illustration; reduced motion; 200% zoom without loss.

## 8. Responsive
Mobile-first 360–430 px; tablet 768 px two-column result (reasons | actions); desktop 1280 px max content 1120 px, wizard centered in a 560 px column with the map/illustration beside it.
