# Module 02 · How LINQ made queries composable

A traveller types four searches. One clerk counts the first two cards. The other counts the first two **useful** cards. Who needs to look at a third card?

[Course outline](../../video-course-outline.md#module-02--how-linq-made-queries-composable) · [Lesson notes](../../lessons/02-linq.md) · [Run the examples](../../video-course-outline.md#run-module-02) · [Workplan](../../video-workplan.md#review-log)

| Video | Length | Try the TypeScript | English captions |
| --- | ---: | --- | --- |
| 02.1 · What did LINQ let us ask? | 2:40 | [Trim all four](../../labs/video-course/02/02-1-select.mts) | [SRT](02-1-select.en.srt) · [VTT](02-1-select.en.vtt) |
| 02.2 · Which two count? | 2:40 | [Move the limit](../../labs/video-course/02/02-2-order.mts) | [SRT](02-2-order.en.srt) · [VTT](02-2-order.en.vtt) |
| 02.3 · Who asks for the next card? | 2:42.5 | [Trace the reads](../../labs/video-course/02/02-3-reads.mts) | [SRT](02-3-reads.en.srt) · [VTT](02-3-reads.en.vtt) |

## Read the query

The saved input is `["B", " Be ", "Ber", "Bern"]`. A useful entry has at least two characters after trimming. In LINQ to Objects each step here returns a sequence the next step can consume.

```csharp
var cleaned = cards.Select(text => text.Trim());
var amongTwo = cleaned.Take(2).Where(text => text.Length >= 2);
var firstTwo = cleaned.Where(text => text.Length >= 2).Take(2);
```

Read the same decisions in the [RxJS demo](../../labs/video-course/02/demo.mts). The **position** of `take(2)` tells you which values it can count.

| Query after trimming | Reads | Output | End of this run |
| --- | ---: | --- | --- |
| `take(2), filter(useful)` | 2 | Be | The second card arrives. |
| `filter(useful), take(2)` | 3 | Be, Ber | The second match arrives. |

Raise the minimum to four. The array runs out after Bern. The second query has one result and completes. If a live source instead stays silent after the first match, the query stays open. The [marble tests](../../labs/video-course/02/module.test.mts) check both endings and the upstream subscription times.

## Rebuild the offline lab

The private edition is ready for local playback. The repository contains the scripts, captions, player generator, lab source and tests. It excludes the video masters. For the downloaded edition, extract the entire folder and open its index.html.

To assemble the player and lab from a checkout, choose a **new** destination outside the repository. From the course root with Node.js 22 or later, run the following in Bash.

```bash
node videos/02/assemble.mjs ../local-videos/Module-02
cd ../local-videos/Module-02/samples
npm ci
npm test
node build-browser.mjs
```

Open the generated samples/index.html to run the experiments. To watch the videos, put the private MP4s and matching poster JPGs beside the generated module index.html. Each file uses the same stem as its captions. See [editing notes](Production/README.md), [timed narration](Production/script.json), [scene source](Production/scene.py), [player generator](Production/build-player.mjs) and [chapter times](chapters.json).

## Local review

30 December 2026 · 8 min 2.5 s of playback. Production and initial offline review took about 25 minutes. The lab and scripts occupied roughly the first seven minutes. Recording, correction and rendering overlapped from about minute four to minute seventeen. Caption, browser and integration checks followed. Publication is pending.

- All 12 Module 02 tests and all four Module 01 tests passed with RxJS 7.8.2. The browser lab covers 11 prediction settings.
- The [media check](Production/verify.py) decoded the three Full HD exports. Their 105 embedded English cues agreed with both text formats. Each video has seven chapters.
- The offline Chromium check covered all 21 chapter jumps, transcript links, caption toggles, SRT and WebVTT import, restoring English, navigation to the examples and return links. Layout checks covered 11 widths from 320 to 1440 pixels. Physical-device and hosted playback checks remain open.

Next · [03.1 · What changes when the producer takes the initiative?](../../video-course-outline.md#module-03--from-pull-to-push-at-microsoft)

Hans Schenker · Author and teaching direction  
ChatGPT (OpenAI) · AI co-author and production assistance
