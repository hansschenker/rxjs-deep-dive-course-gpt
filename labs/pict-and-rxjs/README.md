# Pict and RxJS as functional DSLs

[Start the browser lesson](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/) · [Teaching notes](../../lessons/pict-and-rxjs.md) · [Animation Lab source](https://github.com/hansschenker/rxjs-animations/tree/a12b86d8b08d2a7234e986f52e2e301e206b9f1f)

Open **Pict-and-RxJS.html** directly, even offline. Use the five worksheet links to play, step and seek through the original experiments. Predictions are kept in session storage for the current tab when available. No answers leave the browser.

## Verify the browser file

From this directory with Node.js 22 or later, run `node --test lesson.test.mjs`. The tests run the embedded RxJS 7.8.2 player on a virtual clock. They exercise all five links, the worksheet, playback, navigation, cancellation and the assignment. For a visual check, open the HTML, compare 0.50 s with 1.00 s and change experiments while the fish turn.

## Rebuild after an edit

Edit `lesson.html`, `lesson.css` and `lesson.ts`. The TypeScript imports resolve from the Animation Lab root. Its picture and playback code are shared with the standalone lab. The build embeds the result and the dependency notices so the course needs no runtime network access.

Run the following from this directory, or pass an existing checkout at the same revision to `build.mjs`.

```bash
lab=$(mktemp -d)
git clone https://github.com/hansschenker/rxjs-animations.git "$lab"
git -C "$lab" checkout --detach a12b86d8b08d2a7234e986f52e2e301e206b9f1f
(cd "$lab" && npm install && npm test)
cp lesson.ts "$lab/course-lesson.ts"
(cd "$lab" && node_modules/.bin/tsc --strict --noEmit --target es2022 --module nodenext --moduleResolution nodenext course-lesson.ts)
node build.mjs "$lab"
node --test lesson.test.mjs
```

Commit the rebuilt HTML with its sources. The [netxpert.ch publishing workflow](https://github.com/hansschenker/hansschenker.github.io/blob/main/.github/workflows/pages.yml) verifies and copies the file to the course’s `pict-and-rxjs/` directory during a site build.
