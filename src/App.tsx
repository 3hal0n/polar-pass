import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton, SignOutButton, useThunderID } from "@thunderid/react";
import { STALLS, Booking, book, loadBookings, release, saveBookings } from "./stalls";

type Me = { sub: string; name: string; email?: string };

export default function App() {
  const { isLoading } = useThunderID();
  return (
    <main className="shell">
      <header className="top">
        <div>
          <h1>Pola Pass</h1>
          <p className="muted">Stall bookings for the Sunday village fair</p>
        </div>
        <SignedIn>
          <SignOutButton className="btn ghost">Sign out</SignOutButton>
        </SignedIn>
      </header>
      {isLoading ? <p className="muted">Checking your session…</p> : null}
      <SignedOut>
        <Landing />
      </SignedOut>
      <SignedIn>
        <Market />
      </SignedIn>
    </main>
  );
}

function Landing() {
  const taken = loadBookings();
  return (
    <section className="card">
      <h2>Book your stall before Sunday</h2>
      <p>
        Vendors sign in with ThunderID, pick a free stall and say what they will sell.
        Anyone can see the map; only signed-in vendors can book, and each vendor gets one stall.
      </p>
      <p className="muted">{STALLS.length - taken.length} of {STALLS.length} stalls free.</p>
      <SignInButton className="btn">Sign in to book</SignInButton>
    </section>
  );
}

function Market() {
  const { getDecodedIdToken } = useThunderID();
  const [me, setMe] = useState<Me | null>(null);
  const [claims, setClaims] = useState<Record<string, unknown> | null>(null);
  const [bookings, setBookings] = useState<Booking[]>(loadBookings);
  const [selected, setSelected] = useState<string | null>(null);
  const [goods, setGoods] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDecodedIdToken()
      .then((t) => {
        const c = t as Record<string, unknown>;
        setClaims(c);
        const name =
          (c.given_name as string) || (c.name as string) || (c.username as string) || (c.email as string) || "Vendor";
        setMe({ sub: String(c.sub), name, email: c.email as string | undefined });
      })
      .catch(() => setError("Could not read your ID token. Try signing in again."));
  }, [getDecodedIdToken]);

  if (!me) return <p className="muted">Loading your profile…</p>;

  const mine = bookings.find((b) => b.ownerSub === me.sub);

  const update = (next: Booking[]) => {
    setBookings(next);
    saveBookings(next);
  };

  const onBook = () => {
    if (!selected) return;
    try {
      update(book(bookings, selected, me.sub, me.name, goods.trim() || "Not specified"));
      setSelected(null);
      setGoods("");
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <section className="card">
        <h2>Hello, {me.name}</h2>
        {mine ? (
          <p>
            Your stall is <strong>{mine.stallId}</strong>, selling <em>{mine.goods}</em>.{" "}
            <button className="link" onClick={() => update(release(bookings, me.sub))}>Release it</button>
          </p>
        ) : (
          <p>Tap a free stall on the map to book it.</p>
        )}
        {error ? <p className="error">{error}</p> : null}
      </section>

      <section className="card">
        <h2>Fair ground</h2>
        {["A", "B", "C"].map((row) => (
          <div key={row} className="row">
            <span className="rowlabel">{STALLS.find((s) => s.row === row)!.kind}</span>
            <div className="stalls">
              {STALLS.filter((s) => s.row === row).map((s) => {
                const b = bookings.find((x) => x.stallId === s.id);
                const state = b ? (b.ownerSub === me.sub ? "mine" : "taken") : selected === s.id ? "picked" : "free";
                return (
                  <button
                    key={s.id}
                    className={`stall ${state}`}
                    disabled={!!b || !!mine}
                    onClick={() => setSelected(s.id)}
                    title={b ? `${b.ownerName}: ${b.goods}` : "Free"}
                  >
                    {s.label}
                    <small>{b ? (state === "mine" ? "You" : b.ownerName) : "Free"}</small>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {selected && !mine ? (
          <div className="bookform">
            <label>
              What will you sell at {selected}?
              <input value={goods} onChange={(e) => setGoods(e.target.value)} placeholder="e.g. kola kenda, lamprais, batik" />
            </label>
            <button className="btn" onClick={onBook}>Book {selected}</button>
          </div>
        ) : null}
      </section>

      <details className="card">
        <summary>What ThunderID told the app about you</summary>
        <p className="muted">These are the claims from your ID token. The app keys bookings on <code>sub</code>.</p>
        <pre>{JSON.stringify(claims, null, 2)}</pre>
      </details>
    </>
  );
}
