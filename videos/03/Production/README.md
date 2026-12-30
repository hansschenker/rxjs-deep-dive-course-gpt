# Editing Module 03

Open **index.html** in the extracted module for offline study. The three videos include seven chapters each, a selectable subtitle track, and a six-second closing credit. The first and third run for 162 seconds each. The middle lesson runs for 163 seconds.

## Change a caption or a chapter

For a translation, copy an English SRT, retain its time codes, edit the text as UTF-8 and use **Load SRT or VTT** in the player. The imported track stays in the browser session. The original English text is available with **Restore English**.

For a permanent change to the source, edit [script.json](script.json). Each cue time is relative to its own scene. The English wording doubles as a narration script. Keep the pauses after prediction questions. From this Production directory, run the following in a working copy.

```bash
python3 publish.py
node build-player.mjs
```

These commands regenerate the captions, chapter index, upload notes and offline player. The embedded subtitles and sound in the existing MP4s stay unchanged until a new export. The code sample controls are explained in [the lab notes](../samples/README.md.in).

## Change a drawing

[scene.py](scene.py) uses Python 3, Pycairo, Space Grotesk, DejaVu Sans Mono and FFmpeg. Most scenes can be previewed immediately. For example, run the following from Production to draw a frame from the fourth chapter of 03.2 at 19 seconds.

```bash
python3 scene.py 2 4 19
```

For the title and closing credit, use the opening Alpine shot from the local Module 01 introduction. This temporary file needs about 850 MiB. The following commands assume that Module-01 and Module-03 are siblings.

```bash
mkdir -p train
ffmpeg -t 6.6 -i ../../Module-01/Our-RxJS-Journey.mp4 \
  -vf 'fps=30,crop=1040:1080:880:0' -pix_fmt bgra -f rawvideo train/title.bgra
python3 scene.py 2 proof
```

To replace the picture and keep the existing sound, first work on a copy of the module. From Production, run the following commands in Bash. They create a new file in a temporary directory. Keep the duration of each scene unchanged when reusing the sound.

```bash
set -o pipefail
mkdir -p work
python3 scene.py 2 all | ffmpeg -f rawvideo -video_size 1920x1080 \
  -framerate 30 -pix_fmt bgra -i - -vf 'scale=out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -preset veryfast -crf 16 -g 60 -colorspace bt709 \
  -color_trc bt709 -color_primaries bt709 -an work/movie2.mp4
ffmpeg -i work/movie2.mp4 -i ../03-2-notifications.mp4 -i ../03-2-notifications.en.srt \
  -map 0:v -map 1:a -map 2:s -map_metadata 1 -map_chapters 1 -c:v copy -c:a copy \
  -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 \
  -movflags +faststart work/review.mp4
```

For a new voiceover, record and edit a mono 48 kHz WAV aligned to the script. Include the silent credit interval. Put it in **work** as `narration2.wav` beside `movie2.mp4`. From **work**, run `python3 ../publish.py --mux --only 2` to replace this working copy’s MP4 and poster, then `node ../build-player.mjs`. Substitute 1 or 3 for other lessons. Check each join, the start of each chapter, subtitle timing and the closing credits. Keep all recordings, video masters and local bundles outside GitHub.

## Check a finished module

Run `python3 verify.py` in this folder with NumPy, FFmpeg and FFprobe installed. It decodes all three videos, compares the embedded track with the SRT and WebVTT files, checks chapter times and confirms that every cue contains audio. Listen to the result to check the actual words.

## Teaching sources

The .NET interface names give the historical context. The station cards and ticket desk are modern teaching examples. The diagrams show the order of calls at a readable speed. Only the timestamps in the examples measure virtual time.

- [Erik Meijer on the duality of enumeration and observation](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf)
- [Module 03 outline and predictions](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/blob/main/video-course-outline.md#module-03--from-pull-to-push-at-microsoft)
- [Who makes the next move?](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/blob/main/lessons/03-rx-net.md)
- [RxJS 7.8.2 source for materialize](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts), [merge](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/merge.ts) and [forkJoin](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/forkJoin.ts)

Hans Schenker · Author and teaching direction  
ChatGPT (OpenAI) · AI co-author and production assistance
