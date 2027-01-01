# AxleTrack — Site guide

On your first visit, the guided walkthrough introduces eight major steps. Use **Next**, **Back**, **Open view** to leave the walk-through at its current destination, or **Skip tour** and **Close**. Reopen any time with **How to use** in the page header. A single browser-local flag remembers a dismissal; disabling local storage means the prompt can return after reload. No account or telemetry is required.

## Dashboard charts

The welcome dashboard includes three live record-derived charts: rental status counts, fleet record-hold/checked-out/available groups, and recorded workshop/tire/incident costs. No chart is prefilled with invented statistics.

Use **Share ideas in Discussions** beside the welcome text to suggest practical features or improvements.

## Explore the workspace

### 1. Welcome to AxleTrack

Use the overview to see fleet records, checked-out rentals, reservations, and unresolved administrative review holds. Ten workflow cards give you direct access to the rest of the workspace.

**Try it:** Review the current metrics and open any workflow card. All records are browser-local sample data.

### 2. Build your vehicle register

Each vehicle has sample specifications, a model year, fuel category, key tag, odometer, registry status, and recorded condition.

**Try it:** Add or edit a Demo Vehicle record. Mileage cannot decrease, and linked records prevent deletion.

### 3. Find an available rental window

A seven-day calendar shows free, reserved, or unavailable vehicle windows. Pickup/return ranges are checked for collisions, with the return date excluded from the booking interval.

**Try it:** Pick a pickup date and a later return date. Choose an available vehicle to reserve.

For contributors: the model treats a reservation as **[pickup, return)**.
For example, reserve one available Demo Vehicle from May 4 to May 7.
It occupies May 4, 5 and 6. For that same vehicle in the same year:

| Requested pickup → return | Result | Why |
| --- | --- | --- |
| May 2 → May 4 | Free | Ends at pickup |
| May 7 → May 9 | Free | Starts at return |
| May 2 → May 5 | Blocked | Shares May 4 |
| May 6 → May 9 | Blocked | Shares May 6 |

Cancelling the reservation frees its window. A vehicle still checked out
on or after its expected return date blocks even later, non-overlapping
windows until the return is recorded. Run `npm test` to check both rules
with synthetic records and dates relative to today.

### 4. Manage reservations and custody

Create, edit or cancel a reservation from the rental desk. The check-out and return view records custody, mileage and condition. Record holds prevent checkout; this does not establish mechanical safety.

**Try it:** Create a reservation with a Demo Renter label. Open Check-out & returns from the navigation to explore status transitions.

### 5. Schedule weekly review records

Weekly administrative checklist entries store completed record items, review status and odometer. Due indicators and incomplete records are visible.

**Try it:** Record a sample checklist using observational administrative fields. Refer actual condition concerns to a qualified mechanic.

### 6. Maintain workshop and tire histories

Record workshop events, manually supplied date and distance targets, and sample costs. The Tire records view tracks installation dates, positions, example specs, and replaced entries.

**Try it:** Add a workshop record or open Tire records to register a sample replacement. Previous tire records remain in history.

### 7. Record incident and defect review

Open review records create an administrative hold. Closing a record confirms that review was recorded; registry availability must still be changed separately.

**Try it:** Add a sample review hold, then explore recording completed professional review. Do not use this app to diagnose or repair a vehicle.

### 8. Report and review activity

Filter cost and returned-rental mileage summaries by date; download aggregate CSV. Activity history records local changes and includes the reset control.

**Try it:** Download a non-personal cost and mileage report. Use Activity history to review what changed or restore original sample records.

## Reset and privacy

Use Reset demo in the navigation rail or Activity history to restore the initial sample records. Never enter real renter information, vehicle identifiers, key details, payment data or personal records. No real reservations, billing, repairs or vehicle safety certification are provided. Refer actual mechanical concerns or service schedules to a qualified professional.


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
