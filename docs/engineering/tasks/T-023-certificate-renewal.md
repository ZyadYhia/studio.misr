# T-023 — Local HTTPS Certificate Renewal

| | |
|---|---|
| Status | To do |
| Type | Feature — foundation |
| Depends on | T-019 |
| Related | — |
| References | TDR-008 (Consequences: certificate expiry, renewal 30 days ahead, reminder, CA re-install; certificate covers name + static IP); TDR-018 (`wss` uses the same certificate); TDR-017 (remote desktop access); architecture.md §1 |

## WHAT — the problem

The local HTTPS certificate created in T-019 has an expiry date. When it runs out, browsers on the second PC and the tablet refuse the connection and live updates over `wss` stop (TDR-008 Consequences; TDR-018).

## WHY — why it matters, and why now

TDR-008 lists certificate expiry and renewal as a consequence of the mkcert approach; without a known date and a tested procedure, the studio would be stopped by surprise.

## HOW — how we will solve it

### Outcome

The studio's local HTTPS certificate never expires by surprise: its expiry date is known, there is a written, tested renewal procedure, and renewing it doesn't need anything reinstalled on the second PC or the tablet as long as the local CA stays the same.

### Scope

In:
- Renewal procedure in the install guide (`docs/engineering/`, T-019).
- The renewal date (expiry minus 30 days) in the install guide, for Zyad's own calendar. No reminder feature in the app.
- One practice renewal in development / on a Sail setup.

Out:
- Changing the certificate approach (still `mkcert` + Nginx container, TDR-008).

### Data changes

None.

### Steps

1. **Record the dates:** the certificate's and the local CA's expiry dates, read from the files created in T-019, written in the install guide.
2. **Renewal procedure** (TDR-008):
   1. Create a new certificate with the **same local CA**, for the same **name and static IP**.
   2. Replace the certificate and key mounted into the Nginx container (never committed to git).
   3. Reload Nginx; HTTPS and the Reverb `wss` connection use the new certificate (TDR-018).
   4. Check from the second PC and the tablet: no certificate warning, copy to clipboard works, live updates work.
3. **If the CA changes** (lost, expired or recreated): install the new CA on the master PC, the second PC and the tablet again (TDR-008). The guide lists the steps per device.
4. **Remote renewal:** the procedure can be done through the remote desktop app (TDR-017).
5. **Reminder** (TDR-008): write the **renew-by date** (at least 30 days before expiry) next to the expiry date in the install guide; Zyad adds it to his own calendar. Nothing is built in the app.
6. **Practice once** on a Sail setup: renew and check that devices that already trust the CA see no warning.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Reminder** (open question 1): the expiry date in the install guide, which Zyad also adds to his own calendar; no reminder feature in the app. Recorded in TDR-008.
- **How early to renew** (open question 2): at least one month (30 days) before the expiry date. Recorded in TDR-008.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Certificate and CA expiry dates recorded in the install guide.
- [ ] Renewal procedure written and practised once; devices that trust the CA show no warning after renewal.
- [ ] CA re-install steps written for each device.
- [ ] HTTPS and `wss` both work after renewal.
- [ ] The renew-by date (at least 30 days before expiry) is in the install guide.
- [ ] Definition of Done (tasks/README.md) met.
