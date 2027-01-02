# Workflow Tests

| | |
|---|---|
| Last updated | 2027-01-02 |
| Source of the workflows | [Misr Studio — screens by workflow](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv) (design-system.md DS-31); PRDs; TDRs |

One file per workflow: what a person does from start to finish, across the screens of several tasks. `qa-task` checks one task; these check that the tasks work **together**.

Each file has the workflow's steps, the tasks it depends on, its acceptance criteria, its test cases and its design states. The categories are the six boards of the *screens by workflow* canvas, plus one workflow that crosses all of them.

## Rules

1. **Ready to test:** a workflow is tested only when **every** task in its "Tasks it depends on" is **Done** in the [task index](../tasks/README.md). One task with any other status blocks the whole workflow.
2. **Test it** with the `qa-workflow` skill (`.claude/skills/qa-workflow/SKILL.md`). Results and screenshots go in `storage/app/qa/WF-XX/`, not in these files.
3. **These files add no rules.** Every expected result cites a PRD, a TDR, a task or a design. If one disagrees with its source, the source wins and the file is corrected.
4. **They move with the specs:** a task that changes a workflow (a step, a rule, a screen, a new dependency) updates its file here in the same change. A new workflow gets the next free number and a row below.
5. **Task status:** the Status column of "Tasks it depends on" repeats the task index, word for word. Whoever changes a task's status (the `plan-task`, `groom-task` and `implement-task` skills, or by hand) changes it in the same step in the task file, the index and **every** workflow file that lists the task (`grep -l "T-XXX-" docs/engineering/workflow-tests/WF-*.md`). If they disagree, the index and the task file win. The [task tracker sheet](../tasks/README.md#google-sheet) is updated in the same step (added 2026-12-28).
6. A point the documents don't settle goes under **Open questions** and is asked before the workflow is tested.

**Method** in the test cases: *Browser* — one browser. *Two browsers* — two or more users at once. *Automated test* — something the browser can't show; the named task's test is run. *Sail setup* — needs the Docker setup, not the development site.

## Index

### Customer entry — إدخال بيانات العميل

| # | Workflow | Depends on |
|---|---|---|
| [WF-01](WF-01-customer-enters-data-on-tablet.md) | Customer enters their data on the tablet<br>العميل بيدخل بياناته على التابلت | T-005, T-006, T-007, T-010, T-021, T-022, T-032, T-038, T-039, T-040, T-041, T-042, T-043, T-045, T-046, T-060 |
| [WF-02](WF-02-staff-enters-customer-data-on-pc.md) | Staff enter a customer's data on the PC<br>الموظف بيدخل بيانات العميل من الكمبيوتر | T-005, T-006, T-007, T-009, T-010, T-016, T-017, T-021, T-032, T-038, T-039, T-041, T-042, T-043, T-044, T-045, T-046, T-060 |

### Photo numbers and printing — أرقام الصور والطباعة

| # | Workflow | Depends on |
|---|---|---|
| [WF-03](WF-03-add-photo-numbers-from-waiting-list.md) | Add photo numbers from the waiting list<br>إضافة أرقام الصور من «في انتظار رقم الصورة» | T-005, T-006, T-007, T-009, T-010, T-011, T-012, T-013, T-014, T-016, T-021, T-025, T-032, T-034, T-039, T-043, T-044, T-045, T-046, T-047, T-048, T-050, T-051 |
| [WF-04](WF-04-print-the-days-photos.md) | Print the day's photos<br>طباعة صور اليوم من «جاهز للطباعة» | T-006, T-007, T-011, T-012, T-013, T-016, T-021, T-025, T-036, T-037, T-039, T-052, T-053, T-054 |

### Search and editing — البحث والتعديل

| # | Workflow | Depends on |
|---|---|---|
| [WF-05](WF-05-find-and-copy-caption.md) | Find a customer by photo number and copy the caption<br>البحث برقم الصورة ونسخ البيانات | T-005, T-006, T-007, T-011, T-013, T-014, T-016, T-021, T-025, T-032, T-034, T-036, T-039, T-045, T-046, T-053, T-054, T-055, T-056, T-057 |
| [WF-06](WF-06-fix-customer-data-or-photo-number.md) | Fix a customer's data or photo number<br>تعديل بيانات العميل وتصحيح رقم الصورة | T-006, T-007, T-010, T-011, T-012, T-013, T-014, T-016, T-025, T-036, T-039, T-043, T-044, T-045, T-046, T-051, T-058, T-059, T-060, T-061, T-062 |

### Report and activity history — التقرير وسجل النشاط

| # | Workflow | Depends on |
|---|---|---|
| [WF-07](WF-07-owner-checks-printing-report.md) | The owner checks what was printed<br>صاحب الاستوديو بيراجع تقرير الطباعة | T-006, T-007, T-012, T-013, T-015, T-021, T-025, T-036 |
| [WF-08](WF-08-trace-an-action-in-the-history.md) | The owner traces who did what<br>صاحب الاستوديو بيتتبع مين عمل إيه في سجل النشاط | T-006, T-007, T-008, T-009, T-010, T-011, T-013, T-014, T-016, T-017, T-021, T-025, T-037, T-033, T-034, T-048, T-049 |

### Accounts, roles and settings — الحسابات والصلاحيات والإعدادات

| # | Workflow | Depends on |
|---|---|---|
| [WF-09](WF-09-manage-an-account.md) | Manage an account from hiring to leaving<br>إدارة حساب موظف من أول يوم لحد ما يمشي | T-006, T-007, T-008, T-016, T-017, T-021, T-033, T-034, T-039 |
| [WF-10](WF-10-create-a-role-and-use-it.md) | Create a role and give it to someone<br>إنشاء دور جديد وإعطاؤه لموظف | T-006, T-007, T-008, T-016, T-017, T-021, T-032, T-033, T-039, T-043, T-045, T-046 |
| [WF-11](WF-11-change-photo-number-prefixes.md) | Change the camera's photo number prefixes<br>تغيير بادئات رقم الصورة | T-006, T-007, T-009, T-010, T-016, T-021, T-033, T-034, T-039, T-043, T-045, T-046 |
| [WF-12](WF-12-change-my-own-account.md) | Change my own name and login<br>تعديل بيانات حسابي وطريقة الدخول | T-006, T-007, T-008, T-016, T-021, T-024, T-043, T-045, T-046 |

### Login, app frame and system pages — الدخول والإطار العام وصفحات النظام

| # | Workflow | Depends on |
|---|---|---|
| [WF-13](WF-13-log-in-and-move-around.md) | Log in, move around, log out<br>تسجيل الدخول والتنقل في النظام والخروج | T-005, T-006, T-007, T-021, T-022, T-024, T-032, T-033, T-040, T-043, T-045, T-046 |
| [WF-14](WF-14-react-to-a-failed-backup.md) | Notice a failed backup and see it recover<br>تنبيه فشل النسخة الاحتياطية لحد ما تنجح | T-007, T-016, T-017, T-018, T-021, T-026 |
| [WF-15](WF-15-update-the-system-on-the-studio-host.md) | Update the system in the studio<br>تحديث النظام على جهاز الاستوديو | T-010, T-011, T-017, T-018, T-019, T-020, T-035 |

### Across all stages — اليوم الكامل

| # | Workflow | Depends on |
|---|---|---|
| [WF-16](WF-16-a-full-studio-day.md) | A full studio day, from the tablet to the report<br>يوم كامل في الاستوديو من التابلت للتقرير | T-005, T-006, T-007, T-009, T-010, T-011, T-012, T-013, T-014, T-015, T-016, T-021, T-025, T-036, T-037, T-032, T-039 |
