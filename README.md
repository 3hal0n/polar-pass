# Pola Pass

Stall bookings for the Sunday village fair (*pola*), with sign-in by [ThunderID](https://github.com/thunder-id/thunderid).

At a weekly pola, stalls are usually handed out on a first-come basis at dawn. Pola Pass lets vendors book a stall the night before:

- Anyone can open the app and see how many stalls are free.
- Vendors **sign in with ThunderID** to book.
- Each vendor can hold **one stall**. The app enforces this with the `sub` claim from the vendor's ThunderID ID token, so a vendor can't grab several stalls under different names.
- Vendors can release their stall, and the map shows who is selling what.
- A "What ThunderID told the app about you" panel shows the ID-token claims the app receives.

Built with React, Vite and the official `@thunderid/react` SDK.

## Run it

You need Node.js 20 or newer.

### 1. Start ThunderID

```bash
npx thunderid
```

The server runs at `https://localhost:8090`. Open `https://localhost:8090` once in your browser and accept the self-signed certificate.

### 2. Register the app in the ThunderID Console

1. Open `https://localhost:8090/console` and sign in as `admin` with the password shown during setup.
2. Go to **Applications → Add Application**, choose **React**, and name it `Pola Pass`.
3. Pick your sign-in methods (email/password is enough; passkeys or Google also work).
4. In the configuration step, add `http://localhost:5173` to **Authorized Redirect URIs** and **CORS Allowed Origins**.
5. Copy the **Client ID** from the **General** tab.
6. Under **Users**, create one or two test vendors.

### 3. Configure and run the app

```bash
git clone https://github.com/3hal0n/polar-pass.git
cd polar-pass
cp .env.example .env      # then paste your Client ID into .env
npm install
npm run dev
```

Open http://localhost:5173, click **Sign in to book**, sign in on the ThunderID page, then pick a stall.

## How the ThunderID part works

`src/main.tsx` wraps the app in `ThunderIDProvider`:

```tsx
<ThunderIDProvider baseUrl={baseUrl} clientId={clientId} scopes={["openid", "profile", "email"]}>
  <App />
</ThunderIDProvider>
```

`src/App.tsx` uses the SDK's building blocks:

| Piece | What it does here |
|---|---|
| `<SignedOut>` / `<SignedIn>` | Show the landing page or the booking map |
| `<SignInButton>` | Sends the vendor to ThunderID's hosted sign-in (OAuth 2.1 + PKCE) |
| `<SignOutButton>` | Ends the session |
| `useThunderID().getDecodedIdToken()` | Gets the vendor's `sub`, name and email |

The booking rules are in `src/stalls.ts`, and their tests are in `test/`:

```bash
npm test
```

You can change the sign-in method in the ThunderID Console, for example by adding passkeys or Google sign-in, without changing any app code.

## Limitations

This is a demo. Bookings are kept in the browser's `localStorage`, so each browser sees its own fair ground. A real deployment would store bookings in a small API that checks the ThunderID access token.

## License

Apache-2.0
