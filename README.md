# Фамилиаризатор

Open [index.html](index.html) directly or serve this directory as a static site. Google Fonts and KaTeX load from a CDN. Progress and drafts belong to the browser. To reuse saved progress, keep the same origin and storage key. Browsers may isolate storage for individual local files.

## Add a chapter

[Chapter II](chapter_2.html) is the reference for new adapters. Its [content](adapters/chapter_2/content.js) uses the shared exercise engine. The other migrated chapters keep their own activity logic and saved-state formats. All five use the same chapter header, progress, section tabs, numbered task navigation and choice styles.

1. Add a unique entry to [catalog.js](template/js/catalog.js) with `course`, `chapter`, `title`, `description` and `topics`. For an ID such as `limits`, the catalog links to `limits.html` by default.
2. Copy `chapter_2.html` to `limits.html`. Set `data-adapter="limits"`, point the content script at `adapters/limits/content.js`, and remove the Chapter II geometry script, convention details and chapter-specific footer. Update the glossary search placeholder and help text.
3. Create the content file using the example below. Keep the scripts in the order shown in Chapter II. The default storage key includes the adapter ID. Use a new version of `course.storageKey` if existing task indices will change meaning.

```js
"use strict";

const course = {
  sections: ["Разминка"],
  glossary: { "Предел": "Число, к которому стремятся члены последовательности." }
};

quiz(0, "Найдите предел", S`К чему стремится $1/n$ при $n\to\infty$?`,
  ["К нулю", "К единице"], 0, "Знаменатель растёт без ограничения.");
```

Section numbers and correct answer indices start at zero. Define at least one task per section. Use `quiz` for single choice or `add(section, type, title, data)` for `pairs`, `fragments`, `flaw`, `gap`, `proof` and `long`. See the Chapter II content file for each data shape. For an interactive diagram, load its script before the content file and register its function in `course.renderers` under the task type.

Before publishing, check the catalog link, narrow layout, math, glossary, answer feedback, progress after reload, and TXT export. Test resets only in a disposable browser profile.

The original Riesz walkthrough remains at [template/template.html](template/template.html). The files in [legacy](legacy/) are reference copies. The live pages do not load them.
