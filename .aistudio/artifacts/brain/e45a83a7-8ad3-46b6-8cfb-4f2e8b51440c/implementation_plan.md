# Spin The Wheel — Implementation Plan

A responsive, mobile-first decision wheel application featuring a tactile HTML5 Canvas wheel with smooth deceleration physics, zero-dependency Web Audio API synthesized sound effects, a tilted ribbon winner celebration, a full Wheel Library, and persistent `localStorage` state.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan below incorporates all three choices confirmed during clarification alongside every requirement from your original brief. Please review and approve to begin building.

- **Initial Landing Screen (Confirmed)**: Opens directly onto a ready-to-spin wheel (defaulting to *"Who Pays for Lunch?"* or your most recently used wheel), with a prominent Back button in the top header to browse the full Wheel Library at any time.
- **Quick Wheel Action (Confirmed)**: Tapping the yellow **Quick Wheel** button opens a fast quick-entry modal where users can type or paste options (one per line or comma-separated), optionally tap quick starter fills (e.g., Yes/No, 1–6), and spin immediately without configuring a full custom wheel.
- **Slice Color Direction (Confirmed)**: **Bold Arcade Pop** high-contrast palette (vivid yellow, coral red, electric cobalt, emerald green, tangerine, vivid violet, cyan splash, hot magenta) with automatic luminance-based ink contrast so every label and emoji stays crisp on the dark checkered backdrop.
- **Persistence Strategy (Recommended Default)**: All wheels (default edits + custom wheels), eliminated-slice session states, audio/gameplay preferences, and spin history are persisted locally in `localStorage` with instant load and zero account friction.

---

## 1. Overview & Core Concept

- **What It Does**: Lets friends, coworkers, and solo decision-makers spin customizable wheels using touch flicks, taps, clicks, or the `Space` key, complete with mechanical pointer ticks, comedy landing sound effects, elimination mode for no-repeat rounds, and detailed win statistics.
- **Target Audience / Persona**: Groups settling lunch bills or party dares on a phone (`375px–430px`) as well as desktop users running team standups, raffles, or casual games on wide screens.
- **Key Value**: Zero-latency launch directly into a tactile spinning experience with instant customization, genuine Web Audio synth feedback (no broken audio files), and clean organization across themed wheel categories.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Instant Spin Flow (Default View)**:
   - User lands immediately on the active wheel stage with the wheel title and live status subtitle (*"Spin the wheel"*).
   - User initiates a spin by tapping/clicking the wheel, pressing the center **Spin** hub, tapping the large yellow **Spin Now** button, flicking/dragging the wheel rim with touch or mouse, or pressing `Space`.
   - During the ~4.5-second spin, the wheel decelerates smoothly via an `easeOutQuint` curve, the top pointer needle bounces mechanically at each slice divider, a crisp Web Audio tick plays on every boundary crossing, and the live subtitle updates in real time to display the slice currently passing under the pointer.
   - When the wheel settles, the selected comedy landing sound plays and the **Tilted Ribbon Winner Overlay** animates in with falling confetti particles and three actions: **Spin Again**, **Remove Slice**, or **Close** (plus backdrop click / `Escape` to dismiss).
2. **Elimination & Audio Control Flow**:
   - Directly beneath the wheel (on mobile) or beside it (on desktop), the **Controls Card** houses the **Remove slice after landing** toggle (*"Eliminate winners for no repeats"*) and the **Comedy Landing Sound** selector (*Random Funny*, *Fanfare*, *Rimshot*, *Boing*, *Sad Trombone*) with an adjacent **Test Sound** button.
   - When slices are eliminated, the wheel seamlessly redraws with remaining slices and surfaces a compact remaining count plus a one-tap **Restore All** button.
3. **Wheel Library & Category Browsing Flow**:
   - Clicking the top-left Back button transitions to the **Wheel Library View**.
   - Top bar features two high-contrast action buttons: **Quick Wheel** (arcade yellow) and **+ New Custom Wheel** (emerald green).
   - Interactive category filter tabs (`All`, `Food & Money`, `Party`, `Comedy`, `Chill`, `Custom`) filter the library immediately.
   - Pre-populated wheels (*"Who Pays for Lunch?"*, *"Funny Party Dares"*, *"Fake Excuses for Being Late"*, *"The Fake Decision Maker"*, and *"Weekend Chill Plan"*) render as sleek dark cards featuring the wheel title, clean unboxed metadata (category · option count · total spins · last used), a live **Mini Wheel Preview** on the right, and **Play**, **Edit**, and **Duplicate** controls.
4. **Quick Wheel, Custom Wheel Editor & Spin Stats Flows**:
   - **Quick Wheel Modal**: Paste or type newline/comma-separated options, optionally choose a quick template, and jump straight into spinning (with an option to save to the `Custom` library).
   - **Wheel Editor Modal**: Create or modify any wheel's title, category, and slice list (add, remove, reorder up/down, choose arcade pop color swatches, and pick or type emojis).
   - **Stats Modal**: View total spins, slice win-count leaderboard with proportional bars and tabular counts, and chronological spin history with an option to clear stats.

### Visual Identity & Theme

- **Aesthetic Direction**: Tactile Dark Arcade — playful, punchy, and unmistakably crafted rather than generic dark SaaS. Clean geometric lines, crisp dark checkered canvas texture, and vibrant slice colors that pop as the single focal anchor.
- **Color Palette & Mood (60-30-10 Balance)**:
  - *60% Dominant Canvas (`--background`)*: Deep charcoal obsidian (`#0D0F14`) overlaid with a subtle, low-contrast checkered tile pattern (`#131720` alternating 24px squares).
  - *30% Structural Surfaces (`--card`, `--border`, `--muted`)*: Elevated slate-charcoal cards (`#181C25`) with crisp hairline borders (`#272D3B`), high-legibility off-white primary ink (`#F8FAFC`), and muted slate secondary text (`#94A3B8`).
  - *10% Action & Arcade Accents (`--primary`, `--accent`)*: Arcade Yellow (`#FACC15` with `#0D0F14` dark ink) for **Spin Now** and **Quick Wheel**; Emerald Green (`#22C55E` with `#052E16` dark ink) for **+ New Custom Wheel**.
  - *Wheel Slice Arcade Pop Palette*: Vivid Yellow (`#FACC15`), Coral Red (`#F43F5E`), Electric Cobalt (`#2563EB`), Emerald Pop (`#10B981`), Tangerine (`#F97316`), Vivid Violet (`#8B5CF6`), Cyan Splash (`#06B6D4`), Hot Magenta (`#EC4899`) — paired with automatic contrast text calculation (`#0D0F14` vs `#FFFFFF`).
- **Typography & Hierarchy**:
  - *Display & Headings*: **Bricolage Grotesque** (Bold 700 / ExtraBold 800) for wheel titles, winner ribbon headlines, and primary CTAs (`text-wrap: balance`).
  - *UI Body & Canvas Labels*: **Plus Jakarta Sans** (Medium 500 / SemiBold 600) for crisp legibility on dark surfaces and radial canvas text.
  - *Metrics & Counts*: **JetBrains Mono** (`tabular-nums`) for spin counts, percentages, option counts, and timestamps.
- **Component Styling & Responsive Layout**:
  - *Mobile (`375px–430px`)*: Compact 54px sticky header (well under the 15% mobile sticky cap), ≥44px touch targets on every icon and button, centered full-width square Canvas Wheel sized dynamically to fit the viewport, thumb-zone **Spin Now** CTA immediately below the wheel, and the rounded dark Controls Card underneath.
  - *Desktop (`≥1024px`)*: Expands cleanly to a centered `max-w-5xl` container — two-column arcade stage in Spin View (interactive wheel + Spin Now on the left, Controls & Active Slices summary on the right) and a responsive 2-column card grid in the Wheel Library.
  - *Zero-Pill Metadata Discipline*: Card metadata (category, option count, total spins, last used) renders as clean, scannable inline text separated by `·` rather than cluttered pill stacks; interactive category filter tabs use a clean segmented button bar.

### Interactive Feedback & Motion

- **Wheel Physics**: Frame-rate-independent `requestAnimationFrame` loop with high-DPI canvas scaling, ~4.5-second `easeOutQuint` spin curve, and touch/mouse flick gesture detection that measures angular swipe velocity and direction.
- **Pointer Tick Bounce**: Each time a slice boundary crosses the top 12-o'clock pointer, the needle kicks slightly in the spin direction and springs back within ~110ms, synchronized with the Web Audio peg-tick impulse.
- **Winner Celebration Overlay**: Dark backdrop fades in over 250ms, lightweight HTML5 canvas confetti cascades across the viewport, and the `-6deg` tilted ribbon banner pops in using compositor-only `transform` and `opacity` transitions (respecting `prefers-reduced-motion`).

---

## 3. Key Product Decisions & Trade-Offs

- **HTML5 Canvas Rendering + Pointer Gesture Physics**:
  - *Chosen Approach*: High-DPI `<canvas>` for both the main interactive wheel and lightweight falling confetti overlay, paired with a reusable compact canvas/SVG mini-wheel renderer for Library cards.
  - *Why*: Delivers silky 60fps rotation, razor-sharp radial typography and emoji rendering at any slice count (2–24+ slices), and accurate hit/angle math for touch flicks without DOM layout thrashing.
  - *Alternatives Considered*: Pure CSS-rotated SVG slices, which suffer from inconsistent text subpixel jitter during fast spins and heavier paint overhead when paired with confetti.
- **Zero-Dependency Web Audio API Sound Synthesizer**:
  - *Chosen Approach*: Dedicated client-side audio synthesizer module using `AudioContext` oscillators, filtered noise bursts, and gain envelopes to generate crisp mechanical ticks plus all five comedy landing sounds (*Fanfare*, *Rimshot*, *Boing*, *Sad Trombone*, and *Random Funny* shuffling across them).
  - *Why*: Eliminates external asset failures, network latency, and licensing issues while remaining instant and crisp across mobile and desktop browsers (automatically resuming `AudioContext` on first user interaction).
  - *Alternatives Considered*: Bundling static MP3/WAV files, which bloats load size and violates the zero-external-audio-dependency requirement.
- **Client-Side `localStorage` Persistence with Schema Versioning**:
  - *Chosen Approach*: Structured versioned store in `localStorage` holding wheels, per-wheel eliminated slice IDs, spin history entries, and user settings, seeded on first run with rich default wheels.
  - *Why*: Instant startup with zero backend latency, offline resilience, and full adherence to the requested `localStorage` persistence model.
  - *Alternatives Considered*: Ephemeral React state (loses user wheels and history on reload) or cloud database (unnecessary overhead for a local decision tool).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        App Shell & State Store                          │
│  • Active View ('spin' | 'library')    • Active Wheel & Session State   │
│  • LocalStorage Sync (Wheels, History, Settings, Eliminated Slices)     │
│  • Web Audio Synth Engine (Tick + 5 Comedy Landing Sounds)              │
└───────────────────┬─────────────────────────────────┬───────────────────┘
                    │                                 │
        ┌───────────▼───────────┐         ┌───────────▼───────────┐
        │   Main Spin View      │         │  Wheel Library View   │
        │  ┌─────────────────┐  │         │  ┌─────────────────┐  │
        │  │ Compact Header  │  │         │  │ Top Action Bar  │  │
        │  │ Back│Sound│Stat │  │         │  │ Quick │ + New   │  │
        │  │     │Edit       │  │         │  └─────────────────┘  │
        │  └─────────────────┘  │         │  ┌─────────────────┐  │
        │  ┌─────────────────┐  │         │  │ Category Tabs   │  │
        │  │ Dynamic Title & │  │         │  │ All│Food│Party… │  │
        │  │ Live Slice Sub  │  │         │  └─────────────────┘  │
        │  └─────────────────┘  │         │  ┌─────────────────┐  │
        │  ┌─────────────────┐  │         │  │ Wheel Card Grid │  │
        │  │ Interactive     │  │         │  │ • Meta & Actions│  │
        │  │ Canvas Wheel +  │  │         │  │ • Mini Preview  │  │
        │  │ Pointer + Hub   │  │         │  └─────────────────┘  │
        │  └─────────────────┘  │         └───────────────────────┘
        │  ┌─────────────────┐  │
        │  │ Yellow Spin CTA │  │
        │  └─────────────────┘  │
        │  ┌─────────────────┐  │
        │  │ Bottom Controls │  │
        │  │ • Remove Toggle │  │
        │  │ • Sound + Test  │  │
        │  └─────────────────┘  │
        └───────────┬───────────┘
                    │
    ┌───────────────┴───────────────┬───────────────────────┐
    ▼                               ▼                       ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│ Winner Ribbon Modal │  │  Quick Wheel &      │  │   Spin Stats Modal  │
│ • Confetti Canvas   │  │  Wheel Editor Modal │  │ • Slice Win Counts  │
│ • -6deg Color Band  │  │ • Quick Paste Entry │  │ • Proportional Bars │
│ • Spin/Remove/Close │  │ • Slice Color/Emoji │  │ • History Timeline  │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
```

### Data Model & State

- **Wheel Entity**: `id`, `title`, `category` (`Food & Money` | `Party` | `Comedy` | `Chill` | `Custom`), `slices` array (`id`, `label`, `emoji`, `color`), `isDefault` boolean, `totalSpins`, `lastUsedAt` timestamp, `createdAt`.
- **Spin Record Entity**: `id`, `wheelId`, `wheelTitle`, `sliceId`, `sliceLabel`, `sliceEmoji`, `sliceColor`, `timestamp`.
- **Settings State**: `soundEnabled` (boolean), `landingSound` (`random` | `fanfare` | `rimshot` | `boing` | `sad_trombone`), `removeAfterLanding` (boolean), `activeWheelId` (string).
- **Session Elimination Map**: `Record<wheelId, string[]>` storing currently hidden slice IDs so users can eliminate winners across spins and restore them with one tap without permanently deleting slices from the wheel definition.

### Interactive Component & State Mapping

- **Canvas Wheel & Gestures**: Tracks pointer-down coordinates relative to wheel center to compute drag angle and angular velocity; flick release or tap/click/hub/`Space` computes a randomized target rotation (5–8 full revolutions + random offset), runs the 4.5s `easeOutQuint` loop, fires `onSliceBoundaryCross(slice)` to update the live header subtitle, bounce the top pointer needle, and trigger `audio.playTick()`, and invokes `onSpinComplete(winningSlice)` when settled.
- **Winner Ribbon Overlay**: Receives `winningSlice`; starts lightweight confetti particle canvas; plays the selected comedy landing sound; wires **Spin Again** (dismisses overlay + starts next spin, auto-removing the winner first if `removeAfterLanding` is enabled), **Remove Slice** (adds slice ID to session eliminated list and closes overlay), and **Close** / backdrop click / `Escape` (dismisses overlay, applying auto-removal if toggle is on).
- **Wheel Library & Category Filters**: Filters wheels in memory by selected category tab; **Play** switches active wheel and navigates to Spin View; **Edit** opens the Wheel Editor Modal hydrated with that wheel; **Duplicate** clones the wheel into `Custom` with a unique ID and `" (Copy)"` suffix; **Quick Wheel** opens the rapid paste/type modal; **+ New Custom Wheel** opens a blank Wheel Editor pre-filled with 4 vibrant starter slices.
- **Wheel Editor & Quick Wheel Validation**: Enforces at least 2 non-empty slices before saving/spinning, auto-assigns non-repeating Arcade Pop colors to newly added slices, supports reordering slices up/down, and cleanly updates or inserts into the persisted wheel list.
- **Stats Modal**: Aggregates win counts for the active wheel (with a toggle between *Current Wheel* and *All Wheels*), sorts slices by win count with percentage bars, lists recent spin history, and allows clearing history with an inline confirmation step (avoiding `window.confirm`).
