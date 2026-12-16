/**
 * HostelLite — core logic for a small hostel.
 * Rooms, beds, residents, pro-rated monthly fees, overdue tracking.
 * No dependencies, no database: plain data in, plain data out.
 */

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export class Hostel {
  constructor(name) {
    this.name = name;
    this.rooms = new Map();
    this.bedRoom = new Map();
    this.residents = new Map();
    this.payments = new Map();
  }

  addRoom({ id, beds, monthlyFee }) {
    if (this.rooms.has(id)) throw new Error(`Room ${id} already exists`);
    if (!Array.isArray(beds) || beds.length === 0) {
      throw new Error("A room needs at least one bed");
    }
    for (const bedId of beds) {
      if (this.bedRoom.has(bedId)) throw new Error(`Bed ${bedId} already exists`);
    }
    this.rooms.set(id, { id, beds: [...beds], monthlyFee });
    for (const bedId of beds) this.bedRoom.set(bedId, id);
    return this;
  }

  admitResident({ id, name, bedId, admittedOn }) {
    if (this.residents.has(id)) throw new Error(`Resident ${id} already exists`);
    if (!this.bedRoom.has(bedId)) throw new Error(`Unknown bed ${bedId}`);
    for (const r of this.residents.values()) {
      if (r.bedId === bedId && !r.leftOn) {
        throw new Error(`Bed ${bedId} is already occupied by ${r.name}`);
      }
    }
    const resident = { id, name, bedId, admittedOn, leftOn: null };
    this.residents.set(id, resident);
    return resident;
  }

  vacateResident(id, leftOn) {
    const resident = this.residents.get(id);
    if (!resident) throw new Error(`Unknown resident ${id}`);
    resident.leftOn = leftOn;
    return resident;
  }

  occupancy() {
    const totalBeds = this.bedRoom.size;
    let occupied = 0;
    for (const r of this.residents.values()) if (!r.leftOn) occupied += 1;
    return { totalBeds, occupied, free: totalBeds - occupied };
  }

  feeFor(residentId, month) {
    const resident = this.residents.get(residentId);
    if (!resident) throw new Error(`Unknown resident ${residentId}`);
    const room = this.rooms.get(this.bedRoom.get(resident.bedId));
    const [year, mon] = month.split("-").map(Number);
    const totalDays = daysInMonth(year, mon);
    const monthStart = `${month}-01`;
    const monthEnd = `${month}-${String(totalDays).padStart(2, "0")}`;
    const from = resident.admittedOn > monthStart ? resident.admittedOn : monthStart;
    const to = resident.leftOn && resident.leftOn < monthEnd ? resident.leftOn : monthEnd;
    if (from > to) return 0;
    const livedDays = Number(to.slice(8, 10)) - Number(from.slice(8, 10)) + 1;
    return Math.round((room.monthlyFee * livedDays) / totalDays);
  }

  recordPayment(residentId, month, amount) {
    const key = `${residentId}:${month}`;
    this.payments.set(key, (this.payments.get(key) ?? 0) + amount);
    return this.payments.get(key);
  }

  overdueResidents(month) {
    const overdue = [];
    for (const r of this.residents.values()) {
      const owed = this.feeFor(r.id, month);
      const paid = this.payments.get(`${r.id}:${month}`) ?? 0;
      if (owed > paid) {
        overdue.push({ id: r.id, name: r.name, bedId: r.bedId, owed, paid, balance: owed - paid });
      }
    }
    return overdue.sort((a, b) => b.balance - a.balance);
  }
}
