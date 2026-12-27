// The walkthrough never clicks controls or submits forms.
function guidedSpotlight(doc, win) {
  const arrow=doc.createElement('span');arrow.className='apple-guide-arrow';arrow.textContent='↓';arrow.hidden=true;arrow.setAttribute('aria-hidden','true');doc.body.append(arrow);
  let target=null;
  function clear(){target?.classList.remove('apple-guide-target');target=null;arrow.hidden=true;}
  function position(){if(!target?.isConnected||!target.getBoundingClientRect)return;const r=target.getBoundingClientRect(),h=win.innerHeight||800,w=win.innerWidth||360;const shown=r.width>0&&r.height>0&&r.bottom>0&&r.top<h;arrow.hidden=!shown;if(shown){arrow.style.left=Math.max(12,Math.min(w-36,r.left+r.width/2-15))+'px';arrow.style.top=Math.max(8,r.top-38)+'px';}}
  function show(selector,scroll=true){clear();target=doc.querySelector(selector);if(!target)return;target.classList.add('apple-guide-target');if(scroll)target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});position();}
  win.addEventListener('scroll',position,{passive:true,capture:true});win.addEventListener('resize',position);return{show,clear,focus(){target?.focus?.({preventScroll:true});position();}};
}

(function () {
  'use strict';
  const steps = [
  [
    "Welcome to AxleTrack",
    "#overview",
    "Use the overview to see fleet records, checked-out rentals, reservations, and unresolved administrative review holds. Ten workflow cards give you direct access to the rest of the workspace.",
    "Click New reservation to open the sample rental editor. Do not enter real information.",
    "#content [data-action=\"newRental\"]"
  ],
  [
    "Build your vehicle register",
    "#fleet",
    "Each vehicle has sample specifications, a model year, fuel category, key tag, odometer, registry status, and recorded condition.",
    "Click Add vehicle to open a sample vehicle editor; no data is submitted by the tour.",
    "#content [data-action=\"newVehicle\"]"
  ],
  [
    "Find an available rental window",
    "#availability",
    "A seven-day calendar shows free, reserved, or unavailable vehicle windows. Pickup/return ranges are checked for collisions, with the return date excluded from the booking interval.",
    "Click Pickup to choose a date and review availability.",
    "#content #date"
  ],
  [
    "Manage reservations and custody",
    "#rentals",
    "Create, edit or cancel a reservation from the rental desk. The check-out and return view records custody, mileage and condition. Record holds prevent checkout; this does not establish mechanical safety.",
    "Click New reservation to open the sample booking editor.",
    "#content [data-action=\"newRental\"]"
  ],
  [
    "Schedule weekly review records",
    "#inspections",
    "Weekly administrative checklist entries store completed record items, review status and odometer. Due indicators and incomplete records are visible.",
    "Click Record checklist to enter sample administrative observations only.",
    "#content [data-action=\"newInspection\"]"
  ],
  [
    "Maintain workshop and tire histories",
    "#maintenance",
    "Record workshop events, manually supplied date and distance targets, and sample costs. The Tire records view tracks installation dates, positions, example specs, and replaced entries.",
    "Click Record service to open a sample maintenance record.",
    "#content [data-action=\"newService\"]"
  ],
  [
    "Record incident and defect review",
    "#defects",
    "Open review records create an administrative hold. Closing a record confirms that review was recorded; registry availability must still be changed separately.",
    "Click Add review hold to open a sample incident administrative form.",
    "#content [data-action=\"newDefect\"]"
  ],
  [
    "Report and review activity",
    "#reports",
    "Filter cost and returned-rental mileage summaries by date; download aggregate CSV. Activity history records local changes and includes the reset control.",
    "Click Download CSV to export the current sample report.",
    "#content [data-action=\"export\"]"
  ]
];
  const key = 'axletrack-guide-v1';
  const $ = id => document.getElementById(id);
  let index = 0;
  let opener = null;
  let navigating = false;
  const dialog = $('welcome-guide');
  if (!dialog || typeof dialog.show !== 'function') return;
  const spotlight=guidedSpotlight(document,window);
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
    const selected=index;setTimeout(()=>{if(dialog.open&&selected===index)spotlight.show(steps[index][4],true)},100);
  }
  function open() {
    if (dialog.open) return;
    opener = document.activeElement === document.body ? null : document.activeElement;
    navigating = false;
    index = 0;
    dialog.show();
    showStep(true);
    $('guide-next').focus();
  }
  function dismiss(explore = false) {
    navigating = explore;
    if (explore && location.hash !== steps[index][1]) location.hash = steps[index][1];
    remember();spotlight.clear();
    if (dialog.open) dialog.close();
  }
  $('open-guide').addEventListener('click', open);
  $('guide-close').addEventListener('click', () => dismiss());
  $('guide-skip').addEventListener('click', () => dismiss());
  $('guide-explore').textContent='Focus highlighted control';
  $('guide-explore').addEventListener('click', () => spotlight.focus());
  $('guide-back').addEventListener('click', () => { if (index > 0) { index--; showStep(); } });
  $('guide-next').addEventListener('click', () => { if (index === steps.length - 1) dismiss(true); else { index++; showStep(); } });
  dialog.addEventListener('cancel', () => {remember();spotlight.clear()});
  dialog.addEventListener('keydown', e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}});
  dialog.addEventListener('close', () => {
    remember();spotlight.clear();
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
