# ORBIT editable SVG design handoff

These files are editable vector artwork (text, paths, shapes, and named groups), not a native `.fig` file. Figma auto-layout, component instances, and prototype links do not survive SVG import. Import each SVG as a separate page/frame, then convert repeated visual elements to native Figma components if needed.

## Product and interaction brief

ORBIT serves internal SaaS operations teams. Owners/Admins manage every domain; Billing manages plans, subscriptions and invoices; Support manages customers, usage and tickets; Viewers can inspect data and export reports. This local demo has a disclosed operator selector rather than external authentication. Server routes enforce domain permissions. Billing and invitations are simulated; no external payments, messages, or emails occur.

Primary journeys: review operational health → drill into customer/subscription; create customer/workspace → assign plan; update subscription → verify entitlements; issue invoice → mark paid/void; record usage → see threshold; create/assign/respond/close ticket; change operator role → verify denied actions; review alerts/audit; export filtered report; edit settings/reset seed.

Navigation: Overview; Customers (directory/detail); Workspaces; Subscriptions (list/detail); Plans; Billing (invoices/detail); Usage; Support (tickets/detail); Team; Notifications; Audit log; Reports; Settings.

Data relationships: Customer 1—many Workspaces and Subscriptions; Subscription references Plan and Customer, with derived entitlements; Invoice references Customer and optional Subscription; UsageRecord references Workspace and Customer; Ticket references Customer and optional Workspace, with persistent messages; Operator owns AuditEvents; Notification records target/seen state. SQLite is the local persistent store.

Common states across routes: loading skeleton, no records with create action, validation with inline errors, success toast, recoverable storage error/retry, denied-access explanation, confirmation dialog for destructive actions. Search, filter, sort and pagination are keyboard-operable. Tables become labeled stacked rows below 760px. Dialogs trap focus, escape closes, and focus returns to trigger.

## Tokens

- Canvas `#F5F7FA`; surface `#FFFFFF`; glass navigation `rgba(255,255,255,.82)`; elevated `#FFFFFF`.
- Ink `#17212F`; secondary `#667085`; subtle `#98A2B3`; border `#E6EAF0`.
- Accent indigo `#5146E5`; accent wash `#F0EFFF`; success `#17865B`; warning `#B7791F`; danger `#C34444`; info `#2874B8`.
- Font: Inter, ui-sans-serif, system fallback. Display 28/34 650; section 17/24 620; body 13/20 450; metadata 11/16 500.
- 4px base spacing; page gutter 32 desktop / 22 tablet / 16 mobile. Content max 1500px.
- Radius 8 controls, 12 cards, 16 dialogs. Borders 1px. Shadow `0 8px 24px rgba(23,33,47,.06)`.
- Breakpoints: desktop ≥1200; tablet 760–1199; mobile <760. Reduced motion disables transitions.

## Import order and screens

| File | Frames / represented screens | Viewport |
|---|---|---|
| 00-design-system.svg | tokens, type, controls, table, chart, badges, navigation, dialog, state samples | 1440×1000 |
| 01-shell-overview.svg | responsive app shell, overview, revenue chart, alerts/activity, tablet/mobile variants | 1440×1000; 900×1000; 390×844 |
| 02-customers-workspaces.svg | customer directory/detail, create/edit form, workspace list/detail, empty/denied | 1440×1000; 390×844 |
| 03-subscriptions-plans.svg | subscriptions list/detail, plan comparison/editor, pause/cancel confirmation, validation | 1440×1000; 390×844 |
| 04-billing-usage.svg | invoice list/detail, simulated payment state, usage overview, threshold/over-limit | 1440×1000; 390×844 |
| 05-support-team.svg | ticket list/detail/reply/note, team roles, denied state | 1440×1000; 390×844 |
| 06-ops-reports-settings.svg | notification filters, audit log, reports/export, settings/integrations/reset confirm | 1440×1000; 390×844 |
| 07-interaction-states.svg | focus/hover/disabled, menu/filter, form errors, loading/empty/error/success, confirmation | 1440×1000; 390×844 |

Layer groups use descriptive IDs (`nav-sidebar`, `page-overview`, `card-mrr`, `dialog-confirm`, etc.). Text remains text; repeated components use consistent named groups. Each SVG includes desktop composition and mobile/tablet specimens where indicated.
