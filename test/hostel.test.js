import { test } from "node:test";
import assert from "node:assert/strict";
import { Hostel } from "../src/hostel.js";

function sample() {
  const h = new Hostel("Al-Noor Boys Hostel");
  h.addRoom({ id: "R1", beds: ["R1-B1", "R1-B2"], monthlyFee: 31000 });
  return h;
}

test("occupancy counts free and occupied beds", () => {
  const h = sample();
  h.admitResident({ id: "a", name: "Ali", bedId: "R1-B1", admittedOn: "2026-12-01" });
  assert.deepEqual(h.occupancy(), { totalBeds: 2, occupied: 1, free: 1 });
});

test("a bed cannot be double-booked", () => {
  const h = sample();
  h.admitResident({ id: "a", name: "Ali", bedId: "R1-B1", admittedOn: "2026-12-01" });
  assert.throws(() =>
    h.admitResident({ id: "b", name: "Bilal", bedId: "R1-B1", admittedOn: "2026-12-02" })
  );
});

test("mid-month admission is pro-rated", () => {
  const h = sample();
  h.admitResident({ id: "a", name: "Ali", bedId: "R1-B1", admittedOn: "2026-12-16" });
  assert.equal(h.feeFor("a", "2026-12"), 16000);
});

test("full month charges the full fee, other months charge nothing before admission", () => {
  const h = sample();
  h.admitResident({ id: "a", name: "Ali", bedId: "R1-B1", admittedOn: "2026-12-16" });
  assert.equal(h.feeFor("a", "2026-11"), 0);
  assert.equal(h.feeFor("a", "2027-01"), 31000);
});

test("overdue list shows only residents with a balance", () => {
  const h = sample();
  h.admitResident({ id: "a", name: "Ali", bedId: "R1-B1", admittedOn: "2026-12-01" });
  h.admitResident({ id: "b", name: "Bilal", bedId: "R1-B2", admittedOn: "2026-12-01" });
  h.recordPayment("a", "2026-12", 31000);
  h.recordPayment("b", "2026-12", 10000);
  const overdue = h.overdueResidents("2026-12");
  assert.equal(overdue.length, 1);
  assert.equal(overdue[0].name, "Bilal");
  assert.equal(overdue[0].balance, 21000);
});
