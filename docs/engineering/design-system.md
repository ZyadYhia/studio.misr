# Design System

| | |
|---|---|
| Status | v1.0 — all points settled with Zyad (2026-12-11); waiting on the logo (§6) |
| Last updated | 2026-12-11 |

## 1. Tools (decided)

| What | Tool | Source |
|---|---|---|
| Styling | Tailwind CSS, latest compatible | TDR-004 |
| Components | shadcn/ui (owned in the repo, RTL enabled: `"rtl": true`, `DirectionProvider`) | TDR-004 |
| Arabic font | Noto Sans Arabic, bundled locally | TDR-004 |
| English font | Noto Sans, bundled locally | DS-8 |
| Direction | RTL for Arabic, LTR for English, follows the user's language | TDR-004, TDR-013 |

All design values are defined once as **tokens** (CSS variables used by Tailwind and shadcn/ui), never as one-off values in components.

### Compatibility rules: everything is built on shadcn/ui + Tailwind CSS

The design system is **only** expressed through these two tools, in their own conventions:

- **Tokens = shadcn/ui's CSS variables**, in the app's main CSS file: light values on `:root`, dark values on `.dark` (shadcn's names: `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-*`, `--sidebar-*`).
- **Tailwind reads the tokens** through Tailwind v4's `@theme inline` mapping (as set up by shadcn/ui), so classes like `bg-primary`, `text-muted-foreground`, `rounded-lg` use them.
- **Extra tokens** this project needs (status colours, tablet sizes) are added **the same way**: a CSS variable in `:root` / `.dark` + a `@theme inline` entry, so they become normal Tailwind classes (e.g. `bg-status-printed`).
- **Dark mode** uses shadcn's `.dark` class on `<html>`.
- **Components** come from shadcn/ui (added with its CLI, then owned in the repo). New components are composed from shadcn/ui + Tailwind classes; no other UI library.
- **Styling only with Tailwind utility classes.** No hand-written CSS except the token definitions; no inline style values; no hard-coded colours or pixel sizes in components.
- **RTL-safe classes only:** logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) instead of left/right ones, so every screen works in Arabic (RTL) and English (LTR) (TDR-004).

## 2. Decided

| # | Decision |
|---|---|
| DS-1 | ~~No brand colours exist.~~ **Superseded (2026-12-11):** the palette follows the logo colours (DS-16): mostly white, red primary, neutral slate greys. |
| DS-2 | The studio has a **logo**; Zyad will send it later. It goes in the app header and login screen when received. |
| DS-16 | **The app follows the logo colours (2026-12-11):** the logo is mainly **white and red**, with **more white than red** (a few small touches of other colours). So the app is **mostly white with red as the primary colour**. Logo file still to come. |
| DS-3 | **Light and dark mode**; the user can choose. |
| DS-5 | ~~Primary colour: a calm blue~~ → **Primary colour: red**, from the studio logo (changed 2026-12-11, DS-16). |
| DS-6 | The light/dark choice is **saved per user in the database** (`users.theme`), so it follows the user on any device. |
| DS-7 | **Default theme:** a user who never chose follows the device's system setting (e.g. Windows light/dark), via `prefers-color-scheme`. |
| DS-8 | **English UI font: Noto Sans**, bundled locally (pairs with Noto Sans Arabic). |
| DS-9 | The **"عميل" tablet also has the light/dark toggle.** |
| DS-10 | On the tablet the light/dark choice **stays as the customer left it** (no automatic reset after Save / Cancel); the next customer seeing it is fine. |
| DS-11 | **Tablet (customer form) is larger than the PC screens:** buttons and inputs **52 px** tall (Tailwind `h-13`), base text **18 px** (`text-lg`). PC screens: buttons and inputs **40 px** (`h-10`), base text **16 px** (`text-base`). Values chosen inside the agreed ranges (tablet 48–56 px, PC 36–40 px); defined as tokens so they can be tuned in one place. |
| DS-12 | **Icons: lucide-react** (shadcn/ui's default icon set). |
| DS-13 | **Every status has its own colour** that signals it: printed, not printed, waiting for photo number, duplicate photo number warning, locked account, failed backup. |
| DS-14 | **Colour values** in §5 are approved. |
| DS-15 | **Spacing, radius, shadows and motion use the shadcn/ui and Tailwind defaults** as they come. To be revisited once the studio's logo (and any colours taken from it) arrive. |
| DS-4 | ~~Caption preview font~~ **Removed (2026-12-11):** there is no caption preview (PRD 01 D1-7), so no caption font is needed. |

## 3. Screens and devices it must serve

- **Tablet (customer form):** touch input, Arabic by default, customers of any age; large, simple form.
- **Staff PCs:** mouse and keyboard, used next to Photoshop; dense lists (waiting list, ready for printing, search results) and copy buttons per field.
- **Owner screens:** report, settings, accounts, activity history.

## 4. Tokens

| Group | Tokens | Value |
|---|---|---|
| Colours | shadcn base tokens + status tokens | §5 |
| Typography | Arabic: Noto Sans Arabic · English: Noto Sans; sizes / weights / line heights: Tailwind defaults; base text 16 px on PC, 18 px on tablet | DS-4, DS-8, DS-11 |
| Spacing | Tailwind default scale | DS-15 |
| Radius | shadcn/ui default `--radius` | DS-15 |
| Sizes | Buttons / inputs: 40 px on PC, 52 px on tablet; icons: lucide-react default sizes | DS-11, DS-12 |
| Elevation | Tailwind default shadows | DS-15 |
| Motion | Tailwind default transitions | DS-15 |

## 5. Colour values (approved 2026-12-11; primary switched to logo red the same day)

Values reference Tailwind's built-in palette, so they stay inside Tailwind / shadcn conventions (`--primary: var(--color-red-600)` etc.). Neutral base: Tailwind **slate**.

### Base tokens

| Token | Light | Dark |
|---|---|---|
| `--background` | white | slate-950 |
| `--foreground` | slate-900 | slate-50 |
| `--card`, `--popover` | white | slate-900 |
| `--primary` (logo red) | red-600 | red-500 |
| `--primary-foreground` | white | white |
| `--secondary`, `--muted`, `--accent` | slate-100 | slate-800 |
| `--muted-foreground` | slate-500 | slate-400 |
| `--border`, `--input` | slate-200 | slate-800 |
| `--ring` | red-500 | red-400 |
| `--destructive` | red-700 | red-600 |

### Status tokens

Each status is a background + text pair (e.g. `--status-printed` / `--status-printed-foreground`), used for badges and row markers.

| Status | Colour | Light (bg / text) | Dark (bg / text) |
|---|---|---|---|
| Printed | green | green-100 / green-800 | green-950 / green-300 |
| Not printed | slate (neutral) | slate-100 / slate-700 | slate-800 / slate-300 |
| Waiting for photo number | violet | violet-100 / violet-800 | violet-950 / violet-300 |
| Duplicate photo number warning | amber | amber-100 / amber-800 | amber-950 / amber-300 |
| Locked account | orange | orange-100 / orange-800 | orange-950 / orange-300 |
| Failed backup | red | red-100 / red-800 | red-950 / red-300 |

Violet is used for "waiting" so it has its own clear colour.

**Red is both the brand colour and the "danger" colour.** To keep them apart: primary actions (save, add) use solid red buttons; destructive actions (disable an account, delete a prefix) always use the destructive style with a warning icon and a confirmation step; the "failed backup" status is a soft red badge (light background), never a solid button colour.

## 6. Waiting on

- **Studio logo file** (Zyad will send it; colours known and already applied: white + red, DS-16) → header and login screen; fine-tune the exact red to the logo when the file arrives (DS-2, DS-5, DS-15).

## 7. Open questions

None.
