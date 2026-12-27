(function () {
  'use strict';
  const steps = [
  [
    "Welcome to AxleTrack",
    "#overview",
    "Use the overview to see fleet records, checked-out rentals, reservations, and unresolved administrative review holds. Ten workflow cards give you direct access to the rest of the workspace.",
    "Review the current metrics and open any workflow card. All records are browser-local sample data."
  ],
  [
    "Build your vehicle register",
    "#fleet",
    "Each vehicle has sample specifications, a model year, fuel category, key tag, odometer, registry status, and recorded condition.",
    "Add or edit a Demo Vehicle record. Mileage cannot decrease, and linked records prevent deletion."
  ],
  [
    "Find an available rental window",
    "#availability",
    "A seven-day calendar shows free, reserved, or unavailable vehicle windows. Pickup/return ranges are checked for collisions, with the return date excluded from the booking interval.",
    "Pick a pickup date and a later return date. Choose an available vehicle to reserve."
  ],
  [
    "Manage reservations and custody",
    "#rentals",
    "Create, edit or cancel a reservation from the rental desk. The check-out and return view records custody, mileage and condition. Record holds prevent checkout; this does not establish mechanical safety.",
    "Create a reservation with a Demo Renter label. Open Check-out & returns from the navigation to explore status transitions."
  ],
  [
    "Schedule weekly review records",
    "#inspections",
    "Weekly administrative checklist entries store completed record items, review status and odometer. Due indicators and incomplete records are visible.",
    "Record a sample checklist using observational administrative fields. Refer actual condition concerns to a qualified mechanic."
  ],
  [
    "Maintain workshop and tire histories",
    "#maintenance",
    "Record workshop events, manually supplied date and distance targets, and sample costs. The Tire records view tracks installation dates, positions, example specs, and replaced entries.",
    "Add a workshop record or open Tire records to register a sample replacement. Previous tire records remain in history."
  ],
  [
    "Record incident and defect review",
    "#defects",
    "Open review records create an administrative hold. Closing a record confirms that review was recorded; registry availability must still be changed separately.",
    "Add a sample review hold, then explore recording completed professional review. Do not use this app to diagnose or repair a vehicle."
  ],
  [
    "Report and review activity",
    "#reports",
    "Filter cost and returned-rental mileage summaries by date; download aggregate CSV. Activity history records local changes and includes the reset control.",
    "Download a non-personal cost and mileage report. Use Activity history to review what changed or restore original sample records."
  ]
];
  const key = 'axletrack-guide-v1';
  const $ = id => document.getElementById(id);
  let index = 0;
  let opener = null;
  let navigating = false;
  const dialog = $('welcome-guide');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  function remember() { try { window.localStorage.setItem(key, 'seen'); } catch (_) {} }
  function seen() { try { return window.localStorage.getItem(key) === 'seen'; } catch (_) { return false; } }
  function showStep(navigate = true) {
    const [title, target, description, tip] = steps[index];
    $('guide-title').textContent = title;
    $('guide-description').textContent = description;
    $('guide-tip').textContent = tip;
    $('guide-progress').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    $('guide-bar').style.width = ((index + 1) / steps.length * 100) + '%';
    $('guide-back').disabled = index === 0;
    $('guide-next').textContent = index === steps.length - 1 ? 'Finish' : 'Next';
    // Navigate only to fixed, known views, never to user-controlled URLs.
    if (navigate && location.hash !== target) location.hash = target;
  }
  function open() {
    if (dialog.open) return;
    opener = document.activeElement === document.body ? null : document.activeElement;
    navigating = false;
    index = 0;
    showStep(false);
    dialog.showModal();
    $('guide-next').focus();
  }
  function dismiss(explore = false) {
    navigating = explore;
    if (explore && location.hash !== steps[index][1]) location.hash = steps[index][1];
    remember();
    if (dialog.open) dialog.close();
  }
  $('open-guide').addEventListener('click', open);
  $('guide-close').addEventListener('click', () => dismiss());
  $('guide-skip').addEventListener('click', () => dismiss());
  $('guide-explore').addEventListener('click', () => dismiss(true));
  $('guide-back').addEventListener('click', () => { if (index > 0) { index--; showStep(); } });
  $('guide-next').addEventListener('click', () => { if (index === steps.length - 1) dismiss(true); else { index++; showStep(); } });
  dialog.addEventListener('cancel', () => remember());
  dialog.addEventListener('close', () => {
    remember();
    if (navigating) {
      const heading = document.querySelector('main h1') || document.getElementById('main');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
    } else if (opener && typeof opener.focus === 'function') {
      opener.focus();
    } else {
      $('open-guide').focus();
    }
  });
  function initialize() {
    // First-time deep links still receive the guide; opening it does not move the current view.
    if (!seen() && !document.body?.hasAttribute?.('data-workspace-locked')) open();
    window.addEventListener?.('workspace:entered',()=>{if(!seen())open();});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once:true});
  else initialize();
})();
