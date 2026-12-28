# Meal plan

A phone app for a monthly meal plan for two, starting January 2027. It shows each day's meals with calories and macros, recipes, and a shopping list for each week. It works offline once opened. There is nothing to install or build.

## Put it online with GitHub Pages

1. On GitHub, create a new repository, for example `meal-plan`. On the free plan it must be **public** for Pages to work.
2. Choose **Add file > Upload files** and drag in everything from this folder, including the `icons` and `fonts` folders. Commit.
3. Open **Settings > Pages**. Under **Source**, choose **Deploy from a branch**, then `main` and `/ (root)`, and **Save**.
4. After a minute or two the app is at `https://YOUR-USERNAME.github.io/meal-plan/`.

Anyone with that address can open the page. Names, portion sizes and shopping ticks stay on each phone and are never uploaded.

## Put it on a phone

- **iPhone:** open the address in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the menu, then **Add to Home screen** or **Install app**.

## Add a new month

1. Add the month's weeks at the end of `weeks.js`. The notes at the top of that file explain each line. If the plan has new dishes, add them to `data.js` first.
2. On GitHub, open the file, choose the pencil, paste the new version and commit. You can also use **Add file > Upload files** to replace it.
3. Wait a minute or two, then close the app fully and open it again.

The app opens on today's date, so it moves to the new month by itself. Leave the old weeks in place: past months stay under **Month > Earlier months**. Portion sizes, names and shopping ticks are kept.

## Change dishes or amounts

Foods, dishes, breakfasts and snacks are in `data.js`. Calories, macros and shopping amounts are worked out from it. A change to a dish also changes earlier months that used it, so give a changed dish a new name if you want to keep the old one.

Food values are estimates from typical nutrition data. Fonts are Figtree and Gabarito, both under the SIL Open Font License.
