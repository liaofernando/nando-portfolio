# LumaBook

LumaBook is a local-first booking and reservation workspace for a premium appointment-based wellness studio. Aster House Wellness is the seeded demo business. Owners and front desk staff manage bookings in the admin workspace; guests book from a separate mobile-first public page. Both experiences read and write the same browser-local records.

The visual direction is documented in [the product and design specification](docs/LUMABOOK-PRODUCT-DESIGN-SPEC.md). No Figma file was created.

## Static portfolio demo

This app is compiled into the portfolio’s static `/projects/lumabook/` route. The booking view uses `#/book`, so it works on static hosting without server rewrites. The seed records and each visitor’s edits are saved in that visitor’s browser with `localStorage`. Demo sign-in is only a local UI simulation; it is not authentication.

Demo accounts: `owner@asterhouse.demo` / `aster-owner-2026`, and `staff@asterhouse.demo` / `aster-frontdesk-2026`. These are public demo credentials and provide no real security. Use fictional contact details only. Bookings do not reach the studio; email, SMS, and payment are not connected. Clearing browser storage restores the original sample data.

## Product workflows

The demo includes guest booking, confirmation, booking status updates, schedule management, service and practitioner edits, customer records, reports, and settings. Slot availability is calculated in the browser from the sample studio hours, staff schedules, time off, closures, and bookings.

## Architecture and demo boundaries

- **Client:** React, TypeScript, Vite, Recharts and Lucide icons.
- **Demo state:** seeded JSON plus local browser logic. `localStorage` keeps a private copy for the current browser; no API server or database is used.
- **Simulated access:** the prefilled owner/front-desk sign-in only switches the demo UI. It is not authentication and does not protect data.
- **Integrations:** bookings do not reach the studio. Email, SMS, payment, and external calendar connections are not active. Use fictional contact details only. Browser storage is not secure and can be cleared at any time.
- **Persistence:** edits persist in the same browser until site storage is cleared. They do not sync to studio staff, other visitors, or other devices.

## Verification

The existing production build is the relevant check for the static demo. The prior Playwright suite exercised server-backed behavior and is no longer part of this static version.

## Portfolio case study screens

Recommended captures: Overview with current metrics, weekly Calendar, booking detail/history, service and practitioner management dialogs, public service and slot selection on mobile, and the final booking confirmation. Present LumaBook as a single-business browser-only portfolio demo with simulated notification/payment integrations, not as a hosted SaaS.
