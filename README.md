# Дефобизатор

Open [index.html](index.html) directly or serve the directory as a static site. No build step is needed. The catalog links to one shared page, for example [Chapter II](adapter.html?id=hilbert-spaces). Google Fonts and KaTeX load from a CDN.

## Adding a chapter

1. Add an entry under the appropriate book in [catalog.js](template/js/catalog.js) with a unique ID such as `limits`. Supply `chapter`, `title`, `description` and `topics`.
2. Create `adapters/<book-id>/limits/content.js`. The example below defines one section and one question.
3. Run `node scripts/count-tasks.cjs` after changing chapter totals or storage keys. Open the new catalog card. Check the answer, reload to verify progress and try the glossary and TXT export.

```js
"use strict";

const course = {
  sections: ["Разминка"],
  glossary: { "Предел": "Число, к которому стремятся члены последовательности." }
};

quiz(0, "Найдите предел", S`К чему стремится $1/n$ при $n\to\infty$?`,
  ["К нулю", "К единице"], 0, "Это [[Предел|предел]] последовательности.");
```

[Task helpers](template/js/tasks.js) assign IDs in declaration order. Section and correct answer indices start at zero. Use `$...$` for inline math, raw TeX in the optional `formula` field and `[[term|label]]` for glossary links.

Use `add(section, type, title, data)` for the other task types. [Chapter II](adapters/functional-analysis/hilbert-spaces/content.js) includes examples of `pairs`, `fragments`, `flaw`, `gap`, `proof` and `long`. [Riesz](adapters/functional-analysis/riesz/content.js) includes `card`. Navigation, grading, drafts, hints, the glossary and answer exports live in [the shared engine](template/js/exercises.js).

## Custom diagrams

Set `geometry: true` on the catalog entry to load the adapter’s `geometry.css` and `geometry.js` before its content. Register the diagram in `course.renderers` and use its key as the task type. A renderer receives the task, draws inside `$("exercise")`, and uses `footer`, `checkAction`, `record`, `complete` and `feedback` to participate in the shared workflow. See [the projection diagram](adapters/functional-analysis/riesz/geometry.js).

## Progress and links

The canonical route is `adapter.html?id=<catalog ID>`. The old chapter filenames and Riesz walkthrough URL have been retired. Progress and drafts use browser local storage. Local files may have separate storage per URL. Chapter II retains its previous storage key. Other chapters start with fresh progress under the shared schema. The app does not delete or import old browser records.

When changing the meaning of existing task indices, set a new, unique `course.storageKey` to avoid attaching old answers to different questions.

## GitHub Pages

In the repository settings, select **Pages → Build and deployment → Source → GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main` and supports manual runs from the Actions tab. It checks JavaScript syntax and publishes only the two HTML entry points, `template/` and `adapters/`.

## Practice limits

Serve both pages from the same origin (for example with `python3 -m http.server`) for shared limits and medals. This is a browser-local study aid. Clearing storage or changing browser profiles resets it. Historical completions count for medals. Timed progress begins with the first new submission.

Every wrong submission, including a retry, occupies its own slot for 24 hours. A completed puzzle uses one more slot, at most once per rolling day. Correct intermediate steps are free. The daily goal rounds the catalog-wide mean up. Caps round the mean times the level multiplier down. A separate 24-hour cycle begins on the first attempt. Each puzzle earns one hit per cycle upon completion, including submitted free-form answers. Three goals' worth of hits raise the level immediately. Missing a goal costs one level and clears partial XP. Resetting a chapter does not reset the timers.

Run `node scripts/count-tasks.cjs --check` and `node --test scripts/progression.test.cjs` to check the catalog and practice rules.
