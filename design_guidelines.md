# GrowthSteer Design Guidelines

## Design Approach

**Selected Approach:** Design System with SaaS Dashboard Reference  
**Primary References:** Stripe Dashboard, Linear, Plaid  
**Rationale:** Finance management platforms prioritize clarity, trust, and data density. Professional, clean aesthetics with focus on information hierarchy and efficient workflows.

**Core Principles:**
- Trust through clarity: Professional, predictable, and reliable visual language
- Data-first design: Information hierarchy optimized for scanning financial data
- Efficient workflows: Minimize clicks, maximize context
- Responsive precision: Fluid layouts that adapt gracefully across devices

## Color Palette

**Light Mode:**
- Primary: 222 47% 11% (deep navy-gray for authority and trust)
- Background: 0 0% 100% (pure white)
- Surface: 220 13% 98% (soft gray for cards)
- Border: 220 13% 91% (subtle separation)
- Text Primary: 222 47% 11%
- Text Secondary: 215 16% 47%
- Success: 142 71% 45% (financial gains)
- Warning: 38 92% 50% (pending items)
- Error: 0 84% 60% (overdue, negative)
- Chart Colors: 217 91% 60%, 142 71% 45%, 262 83% 58%, 24 95% 53%

**Dark Mode:**
- Primary: 217 91% 60% (trust-inspiring blue)
- Background: 222 47% 11%
- Surface: 217 33% 17% (elevated cards)
- Border: 217 33% 24%
- Text Primary: 210 40% 98%
- Text Secondary: 215 20% 65%
- Maintain same success/warning/error hues with adjusted lightness for contrast

## Typography

**Font Families:**
- Primary: Inter (Google Fonts) - clean, readable, professional
- Monospace: JetBrains Mono - for financial figures, transaction IDs

**Type Scale:**
- Hero/Dashboard Title: text-4xl font-bold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-semibold (18px)
- Body: text-base (16px)
- Small/Captions: text-sm (14px)
- Financial Figures: text-xl font-mono font-semibold
- Table Data: text-sm font-mono

## Layout System

**Spacing Primitives:** Tailwind units of 1, 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: gap-6 to gap-8
- Page margins: px-4 md:px-6 lg:px-8
- Card spacing: p-6
- Consistent vertical rhythm using py-6 and py-8

**Grid System:**
- Dashboard: 12-column responsive grid
- Sidebar: Fixed 256px (16rem) width, collapsible on mobile
- Main content: max-w-7xl mx-auto
- Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

## Component Library

### Navigation
- **Sidebar Navigation:** Fixed left sidebar with icon + label, grouped sections (Dashboard, Finances, Payroll, Organizations, Settings), active state with primary color background
- **Top Bar:** Company logo, search bar (center-aligned), notification bell, user avatar dropdown

### Core UI Elements
- **Cards:** Rounded-lg, shadow-sm, border, bg-surface with p-6, header with icon + title + action button
- **Buttons:** Primary (bg-primary text-white), Secondary (variant-outline), Ghost (text-only), sizes: default (h-10), sm (h-9), lg (h-11)
- **Tables:** Striped rows, hover states, sticky headers, sortable columns, monospace for numbers right-aligned
- **Forms:** Floating labels, clear validation states, helper text, proper focus rings (ring-2 ring-primary)

### Data Displays
- **Stat Cards:** Large monospace number, label below, trend indicator (↑↓), percentage change in small text
- **Charts:** Chart.js with consistent color palette, tooltips, legends, responsive sizing, line charts for trends, bar for comparisons, donut for breakdowns
- **Transaction Lists:** Avatar/icon, transaction name, category tag, amount (right-aligned, color-coded), date (text-sm text-muted)

### Financial Components
- **Invoice Card:** Invoice number, client name, amount (large), status badge, due date, action menu
- **Budget Progress:** Category name, progress bar with filled/remaining, actual vs budgeted amounts
- **Payroll Entry:** Employee avatar + name, salary amount, deductions breakdown, net pay emphasized

### Overlays
- **Modals:** max-w-2xl centered, backdrop blur, slide-up animation, clear header with close button
- **Dropdowns:** Shadow-lg, max-h with scroll, keyboard navigation support
- **Toasts:** Top-right corner, auto-dismiss, icon + message + action

## Animations

**Minimal, Purposeful Motion:**
- Page transitions: None (instant navigation for productivity)
- Hover states: transition-colors duration-150
- Modal entry: slide-up with fade, duration-200
- Loading states: Subtle pulse on skeleton screens
- Chart animations: Brief entry animation (300ms), no continuous motion

## Images

**No large hero images** - This is a utility-focused SaaS application. Use illustrations sparingly:
- Empty states: Simple line illustrations with helpful messaging
- Onboarding: Optional step-by-step illustrations (max 200px height)
- Organization discovery: Organization logos/avatars only
- User profiles: Avatar images

**Icon Strategy:** Use Lucide React icons throughout (consistent with Shadcn UI), 20px for navigation, 16px for buttons, 24px for card headers.