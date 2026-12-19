# Pura Perla – Clean Skin Ritual Advisor

A mobile-friendly web application built for **Pura Perla** (`puraperla.mk`), a natural, handmade cosmetics brand from Skopje, North Macedonia. Customers answer Pura Perla’s 16-question skincare questionnaire and receive a personalized routine made of real products from the brand’s catalogue, with links to `puraperla.mk`.

## Live URL
- **Netlify:** `[Add your live Netlify URL here after deployment]`

## Main Features
- **Welcome screen & navigation:** `Почетна`, `Советник за кожа`, `Производи`, and `За Pura Perla`.
- **16-question advisor:** One question at a time from `questions.js`, progress indicator (`Прашање X од 16`), Back button preserving previous answers, multi-select support for `problems`, and Macedonian validation messages.
- **Normal-skin early stop:** Selecting `normal` stops the questionnaire immediately and shows the client’s Basic routine (`GLOWY SKIN SERUM` + `THE ULTIMATE HYALURONIC MOISTURIZER`).
- **Decision matrix engine:** `getFlags(answers)` and `getRoutine(answers)` follow `rules.js` exactly (checking sets in order `1, 2, 3, 4, 6, 5`) and pass all 14 test cases in `test-cases.js`.
- **Result screen:** Product cards with real photos, collection, size, description, stock status, links to `puraperla.mk` (prices are omitted so customers always see the latest price on the shop), missing-product note (if any), mandatory disclaimer, and a **„Почни одново“** button.
- **Optional Extra – Skin-Weather Tip:** Live weather lookup via Open-Meteo (`async/await`, loading state, `response.ok`, `try/catch`) with automatic fallback to `SAMPLE_WEATHER` from `data.js`.
  - **Credit:** Weather data by Open-Meteo.com
- **Optional Extra – Product Catalogue:** All 43 products from `products.js` with live search, collection filter, and gender filter (`За неа` shows `female` + `any`; `За него` shows `male` + `any`).

## Technologies Used
- Plain HTML, CSS, and Vanilla JavaScript (no frameworks, npm packages, or build tools).
- Safe DOM rendering using `document.createElement`, `textContent`, and `appendChild` only (never `innerHTML`).
- Privacy-friendly: answers are kept only in memory and are never saved or sent to any server.

## Project Structure
```text
app.html        Main page and script loader (exact required order)
styles.css      Mobile-first design system (360px+)
app.js          Screens, questionnaire, getFlags, getRoutine, weather tip, catalogue
products.js     PRODUCTS (43 products from puraperla.mk — client data, do not edit)
questions.js    QUESTIONS (16 questions — client data, do not edit)
rules.js        FLAGS, ROUTINE_SETS, BASIC_ROUTINE (client data, do not edit)
data.js         SAMPLE_WEATHER fallback for the weather tip
test-cases.js   TEST_CASES and runTests(getRoutine)
README.md       Project documentation
```

## How the Routine Logic Works
1. If `answers.skinType === "normal"`, `getRoutine(answers)` returns `BASIC_ROUTINE` immediately.
2. Otherwise `getFlags(answers)` converts the customer’s answers into 15 `true`/`false` flags matching `FLAGS` in `rules.js`.
3. `ROUTINE_SETS.find()` checks sets in the exact order `1, 2, 3, 4, 6, 5` and picks the first set where `needs.every(...)` is `true` and `mustNot.every(...)` is `false`.
4. If no set matches, `BASIC_ROUTINE` is used.
5. Product IDs are mapped to full objects from `PRODUCTS` with `map()`, returning `{ id, products, missing }`.

## How to Test
1. Open `app.html` in a browser (works directly from the file system).
2. Open DevTools (`F12`) → **Console** and run:
   ```js
   runTests(getRoutine)
   ```
   All 14 test cases should show `passed: true`.
3. Test on mobile widths (**360 px** and **390 px**), tablet, and desktop.
4. Test selecting **„Нормална“** for skin type (should jump straight to the Basic routine).
5. Test validation (clicking **„Продолжи“** without choosing an answer).
6. Test the **„Производи“** search & filters and the **„Советник за кожа“** weather tip.

## Deploy on Netlify from GitHub
1. Commit and push all files (`app.html`, `styles.css`, `app.js`, starter-kit data files, and `README.md`) to your GitHub repository.
2. Go to [Netlify](https://www.netlify.com/) and sign in.
3. Click **Add new site → Import an existing project → GitHub** and select your repository.
4. Leave the **Build command** empty and set the **Publish directory** to `.` (or the folder containing `app.html`).
5. Click **Deploy site**. Once live, copy the URL and paste it at the top of this `README.md` (and make sure your portfolio navigation links to `app.html`).

## Disclaimer
> Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.
