# HostelLite

A small, free, open-source toolkit for small hostels and paying-guest
accommodation in Pakistan and similar markets, where most record-keeping is
still done in paper registers and spreadsheets.

HostelLite is a dependency-free JavaScript library that handles the core
day-to-day logic of a small hostel:

- Rooms and beds, with occupancy tracking
- Resident admission and bed allocation (no double-booking a bed)
- Monthly fee calculation with pro-rating for mid-month admissions
- Overdue-payment listing so wardens can follow up

It is intentionally simple: no database, no server, no build step. A hostel
can use it inside a small web page, a Node.js script, or as the logic core
of a bigger app. English and Roman Urdu terms are documented side by side so
local staff can understand every field.

## Why this exists

Large hostel-management products are priced for institutions. Small hostels
(10–100 beds) run by one warden usually cannot afford them and do not need
24 modules — they need beds, residents, fees, and a list of who has not
paid. HostelLite fills that gap with an MIT-licensed core anyone can copy,
translate, and build on.

## Quick start

```js
import { Hostel } from "./src/hostel.js";

const hostel = new Hostel("Al-Noor Boys Hostel");

hostel.addRoom({ id: "R1", beds: ["R1-B1", "R1-B2"], monthlyFee: 12000 });
hostel.admitResident({
  id: "res-1",
  name: "Ali Raza",
  bedId: "R1-B1",
  admittedOn: "2026-12-16",
});

console.log(hostel.occupancy());        // { totalBeds: 2, occupied: 1, free: 1 }
console.log(hostel.feeFor("res-1", "2026-12")); // pro-rated December fee
console.log(hostel.overdueResidents("2026-12"));
```

## Terminology

| English | Roman Urdu | Meaning |
| --- | --- | --- |
| Resident | Rehaishi | Person living in the hostel |
| Bed | Bistar / Bed | One sleeping place in a room |
| Monthly fee | Mahana fees | Rent charged per month |
| Overdue | Baqaya | Fee not paid by the due date |
| Warden | Warden / Nigran | Person managing the hostel |

## Roadmap

- Urdu (RTL) labels and printable fee receipts
- CSV import/export for existing spreadsheet registers
- Mess (food) charges and security-deposit tracking
- A tiny offline-first web UI for wardens

## Contributing

Issues and pull requests are welcome, especially from hostel wardens and
students who can test HostelLite against real registers. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE).
