# 精品商店 — Shopping Cart (React + Vite)

A simple e‑commerce product page with a shopping cart, rebuilt from a plain
HTML/CSS/JS starter into a componentised **React 19 + Vite** application.

The original single‑file page (with its 16 annotated problems) is kept under
[`legacy/original-index.html`](./legacy/original-index.html) so the before/after
is easy to compare.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
# production build
npm run build
npm run preview
```

Requires Node 18+.

---

## Tech stack

| Concern           | Choice                                             |
| ----------------- | -------------------------------------------------- |
| Framework         | React 19 (function components + hooks)             |
| Build tool        | Vite 6                                             |
| State management  | Context API + `useReducer` (`CartContext`)         |
| Styling           | CSS Modules, one file per component + design tokens|
| Custom hooks      | `useDebounce` (search), `useCart` / `useToast`     |

No UI/component libraries — the brief was about demonstrating structure and
fundamentals, so everything (dialog, toast, stepper, drawer) is hand‑built.

---

## Project structure

```
src/
├── main.jsx                 # entry; mounts providers (Toast → Cart → App)
├── App.jsx                  # page: data fetching, search state, cart toggle
├── index.css                # global reset + design tokens (color/space/radius)
├── data/products.js         # catalog + simulated async API (abortable)
├── context/CartContext.jsx  # cart store: reducer + actions + derived totals
├── hooks/useDebounce.js      # custom hook — debounced value
├── utils/format.js           # NT$ currency formatting (single source)
└── components/
    ├── Header/               # logo + cart button with live count badge
    ├── SearchBar/            # controlled search input
    ├── ProductGrid/          # loading / error+retry / empty / grid states
    ├── ProductCard/          # single product
    ├── CartSidebar/          # slide-in drawer + both dialogs + checkout flow
    ├── CartItem/             # one cart line
    ├── QuantityInput/        # +/- stepper WITH direct numeric entry
    ├── Modal/                # reusable accessible confirm dialog
    ├── Toast/                # notification provider (aria-live)
    └── Spinner/              # loading indicator
```

Each component owns a co‑located `*.module.css`, so styles are scoped and live
next to the markup they style.

---

## Required features

| # | Feature                                               | Where |
| - | ----------------------------------------------------- | ----- |
| 1 | **Dialog on checkout / remove** — confirm before both | `Modal`, used in `CartSidebar` (remove = danger tone, checkout = loading state) |
| 2 | **Notification on add to cart** — toast feedback      | `Toast/ToastProvider` + `App.handleAdd` |
| 3 | **Total quantity count** — sum of all line quantities | `CartContext` `totalItems`, shown on the header badge + cart |
| 4 | **Search box** — filter products by name              | `SearchBar` + debounced filter in `App` |
| 5 | **Quantity updates by any amount** (was ±1 only)      | `QuantityInput` + `clampQty` in the reducer |

### The quantity bug (feature 5), explained

The original only let you nudge quantity by ±1 and stored whatever it was
given. The real trap: a value typed into an `<input>` is a **string**, so
`quantity += change` becomes string concatenation (`"1" + 1 → "11"`) or `NaN`.

Fix, in two layers:

1. `QuantityInput` exposes a real number field (type any multiple, e.g. `12`),
   keeping a local draft while typing and committing on change/Enter/blur.
2. `clampQty()` in the reducer parses once with `Math.floor(Number(v))`, guards
   `NaN`, and clamps to `[1, 99]` — so the store can never hold a bad quantity,
   no matter who dispatches.

---

## Problems fixed from the original

The starter marked 16 problems (問題1–16). How each is addressed:

**CSS / layout**

- Fixed `1200px` width → fluid `max-width` container with padding.
- `float:right` cart icon that overflowed on mobile → flexbox header.
- Rigid `repeat(4, 1fr)` grid → `auto-fill minmax(220px, 1fr)` (responsive by
  design) with a 2‑up floor on small phones.
- Missing/weak media queries → mobile‑first rules + `100dvh` drawer, full‑width
  on phones, `16px` inputs to avoid iOS zoom.
- Over‑nested selector (`.container .products-grid …`) → flat, scoped CSS Modules
  with design tokens.

**JS / logic**

- Global variables (`products`, `cart`, …) → encapsulated in a reducer store.
- No error handling on the "API" → `try/catch` path with an error+**retry** UI
  and an `AbortController` that cancels in‑flight requests on unmount.
- Manual `innerHTML` DOM rebuilding on every change → React reconciliation with
  stable `key`s.
- Search re‑rendered the whole list on every keystroke → `useDebounce` (300 ms)
  + memoised filter.
- No feedback on add to cart → toast notification.
- Checkout had no loading/error state → confirm dialog with a "處理中…" state.
- `resize`/`click` listeners with no debounce or cleanup → effects with proper
  cleanup; no stray global listeners.

**Accessibility & UX touches**

- Dialog: `role="dialog"`, `aria-modal`, Esc to close, backdrop click, focus to
  the confirm button, body scroll lock.
- Toast in an `aria-live="polite"` region.
- `aria-label`s on icon buttons, visible `:focus-visible` rings, and
  `prefers-reduced-motion` support.

---

## AI usage

This rebuild was done with AI assistance (Claude), used deliberately:

- **Analysis first.** Fed the original `index.html` to the model and asked it to
  enumerate the 16 annotated problems and classify them (CSS vs logic vs
  architecture) before writing any code — so the rewrite targeted real issues,
  not guesses.
- **Architecture prompting.** Asked for a component/state design that maps 1:1
  to the evaluation criteria (framework, component separation, hooks, a state
  tool, custom hooks, CSS organisation), then iterated on the folder layout.
- **Targeted generation.** Generated components one responsibility at a time
  (reducer, debounce hook, reusable dialog, quantity stepper), reviewing each
  for correctness rather than accepting a single large dump.
- **Verification, not trust.** Every AI suggestion was checked against the spec;
  the production build (`vite build`) and a render smoke‑test were run to confirm
  the result actually compiles and renders. The quantity `string += number`
  pitfall in particular was caught by reasoning about the data flow, not by the
  happy‑path demo.

The goal was to use AI to move faster on boilerplate and catch edge cases, while
keeping human judgement over architecture and correctness.
