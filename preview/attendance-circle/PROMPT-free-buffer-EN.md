# Prompt — "Check-in / Check-out Circle" for ChamaniClinic (Angular)

> Paste this whole prompt into the coding tool and attach **both reference images**: `v2-desktop.png` and `v2-mobile.png`.

---

## Role

You are a senior Angular front-end engineer with strong UI/UX craft. Implement an **employee check-in / check-out circle** component exactly matching the attached screenshots, inside the existing Angular project, without changing any other part of the UI.

## Project facts

- Path: `D:\11-Chamani\FrontEnd\ChamaniClinic-FrontEnd`
- Angular 20.3, **standalone** components, TypeScript 5.9, **SSR enabled** (`@angular/ssr`)
- Styling: **SCSS** + Bootstrap 5.3. **Tailwind is NOT installed and must not be installed.**
- Font: `IRANSans` (declared in `src/styles.scss`). Page direction: `rtl`.
- Existing CSS variables in `:root` (`src/styles.scss`):
  `--clinic-navy:#102a43` · `--clinic-logo-navy:#040353` · `--clinic-teal:#087f75` · `--clinic-accent:#8fe3d2` · `--clinic-text:#263f56` · `--clinic-muted:#526779` · `--clinic-surface:#f5f8fa` · `--clinic-border:#dce6ec` · `--clinic-shadow`
- Existing naming convention: `src/app/components/<name>/` with `<name>.ts` / `.html` / `.scss` / `.spec.ts`, class name without suffix (e.g. `About`), `selector: 'app-about'`.

## Hard rules (do not break)

1. No new dependencies. Bootstrap + SCSS is enough.
2. Do not modify any existing component, style or page except adding one demo route (see "Integration").
3. The code must be **SSR-safe**: no `window`, no `setInterval`, no `Date.now()` during server rendering. The initial timer value must be identical on server and client so hydration does not mismatch.
4. Start the ticking `setInterval` in the browser only, inside `NgZone.runOutsideAngular`, and clear it in `ngOnDestroy`.
5. Respect `prefers-reduced-motion`.
6. Do not commit or push.

---

## 1) Files

```
src/app/components/attendance-circle/
  attendance-circle.ts
  attendance-circle.html
  attendance-circle.scss
  attendance-circle.spec.ts
src/app/pipes/persian-digits.pipe.ts     // standalone pure pipe: 0-9 -> ۰۱۲۳۴۵۶۷۸۹
```

`selector: 'app-attendance-circle'`, standalone, `ChangeDetectionStrategy.OnPush`.

### Inputs / Outputs

```ts
export type AttendanceState = 'idle' | 'working' | 'done';

@Input() size: 'sm' | 'md' | 'lg' = 'md';        // sm=132px, md=174px, lg=clamp(206px,44vw,262px)
@Input() shiftLabel = 'شیفت صبح';
@Input() shiftStart = '08:00';
@Input() shiftEnd = '16:00';
@Input() checkInAt: Date | null = null;          // when set, the component starts in 'working'
@Output() checkIn = new EventEmitter<Date>();
@Output() checkOut = new EventEmitter<{ in: Date; out: Date; minutes: number }>();
```

### Behaviour (state machine)

- `idle`: icon + **«ثبت ورود»** + second line `HH:mm · <shiftLabel>`. No timer, no zeros. Click → `checkIn.emit(new Date())`, state becomes `working`.
- `working`: small label **«مدت حضور امروز»**, timer `HH:mm:ss`, thin divider, icon + **«ثبت خروج»**. Tick once per second. Click → `checkOut.emit(...)`, state becomes `done`.
- `done`: **«ثبت شد»** + total duration (no seconds) + third line `ورود ۰۸:۰۲`. Button disabled until `checkInAt` is reset.
- Progress arc (`--p`) = percentage of the shift elapsed between `shiftStart` and `shiftEnd`, clamped 0..100. Hide the arc when no shift is defined.
- Elapsed time must be computed as `Date.now() - checkInAt` (not an incrementing counter) so it stays correct after sleep or a background tab.
- Persian digits everywhere. The timer gets `dir="ltr"` so it reads left-to-right.

### Accessibility

- The tappable element is a real `<button type="button">` with a dynamic `aria-label`: «ثبت ورود» / «ثبت خروج، مدت حضور …» / «ثبت خروج انجام شد».
- `aria-live="polite"` only on the status line, not on the whole circle, so it is not announced every second — only state changes.
- Focus ring: `outline: 3px solid rgba(8,127,117,.45); outline-offset: 4px`.

---

## 2) Visual spec

### Size
- Diameter: `lg` → `clamp(206px, 44vw, 262px)`, `md` → `174px`, `sm` → `132px`.
- Body `inset: 10px` inside the box (`sm`: 7px, `md`: 8px).
- Progress arc: `inset: 3px` (`sm`: 2px), stroke thickness 2.5px.
- Tick marks: 60 ticks, 4px long, drawn on the body edge (inside the circle).

### Colors
| Part | idle | working |
|---|---|---|
| Body | `radial-gradient(125% 125% at 32% 14%, #204d78 0%, #102a43 48%, #061320 100%)` | `radial-gradient(125% 125% at 32% 14%, #962424 0%, #5a1313 50%, #1b0606 100%)` |
| Body shadow | `inset 0 1px 0 rgba(255,255,255,.18), inset 0 -28px 48px rgba(0,0,0,.42), 0 18px 40px -18px rgba(4,3,83,.75)` | `inset 0 1px 0 rgba(255,255,255,.16), inset 0 -28px 48px rgba(0,0,0,.46), 0 18px 40px -18px rgba(127,29,29,.8)` |
| Glow | `rgba(8,127,117,.22)` | `rgba(239,68,68,.22)` |
| Ticks | `rgba(143,227,210,.30)` | `rgba(255,255,255,.20)` |
| Arc | — | `#f87171` over `rgba(255,255,255,.08)` |

### Typography
- Title («ثبت ورود»): 21px / 800 / `#fff`
- Idle second line («۰۸:۱۲ · شیفت صبح»): 11px / 500 / `#9dbdd2`
- Label («مدت حضور امروز»): 9.5px / 700 / `letter-spacing:.08em` / `#f0b4b4`
- Timer: 33px / 800 / `#fff` / `font-variant-numeric: tabular-nums; font-feature-settings:'tnum' 1`
- Divider: `1px × 40px`, `rgba(255,255,255,.25)`, 10px vertical margin
- «ثبت خروج»: 14px / 800 + 15px icon in `#fecaca`
- In `sm`: label 8.5px, timer 17px, divider 24px, action 10.5px.

### Motion
- Hover (`@media (hover: hover)` only): `scale(1.02)` · press: `scale(.975)` · `200ms ease-out`.
- Glow: `breathe` animation, 3.6s (`opacity .30 → .70`, `scale 1 → 1.05`).
- On state change: a white ring sweeps outward (`sweep`, 0.65s, scale 1 → 1.18, fades out).
- "Working" status dot in the card header: `dot` pulse, 2.2s.

### Key CSS (use this)

```scss
.ac { --size: 174px; width: var(--size); aspect-ratio: 1; position: relative; display: grid; place-items: center; }
.ac--sm { --size: 132px; }
.ac--lg { --size: clamp(206px, 44vw, 262px); }

.ac__glow { position: absolute; inset: -20px; border-radius: 50%; filter: blur(18px); pointer-events: none;
  background: radial-gradient(circle, rgba(8,127,117,.22), transparent 66%); animation: ac-breathe 3.6s ease-in-out infinite; }
.ac--working .ac__glow { background: radial-gradient(circle, rgba(239,68,68,.22), transparent 66%); }

.ac__arc { position: absolute; inset: 3px; border-radius: 50%; pointer-events: none;
  background: conic-gradient(from 0deg, #f87171 calc(var(--p, 0) * 1%), rgba(255,255,255,.08) 0);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px));
  filter: drop-shadow(0 0 6px rgba(248,113,113,.6)); }

.ac__body { position: absolute; inset: 10px; border-radius: 50%; border: 0; padding: 0; display: grid; place-items: center;
  color: #fff; cursor: pointer; transition: transform .2s ease-out;
  background: radial-gradient(125% 125% at 32% 14%, #204d78 0%, #102a43 48%, #061320 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -28px 48px rgba(0,0,0,.42), 0 18px 40px -18px rgba(4,3,83,.75); }
.ac__body::before { /* tick marks */
  content: ''; position: absolute; inset: 0; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, var(--tick) 0deg .5deg, transparent .5deg 6deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 4px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 4px)); }
.ac .ac__body { --tick: rgba(143,227,210,.30); }
.ac--working .ac__body { --tick: rgba(255,255,255,.20);
  background: radial-gradient(125% 125% at 32% 14%, #962424 0%, #5a1313 50%, #1b0606 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -28px 48px rgba(0,0,0,.46), 0 18px 40px -18px rgba(127,29,29,.8); }
@media (hover: hover) { .ac__body:hover { transform: scale(1.02); } }
.ac__body:active { transform: scale(.975); }

@keyframes ac-breathe { 0%,100% { opacity:.30; transform:scale(1); } 50% { opacity:.70; transform:scale(1.05); } }
@keyframes ac-sweep { from { opacity:.75; transform:scale(1); } to { opacity:0; transform:scale(1.18); } }
@keyframes ac-dot { 0%,100% { box-shadow: 0 0 0 0 rgba(248,113,113,.55); } 70% { box-shadow: 0 0 0 5px rgba(248,113,113,0); } }
@media (prefers-reduced-motion: reduce) { .ac__glow { animation: none; } }
```

> Note: write `mask` with the `-webkit-` prefix and without. Set `--p` via `[style.--p]` or `style.setProperty` on `.ac__arc`.

### HTML shape (reference)

```html
<div class="ac" [class.ac--lg]="size==='lg'" [class.ac--md]="size==='md'" [class.ac--sm]="size==='sm'" [class.ac--working]="state==='working'">
  <span class="ac__glow"></span>
  <span class="ac__arc" *ngIf="state==='working'" [style.--p]="shiftProgress"></span>

  <button type="button" class="ac__body" [attr.aria-label]="ariaLabel" (click)="toggle()">
    <!-- idle -->
    <span class="ac__content" *ngIf="state==='idle'">
      <svg …>…</svg>
      <span class="ac__title">ثبت ورود</span>
      <span class="ac__sub">{{ clock | persianDigits }} · {{ shiftLabel }}</span>
    </span>

    <!-- working -->
    <span class="ac__content" *ngIf="state==='working'">
      <span class="ac__label">مدت حضور امروز</span>
      <span class="ac__timer" dir="ltr">{{ elapsed | persianDigits }}</span>
      <span class="ac__divider"></span>
      <span class="ac__action"><svg …></svg> ثبت خروج</span>
    </span>

    <!-- done -->
    <span class="ac__content" *ngIf="state==='done'">…</span>
  </button>
</div>
```

All user-facing strings stay **Persian** — do not translate them to English.

---

## 3) Integration (minimal)

- Create one demo page: `src/app/pages/attendance/attendance.ts|html|scss`, standalone, showing a white card (`border:1px solid var(--clinic-border); border-radius:1.6rem; box-shadow: var(--clinic-shadow)`) with the heading «ثبت ورود و خروج» and the component inside.
- Add a **lazy-loaded** route in `src/app/app.routes.ts`: path `attendance`, `title: 'ثبت ورود و خروج | کلینیک چمانی'`.
- Touch nothing else in the project.
- For SSR, guard the demo page with `isPlatformBrowser` so the widget renders only in the browser.

## 4) Acceptance criteria (verify yourself and report)

- [ ] `npm run build:prod` passes with no errors and no new warnings.
- [ ] At 360 / 390 / 576 / 768 / 1024 / 1366 / 1920 px: no horizontal scroll, no distorted circle, no clipped text.
- [ ] The timer does not drift after switching tabs or sleeping the machine.
- [ ] `idle` shows no timer and no zero values.
- [ ] No SSR hydration mismatch (`NG0500` / hydration error).
- [ ] Focus is visible via Tab; Enter/Space activates the button.
- [ ] With `prefers-reduced-motion: reduce` no animation runs.
- [ ] All text is RTL and Persian; the timer reads left-to-right.

## 5) Expected output

1. List of files created/changed.
2. Full code of every file.
3. `npm run build:prod` output.
4. Short result of the seven-width test.
5. One line per place where you intentionally deviated from this spec, and why.
