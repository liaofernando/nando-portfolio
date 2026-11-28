# LumaBook product and design specification

## Product promise and scope

LumaBook is an appointment workspace for an independent premium wellness studio. Owners manage services, practitioners, customers, appointments and availability; customers book from a mobile-first public page. Both surfaces use the same server-owned records.

**Primary users:** studio owner (full access), receptionist/staff (operational bookings and customer lookup), and customers (public booking only). The initial seeded business is Aster House Wellness in Jakarta, using `Asia/Jakarta` and IDR.

**MVP:** overview and date range, day/week/month calendar, searchable/filterable bookings with status transitions, service/staff/customer CRUD, staff working schedules and time off, business hours and booking rules, generated availability, public service-to-confirmed-booking flow, analytics/CSV export, server sessions and role checks, local JSON persistence and reset. Payment and message integrations are simulated or absent.

**Later:** hosted multi-tenant deployment, account invitation and password recovery, real email/SMS, payment/deposit provider, external calendar sync, audit retention policies and advanced recurring schedules.

## Information architecture and screen inventory

- **Admin shell:** Overview; Calendar; Bookings; Services; Team; Customers; Availability; Reports; Settings. Owner sees all. Staff sees operational pages and cannot change business settings or delete core records.
- **Overview:** date range, bookings/revenue/average value/status indicators, trend, popular services/staff and upcoming appointments.
- **Calendar:** day/week/month, date navigation, staff filter, create/edit/reschedule/cancel detail dialog; on mobile becomes a chronological agenda.
- **Bookings:** search, status/service/staff/date filters, sorting, pagination, create/edit/status/detail flows.
- **Services / Team / Customers:** searchable lists, create/edit dialogs, validation, active-state management, assignment/schedule/history detail.
- **Availability:** business hours, staff weekly hours, breaks/time off, advance notice/horizon and cancellation terms; preview generated slots.
- **Reports:** real-record booking/revenue trends, service/staff breakdown, statuses, CSV download.
- **Settings:** business identity/contact, currency/timezone and booking policy; demo reset with explicit confirmation.
- **Public booking:** business profile → service → staff or Any → date → available slot → customer details/review → confirmation/reference. Back navigation retains choices; stale slots return to slot selection.
- **Access:** signed-out login; owner and staff seeded demos; server-validated session cookie; public booking routes do not expose admin mutations.

## Core data and rules

Entities: business settings; staff; service; staff-service assignment (represented by IDs); weekly staff hours and breaks; time-off ranges; customers; bookings; booking status history. A booking stores service/staff/customer IDs, ISO start/end, price and duration snapshots, status, notes and reference. JSON is the local persistence format. All mutations validate on the server and writes are serialized; booking creation rechecks availability inside that write queue. Overlap checks include service buffer. Slots derive from business hours, assigned active staff hours, breaks/time off, lead time, horizon, service duration/buffer and non-cancelled bookings.

## Design system

- **Visual:** calm editorial wellness brand, premium iOS-inspired glass accents reserved for navigation, summary cards and floating overlays; solid readable surfaces for forms and dense records.
- **Palette:** ink `#21312D`, deep forest `#254E43`, sage `#8DA99A`, warm paper `#F5F3EE`, white `#FFFFFF`, pale mint `#E7F0EA`, amber `#C1853B`, rose `#AF625D`. Status also uses text and icons, not color alone.
- **Type:** system sans for interface; refined serif display headings. Base 14–16px, compact data 12–14px, headings 24–34px.
- **Spacing/grid:** 4px base; 8/12/16/24/32/48px rhythm; 12-column desktop content with 24px gutters and 1200px max; tablet 8 columns; mobile single-column with 16px margins.
- **Shape/depth:** 12px controls, 18–22px cards, 1px translucent borders, restrained shadows and 12–18px blur only behind glass layers. Focus ring 3px high-contrast sage/forest.
- **Breakpoints:** mobile <640px, tablet 640–1023px, desktop ≥1024px. Sidebar collapses to bottom/mobile menu; tables become stacked rows; calendar becomes agenda.
- **Components/states:** semantic buttons, labeled fields, accessible dialogs, table/list rows, chips, date controls, nav, toasts and skeleton/empty/error patterns. Hover/pressed/focus/disabled/loading/success/error states; reduced-motion support.

## Acceptance criteria

1. Customer can book a genuinely available slot; confirmation includes a reference and appears in admin records.
2. Server rejects overlapping/concurrent bookings, ineligible staff, unavailable time, and invalid customer/service inputs.
3. Admin can confirm, complete, reschedule, cancel and mark no-show; cancellation frees the slot and history is recorded.
4. Service duration, staff schedule and time off affect slots.
5. Services, staff, customers, settings and bookings persist after refresh and server restart.
6. Search, filters, calendar navigation, reports and CSV export derive from persisted records.
7. Staff cannot perform owner-only operations; public users cannot call admin operations.
8. Forms expose validation and useful errors; mobile booking and admin navigation remain usable; keyboard focus and labels are present.

## Architecture and material assumptions

React + TypeScript + Vite frontend, dependency-light Node HTTP API, JSON file database with atomic replacement, HttpOnly same-site session cookie, and role checks on every admin mutation. This keeps setup local and free while enforcing booking conflicts centrally. JSON storage is appropriate for a single-process portfolio demo; it is not a multi-instance production database. Seeded demo credentials are documented and are not real user accounts. No Figma project is claimed; this document is the equivalent design specification.
