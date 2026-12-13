# پرامپت پیاده‌سازی «دایرهٔ ثبت ورود و خروج» در پروژهٔ ChamaniClinic

> این متن را کامل به‌عنوان prompt به ابزار کدنویس بدهید و **دو تصویر** `v2-desktop.png` و `v2-mobile.png` را هم همراه آن پیوست کنید.

---

## نقش

تو یک مهندس ارشد فرانت‌اند Angular با تخصص UI/UX هستی. باید یک کامپوننت «دایرهٔ ثبت ورود و خروج کارمند» را دقیقاً مطابق تصاویر پیوست در پروژهٔ Angular زیر پیاده‌سازی کنی، بدون تغییر دادن بقیهٔ رابط کاربری.

## مشخصات پروژه

- مسیر: `D:\11-Chamani\FrontEnd\ChamaniClinic-FrontEnd`
- Angular 20.3 · کامپوننت‌های **standalone** · TypeScript 5.9 · **SSR فعال** (`@angular/ssr`)
- استایل: **SCSS** + Bootstrap 5.3. **Tailwind نصب نیست و نباید نصب شود.**
- فونت: `IRANSans` (در `src/styles.scss` تعریف شده) · جهت صفحه: `rtl`
- متغیرهای رنگ موجود در `:root` (`src/styles.scss`):
  `--clinic-navy:#102a43` · `--clinic-logo-navy:#040353` · `--clinic-teal:#087f75` · `--clinic-accent:#8fe3d2` · `--clinic-text:#263f56` · `--clinic-muted:#526779` · `--clinic-surface:#f5f8fa` · `--clinic-border:#dce6ec`
- الگوی نام‌گذاری موجود: پوشهٔ `src/app/components/<name>/` با فایل‌های `<name>.ts` / `.html` / `.scss` / `.spec.ts`، کلاس بدون پسوند (مثل `About`)، `selector: 'app-about'`.

## قواعد سخت (نقض نکن)

1. هیچ پکیج جدیدی نصب نکن. Bootstrap و SCSS فعلی کافی است.
2. هیچ فایل، استایل یا کامپوننت موجودی را تغییر نده مگر برای اضافه‌کردن route دمو (بند «یکپارچه‌سازی»).
3. کد باید **SSR-safe** باشد: در سرور نه `window`، نه `setInterval` و نه `Date.now` در فاز رندر استفاده نکن. مقدار اولیهٔ تایمر باید ثابت و سمت سرور/کلاینت یکسان باشد تا هیدریشن خطا ندهد.
4. تایمر با `setInterval` فقط در مرورگر و داخل `ngOnDestroy` پاک شود. از `NgZone.runOutsideAngular` برای tick استفاده کن.
5. `prefers-reduced-motion` را رعایت کن.
6. commit/push نکن.

---

## ۱) ساختار فایل‌ها

```
src/app/components/attendance-circle/
  attendance-circle.ts
  attendance-circle.html
  attendance-circle.scss
  attendance-circle.spec.ts
src/app/pipes/persian-digits.pipe.ts     // pipe مستقل: تبدیل ۰-۹ به ۰۱۲۳۴۵۶۷۸۹
```

پایپ `PersianDigitsPipe` باید standalone و خالص (`pure: true`) باشد و روی اعداد، `Date` و رشته کار کند.

`selector: 'app-attendance-circle'`، standalone، `changeDetection: ChangeDetectionStrategy.OnPush`.

### ورودی/خروجی‌ها

```ts
export type AttendanceState = 'idle' | 'working' | 'done';

@Input() size: 'sm' | 'md' | 'lg' = 'md';        // sm=132px، md=174px، lg=clamp(206px,44vw,262px)
@Input() shiftLabel = 'شیفت صبح';
@Input() shiftStart = '08:00';
@Input() shiftEnd = '16:00';
@Input() checkInAt: Date | null = null;          // اگر مقدار داشته باشد، حالت working
@Output() checkIn = new EventEmitter<Date>();
@Output() checkOut = new EventEmitter<{ in: Date; out: Date; minutes: number }>();
```

### رفتار (state machine)

- `idle`: آیکون + «ثبت ورود» + خط دوم `HH:mm · <shiftLabel>`. تایمر نمایش داده نمی‌شود. کلیک → `checkIn.emit(new Date())` و حالت `working`.
- `working`: خط کوچک «مدت حضور امروز» + تایمر `HH:mm:ss` + جداکنندهٔ نازک + آیکون و «ثبت خروج». یک بار در ثانیه به‌روز شود. کلیک → `checkOut.emit(...)` و حالت `done`.
- `done`: «ثبت شد» + مجموع مدت حضور (بدون ثانیه) + خط سوم «ورود ۰۸:۰۲». کلیک غیرفعال تا `checkInAt` ریست شود.
- حلقهٔ پیشرفت (`--p`) = درصد سپری‌شدهٔ شیفت از `shiftStart` تا `shiftEnd`، محدود به ۰..۱۰۰. اگر شیفت تعریف نشده باشد حلقه مخفی شود.
- زمان سپری‌شده از اختلاف `Date.now()` با `checkInAt` محاسبه شود (نه شمارندهٔ ساده) تا بعد از sleep/رفتن به تب دیگر درست بماند.
- ارقام فارسی: `۰۱۲۳۴۵۶۷۸۹`. تایمر با `dir="ltr"` تا ساعت درست خوانده شود.

### دسترس‌پذیری

- عنصر کلیک‌پذیر `<button type="button">` با `aria-label` پویا: «ثبت ورود» / «ثبت خروج، مدت حضور …» / «ثبت خروج انجام شد».
- `aria-live="polite"` فقط روی خط وضعیت (نه کل دایره) تا هر ثانیه اعلام نشود؛ فقط تغییر وضعیت اعلام شود.
- حلقهٔ فوکوس: `outline: 3px solid rgba(8,127,117,.45); outline-offset: 4px`.

---

## ۲) اسپک دقیق ظاهری

### ابعاد
- قطر دایره: `lg` → `clamp(206px, 44vw, 262px)`، `md` → `174px`، `sm` → `132px`.
- بدنه `inset: 10px` داخل کادر (برای `sm` مقدار ۷px، برای `md` ۸px).
- قوس پیشرفت: `inset: 3px` (برای `sm`: ۲px)، ضخامت ۲٫۵px.
- تیک‌مارک: ۶۰ تیک، طول ۴px، روی لبهٔ بدنه (داخل دایره).

### رنگ‌ها
| بخش | idle | working |
|---|---|---|
| بدنه | `radial-gradient(125% 125% at 32% 14%, #204d78 0%, #102a43 48%, #061320 100%)` | `radial-gradient(125% 125% at 32% 14%, #962424 0%, #5a1313 50%, #1b0606 100%)` |
| سایهٔ بدنه | `inset 0 1px 0 rgba(255,255,255,.18), inset 0 -28px 48px rgba(0,0,0,.42), 0 18px 40px -18px rgba(4,3,83,.75)` | `inset 0 1px 0 rgba(255,255,255,.16), inset 0 -28px 48px rgba(0,0,0,.46), 0 18px 40px -18px rgba(127,29,29,.8)` |
| هاله | `rgba(8,127,117,.22)` | `rgba(239,68,68,.22)` |
| تیک | `rgba(143,227,210,.30)` | `rgba(255,255,255,.20)` |
| قوس | — | `#f87171` روی `rgba(255,255,255,.08)` |

### تایپوگرافی
- عنوان («ثبت ورود»): ۲۱px / 800 / `#fff`
- خط دوم idle («۰۸:۱۲ · شیفت صبح»): ۱۱px / 500 / `#9dbdd2`
- برچسب («مدت حضور امروز»): ۹٫۵px / 700 / `letter-spacing:.08em` / `#f0b4b4`
- تایمر: ۳۳px / 800 / `#fff` / `font-variant-numeric: tabular-nums; font-feature-settings:'tnum' 1`
- جداکننده: `1px × 40px`، `rgba(255,255,255,.25)`، فاصلهٔ عمودی ۱۰px
- «ثبت خروج»: ۱۴px / 800 + آیکون ۱۵px به رنگ `#fecaca`
- در اندازهٔ `sm`: برچسب ۸٫۵px، تایمر ۱۷px، جداکننده ۲۴px، اکشن ۱۰٫۵px.

### حرکت
- هاور (فقط `@media (hover: hover)`): `scale(1.02)` · فشردن: `scale(.975)` · مدت `200ms ease-out`.
- هاله: انیمیشن `breathe` ۳٫۶ ثانیه (`opacity .30 → .70`، `scale 1 → 1.05`).
- هنگام تغییر وضعیت: یک حلقهٔ سفید `ring` با انیمیشن `sweep` ۰٫۶۵ ثانیه از scale 1 به 1.18 محو شود.
- نقطهٔ وضعیت «در حال کار» در هدر کارت: انیمیشن `dot` ۲٫۲ ثانیه.

### CSS کلیدی (همین را استفاده کن)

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
.ac__body::before { /* تیک‌مارک‌ها */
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

> توجه: `mask` باید هم با پیشوند `-webkit-` و هم بدون پیشوند نوشته شود. `--p` را با `[style.--p]` یا `style.setProperty` روی `.ac__arc` بگذار.

### ساختار HTML (نمونه)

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

---

## ۳) ادغام در پروژه (حداقلی)

- یک صفحهٔ دمو بساز: `src/app/pages/attendance/attendance.ts|html|scss`، standalone، با یک کارت سفید (`border:1px solid var(--clinic-border); border-radius:1.6rem; box-shadow: var(--clinic-shadow)`) که عنوان «ثبت ورود و خروج» و خود کامپوننت را نشان می‌دهد.
- route جدید با **lazy load** در `src/app/app.routes.ts` با مسیر `attendance` و `title: 'ثبت ورود و خروج | کلینیک چمانی'`.
- به هیچ کامپوننت یا استایل موجود دیگری دست نزن.
- برای SSR، در صفحهٔ دمو از `isPlatformBrowser` استفاده کن؛ پیش‌نمایش فقط در مرورگر رندر می‌شود.

## ۴) معیار پذیرش (خودت بررسی کن، نتیجه را گزارش بده)

- [ ] `npm run build:prod` بدون خطا و بدون warning جدید.
- [ ] در عرض‌های ۳۶۰ / ۳۹۰ / ۵۷۶ / ۷۶۸ / ۱۰۲۴ / ۱۳۶۶ / ۱۹۲۰ هیچ اسکرول افقی و هیچ تصویر/دایرهٔ کشیده‌ای نیست.
- [ ] تایمر هنگام تغییر تب یا خواب سیستم عقب نمی‌ماند.
- [ ] در حالت `idle` هیچ تایمر یا مقدار صفر نمایش داده نمی‌شود.
- [ ] هیدریشن SSR خطای `NG0500`/mismatch نمی‌دهد.
- [ ] فوکوس با Tab دیده می‌شود و Enter/Space دکمه را فعال می‌کند.
- [ ] با `prefers-reduced-motion: reduce` هیچ انیمیشنی اجرا نمی‌شود.
- [ ] متن‌ها RTL و ارقام فارسی‌اند؛ تایمر چپ‌به‌راست خوانده می‌شود.

## ۵) خروجی مورد انتظار

1. فهرست فایل‌های ایجاد/تغییر‌یافته.
2. کد کامل هر فایل.
3. خروجی `npm run build:prod`.
4. نتیجهٔ تست هفت عرض (کوتاه).
5. اگر جایی از اسپک را عمداً تغییر دادی، دلیلش را یک خط بنویس.
