<p align="center"><img src="logo.svg" alt="AxleTrack — Car rental administration" width="370"></p>

# AxleTrack — Car Rental Management System

A responsive, open-source **sample fleet administration demo** designed for GitHub Pages. It is a static HTML/CSS/JavaScript application with local browser storage and no runtime dependencies.

> **Educational prototype only.** Never enter real customers, vehicle registration details, VINs, payment information or other personal data. This application does not create real rentals, recommend mechanical repairs, certify roadworthiness, process payments, or assess vehicle safety. Refer real defects and maintenance schedules to qualified professionals.

## Ten core workflows

| Workflow | What is implemented |
| --- | --- |
| Fleet registry | Create, edit, remove unreferenced synthetic entries; record class, model year, fuel, monotonic odometer, unique sample key tags, condition and availability |
| Availability | Seven-day calendar with sample reserved/checked-out windows and selectable date-range search |
| Reservations | Create or edit future bookings, prevent overlapping active windows, cancel reservations; sample renter labels only |
| Check-out and return | Validate date window, existing custody, administrative holds and mileage; record return condition, open a review hold when needed |
| Weekly checklist | Track sample administrative checklist items, completeness, mileage, last review, seven-day record due indicator and review history |
| Preventive records | Record workshop visits, sample costs, externally supplied target dates/mileage and due indicators |
| Tire records | Track sample position and spec labels, installation dates and mileage; replace current entries and retain prior installation history |
| Incidents and defects | Record categorized administrative holds/costs and professional review completion; closing a hold does not automatically restore availability |
| Reports | Filter returned rentals and recorded distance by date, summarize workshop/tire/incident costs in INR; downloadable CSV uses integer paise (100 paise = ₹1). Underlying legacy model field names ending in `Cents` retain integer paise values for compatibility |
| Activity history | Review recent local change records and reset all synthetic data |

The calendar uses half-open date intervals: pickup date inclusive and expected return date exclusive. Actual checkout requires that any prior checkout has returned and no record hold is present. An overdue checked-out record blocks further availability. This demonstration is **not** a safety system and dates/mileage targets are illustrative user-entered records, not prescribed maintenance intervals.


## Welcome dashboard

The welcome dashboard includes three live record-derived charts: rental status counts, fleet record-hold/checked-out/available groups, and recorded workshop/tire/incident costs. No chart is prefilled with invented statistics.

The dashboard also provides an original vector illustration and a direct link to Discussions for feedback.

## Walkthrough and feature guide

A first-visit product walkthrough explains key workflows and links directly to each view. Skip or finish it whenever you like, or reopen it via **How to use** in the page header. See the [step-by-step site guide](GUIDE.md) for the exact records and actions to explore.

## Start locally

Serve the repository over HTTP:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a modern browser. ES modules may not work by opening the file directly.

Run model and application-entry tests with Node.js 20+:

```sh
npm test
```

## Deploy to GitHub Pages

1. Fork or create the public repository and place these files in the root of the `main` branch.
2. Select **Settings → Pages → Deploy from a branch → main → /(root)**, then save.
3. Wait for GitHub to publish the URL shown in Pages settings.

All asset paths are relative, routing uses fragments, and `.nojekyll` is included.

## Design and limitations

```mermaid
flowchart LR
  A[Static dashboard and native dialogs] --> B[Validation and record transitions]
  B --> C[Local synthetic state]
  C --> A
  D[Seed and reset] --> C
  C --> E[CSV summary]
```

- `model.js`: synthetic records, booking constraints, administrative hold rules and report generation.
- `app.js`: navigation, dialog forms, filters, table rendering, activity notices and local CSV download.
- `index.html`, `styles.css`, `mark.svg`, `logo.svg`: accessible-by-design responsive interface and original vector branding.
- `tests.test.js`: domain operations, validation, persistence, export and minimal DOM entry smoke tests.

No server, accounts, shared state, secure storage, real-time reservations or production audit log. LocalStorage is not encrypted and resets are destructive to the demo. If browser storage is unavailable, changes last until reload. Tire sample specification labels are not real fitment recommendations. Review records and due indicators are administrative bookkeeping, not a determination that a vehicle is safe or unsafe. The app does not supply repair instructions, actual pricing, legal rental contracts, or operating advice.

## Contributing

Share feedback and feature ideas in [Discussions](https://github.com/Vikram-Pagadala/car-rental-management-system/discussions). Report genuine reproducible defects in [Issues](https://github.com/Vikram-Pagadala/car-rental-management-system/issues) using sample inputs only.

Fork the repository and submit focused improvements. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Licensed under [MIT](LICENSE).


## Workspace access and appointments

The home page uses a shared public sample account: `admin@axletrack.com` / `Admin#9999`. This is a browser-local interface, **not authentication**. No sensitive or personal information should be entered. Open the workspace to see responsive dashboards, workflow shortcuts and the appointment calendar. Choose a service, location, future date and time; duplicate scheduled slots at the same location are rejected. The map illustrates sample zones and selecting a zone fills the appointment location. Complete eligible appointments or cancel pending ones. Records remain in local browser storage; no provider is contacted. Sign out returns to the home page; Reset restores the sample records and calendar. Maps are schematic, not navigable addresses.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.

### Reports & exports
Open **Reports & exports** (or the existing Reports section), select the relevant register and filter by its stored date or month where available. Download CSV or choose **Print / Save as PDF** to open the native browser print dialog. Report totals use the matching local sample records; INR amounts preserve their original units. Export files do not include login details. Avoid using real personal information in this sample workspace.
