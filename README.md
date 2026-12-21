## GitHub Pages
# BrightSteps

[فتح التطبيق مباشرة](https://allaashr-cell.github.io/brightsteps/)
This project includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. Pushes to `main` build the Vite app and deploy it to GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

# BrightSteps

The complete source code of this Whacka app, downloaded on 2026-12-09.
Nothing is taken out: your own files exactly as they are, and the Whacka platform code
the app is built with, the same files Whacka uses when it publishes it.

## What is inside

- `src/`: your app's own code (`src/App.jsx`, pages, components, hooks and the rest).
- `src/lib/`: the Whacka library the app uses for data, sign-in, files, AI, payments,
  push messages and more.
- `src/main.jsx` and `index.html`: how the app starts.
- `package.json`, `package-lock.json`, `vite.config.js`, `tailwind.config.js`,
  `postcss.config.js`: the build setup. `npm ci` then `npm run build` builds it.
- `.env.example`: the settings Whacka's build gives the app.

## Offline progress

Learner profile, points, stars, quiz scores and certificates are saved in the browser under `brightsteps:progress:v1`. The app uses this local copy immediately and continues to sync with the remote data service when it is available.

## Will it run somewhere else?

This code calls Whacka's servers for its data, sign-in, files, AI and payments.
Those servers stop on December 16, 2026, so after that the app will not run as it is.
The complete code, together with your data, is enough for a developer or another AI
tool to rebuild the app on another service.

Your records and stored files are not in this download. To get everything, open the
App tab, then Developer, and choose Download everything.

# BrightSteps

تطبيق تعليمي عربي تفاعلي للأطفال، يجمع بين التعلم واللعب من خلال دروس قصيرة، اختبارات، ألعاب تعليمية، وأنشطة يومية تساعد على تطوير مهارات الطفل بطريقة ممتعة وسهلة.

## تشغيل التطبيق

[فتح تطبيق BrightSteps مباشرة](https://allaashr-cell.github.io/brightsteps/)

## مميزات المشروع

- واجهة عربية سهلة الاستخدام.
- دروس وأنشطة تعليمية مناسبة للأطفال.
- اختبارات تفاعلية مع نتائج فورية.
- ألعاب تعليمية لتنمية مهارات الحساب والذاكرة والحروف والأشكال.
- تحديات وأنشطة يومية.
- متابعة تقدم المتعلم والنقاط والنجوم.
- تصميم متجاوب يعمل على الهاتف والكمبيوتر.
- النشر التلقائي عبر GitHub Pages.
- تحديث التطبيق تلقائيًا عند دفع تعديلات جديدة إلى فرع `main`.

## الأقسام التعليمية

- الدروس.
- الاختبارات.
- الألعاب التعليمية.
- التحدي اليومي.
- متابعة التقدم والإنجازات.

## التقنيات المستخدمة

- React 18
- Vite 5
- JavaScript
- JSX
- React Router
- Tailwind CSS
- GitHub Actions
- GitHub Pages

## تشغيل المشروع محليًا

لتشغيل المشروع على جهازك:

```bash
git clone https://github.com/allaashr-cell/brightsteps.git
cd brightsteps
npm install
npm run dev
![الصفحة الرئيسية لتطبيق BrightSteps](./Home%20page.png)
