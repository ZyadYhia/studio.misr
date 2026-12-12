# PRD 01 — Customer Entry

| | |
|---|---|
| Status | v1.0 — business only, all questions settled (2026-12-09) |
| Related | 00, 02, 03 |

## 1. Purpose

Capture once, and correctly, the text the customer wants printed under their photo.

## 2. Decided

| # | Decision |
|---|---|
| D1-1 | Entry happens on a tablet inside the studio (customer fills it), or on a studio PC (staff fill it for the customer). |
| D1-2 | Fields: mobile number (optional), name (required), extra info 1 (optional), extra info 2 (optional). |
| D1-3 | The customer does not enter the photo number. |
| D1-4 | The mobile number is kept so the studio can contact the customer later. |
| D1-5 | Name and extra info are written in Arabic. Exact allowed characters: D1-11 (name) and D1-15 (extra info). |
| D1-6 | No maximum length and no character counter on the name or extra-info fields. |
| D1-7 | ~~Before saving, the customer sees a preview of how the text will look under the photo, and confirms.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. The customer fills the form and saves directly. |
| D1-8 | Staff can edit an entry's data only within **10 minutes** of it being saved (e.g. the customer spots a mistake and asks the reception to fix it). After 10 minutes, only the studio owner can edit. Any staff member can do this fix, since tablet entries have no staff creator. |
| D1-9 | A customer with several photos chooses: the same caption for all photos, or a separate caption for each photo. |
| D1-10 | Mobile number is written in English digits only (0–9), not Arabic digits (٠–٩). |
| D1-11 | Name: Arabic letters and spaces only. No tashkeel, no "ـ", no dots, dashes or other marks. No minimum and no maximum length. |
| D1-12 | Extra info can contain numbers, written in English digits only (0–9). |
| D1-13 | Mobile number (when entered) must be an Egyptian mobile: exactly 11 digits starting with 010, 011, 012 or 015. Any other format is rejected with an error message. This format rule is mandatory. |
| D1-14 | Arabic digits (٠–٩) are not accepted in the mobile or extra info. The system makes the user type English digits (shows a message), rather than converting silently. |
| D1-15 | Extra info allowed characters: Arabic letters, spaces, English digits, and the date symbols "/", "\\" and "-". |
| D1-16 | Extra-info labels on screen: "معلومة إضافية 1" and "معلومة إضافية 2". No example placeholders; the placeholder text in both is "إضافة معلومة إضافية". |
| D1-17 | When a staff member enters data on a PC for a customer who has already been photographed, they can type the photo number in the same form. |
| D1-18 | ~~The preview before saving appears for both: the customer on the tablet and the staff member on the PC.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. |
| D1-19 | ~~Long text in the preview: each field stays on one line, and the font gets smaller to fit.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. |
| D1-20 | After saving, the message depends on whether the entry has a photo number: **without** a photo number → "اتفضل للمصور"; **with** a photo number → a thank-you message. |
| D1-21 | The tablet form clears for the next customer immediately when "حفظ" is pressed. The post-save message (D1-20) appears on the empty form, without blocking it. |
| D1-22 | The form has a **Cancel (إلغاء)** button that clears everything typed, so the next customer gets an empty form. Unsaved data is cleared this way (by hand); no automatic clearing was requested. |
| D1-23 | The tablet can open **only** the customer form page, nothing else in the system. This is done with a dedicated **Client (عميل)** user that has access to that page only (see PRD 03). |
| D1-24 | Tablet screen language: Arabic by default; the customer can switch to English. It returns to Arabic automatically after Save or Cancel, ready for the next customer. (The caption text itself stays Arabic only.) |
| D1-25 | The number of photos is set when the data is entered: the customer chooses it on the tablet, or tells the reception, who sets it on the PC form. |
| D1-26 | Several photos, **same caption**: the fields are filled once, and the reception adds more than one photo number to that entry. |
| D1-27 | Several photos, **different caption per photo**: the form shows a separate set of fields for each photo (as many sets as the number of photos chosen). |
| D1-28 | Different caption per photo: the mobile number typed for the first photo is filled in by default for the 2nd, 3rd, 4th… photo. At each photo the user can change it if they want. |
| D1-29 | **No maximum number of photos.** The number starts at 1. |
| D1-30 | The thank-you message (D1-20) is a **simple thank-you**, no specific wording required (e.g. "شكرًا لك" / "Thank you"). |
| D1-31 | The post-save message stays on screen for **5 seconds**. |

## 3. Open questions

None. All customer-entry questions are settled.
