# هیلفیت | اپ بیماران

نسخهٔ `0.1.0` شامل یک مسیر موقت فارسی در `/`، ابزارهای بومی‌سازی، تنظیمات ساخت و آزمون‌های پایه است. وضعیت تحویل در [پیشرفت پیاده‌سازی](docs/IMPLEMENTATION-PROGRESS.md) ثبت می‌شود.

## اجرای محلی در Windows

محیط آزموده‌شده Node.js `24.22.3` و npm `11.19.1` است. پیش از اجرا، نسخه‌های فعال را با `node --version` و `npm.cmd --version` بررسی کنید. اگر Node قابل‌حملِ سازگار در اختیار دارید، مسیر پوشهٔ آن را برای همان نشست PowerShell به ابتدای `PATH` اضافه کنید.

```powershell
npm.cmd ci
npm.cmd run dev
```

اگر محیط مقدار `npm_config_bin_links=false` را تحمیل می‌کند، با `npm.cmd ci --bin-links=true` فایل‌های اجرایی محلی مورد نیاز اسکریپت‌ها را بسازید.

آدرس پیش‌فرض توسعه `http://127.0.0.1:5173` است. برای خروجی ساخت و پیش‌نمایش، `npm.cmd run build` و سپس `npm.cmd run preview` را اجرا کنید. فایل‌های ساخت در `dist/` قرار می‌گیرند.

## آزمون‌ها

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
npm.cmd exec playwright install chromium
npm.cmd run test:e2e
```

برای استفاده از Edge نصب‌شده می‌توانید مرحلهٔ دریافت Chromium را حذف و قبل از اجرای E2E، مقدار `$env:PLAYWRIGHT_CHANNEL = 'msedge'` را تنظیم کنید. Playwright خروجی `dist/` را روی پورت `4173` بررسی می‌کند. پس از اجرا، `Remove-Item Env:PLAYWRIGHT_CHANNEL` تنظیم مرورگر را به حالت پیش‌فرض برمی‌گرداند.

## ساختار

| مسیر                         | مسئولیت                                   |
| ---------------------------- | ----------------------------------------- |
| `src/main.tsx` و `src/app/`  | ورودی واحد React و ثبت مسیرها             |
| `src/utils/`                 | تبدیل و قالب‌بندی مستقل از رابط           |
| `src/styles/`                | Tailwind، توکن‌ها، فونت و هندسهٔ واکنش‌گرا |
| `public/assets/brand/`       | فایل‌های اصلی برند                        |
| `tests/unit/` و `tests/e2e/` | آزمون واحد و آزمون مرورگر روی build       |
| `docs/`                      | منابع اولیه، تصمیم‌ها و وضعیت مهندسی      |

مسیرهای مشترک `components/{ui,layout,feedback}`، `hooks`، `types` و `assets` هنگام ایجاد نخستین مصرف‌کننده اضافه می‌شوند. کد هر قابلیت در `features/` قرار می‌گیرد. مدل دامنه کنار قابلیت مالک آن تعریف می‌شود و رابط سرویس و پیاده‌سازی آزمایشی هنگام نیاز در `services/` و `mocks/` قرار می‌گیرند. برای هر قابلیت، قرارداد رابط کاربری با سرویس از فیکسچرهای ساختگی و قرارداد API آینده مستقل می‌ماند.
