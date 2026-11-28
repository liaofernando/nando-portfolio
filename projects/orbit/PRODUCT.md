# ORBIT product and acceptance brief

## Scope

Internal SaaS operations for a fictional software company; local demo data only. Optimize for quick risk triage and safe record changes. Payments, email delivery, and external identity are excluded pending integration and approval.

## Information architecture

Overview; Customers; Workspaces; Subscriptions; Plans; Billing; Product usage; Support; Team; Notifications; Audit log; Reports; Settings. Customer, subscription, invoice, and ticket records open contextual detail dialogs. Create/edit dialogs share one form pattern; destructive transitions use confirmation.

## Roles and boundaries

Owner/Admin: all operations. Billing: account/workspace/subscription/plan/invoice changes plus usage/reports/audit/notifications/settings read. Support: customer/workspace/usage/ticket/team changes plus operational read. Viewer: read-only. The browser demo simulates these role boundaries; local storage is editable and is not login/security for production.

## Acceptance criteria

- Overview totals derive from browser-stored sample records; date and status language is explicit.
- Customer creation creates a default workspace; customer edits and suspension persist.
- Subscription creation links customer and plan; plan changes apply to that subscription; lifecycle transitions reject invalid current states.
- Invoice amount/tax/total agree; payment is labeled simulated; void records cannot be paid.
- Usage is stored and checked against plan limits; crossing 90% creates an in-app alert.
- Ticket messages, notes, assignment, status transitions, audit events persist.
- Operator role changes update the simulated permissions in this browser; Owner is protected in the demo.
- CSV exports contain actual table headers and values; browser storage keeps changes across refreshes in the same browser.
- Destructive demo reset is confirmed and restores fictional seed records.
- SVG files parse as XML; app builds; desktop/mobile CSS adapts tables and navigation.

## States and accessibility

Search result/empty, inline validation, success toast, local operation error feedback, denied role message, loading retry panel, disabled role state, confirmation, mobile sidebar, visible focus, and reduced motion. Dialogs close with Escape and restore page interaction by rerender; focus trapping is not currently implemented.
