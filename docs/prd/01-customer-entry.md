# PRD 01 — Customer Entry

| | |
|---|---|
| Status | v1.1 — business only (2026-12-09); D1-32 – D1-37 added and D1-20, D1-21 changed 2026-12-16; D1-5, D1-15, D1-24, D1-37 changed 2026-12-17; D1-38 added and D1-11, D1-15, D1-17, D1-20 added to 2026-12-24 (T-010); all questions settled |
| Last updated | 2026-12-29 (D1-36, D1-38 on the edit screen, T-014); 2026-12-24 (T-010) |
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
| D1-5 | ~~Name and extra info are written in Arabic. Exact allowed characters: D1-11 (name) and D1-15 (extra info).~~ **Changed (2026-12-17):** the name is written in Arabic only (D1-11); extra info is mostly Arabic but may also hold English letters, digits and a few symbols (D1-15), e.g. "KG2". Decided with the user (T-010). |
| D1-6 | No maximum length and no character counter on the name or extra-info fields. |
| D1-7 | ~~Before saving, the customer sees a preview of how the text will look under the photo, and confirms.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. The customer fills the form and saves directly. |
| D1-8 | Staff can edit an entry's data only within **10 minutes** of it being saved (e.g. the customer spots a mistake and asks the reception to fix it). After 10 minutes, only the studio owner can edit. Any staff member can do this fix, since tablet entries have no staff creator. |
| D1-9 | A customer with several photos chooses: the same caption for all photos, or a separate caption for each photo. |
| D1-10 | Mobile number is written in English digits only (0–9), not Arabic digits (٠–٩). |
| D1-11 | Name: Arabic letters and spaces only. No tashkeel, no "ـ", no dots, dashes or other marks. No minimum and no maximum length. **Added (2026-12-24, T-010):** "Arabic letters" means exactly **ء–غ** and **ف–ي** (U+0621 – U+063A, U+0641 – U+064A) plus **ڤ چ پ گ**, as the [customer form](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) design checks them; this leaves out the "ـ" (U+0640) and every tashkeel mark. The same set is used for extra info (D1-15). Decided with the user on 2026-12-24. |
| D1-12 | Extra info can contain numbers, written in English digits only (0–9). |
| D1-13 | Mobile number (when entered) must be an Egyptian mobile: exactly 11 digits starting with 010, 011, 012 or 015. Any other format is rejected with an error message. This format rule is mandatory. |
| D1-14 | Arabic digits (٠–٩) are not accepted in the mobile or extra info. The system makes the user type English digits (shows a message), rather than converting silently. |
| D1-15 | ~~Extra info allowed characters: Arabic letters, spaces, English digits, and the date symbols "/", "\\" and "-".~~ **Changed (2026-12-17):** extra info allowed characters: Arabic letters, English letters (A–Z, a–z), spaces, English digits (0–9), and the symbols "/", "\\", "-", ":", ".", "،", ",", "(", ")" and "_". English letters are saved exactly as typed (no change of case). Arabic digits stay rejected (D1-14). Decided with the user (T-010). **Added (2026-12-24, T-010):** the Arabic letters are the set of D1-11. |
| D1-16 | Extra-info labels on screen: "معلومة إضافية 1" and "معلومة إضافية 2". No example placeholders; the placeholder text in both is "إضافة معلومة إضافية". |
| D1-17 | When a staff member enters data on a PC for a customer who has already been photographed, they can type the photo number in the same form. **Added (2026-12-24, T-010):** only a user with the **"Add photo number"** permission (PRD 03) sees the photo number part of the form, and the server refuses photo numbers from anyone else; without it the form's subtitle is «سجّل بيانات العميل.» / "Enter the customer data.". The "عميل" account has no such permission, so the tablet never shows it. With the same caption for several photos there is one photo number field per photo; with a different caption per photo, one field under each photo's data. Every field is optional. Decided with the user on 2026-12-24. |
| D1-18 | ~~The preview before saving appears for both: the customer on the tablet and the staff member on the PC.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. |
| D1-19 | ~~Long text in the preview: each field stays on one line, and the font gets smaller to fit.~~ **Removed (2026-12-11):** no caption preview — the studio owner doesn't want it. |
| D1-20 | After saving, the message depends on whether the entry has a photo number: **without** a photo number → ~~"اتفضل للمصور"~~ **changed (2026-12-16):** a thank-you **plus** "اتفضل للمصور": **"شكرًا لك، اتفضل للمصور"** (English "Thank you, please go to the photographer."); **with** a photo number → a thank-you message (unchanged). Still two messages. Decided with the user on 2026-12-16. **Added (2026-12-24, T-010):** with several photos, the thank-you alone («شكرًا لك» / "Thank you") shows only when **every** photo got its photo number in the form; if any photo is still missing one, the message is «شكرًا لك، اتفضل للمصور». The tablet always shows «شكرًا لك، اتفضل للمصور» (D1-3). The message stays in the language the form was in when "تأكيد" was pressed, even though the tablet form goes back to Arabic (D1-24). Decided with the user on 2026-12-24. |
| D1-21 | ~~The tablet form clears for the next customer immediately when "حفظ" is pressed.~~ **Changed (2026-12-16):** the form clears for the next customer immediately when **"تأكيد"** is pressed in the confirmation modal (D1-33, D1-34); pressing "حفظ" only opens the modal. The post-save message (D1-20) appears on the empty form, without blocking it. |
| D1-22 | The form has a **Cancel (إلغاء)** button that clears everything typed, so the next customer gets an empty form. Unsaved data is cleared this way (by hand); no automatic clearing was requested. |
| D1-23 | The tablet can open **only** the customer form page, nothing else in the system. This is done with a dedicated **Client (عميل)** user that has access to that page only (see PRD 03). |
| D1-24 | Tablet screen language: Arabic by default; the customer can switch to English. It returns to Arabic automatically after Save or Cancel, ready for the next customer. ~~(The caption text itself stays Arabic only.)~~ **Changed (2026-12-17):** (The caption text follows D1-11 and D1-15 whatever the screen language: the name is Arabic only; extra info may also hold English letters (T-010).) |
| D1-25 | The number of photos is set when the data is entered: the customer chooses it on the tablet, or tells the reception, who sets it on the PC form. |
| D1-26 | Several photos, **same caption**: the fields are filled once, and the reception adds more than one photo number to that entry. |
| D1-27 | Several photos, **different caption per photo**: the form shows a separate set of fields for each photo (as many sets as the number of photos chosen). |
| D1-28 | Different caption per photo: the mobile number typed for the first photo is filled in by default for the 2nd, 3rd, 4th… photo. At each photo the user can change it if they want. |
| D1-29 | **No maximum number of photos.** The number starts at 1. |
| D1-30 | The thank-you message (D1-20) is a **simple thank-you**, no specific wording required (e.g. "شكرًا لك" / "Thank you"). |
| D1-31 | The post-save message stays on screen for **5 seconds**. |
| D1-32 | **Check banner (added 2026-12-16):** above the form there is a banner with the text **"برجاء التأكد من صحة البيانات المدخلة"** (English: **"Please make sure the data you entered is correct."**). It is shown in the page's language (Arabic or English, PRD 00 D21, D1-24). Style: a normal **information** banner (not a warning or an error), text in **bold**. It is always shown, on every customer-data entry screen (D1-36). |
| D1-33 | **Confirmation modal before saving (added 2026-12-16):** pressing **"حفظ"** does not save straight away; it opens a confirmation modal showing a quick text summary of what was typed: **name**, **mobile number**, **"معلومة إضافية 1"**, **"معلومة إضافية 2"** (e.g. "الاسم: …", "معلومة إضافية 1: …"). This is a **text summary only**, not a picture of how the caption looks under the photo: the caption preview stays removed (D1-7, D1-18, D1-19). An optional field that was left empty is **not shown at all** in the modal. Nothing else (number of photos, photo number, prefix) is shown. |
| D1-34 | **Modal buttons (added 2026-12-16):** **"تأكيد"** (English "Confirm") saves the entry; **"رجوع للتعديل"** (English "Back to edit") closes the modal without saving and keeps everything typed so it can be corrected. |
| D1-35 | **Several photos, different caption per photo (added 2026-12-16):** the modal shows **each photo's data on its own** (photo 1, photo 2, …), each with its name, mobile and extra info, under the same empty-field rule (D1-33). |
| D1-36 | **Where the banner and the modal appear (added 2026-12-16):** on **every screen where customer data is entered**: the customer form on the tablet ("عميل"), the customer form on the staff PC, and the screen for editing a saved entry (PRD 02 D2-10, D2-35). On the edit screen, "تأكيد" saves the changes. **Added (2026-12-29, T-014):** the edit screen in detail is PRD 02 D2-59. |
| D1-37 | **Language (added 2026-12-16):** every text in the banner and the modal (labels, buttons) exists in Arabic and English and follows the page's language (PRD 00 D21). The caption data itself stays as typed (~~Arabic, D1-5~~ **Changed (2026-12-17):** D1-5, D1-11, D1-15; T-010). |
| D1-38 | **The save fails (added 2026-12-24, T-010):** if the save can't be done (no connection, a server error), the modal closes, **everything typed stays** on the form, and a red alert above the form says «البيانات متحفظتش، حاول تاني» (English "The data was not saved. Please try again."), as the [customer form](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) design shows. The alert goes away on the next "حفظ". Decided with the user on 2026-12-24. **Added (2026-12-29, T-014):** the edit screen shows the same alert and keeps what was typed. |

## 3. Open questions

None. Q1-1 (2026-12-16, the post-save message) was answered on 2026-12-16 and recorded in D1-20.
