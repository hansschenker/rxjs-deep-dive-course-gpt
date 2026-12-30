# RxJS Deep Dive · 20-day video workplan

[Course outline](video-course-outline.md) · [Production calendar](#production-calendar) · [Session checklist](#session-checklist) · [Review log](#review-log) · [RxJS workplan](https://github.com/hansschenker/rxjs-gpt-workplan#where-to-resume)

**Priority 1 · In progress**  
**Target** · Tuesday 29 December 2026 through Sunday 17 January 2027, Zürich time. One module per session, one session every calendar day. Weekends and New Year’s Day are included. There are no spare days.

**Video storage** · Keep MP4s and video bundles in the private local course folder under `videos/Module-01/` through `videos/Module-20/`. Store the scripts, player, captions, TypeScript and tests on GitHub. The first lesson still depends on its original MP4. [Move it without breaking playback](#browser-delivery).

## Where to resume

**Modules 01–03 are ready offline.** Nine videos have English captions and nine runnable samples. [Module 03 source and review](videos/03/README.md) · [Run the pull and push experiments](video-course-outline.md#run-module-03). [YouTube testing](#browser-delivery) is pending. The [original public introduction](https://netxpert.ch/rxjs-deep-dive-course-gpt/) keeps its Lesson 00 address.

**Next production session** · [Module 04, How Rx reached JavaScript](video-course-outline.md#module-04--how-rx-reached-javascript). Start with 04.1. Trace the drag from 10 to 16 to 13. Release the mouse and check that the next move produces no displacement. Keep the original calendar dates as targets and record actual publication separately.

| Progress at 30 December 2026 | Ready | Remaining |
| --- | ---: | ---: |
| Videos ready locally with English captions | 9 of 60 | 51 |
| Published videos with English captions | 1 of 60 | 59 |
| Tested TypeScript samples for this series | 9 of 60 | 51 |
| Modules with all three pairs reviewed and published | 0 of 20 | 20 |

**Module 01 · What to check in the local edition**

1. **01.1 · Intuition.** Run [Reserve a turn](labs/video-course/01/01-1-snake.mts) from the first lesson. Check that the first legal turn survives until the tick. Preserve the existing eight chapter links.
2. **01.2 · Specification.** Keep Bern in the search box. Show Bern arriving at 380 ms and Berlin replacing it at 430 ms. Pause before the second reply. Ask which answer belongs on screen. [Run both lookups](labs/video-course/01/01-2-stations.mts).
3. **01.3 · Verification.** Change only the old lookup’s delay. Berlin now appears at 300 ms. Bern hides it at 380 ms. [Check each reply against the latest edit](labs/video-course/01/01-3-freshness.mts). Save the cancellation fix for [Module 15](video-course-outline.md#module-15--cancelling-a-search-on-the-right-edit).

Keep the [offline edition](#local-course-folder) separate from the [public playback check](#browser-delivery).

## Production calendar

Open a module title for its three video titles, three code samples and expected results. The dates are targets. Record actual progress in the last column and link the supporting evidence in the [review log](#review-log). A pair is available once a published video and its tested sample are linked in the outline. The module review also checks the learner’s route through the browser player.

### 1 · RxJS History and Evolution

| Target | Module | What the learner should see or check | Pairs available |
| --- | --- | --- | :---: |
| Tue 29 Dec | [01 · Two keys and a station search](video-course-outline.md#module-01--two-keys-and-a-station-search) | Compare two runs. A stale Berlin reply at 300 ms gets corrected. At 430 ms it stays on screen. | 3/3 local · 1/3 public |
| Wed 30 Dec | [02 · How LINQ made queries composable](video-course-outline.md#module-02--how-linq-made-queries-composable) | Move the two-card limit before and after the filter. Explain why the same inputs give one or two matches. | 3/3 local · 0/3 public |
| Thu 31 Dec | [03 · From pull to push at Microsoft](video-course-outline.md#module-03--from-pull-to-push-at-microsoft) | Compare pulling a card with receiving it. Show how two jobs can deliver B first yet report the pair in A, B order. | 3/3 local · 0/3 public |
| Fri 1 Jan | [04 · How Rx reached JavaScript](video-course-outline.md#module-04--how-rx-reached-javascript) | Recreate the drag and dictionary examples. Trace which edits survive 100 ms of quiet. | 0/3 |

**Part 1 review** · Aim for 12 published pairs across 4 modules by Fri 1 Jan. Review production time and check the first twelve playback links.

### 2 · Functional Programming (FP)

| Target | Module | What the learner should see or check | Pairs available |
| --- | --- | --- | :---: |
| Sat 2 Jan | [05 · Functions as rules](video-course-outline.md#module-05--functions-as-rules) | Change basket capacity from two to four. The same three clicks should now add three apples. | 0/3 |
| Sun 3 Jan | [06 · Composition and algebra](video-course-outline.md#module-06--composition-and-algebra) | Test two ways to compose the same maps. Reverse their order to expose the difference. | 0/3 |
| Mon 4 Jan | [07 · One rule for a display and a receipt](video-course-outline.md#module-07--one-rule-for-a-display-and-a-receipt) | Show the live counts 0, 2, 5. Keep the printer silent until closing. | 0/3 |
| Tue 5 Jan | [08 · Deriving four closing reports](video-course-outline.md#module-08--deriving-four-closing-reports) | Derive four reports from reduction. Check the empty input for each. | 0/3 |

**Part 2 review** · Aim for 24 published pairs across 8 modules by Tue 5 Jan. Recheck the empty-input tests against the narration.

### 3 · Functional Reactive Programming (FRP)

| Target | Module | What the learner should see or check | Pairs available |
| --- | --- | --- | :---: |
| Wed 6 Jan | [09 · Values, events and behaviors](video-course-outline.md#module-09--values-events-and-behaviors) | Move, click and move again. A late viewer should still see the selected position. | 0/3 |
| Thu 7 Jan | [10 · Time and motion](video-course-outline.md#module-10--time-and-motion) | Redirect a moving train. Compare its last displayed position with a fresh calculation. | 0/3 |
| Fri 8 Jan | [11 · The reactive engine and its world](video-course-outline.md#module-11--the-reactive-engine-and-its-world) | Use the same Snake rules for keyboard input and recorded actions. Count one move per tick across two views. | 0/3 |
| Sat 9 Jan | [12 · Pictures that change over time](video-course-outline.md#module-12--pictures-that-change-over-time) | Change an aquarium picture and replay the fish at half speed. Check two frames against the clock. | 0/3 |

**Part 3 review** · Aim for 36 published pairs across 12 modules by Sat 9 Jan. Match the recorded animation frames with the interactive labs.

### 4 · RxJS

| Target | Module | What the learner should see or check | Pairs available |
| --- | --- | --- | :---: |
| Sun 10 Jan | [13 · Description, connection and lifetime](video-course-outline.md#module-13--description-connection-and-lifetime) | Record the start and end of each connection. Move Finish across the reduction and compare the receipts. | 0/3 |
| Mon 11 Jan | [14 · Four choices when work overlaps](video-course-outline.md#module-14--four-choices-when-work-overlaps) | Use one arrival pattern to compare overlap, queue, replace and ignore. Show which jobs actually start. | 0/3 |
| Tue 12 Jan | [15 · Cancelling a search on the right edit](video-course-outline.md#module-15--cancelling-a-search-on-the-right-edit) | Return to Berlin. Verify cancellation at the 230 ms edit, before the 330 ms lookup. | 0/3 |
| Wed 13 Jan | [16 · One search, two displays](video-course-outline.md#module-16--one-search-two-displays) | Share three pages between two views. Check which disconnect releases the last request. | 0/3 |

**Part 4 review** · Aim for 48 published pairs across 16 modules by Wed 13 Jan. Compare the two search runs from Modules 01 and 15.

### 5 · Our RxJS Endeavour

| Target | Module | What the learner should see or check | Pairs available |
| --- | --- | --- | :---: |
| Thu 14 Jan | [17 · From our experiments to a vocabulary](video-course-outline.md#module-17--from-our-experiments-to-a-vocabulary) | Match a teaching card to its machine record. Predict the overlapping batches and final partial batch. | 0/3 |
| Fri 15 Jan | [18 · From an intention to a verified workflow](video-course-outline.md#module-18--from-an-intention-to-a-verified-workflow) | Check an intention against two implementations. Both return five results. Count how many inputs each reads. | 0/3 |
| Sat 16 Jan | [19 · One hundred messages in the right order](video-course-outline.md#module-19--one-hundred-messages-in-the-right-order) | Keep each chat in order during recovery. Confirm that G2 appears while the direct chat waits. | 0/3 |
| Sun 17 Jan | [20 · One hundred readers recover together](video-course-outline.md#module-20--one-hundred-readers-recover-together) | Try four retry schedules. Only five groups meet both limits. Review playback and sample links across all five parts. | 0/3 |

**Part 5 review** · Aim for 60 published pairs across 20 modules by Sun 17 Jan. Verify the full index, all 60 pairs and the 100-reader assignment.

## Can we finish in 20 days?

**30 December pace check.** Module 03 adds 8 min 7 s of viewing. The 51 remaining videos would run for about 2 h 18 min at the same average length.

**Forecast.** Local production is one module ahead of the calendar. There are 17 modules left and 18 calendar days from 31 December through 17 January. Only the original 01.1 is public. The date for public completion depends on hosting and playback review. Check both counts again after Module 04.

If work carries over, finish the first incomplete pair before advancing. Keep the original dates visible. Add a revised finish date to the log using the number of sessions actually needed per module. For example, one extra session moves the finish to 18 January. Reuse tested labs and the same player and drawing templates to save time. Keep the caption, code and playback checks.

## Session checklist

Use **Intuition → Specification → Verification** across the three videos. Give each video one question, a prediction to pause on and a sample the learner can run immediately afterwards. Aim for about three minutes per video.

- [ ] Write the expected result first. Run the three TypeScript samples against RxJS 7.8.2. Check timing, cancellation and sharing where they affect the result.
- [ ] Prepare short scripts and editable scenes from the tested traces. Check the words, figures and credits against the [lesson sources](video-course-outline.md#the-five-parts).
- [ ] Save each MP4 outside GitHub with matching `.en.srt` and `.en.vtt` files. Keep the narration script and editable scene text for [future translations](video-course-outline.md#captions-and-translations).
- [ ] Compare the narration, captions and animation with the test output. Check that code is legible on a phone and captions leave important labels visible.
- [ ] Publish the three pairs. From the [course entry page](https://netxpert.ch/rxjs-deep-dive-course-gpt/), test playback, seeking, captions on and off, downloads, the three sample links and the next lesson.
- [ ] Update the counts, calendar row and [review log](#review-log). Mark a module complete after all three pairs pass. Update the [main workplan](https://github.com/hansschenker/rxjs-gpt-workplan#where-to-resume) with the next step. After Module 20, check all 60 entries and return to the queued research.

## Local course folder

Store the private master copy in the local course directory. Create a numbered folder for each module as it is produced. Keep each video beside its subtitle files and offline player. For example, the first video keeps the name **Our RxJS Journey** inside `videos/Module-01/`, even though its original web address uses Lesson 00.

| Local path within the course | Purpose |
| --- | --- |
| `videos/Module-01/index.html` | Play the three videos, choose a chapter or transcript line and open the matching sample. |
| `videos/Module-01/Our-RxJS-Journey.mp4` | Local edition with the closing credit. Keep all three videos next to the player. |
| `videos/Module-01/Our-RxJS-Journey.en.srt` and `.en.vtt` | Edit or translate a copy, then choose **Load SRT or VTT** in the local player. **Restore English** returns to the original captions. |
| `videos/Module-01/Our-RxJS-Journey.pdf` | Illustrated reading companion. |
| `videos/Module-01/01-2-stations.mp4` | Follow the two replies at 380 and 430 ms. |
| `videos/Module-01/01-3-freshness.mp4` | Find the 80 ms error that the final screen hides. |
| `videos/Module-01/samples/index.html` | Run the three examples offline. |
| `videos/Module-01/YouTube/` | Titles, descriptions and chapter timestamps for the three test uploads. |

Extract each module ZIP directly into **videos**. Each archive has one top-level folder, from `Module-01` through `Module-20`. Keep personal paths private. Record **ready locally** and **published** separately. The local player works without a server. Other viewers still need a hosted copy.

## Browser delivery

**Keep the player at [netxpert.ch](https://netxpert.ch/rxjs-deep-dive-course-gpt/).** Use a separate, approved host for playable video. Keep scripts, editable scene definitions, captions, the lesson index, sample code and tests in the repository. Store only public playback links here. Keep account details, private links and temporary access tokens out of the index.

1. **YouTube testing.** Hans will test the local editions on YouTube. Check one lesson on a phone and a desktop. Confirm that a viewer can play, pause, seek, turn English captions on and off and reach the sample. Keep the MP4 download available where supported. If hosting is pending, continue production privately and count those videos as awaiting publication.
2. **Move 01.1 safely.** The [current build](https://github.com/hansschenker/hansschenker.github.io/blob/529c7b13aa45ac0310e5bb74078203413edf33e7/.github/workflows/pages.yml#L164-L183) copies the MP4 from `videos/00/`. The [opening check](videos/check-journey.mjs) also reads that file. Test the external copy, then update the player, download links, verification and site build together. Keep all eight chapter starts and 51 caption cues working. Check the public page before removing the old tracked file.
3. **Keep later releases small.** The [ignore rules](.gitignore) cover common local video exports. They do not remove an already tracked file or erase earlier revisions. Review the files staged for every release. Keep video binaries out of commits, release attachments and site builds.

## Review log

| Date | Work and evidence | Time and forecast | Resume |
| --- | --- | --- | --- |
| 28 Dec 2026 | Setup. [01.1 published](https://netxpert.ch/rxjs-deep-dive-course-gpt/). [Opening video check](videos/check-journey.mjs) passed for the original MP4, 51 matching cues and eight chapter starts. All four [sample tests](labs/video-course/01/module.test.mts) passed. Offline bundle tested with all eight chapters, English captions and SRT and WebVTT import. | Baseline only. First full pace check on 30 Dec. | 01.2, then 01.3. |
| 28 Dec 2026 | Module 01 ready locally. Three 1080p videos with closing credits, 22 chapters and 121 matching English cues. The offline player, interactive [TypeScript examples](labs/video-course/01/) and [four tests](labs/video-course/01/module.test.mts) passed. | 8 min 6 s of viewing. Production started ahead of schedule. Publication of the new editions is pending. | YouTube testing for 01.1–01.3. Next production is 02.1. |
| 30 Dec 2026 | [Module 02](videos/02/README.md) ready offline. Three narrated 1080p videos, 21 chapters and 105 English cues. All [12 new tests](labs/video-course/02/module.test.mts) and four earlier tests passed. Checked all chapter seeks, caption import and links to the lab. | About 25 minutes from setup through local review, with overlapping tasks. [Timing and checks](videos/02/README.md#local-review). Three new videos await public playback. | 03.1, then 03.2 and 03.3. Check YouTube playback for the earlier modules when links are available. |
| 30 Dec 2026 | [Module 03](videos/03/README.md) ready offline. Three narrated 1080p videos, 21 chapters and 105 English cues. All [13 new tests](labs/video-course/03/module.test.mts) and 16 earlier tests passed. Checked the extracted player and all eight lab settings. | About 19 minutes through [local review](videos/03/README.md#local-review). 8 min 7 s of viewing. Local production is one module ahead. No new public videos. | 04.1, then 04.2 and 04.3. Check hosted playback when links are available. |

Add one row per session with the date, pairs published, links to playback and test evidence, time spent, any blocker, the current forecast and the next unfinished pair.

[Back to the next session](#where-to-resume) · [Course home](README.md)
