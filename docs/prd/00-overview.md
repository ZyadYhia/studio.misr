# PRD 00 — Product Overview

| | |
|---|---|
| Status | v1.0 — business only, all questions settled (2026-12-09) |
| Owner | Zyad |
| Last updated | 2026-12-29 (D16: names shown when the report opens, T-015); 2026-12-25 (D11, D16: print status and report per photo, T-025, T-015); 2026-12-17 |

> This PRD set covers business rules only. Technical decisions (stack, database, hosting, network, security mechanics) live in `docs/tdr/`.
>
> Every point is either **Decided** (agreed with Zyad) or **Open** (a question to settle). Nothing here is assumed.

## 1. The problem

A photo studio prints 4x6 photos with a white strip under the picture. Many customers want text in that strip: their name, plus things like birth year or school year (e.g. "الصف الثالث الثانوي"). Today the staff have to take this text from the customer and retype it in Arabic in Photoshop while editing the photo.

## 2. The product

An internal system for one studio where:
1. The customer (or a staff member for them) enters the caption text once.
2. A staff member links that entry to the camera's photo number after the photo is taken.
3. While editing in Photoshop, the staff member finds the entry by photo number and copies each field into the photo.
4. The staff member marks the entry as printed.

## 3. Decided

| # | Decision |
|---|---|
| D1 | One studio only. Not a multi-studio / SaaS product for now. |
| D2 | Data can be entered by the customer on a tablet inside the studio, or by a staff member on a studio PC. |
| D3 | The customer does not enter the photo number. A staff member adds it after the photo is taken (or types it in the same form when entering data for a customer who was already photographed, PRD 01 D1-17). |
| D4 | Customer fields: mobile number (optional), name, two extra-info fields. |
| D5 | Caption text is Arabic (~~extra info may also contain English digits and the date symbols "/", "\\", "-"; PRD 01 D1-12, D1-15~~ **Changed (2026-12-17):** extra info may also contain English letters, English digits and the symbols "/", "\\", "-", ":", ".", "،", ",", "(", ")", "_"; PRD 01 D1-12, D1-15, T-010). The system screens can be in Arabic and English. |
| D6 | Photo size is the standard 4x6. |
| D7 | Camera photo numbers reset over time, so the same number can appear on different days. Each entry keeps its date. Staff search by photo number; name, customer mobile and date are optional extra search filters (PRD 02). |
| D8 | User roles: Super admin (Zyad), Studio owner, Staff, and a **Client (عميل)** user used on the tablet with access to the customer form only. Roles must be built so permissions can grow later. |
| D9 | The studio owner can do everything staff can, edit any entry at any time, see the printing report (D16) and the activity history, manage settings (D22) and create accounts. Full list: PRD 03. |
| D10 | Staff can edit an entry's data only within **10 minutes** of it being saved (e.g. the customer spots a mistake and asks the reception to fix it). After 10 minutes, only the studio owner can edit. |
| D11 | Print status: printed / not printed. No "delivered" status for now. **Changed (2026-12-25, T-025):** the status belongs to each **photo**, not to the whole entry (PRD 02 D2-53). |
| D12 | No data is deleted. Automatic deletion after a period is a possible future feature. |
| D13 | Customer QR-code self-entry from their own phone: future, not in the first version. |
| D14 | **Success means:** staff find a customer's data within seconds by searching, and always know what is printed and what is not yet, with a filter for printed / not printed. |
| D15 | **Not in the first version:** storing the photos themselves in the system, automatically putting the text into Photoshop, exporting customer mobile numbers. |
| D16 | **Owner report in the first version.** The studio owner sees how many photos were printed: in total, and per staff member who printed them (main view). ~~Optionally, the owner can also see the customer names that were printed on the photos.~~ **Changed (2026-12-29, decided with the user, T-015):** the customer names show under the counts when the report opens, and the owner can hide them. The owner picks the period: a single day (today, yesterday, any day) or a range (e.g. last 7 days). Only the studio owner (and the super admin, who can do everything the owner can) sees the report; staff do not. Every printing counts, including reprints after an entry was set back to "not printed". **Added (2026-12-16):** the customer names list has the **sort dropdown** ("الأحدث أولاً" / "الأقدم أولاً"), newest first by default, ordered by the time the entry's data was entered (PRD 02 D2-45). **Added (2026-12-25, decided with the user, T-015):** the count is of **photos**: every photo marked printed counts on its own, so an entry with 3 photos printed counts 3 (PRD 02 D2-53), and the customer names list has one row per photo printed. **"آخر 7 أيام"** in the report is the same as in search: today and the 7 days before it, 8 Cairo days (PRD 02 D2-46). **Added (2026-12-29, T-015):** a photo printed twice has two rows in the names list; the report in detail is PRD 02 D2-58. |
| D17 | **Future plan, in order:** (1) customer QR-code self-entry from their own phone, (2) automatic deletion of customer data after a set period (e.g. one or two months). |
| D18 | A photo always belongs to one customer only (no group photos). One customer can have more than one photo. |
| D19 | People who come together (friends, siblings) each get their own photo and their own entry, with their own fields (mobile, name, extra info 1, extra info 2). |
| D20 | A customer with several photos chooses either **the same caption for all their photos**, or **a separate caption for each photo**. (How this works on screen: PRD 01 D1-25 – D1-28.) |
| D21 | Screens are in Arabic by default. Each user can choose their own language (Arabic or English). |
| D22 | A settings section for the studio owner. First setting: the fixed prefix(es) of the camera photo number, with one marked as default (PRD 02 D2-19, D2-22, D2-26). |

Details per area: [01 Customer entry](01-customer-entry.md) · [02 Staff workflow](02-staff-workflow.md) · [03 Roles and permissions](03-roles-and-permissions.md)

## 4. Open questions (overview level)

None. All overview questions are settled; detailed questions live in PRDs 01–03.
