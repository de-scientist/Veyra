# JB Mercantile — UI/UX Design System

**Brand:** JB Mercantile (`Fashion • Footwear • Kitchen & Home`)  
**Token Source:** `apps/web/app/globals.css` (`:root` / `[data-theme="light"]` and `[data-theme="dark"]`) + `apps/web/tailwind.config.ts`

---

## 1. Brand Color Tokens

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `--jb-primary` | `#004aad` (Royal Blue) | `#3f6fe0` | Primary CTAs, active states, brand accents |
| `--jb-primary-hover` | `#003a8c` | `#3a67dc` | Hover states |
| `--jb-primary-active` | `#002d6e` | `#2e53b4` | Pressed states |
| `--jb-primary-strong` | `#003a8c` | `#9dbcff` | High-contrast links/emphasis |
| `--jb-primary-foreground` | `#ffffff` | `#ffffff` | Text on primary (`8.65:1` contrast in light mode) |
| `--jb-background` | `#ffffff` | `#0b1222` | Page canvas |
| `--jb-surface` | `#ffffff` | `#121b31` | Cards & panels |
| `--jb-surface-muted` | `#f8fafc` | `#1a2542` | Subtle section backgrounds |
| `--jb-text` | `#1e293b` | `#eaf0ff` | Body copy |
| `--jb-text-muted` | `#64748b` | `#a9b7d6` | Secondary labels & captions |
| `--jb-success` | `#15803d` | `#4ade80` | Confirmed / in-stock / paid |
| `--jb-warning` | `#d97706` | `#f0b429` | Low-stock / pending |
| `--jb-error` | `#dc2626` | `#f27e7e` | Validation & payment errors |

---

## 2. Core Accessible Primitives

- **`JBLogo`** (`apps/web/components/JBLogo.tsx`): Official PNG assets (`/jb-logo.png`, `/jb-navbar.png`) with `.jb-logo-chip` for dark-mode legibility.
- **`JBIcon`** (`apps/web/components/JBIcons.tsx`): Centralized SVG icon system (no emoji icons).
- **`useModalFocus`** (`apps/web/components/a11y.tsx`): Single focus-trap, Escape-key, scroll-lock, and focus-restoration primitive used by `ConfirmDialog`, `AccountNav`, `AdminShell`, and `Sheet`.
- **`JBConfirmDialog` / `useConfirm`** (`apps/web/components/ConfirmDialog.tsx`): Accessible `role="alertdialog"` replacing native `window.confirm`.
- **`ThemeProvider` / `ThemeScript`** (`apps/web/components/ThemeProvider.tsx`): Light / Dark / System theme persisted to `localStorage` (`jb-mercantile-theme`) with pre-paint FOUC prevention.
- **`ToastProvider`** (`apps/web/components/Toast.tsx`): Non-blocking status feedback.

---

## 3. Changes Implemented in This Modernization

1. Aligned `--jb-primary` to `#004aad` (Royal Blue) and supporting hover/active/surface/status tokens in `apps/web/app/globals.css`.
2. Fixed `title.template` double-suffixing across 14 child routes in `apps/web/app/` so browser titles render `<Page> | JB Mercantile`.
3. Added automatic `/account/*` unauthenticated redirect to `/login?next=...` in `apps/web/components/AccountNav.tsx`.
4. Fixed `aria-labelledby="jb-departments-heading"` on `apps/web/app/page.tsx`.
