export type Stall = { id: string; row: string; label: string; kind: string };
export type Booking = { stallId: string; ownerSub: string; ownerName: string; goods: string; at: string };

// A small fair ground: three rows of stalls.
export const STALLS: Stall[] = [
  ...["A1", "A2", "A3", "A4"].map((id) => ({ id, row: "A", label: id, kind: "Vegetables & fruit" })),
  ...["B1", "B2", "B3", "B4"].map((id) => ({ id, row: "B", label: id, kind: "Cooked food" })),
  ...["C1", "C2", "C3", "C4"].map((id) => ({ id, row: "C", label: id, kind: "Crafts & clothes" })),
];

const KEY = "pola-pass:bookings";

export function loadBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Booking[];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: Booking[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(bookings));
  } catch {
    /* storage unavailable: keep in memory only */
  }
}

// One stall per vendor: the ThunderID subject (sub) is the vendor's identity.
export function book(bookings: Booking[], stallId: string, ownerSub: string, ownerName: string, goods: string): Booking[] {
  if (bookings.some((b) => b.stallId === stallId)) throw new Error("That stall is already taken.");
  if (bookings.some((b) => b.ownerSub === ownerSub)) throw new Error("You already have a stall. Release it first.");
  return [...bookings, { stallId, ownerSub, ownerName, goods, at: new Date().toISOString() }];
}

export function release(bookings: Booking[], ownerSub: string): Booking[] {
  return bookings.filter((b) => b.ownerSub !== ownerSub);
}
