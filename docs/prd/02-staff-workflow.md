# PRD 02 — Staff Workflow: Photo Number, Search, Copy, Print Status

| | |
|---|---|
| Status | v1.2 — business only, all questions settled (2026-12-09); D2-41 – D2-44 added 2026-12-12; D2-45 – D2-47 added and D2-12, D2-18, D2-20, D2-27, D2-28 changed 2026-12-16; D2-48 added 2026-12-21; D2-49, D2-50 added 2026-12-24; all questions settled |
| Last updated | 2026-12-24 (D2-49, D2-50, T-010); 2026-12-21 (D2-48, T-009) |
| Related | 00, 01, 03 |

## 1. Purpose

Let staff (a) link the customer's entry to the camera's photo number after the shoot, (b) find the caption by photo number while editing in Photoshop and copy it without retyping, and (c) track what has been printed.

## 2. Decided

| # | Decision |
|---|---|
| D2-1 | After the photo is taken, a staff member adds the camera's photo number to the customer's entry. |
| D2-2 | Entries without a photo number appear in a list for staff, where they can find the customer by name or mobile number and add the photo number. |
| D2-3 | If the photo number entered was already used **today**, the system shows a warning, but saving is still allowed. |
| D2-4 | If a staff member enters a wrong photo number, the same staff member can correct it within 10 minutes. After that, only the studio owner can. |
| D2-5 | Search is by photo number. Name and customer mobile are optional extra filters. |
| D2-6 | Because photo numbers repeat over time, each result shows its date. |
| D2-7 | Each field (name, extra info 1, extra info 2) has its own copy button. No "copy all" button. |
| D2-8 | Staff can see the customer's mobile number. |
| D2-9 | Staff can mark an entry as printed. Status is printed / not printed only. |
| D2-10 | Staff can edit an entry's data only within **10 minutes** of it being saved (e.g. the customer spots a mistake and asks the reception to fix it). After 10 minutes, only the studio owner can edit. |
| D2-11 | Staff can filter entries by print status: printed / not printed. |
| D2-12 | Customers often enter their data before going in to be photographed, while the next customer is already typing on the tablet. To pick the right entry after the shoot, the "waiting for photo number" list shows the **newest entries first**, and each row shows the **name**, the **time it was entered**, and the **last 4 digits of the mobile** (if entered), so two people with the same name can be told apart. The staff member picks the entry and adds the photo number. **Changed (2026-12-16):** newest first is the **default**; staff can switch the order with the sort dropdown (D2-45). |
| D2-13 | An entry saved without a photo number (e.g. the customer left without being photographed) is **never deleted**, including after the day ends. It stays in the "waiting for photo number" list as is, so staff can always see which entries were saved without a photo number. |
| D2-14 | An entry with the same caption for several photos can hold **more than one photo number**; the reception adds them all to that entry. |
| D2-15 | An entry that needs several photo numbers stays in the "waiting for photo number" list until **all** its photo numbers are added. Only then does it leave that list and move to the **"ready for printing"** list. |
| D2-16 | The camera photo number can contain letters, not just digits (e.g. "IMG_0045"). The full photo number = the chosen prefix + the number part typed by staff. The number part is saved exactly as typed: "0045" and "45" are **different** numbers. |
| D2-17 | Searching by photo number returns every entry whose photo number **contains** what was typed: searching "45" finds "45", "0045", "IMG_0045", etc. |
| D2-18 | The "ready for printing" list works **day by day**: it opens on today, sorted **oldest first**. Staff can switch to another day (e.g. yesterday) to see what is still ready for printing from that day, sorted the same way. **Changed (2026-12-16):** oldest first stays the **default** here (the one exception to D2-45's newest-first default), ordered by the time the data was entered; staff can switch it to newest first with the sort dropdown (D2-45). |
| D2-19 | **Photo number prefix setting.** The system has a settings section where the studio owner sets the fixed part(s) of the camera's photo number (e.g. "IMG_"; several allowed, D2-22). When adding a photo number, the staff member types only the number part; the system adds the prefix. |
| D2-20 | Search results are sorted **newest to oldest**. **Changed (2026-12-16):** that is the **default**; staff can switch to oldest first with the sort dropdown (D2-45). |
| D2-21 | Searching by name or mobile finds **all** matching entries, whether they have a photo number or not. |
| D2-22 | The owner can set **more than one** prefix. When adding a photo number, the staff member picks the prefix from a dropdown of the prefixes in the settings, then types the number part. |
| D2-23 | The prefix is always chosen from the settings; staff **cannot** remove it or type the full number by hand. They only type the number part. |
| D2-24 | Once an entry is saved, its full photo number (prefix included) is fixed. If the owner later changes or removes a prefix, old entries keep their full number as it was. |
| D2-25 | Search ignores prefixes: typing "45" finds every photo whose number contains 45, whatever its prefix (this also includes numbers like "145" or "450"). |
| D2-26 | The owner marks one prefix as the **default**. The prefix dropdown always opens on that default; staff can pick another one from the list. |
| D2-27 | Search first shows **today's** results only. A **"عرض الأقدم" (show older)** button loads the older results. **Changed (2026-12-16):** the button is shown only while **no date** is chosen; see D2-47. |
| D2-28 | Search has a **date filter**. The staff member can also filter by date alone (no photo number, name or mobile typed) to see that day's entries. **Changed (2026-12-16):** the date filter takes a **single day** or a **range (from – to)**, plus quick picks (D2-46). Date alone works for a range and for a quick pick too. |
| D2-29 | If search finds nothing, the system shows a message only ("no results"). No create-entry button; the staff member can just search again. |
| D2-30 | Search results do **not** need to show who entered the data. Search is for staff and the studio owner only; the Client (عميل) account on the tablet cannot search. |
| D2-31 | Copying a field changes **nothing** in the entry; it only copies that field's text. Print status is changed by hand only. |
| D2-32 | A staff member can switch an entry back from "printed" to "not printed". |
| D2-33 | The system records who marked an entry as printed and when. This shows **only in the owner's report**, not on the entry itself. |
| D2-34 | If an entry is switched back to "not printed" and printed again, **every** printing counts in the owner's report, each for the staff member who did it. |
| D2-35 | The studio owner can edit **any** data on an entry: name, extra info, mobile, photo number(s), print status and the number of photos (D2-44), at any time. |
| D2-36 | **Every** edit, by the owner or by a staff member, is recorded in an edit history (old value, new value, who, when). The history also records every other action (PRD 03 D3-24). Only the studio owner and super admin can view it (PRD 03 D3-23). |
| D2-37 | If two people edit the same entry at the same time, the second save is refused: that person sees a warning that the entry was just changed by someone else, and their screen updates with the latest data. |
| D2-38 | **Only the studio owner and the super admin** can add, edit or delete prefixes, including the default one. Other users can't change prefixes at all. |
| D2-39 | **At least one prefix must always exist.** Deleting the last remaining prefix is refused with a message. The default prefix can be deleted while others exist; until the owner / super admin marks a new default, the dropdown opens with nothing selected and staff must pick a prefix. |
| D2-40 | **No restrictions on prefix characters**: the owner types the prefix however they want (it only has to be unique). |
| D2-41 | **Which day an entry belongs to in the "ready for printing" list:** the Cairo day it **became ready**, i.e. the day its **last** photo number was added, not the day the entry was saved. Example: saved yesterday, last photo number added today → it appears under **today**. Decided with the user on 2026-12-12 (T-012). |
| D2-42 | **Only an entry that has all its photo numbers can be marked printed** — the same entries the "ready for printing" list shows (D2-15). For an entry still missing photo numbers (e.g. found by name or mobile in search, D2-21) the print control is not offered, and the server refuses the change. An entry already printed can always be set back to not printed. Decided with the user on 2026-12-12 (T-025). |
| D2-43 | **A photo number is never removed from an entry.** A wrong photo number is **corrected** (changed to the right value) under the D2-4 / D2-35 rules; nobody can remove one (PRD 00 D12). Decided with the user on 2026-12-12 (T-014). |
| D2-44 | **The number of photos of an entry can be changed after saving**, under the same rules as the other entry data: staff within **10 minutes** of saving (D2-10), the studio owner and the super admin **at any time** (D2-35). It can't be set lower than the number of photo numbers already added. Raising it on an entry that had all its photo numbers sends it back to the "waiting for photo number" list until the new ones are added (D2-15). Decided with the user on 2026-12-12 (T-014). |
| D2-45 | **Sort dropdown (added 2026-12-16):** every screen that lists entries or report rows has a **sort dropdown** with two choices: **"الأحدث أولاً"** (English "Newest first") and **"الأقدم أولاً"** ("Oldest first"). The order is by the **time the data was entered** (when the entry was saved). The **default is newest first** on every screen, except the "ready for printing" list, whose default stays oldest first (D2-18). The choice applies on top of the filters and is kept while filtering and paging; opening the screen again starts from its default (the choice is not saved per user; confirmed with the user on 2026-12-16). Screens: "waiting for photo number" (D2-12), "ready for printing" (D2-18), search (D2-20), the customer names in the owner's printing report (PRD 00 D16) and the activity history (PRD 03 D3-36, ordered by when the action happened). Decided with the user on 2026-12-16. |
| D2-46 | **Date quick picks in search (added 2026-12-16):** next to the date filter, one-click choices: **"النهاردة" (Today)**, **"امبارح" (Yesterday)**, **"آخر 24 ساعة" (Last 24 hours)** and **"آخر 7 أيام" (Last 7 days)**. "آخر 24 ساعة" means **today and yesterday** (two whole Cairo days), not the last 24 clock hours. **"آخر 7 أيام" means today and the 7 days before it** (8 Cairo days in all). Every day is a Cairo day. Decided with the user on 2026-12-16. |
| D2-47 | **Search with a date chosen (added 2026-12-16):** when a day, a range or a quick pick is chosen, search shows **only that period** and the **"عرض الأقدم" button disappears**; it comes back when the date is cleared (D2-27). Decided with the user on 2026-12-16. |
| D2-48 | **The first prefix (added 2026-12-21, T-009):** a new system starts with one prefix, **«IMG_»**, marked as the default, so the "at least one prefix" rule (D2-39) holds from the first day. It is created only when there are no prefixes yet, so setting the system up again never brings back a prefix the owner removed or renamed. Decided with the user on 2026-12-21. |
| D2-49 | **The number part is English digits only (added 2026-12-24, T-010):** the number part typed after the prefix (D2-16) may hold only the English digits **0–9**, saved exactly as typed (`0045` ≠ `45`). Arabic digits (٠–٩) or any other character are refused with the message «اكتب الأرقام بالإنجليزي (0–9)» / "Type the digits in English (0–9)", and the save is blocked, as the [customer form](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) design shows. A number part typed without a prefix chosen is refused with «اختار البادئة» / "Pick the prefix" (D2-39). The same rule applies wherever a photo number is typed (the staff entry form T-010, adding photo numbers T-011, correcting them T-014). Decided with the user on 2026-12-24. |
| D2-50 | **When the duplicate-today warning shows (added 2026-12-24, T-010):** the warning of D2-3 shows **under the photo number field while it is typed, before saving**, when its full photo number (prefix + number) was already saved today (Cairo day) or is typed in another field of the same form. The screen gets today's full photo numbers from the server and keeps them up to date live (TDR-018); only users with "Add photo number" receive them. The warning never blocks the save. Decided with the user on 2026-12-24. |

## 3. Open questions

None. Q2-1 ("آخر 7 أيام") and Q2-2 ("عرض الأقدم" with a date chosen), raised 2026-12-16, were answered on 2026-12-16 and recorded in D2-46 and D2-47.
