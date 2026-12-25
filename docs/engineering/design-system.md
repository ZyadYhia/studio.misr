# Design System

| | |
|---|---|
| Status | v1.1 — logo received and brand colours taken from it (2026-12-12); a high-resolution logo file is still wanted (§6) |
| Last updated | 2026-12-24 (DS-37 customer form alerts, T-010); 2026-12-23 (saved-note colour token, T-024; DS-36 failed-backup banner, T-026); 2026-12-22 (DS-35 tables, fields and badges, T-034; DS-34 checkboxes, page titles, warning icons and long role names, DS-29 active icon in dark and menu sizes, T-033); 2026-12-21 (DS-33 roles group badge, T-017; DS-33 activity history badges, T-016; DS-32 prefix delete confirmation and edit error, T-009); 2026-12-19 (DS-29 phone sheet and breadcrumb, T-032; DS-31 the three design canvases; DS-9 tablet theme control, T-032); 2026-12-17 (DS-26 screen designs; DS-27 – DS-29, T-030, T-031; DS-30 photo number field) |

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
| DS-2 | The studio has a **logo** (received 2026-12-12, cut out of the studio's business card: [`docs/brand/misr-studio-logo.png`](../brand/misr-studio-logo.png)). It goes in the app header and login screen. |
| DS-16 | **The app follows the logo colours (2026-12-11):** the logo is mainly **white and red**, with **more white than red** (a few small touches of other colours). So the app is **mostly white with red as the primary colour**. |
| DS-17 | **Brand colours measured from the logo (2026-12-12):** logo red **`#ED312D`** (`oklch(61.5% 0.223 27.6)`), logo orange **`#F04E28`** (`oklch(64.6% 0.205 34.3)`, the right part of the circle). The app uses a **`brand` red scale built on the logo red's hue** (§5) instead of Tailwind's `red`. The orange is a **decorative accent only** (never a status or button colour), so it doesn't clash with the orange "locked account" status. |
| DS-3 | ~~**Light and dark mode**; the user can choose.~~ **Changed (2026-12-15):** **Light and dark mode**; the user can choose **Light**, **Dark** or **Device** (follow the device's system setting). Choosing Device saves `users.theme = null`, the same as a user who never chose (DS-7). Decided with the user on 2026-12-15 (T-005). |
| DS-5 | ~~Primary colour: a calm blue~~ → **Primary colour: red**, from the studio logo (changed 2026-12-11, DS-16); exact shade set from the logo on 2026-12-12 (DS-17): `brand-600`, the logo red made slightly darker so white button text stays readable (4.9 : 1). |
| DS-6 | The light/dark choice is **saved per user in the database** (`users.theme`), so it follows the user on any device. |
| DS-7 | **Default theme:** a user who never chose follows the device's system setting (e.g. Windows light/dark), via `prefers-color-scheme`. |
| DS-8 | **English UI font: Noto Sans**, bundled locally (pairs with Noto Sans Arabic). |
| DS-9 | The **"عميل" tablet also has the light/dark toggle.** **Added (2026-12-19, decided with the user, T-032):** on the tablet the theme control has **two icon-only options** — light (`Sun`) and dark (`Moon`), with accessible names «فاتح» / «داكن» — as the Tablet artboard shows; there is no «حسب الجهاز» option on the tablet. While the account follows the device (`theme` null, DS-7), the option matching how the screen looks now shows as chosen; choosing one saves it. The PC user menu keeps the three options of DS-3. |
| DS-10 | On the tablet the light/dark choice **stays as the customer left it** (no automatic reset after Save / Cancel); the next customer seeing it is fine. |
| DS-11 | **Tablet (customer form) is larger than the PC screens:** buttons and inputs **52 px** tall (Tailwind `h-13`), base text **18 px** (`text-lg`). PC screens: buttons and inputs **40 px** (`h-10`), base text **16 px** (`text-base`). Values chosen inside the agreed ranges (tablet 48–56 px, PC 36–40 px); defined as tokens so they can be tuned in one place. |
| DS-12 | **Icons: lucide-react** (shadcn/ui's default icon set). |
| DS-13 | **Every status has its own colour** that signals it: printed, not printed, waiting for photo number, duplicate photo number warning, locked account, failed backup. |
| DS-14 | **Colour values** in §5 are approved. |
| DS-15 | **Spacing, radius, shadows and motion use the shadcn/ui and Tailwind defaults** as they come. To be revisited once the studio's logo (and any colours taken from it) arrive. |
| DS-18 | **PC navigation: a collapsible sidebar** (shadcn/ui's sidebar from the starter kit), on the start side (right in Arabic), collapsible to icons only so it takes little width next to Photoshop. Decided with the user on 2026-12-12 (T-021). |
| DS-19 | **Logo in dark mode:** the same logo file is used. It is checked on the dark background (slate-950); only if a part of it can't be seen is it placed on a small light rounded badge in dark mode. Decided with the user on 2026-12-12 (T-022). |
| DS-20 | **Favicon:** made from the studio logo and bundled locally. Decided with the user on 2026-12-12 (T-022). |
| DS-21 | **Where the switches live:** the light/dark toggle and the language switch are in the **user menu** on PC screens and in the **tablet layout's header** on the "عميل" customer form (DS-9). The starter kit's separate appearance settings page is removed. Decided with the user on 2026-12-15 (T-005). |
| DS-22 | **Information banner (added 2026-12-16, PRD 01 D1-32):** the "برجاء التأكد من صحة البيانات المدخلة" banner above the customer-data forms is shadcn/ui's **Alert** in its default (neutral) variant with lucide-react's `Info` icon, **bold** text (`font-bold`), full form width, logical classes only. It is not a status colour (DS-13) and never uses the warning (amber) or destructive (red) styles. On the tablet it follows the tablet sizes (DS-11). |
| DS-23 | **Data confirmation modal (added 2026-12-16, PRD 01 D1-33 – D1-35):** shadcn/ui's **AlertDialog**. Content: one label / value line per filled field (empty ones hidden); with a different caption per photo, one block per photo titled with the photo's number in order (1, 2, …). Buttons: **"تأكيد"** as the primary (solid red) action and **"رجوع للتعديل"** as the secondary (outline) action; on the tablet both follow DS-11 sizes. It shows plain text only, no caption-on-photo rendering, so no caption font is needed (DS-4 stays removed). |
| DS-24 | **Sort dropdown (added 2026-12-16, PRD 02 D2-45):** shadcn/ui's **Select** placed with the filters of each list / report, with the two choices "الأحدث أولاً" / "الأقدم أولاً" (lucide-react `ArrowDownUp` icon in the trigger). Same control on every screen that has it. |
| DS-25 | **Sidebar items, groups and labels (added 2026-12-17, T-021, decided with the user):** two groups, in this order. **«العمل اليومي» / "Daily work":** «إدخال بيانات عميل» / "Customer entry", «في انتظار رقم الصورة» / "Waiting for photo number", «جاهز للطباعة» / "Ready for printing", «البحث» / "Search". **«الإدارة» / "Management":** «تقرير الطباعة» / "Printing report", «سجل النشاط» / "Activity history", «الإعدادات» / "Settings", «الحسابات» / "Accounts", «الأدوار والصلاحيات» / "Roles & permissions". A group with no item the user may open is not shown. The menu order (D3-41) is this order. Labels live in the Laravel lang files (TDR-013). Screens not built yet show their title and «هذه الشاشة قيد التنفيذ» / "This screen is not ready yet." A refused URL shows a 403 page inside the app shell: «غير مسموح» / "Not allowed", «ليس لديك صلاحية لفتح هذه الصفحة» / "You don't have permission to open this page." and a button back to the user's landing page; a user whose permissions open no menu screen gets the same page without that button (empty sidebar, user menu kept). **Screen-reader text (added 2026-12-17):** the sidebar's name and the mobile sheet title «القائمة» / "Menu"; the collapse button «إظهار أو إخفاء القائمة» / "Toggle menu"; the mobile sheet has no description. **Icons (lucide-react, DS-12):** ClipboardPen, Hourglass, Printer, Search, ChartColumn, History, Settings, Users, ShieldCheck, in the item order above. |
| DS-26 | **Screen designs come first (added 2026-12-17, decided with the user):** every screen has a design in the **screen designs canvas** ([Misr Studio — screen designs](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV)): a clickable prototype of the whole app (role switcher for super admin / studio owner / staff / «عميل», light / dark, Arabic / English, desktop / phone width, failed-backup banner, login, 403 and maintenance pages) plus one artboard per screen, linked from each task's **Design** row. The designs are built only from this document's tokens (§4, §5), shadcn/ui patterns and lucide-react icons, and follow the PRDs. **The design is the reference for how a screen looks and behaves:** a task with a screen is built to match its design; a screen already built that doesn't match it gets a **new task** to bring it in line (the design is not changed to match the code). Business rules stay in the PRDs: if a design and a PRD disagree, it is asked and the one that is wrong is fixed. The designs are private to the user until shared. |
| DS-27 | **Live-connection indicator (added 2026-12-17, decided with the user, T-031; built in T-032):** at the end of the PC app-shell header, a small dot and a short text show the real-time connection (TDR-018). **Connected:** green dot, «متصل — التحديث مباشر» / "Connected — live updates". **Not connected** (the connection dropped and is being retried): amber dot, «غير متصل — جاري إعادة الاتصال» / "Offline — reconnecting". Dot colours: green-600 and amber-500 in light and dark, as tokens `--live-connected` / `--live-disconnected` (classes `bg-live-connected`, `bg-live-disconnected`). Hidden at phone width; not on the «عميل» tablet layout. It is not a status badge (DS-13). Texts in the Laravel lang files (TDR-013). Design: [Main](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main). |
| DS-28 | **Login screen look (added 2026-12-17, decided with the user, T-030; built in T-032):** a card (max width 420 px) centred on the `--muted` background, with a 4 px `--brand` bar across its top; the logo centred above the title (the logo itself is T-022); title «تسجيل الدخول», the description, then the form (name list or typed username, PIN / password with a show button, full-width primary «دخول»). **Login errors are an Alert above the form**, not text under a field: wrong details → Alert in the destructive style with lucide `TriangleAlert`; the 3-minute lock → Alert in the **locked-account** status colours (DS-13) with lucide `Lock`. Design: [Login](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Login). |
| DS-29 | **App shell look (added 2026-12-17, decided with the user, T-031; built in T-032):** the sidebar (DS-18) is the flat variant with a border on its content side (not the inset variant). Its header shows the logo (T-022), «Misr Studio» and the subtitle «نظام بيانات الصور» / "Photo captions system" (subtitle hidden when collapsed). The active menu item has the `--sidebar-accent` background, its icon in ~~`--primary`~~ **Changed (2026-12-22, decided with the user, T-033):** `--primary` in light and `brand-400` in dark, as the designs show (the chosen role in the roles list too), and a 3 px `--brand` marker on its start side (§5). **Added (2026-12-22, T-033, to match the designs):** the marker sits on the sidebar's start edge, outside the row; the active item is semi-bold (600); rows are 36 px high with 20 px icons; a line separates the sidebar's header and footer from the menu; collapsed to icons the sidebar is 56 px wide. The top header is 56 px with a 3 px `--brand` line along its top edge (§5), the collapse button, the breadcrumb and the live indicator (DS-27). In the user menu (DS-21) the language switch and the light/dark/device choice are **segmented controls** (a `--muted` track with the chosen option as a raised `--background` pill, full width), the same control on the tablet header (DS-9). Avatars and the soft brand fill use `brand-50` (light) / `brand-950` (dark) with `--primary` text. **403 page (DS-25):** a centred empty state: lucide `Ban` in a 56 px rounded square with that soft brand fill, the title, the message, and the primary button back to the landing page (no button when the user has no screen). **Added (2026-12-19, decided with the user while building T-032):** at phone width the menu sheet opens from the start side with a header of the logo place (T-022), «Misr Studio» and a close (`X`) button, as the T021 board shows; its footer looks like the PC footer (avatar, name, role) and opens the same user menu, so language and theme stay reachable on a phone (DS-21). The header's breadcrumb always shows the current page's title: placeholder screens their menu title, the 403 page «غير مسموح» / "Not allowed". Design: [Main](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main), [SystemPages](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages). |
| DS-30 | **Photo number field: prefix + number (added 2026-12-17, decided with the user):** one joined field made of shadcn/ui's **Select** for the prefix (PRD 02 D2-16, D2-23) and an **Input** for the number part, sharing one border with no gap. **Order is always prefix then number, left to right** (the field is `dir="ltr"` in Arabic too), so it reads like the camera file name (`IMG_` + `0045`). The prefix Select keeps a fixed width (min 104 px, never shrinks) with its chevron always visible; both parts use the monospace font, but the number's placeholder («الرقم» / "Number") uses the normal font. **Focus: one ring around the whole field** (`--ring`, 2 px, 2 px offset, rounded on both ends) whenever either part has focus (`:focus-within`); the two parts show no ring of their own. Used everywhere a photo number is typed: adding photo numbers (T-011), the staff PC entry form (T-010), correcting photo numbers (T-014). Design: [Waiting](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Waiting), [EntryForm](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm), [EditEntry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry). |
| DS-31 | **The three design canvases (added 2026-12-19, decided with the user):** the designs live in exactly three canvases, and only these are design references (any other Misr Studio artifact, such as a staff-page mockup or a status doc, is not a design and is never used to build or review a screen): (1) **[Misr Studio — screen designs](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV)** — the clickable prototype and one artboard per screen (DS-26); it is the source of the components the other two show. (2) **[Misr Studio — screens by task](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc)** — one board per task (`#artboard-T010` …) showing every state the task must build (empty, filled, errors, dialogs, success, warnings), and the same screen in dark, English (LTR) and phone width. (3) **[Misr Studio — screens by workflow](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv)** — one board per stage of the studio's work (`#artboard-Area-Entry`, `Area-Photos`, `Area-Search`, `Area-Reports`, `Area-Admin`, `Area-System`) showing how the tasks' screens follow each other. Every task with a screen links all three in its **Design** row. A task is built and reviewed against all three: the screen artboard for the look and behaviour, the task board for the full list of states, the workflow board for how it connects to the screens before and after it. If two canvases disagree, or a canvas disagrees with a PRD, it is asked, never guessed. A new task that changes a screen or a user-visible flow and has no design gets a new design in these canvases first, which the user reviews and approves before the task can be built (plan-task). |
| DS-32 | **Settings: prefix delete confirmation and edit error (added 2026-12-21, decided with the user, T-009):** deleting a prefix is confirmed in shadcn/ui's **AlertDialog** (added to the repo with the shadcn CLI, TDR-004; the same component DS-23 uses), as the [Settings](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Settings) design shows it: outline «إلغاء» / "Cancel" and destructive «حذف» / "Delete" with lucide `Trash2`. A prefix **changed** to a value that already exists is refused by the server; the edit row stays open with its input marked invalid and the add field's red text «البادئة دي موجودة بالفعل» / "This prefix already exists" under it (the design shows this state only for the add field). The list stays **default first, then A → Z** (T-004), so a prefix marked as default moves to the top. |
| DS-33 | **Activity history action badges (added 2026-12-21, decided with the user, T-016):** each row's action is a Badge coloured by its action group (PRD 03 D3-51), as the [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) design shows: entry created → waiting-photo-number status; photo number corrected, entry edited, failed login → duplicate-photo-number status; marked printed → printed; set back to not printed → not-printed; account locked → locked-account; backup failed → failed-backup; photo number added, settings changed, log in and log out, accounts → the outline Badge (DS-13 status colours). **Added (2026-12-21, decided with the user, T-017):** the 13th group «الأدوار والصلاحيات» / "Roles & permissions" (PRD 03 D3-51) → the outline Badge. |
| DS-34 | **Checkboxes, page titles and warning icons match the designs (added 2026-12-22, decided with the user, T-033):** (1) an **unticked checkbox** has a `--muted-foreground` border in light and dark, so it is easy to see on a card (`--input` gives about 1.2 : 1); `--input` itself and every other field stay as they are. **A ticked checkbox that is locked** (disabled) keeps the `--primary` red at 50% opacity, in light and dark, never grey: a general rule for every screen and every design (2026-12-22; the shared stylesheet of the three design canvases has it). (2) A **page title** is bold (700), 24 px on PC and 20 px on phone width; the page's main button lines up with the bottom of the title block. (3) The **warning icon** in a confirmation dialog sits in a 32 px square with rounded corners, not a circle. (4) A **long role name** wraps onto more lines, also when it is one long word; it never leaves its card or dialog and is never cut with "…". This applies on the roles, accounts (role column and role choice) and activity history screens; there the role choice grows with the name. (5) The hint beside «حفظ الصلاحيات» on the roles screen is `text-xs` (12 px; the design's 13 px is not a Tailwind size), so it stays on one line with the button on a 1280 px screen in Arabic. |
| DS-35 | **Tables, fields and badges match the designs (added 2026-12-22, decided with the user, T-034):** (1) a **data table** sits in a box with the `--card` background, a 1 px border and 12 px corners (`rounded-xl`), in light and dark; its header row has the same background, no tint. (2) In dark, a **text field and a select** have the `--input` colour at 40% opacity as background (`bg-input/40`); in light they stay as they are. (3) A **select's** text is the control size (`text-control`, 16 px on PC, 18 px on the tablet), like a text field (§4 Sizes, DS-11). (4) A **badge** is a 24 px high pill (fully rounded) with 10 px side padding and semi-bold (600) 12 px text; a long role name still wraps inside it (DS-34). (5) A **settings card's title** is 18 px semi-bold (`text-lg font-semibold`). (6) On **phone width** an account's row shows the name on the first line, then the username, role and status next to each other from the start side, then the actions. |
| DS-36 | **Failed-backup banner (added 2026-12-23, decided with the user, T-026):** a full-width bar right under the app-shell header, above the page, on every page of the shell, for users with "See backup status" (PRD 03 D3-42): lucide `CloudOff` icon (20 px) and one line of text, 14 px medium, padding 10 px 16 px, gap 10 px, in the **failed-backup** status colours (`bg-status-failed-backup text-status-failed-backup-foreground`, DS-13), `role="status"`, no button. It shows at phone width too. **Two texts, as the [System pages](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages) design** (the Main prototype's single combined text is replaced by these): **the copy itself failed** → «فشلت آخر نسخة احتياطية ({time}). سيعيد النظام المحاولة تلقائيًا.» / "The last backup failed ({time}). The system will try again automatically."; **the copy was made and its upload waits** → «آخر نسخة احتياطية اتعملت على الجهاز لكن لسه ما اترفعتش على Google Drive. هتترفع تلقائيًا لما الإنترنت يرجع.» / "The last backup was made on this computer but is not uploaded to Google Drive yet. It uploads automatically when the internet is back." **{time}** is the Cairo time of the failed run: «اليوم 3:00 ص» / "today 3:00 AM" for today, otherwise the date and time «2026-12-20 3:00 ص» / "2026-12-20 3:00 AM" (the D3-53 pattern). Texts in `lang/{ar,en}/navigation.php` (TDR-013). |
| DS-37 | **Customer form alerts (added 2026-12-24, decided with the user, T-010):** the [customer form](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) shows three more shadcn/ui **Alerts** besides the check banner (DS-22), each with bold text and the control text size: (1) the **post-save message** (PRD 01 D1-20, D1-31) uses a new **`success`** Alert variant with lucide `CircleCheck`, coloured by the new tokens `--success` / `--success-foreground` (light green-100 / green-800, dark green-950 / green-300, the same values as "Printed", §5), `role="status"`; (2) the **save failed** alert (PRD 01 D1-38) uses a new **`danger`** Alert variant in the soft red of the failed-backup status colours (`bg-status-failed-backup text-status-failed-backup-foreground`, no border, as the design draws it) with `TriangleAlert`, `role="alert"`; (3) the **duplicate photo number** warning (PRD 02 D2-3, D2-50) is a small Alert in the duplicate-photo-number status colours (`bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground`, DS-13) with `TriangleAlert`, under its field, `role="status"`. |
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
| Sizes | Buttons / inputs: 40 px on PC, 52 px on tablet; icons: lucide-react default sizes. **Added (2026-12-15, T-005):** tokens `--control-height` and `--control-text` (classes `h-control`, `text-control`), 40 px / 16 px on `:root`, 52 px / 18 px inside the tablet layout's `size-tablet` class; shadcn's Button, Input, Select trigger and Toggle use them | DS-11, DS-12 |
| Elevation | Tailwind default shadows | DS-15 |
| Motion | Tailwind default transitions | DS-15 |

## 5. Colour values (approved 2026-12-11; brand red taken from the logo 2026-12-12)

Values reference Tailwind's built-in palette, so they stay inside Tailwind / shadcn conventions (`--primary: var(--color-brand-600)` etc.). Neutral base: Tailwind **slate**. Brand colours: the `brand` scale below (DS-17).

### Brand palette (from the logo, DS-17)

Defined once in Tailwind v4's `@theme` block as `--color-brand-50` … `--color-brand-950` and `--color-brand-orange`, so they are normal Tailwind colours (`bg-brand-600`, `text-brand-500`) alongside the built-in palette. The scale keeps the logo red's hue (27.6) and follows the lightness steps of Tailwind's own `red`; **`brand-500` is the exact logo red**.

| Shade | Hex | OKLCH | Contrast with white |
|---|---|---|---|
| brand-50 | `#FEF3F1` | `oklch(97.1% 0.012 27.6)` | — |
| brand-100 | `#FEE3DF` | `oklch(93.6% 0.030 27.6)` | — |
| brand-200 | `#FECBC4` | `oklch(88.5% 0.058 27.6)` | — |
| brand-300 | `#FEA59A` | `oklch(80.8% 0.107 27.6)` | — |
| brand-400 | `#FC6B5E` | `oklch(70.4% 0.180 27.6)` | 2.8 |
| **brand-500 (logo red)** | **`#ED312D`** | `oklch(61.5% 0.223 27.6)` | 4.1 |
| brand-600 | `#DE1B1E` | `oklch(57.5% 0.223 27.6)` | 4.9 |
| brand-700 | `#BC0E14` | `oklch(50.5% 0.200 27.6)` | 6.5 |
| brand-800 | `#9B1716` | `oklch(44.4% 0.166 27.6)` | 8.3 |
| brand-900 | `#7F1E1A` | `oklch(39.6% 0.133 27.6)` | 10.0 |
| brand-950 | `#440C09` | `oklch(25.8% 0.087 27.6)` | 16.1 |
| brand-orange (logo orange) | `#F04E28` | `oklch(64.6% 0.205 34.3)` | 3.6 |

The exact logo red (4.1 : 1) is just under the 4.5 : 1 needed for normal-size white text, so **buttons use `brand-600`** and the exact logo red is kept for non-text brand touches.

### Base tokens

| Token | Light | Dark |
|---|---|---|
| `--background` | white | slate-950 |
| `--foreground` | slate-900 | slate-50 |
| `--card`, `--popover` | white | slate-900 |
| `--primary` (logo red, text-safe) | brand-600 | brand-600 |
| `--primary-foreground` | white | white |
| `--brand` (exact logo red: header accent line, active menu marker, small brand touches; never under text) | brand-500 | brand-500 |
| `--brand-orange` (decorative accent only, DS-17) | brand-orange | brand-orange |
| `--secondary`, `--muted`, `--accent` | slate-100 | slate-800 |
| `--muted-foreground` | slate-500 | slate-400 |
| `--border`, `--input` (an unticked checkbox's border uses `--muted-foreground` instead, DS-34) | slate-200 | slate-800 |
| `--ring` | brand-500 | brand-400 |
| `--destructive` | red-700 | red-600 |

### Status tokens

Each status is a background + text pair (e.g. `--status-printed` / `--status-printed-foreground`), used for badges and row markers. **Token names (2026-12-15, T-005):** `--status-printed`, `--status-not-printed`, `--status-waiting-photo-number`, `--status-duplicate-photo-number`, `--status-locked-account`, `--status-failed-backup`, each with a `-foreground` pair; as classes `bg-status-printed text-status-printed-foreground`, etc. Base tokens §5 doesn't list (`--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--accent-foreground`, `--sidebar-*`) follow shadcn/ui's slate theme with the brand primary; `--chart-*` keep the shadcn/ui defaults.

| Status | Colour | Light (bg / text) | Dark (bg / text) |
|---|---|---|---|
| Printed | green | green-100 / green-800 | green-950 / green-300 |
| Not printed | slate (neutral) | slate-100 / slate-700 | slate-800 / slate-300 |
| Waiting for photo number | violet | violet-100 / violet-800 | violet-950 / violet-300 |
| Duplicate photo number warning | amber | amber-100 / amber-800 | amber-950 / amber-300 |
| Locked account | orange | orange-100 / orange-800 | orange-950 / orange-300 |
| Failed backup | red | red-100 / red-800 | red-950 / red-300 |

Violet is used for "waiting" so it has its own clear colour.

**Success (added 2026-12-24, DS-37, T-010):** `--success` / `--success-foreground` = green-100 / green-800 in light, green-950 / green-300 in dark (the "Printed" values), for the customer form's post-save message only; classes `bg-success text-success-foreground`.

**Live-connection dot (added 2026-12-17, DS-27, T-031):** `--live-connected` = green-600, `--live-disconnected` = amber-500, the same in light and dark.

**Saved note (added 2026-12-23, T-024):** the green «تم الحفظ» line next to a save button (My account settings) uses `--saved` = green-600 in light, green-400 in dark (class `text-saved`).

**Red is both the brand colour and the "danger" colour.** To keep them apart: primary actions (save, add) use solid red buttons; destructive actions (disable an account, delete a prefix) always use the destructive style with a warning icon and a confirmation step; the "failed backup" status is a soft red badge (light background), never a solid button colour.

## 6. Waiting on

- **High-resolution logo file.** The current logo was cut out of a photo of the business card, so it is small (180 × 277 px; the `@4x` copy is only an upscale). Ask the studio for the original design file (SVG / AI / PSD, or a large PNG with a transparent background) before it is used at large sizes such as the login screen. The colours are already final (DS-17), so a new file changes no token.

## 7. Open questions

None.
