# Tulia luggage prototype

Customer and handler apps for luggage pickup, storage, transport and delivery in Nairobi. Frontend only: React, JavaScript, Tailwind CSS, Lucide. No backend, API, payment or GPS service. Photos, fonts and the map are bundled, so it runs offline.

## Run

Needs Node 18 or newer.

    npm install
    npm run dev

`npm run build` writes a static site to `dist/`. On a phone-sized screen you get the app with a small DEMO tab on the right edge. On a wide screen you get the presenter view with both apps side by side.

## Demo values

| What | Value |
|---|---|
| Sign-in and delivery code | 4829 |
| Promo code | KARIBU10 |
| Card that works | 4242 4242 4242 4242 |
| Card that fails | 4000 0000 0000 0002 |
| Handler badge and PIN | TLH-0142, 2468 (filled in) |

To simulate a security exception, tap Scan ID and seal in a handover, then choose Wrong number or Damaged seal.

## Where things live

- `src/data/config.js`: prices, services, time slots, stages. All are demo assumptions.
- `src/data/seed.js`, `src/data/places.js`: dummy people, bookings, vaults and Nairobi locations.
- `src/store.jsx`: the shared state and every action both apps use.
- `src/lib/geo.js`, `src/ui/CityMap.jsx`: the map, road routing and turn directions.
- `src/customer`, `src/handler`: screens. `src/Stage.jsx`: presenter view and role switch.
- `canvas/`: bundles the same source for the Claude Design canvas.

State is kept in sessionStorage for the open tab. "Reset the demo" restores the starting data.
