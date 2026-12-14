توسط سید طاها خادمی · [کانال هوش‌آموزان](https://t.me/hooshamoozan)

# بندر ۲ | جعفر در بندرعباس

[بازی در مرورگر](https://seyedtahakhademi.github.io/bandar-open-world/) · [نسخه‌های آفلاین](https://github.com/SeyedTahaKhademi/bandar-open-world/releases)

در این بازی سه‌بعدی جهان‌باز همراه جعفر از اسکله تا فرودگاه بندرعباس سفر کنید. با تاکسی مسافر برسانید، در مسابقه شرکت کنید، بین جزیره‌ها قایق برانید و با پاداش ده مأموریت خانه بخرید.

![تصویر واقعی از بازی بندر](https://seyedtahakhademi.github.io/bandar-open-world/screenshot.jpg)

## انتشار نسخهٔ تازه

پس از ثبت تغییرات روی شاخهٔ اصلی، در بخش Releases گیت‌هاب یک برچسب تازه مثل `v2.2.0` بسازید. برای ساخت خودکار بستهٔ آفلاین، به جای ساخت دستی Release، برچسب را با دستورهای زیر از پروژه بفرستید.

    npm ci
    npm run build
    git add -A
    git commit -m "Update Bandar"
    git push origin main
    git tag v2.2.0
    git push origin v2.2.0

هر بار عدد را افزایش دهید. فرایند Publish Bandar بازی را می‌سازد، از اجرای آن عکس می‌گیرد و نسخه را در شاخهٔ pages-archive نگه می‌دارد. لینک اصلی همیشه بالاترین شماره را باز می‌کند. مسیر هر نسخه مثل [v2.1.0](https://seyedtahakhademi.github.io/bandar-open-world/v2.1.0/) ثابت می‌ماند.

## اجرای آفلاین

برای بازی روی **Bandar.html** دوبار کلیک کنید. از مرورگری با WebGL 2 استفاده کنید. همهٔ فونت‌ها، گرافیک، فیزیک و موسیقی داخل فایل هستند. اولین لمس یا فشردن کلید، صدا را فعال می‌کند.

## از ساحل شروع کنید

کنار پژوی سفید F را بزنید. جلو بروید و وسط حلقهٔ طلایی بایستید. مرکز خودرو باید کمتر از ۲٫۱ متر از نشان فاصله داشته باشد. چند لحظه ترمز را نگه دارید تا مسافر به در خودرو برسد و سوار شود. مقصد روی نقشه تغییر می‌کند. در حلقهٔ بعدی توقف کنید. پول پس از نمایش پیاده شدن مسافر پرداخت می‌شود. در طول سفر تعویض خودرو و سفر سریع غیرفعال است. انتخاب یک مأموریت دیگر سفر فعلی را لغو می‌کند.

روی **نام جعفر** بزنید تا وضعیت، لباس و خانه‌های او را ببینید. با **M** بین فهرست مأموریت‌ها و «سفر سریع» جابه‌جا شوید. برای رفتن به مکان روی نامش بزنید. برای مسیریابی عادی، مکان را روی خود نقشه انتخاب کنید. سفر سریع قایق‌ها و جت را به جای اولشان برمی‌گرداند.

| کلید | عملکرد |
|---|---|
| WASD یا فلش‌ها | حرکت، گاز، ترمز، دنده عقب و فرمان |
| کشیدن ماوس یا انگشت | چرخاندن دوربین |
| F | سوار یا پیاده شدن از ماشین، قایق و جت یا بازگشت خودکار به آشیانه |
| E | گفت‌وگو، خرید، سوخت، غذا، ورود به خانه یا مسجد و خروج از خانه |
| Space | پرش، ترمز دستی، توقف قایق یا بازگرداندن جت |
| Shift همراه جهت حرکت | دویدن |
| دو بار W یا ↑ | برای دویدن بار دوم کلید را نگه دار. روی موبایل جوی‌استیک را تا لبه بکش. |
| Q و X | راه رفتن آرام و نشستن |
| C | تغییر دوربین |
| H و L | بوق و چراغ خودرو |
| T | تغییر لباس بین لباس ساحلی و دشداشه و غتره |
| N | قطع و پخش موسیقی «باد بندر» |
| J | مشت |
| G و K | تغییر حالت تفنگ پالس خیالی و اجرای شلیک آرکید |
| B | استراحت در خانه تا صبح و بازیابی جان |
| M | نقشه، مقصد، مأموریت و سفر سریع |
| Esc یا P | توقف، ذخیره، بارگذاری و تنظیمات |
| R | بازنشانی موقعیت خودروها و مأموریت و برگشت به ساحل، خارج از تعقیب |

در گوشی از دستهٔ مجازی، دکمه‌های لمسی و پیام پایین صفحه استفاده کنید. حالت افقی پیشنهاد می‌شود. صفحهٔ پروفایل جعفر به لباس، موسیقی و سفر سریع دسترسی می‌دهد.

## زندگی در بندر

- با ۲٬۵۰۰ تومان شروع می‌کنید. هر مروارید ۱۵۰ و کشف محله ۹۰ تومان پاداش دارد. خانهٔ ساحلی ۳٬۰۰۰، ویلای نخل ۶٬۸۰۰، پارس ۲٬۹۰۰ و غذای کافه ۶۰ تومان است.
- از منوی سفر سریع به خانه یا ویلا بروید و پیاده E را بزنید. بعد از خرید می‌توانید در خانه استراحت کنید. با E در کافه غذا بخورید یا در مسجد انیمیشن نماز را ببینید.
- در برخورد خودرو با عابر، عابر می‌افتد و ممکن است بعد از بلند شدن با پالس پاسخ بدهد. درگیری و برداشتن ماشین پلیس به تعقیب منجر می‌شود. ستاره‌های بالای صفحه وضعیت تعقیب را نشان می‌دهند. بازداشت ۹ ثانیه و جریمه ۳۵۰ تومان است. صفر شدن جان ۲۵۰ تومان هزینه دارد. جعفر در خانه یا درمانگاه زنده می‌شود.
- روی نقشه گزینهٔ «سفر سریع» را انتخاب کنید. در اسکله با F سوار قایق تندرو یا لنج شوید. در آشیانهٔ آفتاب سوار جت «فانتوم خلیج» شوید. با نگه داشتن W بلند می‌شود. با A و D گردش کنید. برای فرود خودکار F و بعد از توقف دوباره F را بزنید. پرواز آرکید است و ارتفاع به طور خودکار تنظیم می‌شود.
- برای «پیک دریایی» و «گشت فانوس‌ها» قایق لازم است. «گشت آسمان» به جت نیاز دارد. مسافرکشی ساحلی، ترانسفر فرودگاه و مسافر نخلستان از نوع تاکسی هستند. برای بار بازار، حمل بار بندر، مسابقهٔ بلوار و بستهٔ شبانه از خودرو استفاده کنید.

## ذخیره و اجرا

پس از پاداش و خرید، بازی خودکار ذخیره می‌شود. از منوی توقف هم می‌توانید ذخیره کنید و در اجرای بعدی «بارگذاری» را بزنید. نسخهٔ دوم جای ذخیرهٔ جدا دارد. گزینهٔ «ذخیرهٔ نسخهٔ اول» آخرین ذخیرهٔ نسخهٔ قبلی را در صورت وجود می‌خواند. در ذخیرهٔ حین پرواز، جت در آشیانه بازیابی می‌شود. ذخیرهٔ IndexedDB به مرورگر و نشانی وابسته است. بعضی مرورگرها ذخیره در فایل محلی یا حالت خصوصی را محدود می‌کنند.

## Development

Use Node.js 22.18+ or 24. The prebuilt production server needs no npm installation.

    node scripts/serve.mjs

Open http://127.0.0.1:4196/ for dist or http://127.0.0.1:4196/Bandar.html for the standalone page. Stop with Ctrl+C. For source development use the following commands in the project directory.

    npm ci
    npm run dev
    npm run build
    npm run music

The build type-checks TypeScript and creates dist/ and Bandar.html. The music command exports the original 32-bar 6/8 theme Harbour Breeze as a 44.1 kHz stereo WAV. The browser synthesizes a 24 kHz loop from the same score using a worker. Open /qa.html on the Vite development server to exercise the game using a separate test save. Automated tests use direct transfers between mission triggers and scripted input. They check state transitions and payouts without manually driving all ten routes.

## Scope

This is a fictional Bandar Abbas district with a 1.22 km shoreline, two offshore islands and a playable area extending about 830 m from the seaward boundary to the airport. Gulf Phantom is an original unarmed arcade jet. The base and all streets are fictional. The police, passengers, clothing, combat and interiors use simplified animations. House, jail, café and mosque visits use dedicated 3D scenes. The game uses WebGL 2, procedural assets, Three.js and Rapier. See public/NOTICES.txt for third-party licenses. General geography and atmosphere were inspired by [Encyclopaedia Iranica](https://www.iranicaonline.org/articles/bandar-e-abbasi/) and [the waterfront and bazaar guide](https://www.learnpersianonline.com/iran/cities/bandar-abbas/).
