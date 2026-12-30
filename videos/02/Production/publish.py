"""Build English captions, chapters and the private upload notes with Python 3.
With --mux, package a rendered film and its edited narration. All input assets stay local.
"""
from pathlib import Path
import json,sys,subprocess
D=Path(__file__).resolve().parent
root=D.parent
work=Path.cwd()
spec=json.loads((D/'script.json').read_text(encoding='utf8'))
descs=[
'A saved station search contains two spaces that are easy to miss. Follow the four edits through LINQ to Objects and RxJS map. Then replace one card with spaces. How many values come out?',
'Two clerks have the same four searches and the same rule. Why does one hand back a single card while the other hands back two? Move take(2) across filter and test your answer.',
'An iterator and an Observable find the same two matches. Count every card they inspect, including the one that gets rejected. What changes if the traveller stops typing?'
]
def stamp(time,vtt):
    ms=round(time*1000)
    return f"00:{ms//60000:02}:{ms//1000%60:02}"+('.' if vtt else ',')+f"{ms%1000:03}"
def wrap(s):
    if len(s)<=40:return s
    def loss(j):
        head=s[:j].split()[-1].lower()
        return abs(2*j-len(s))+ (15 if head in 'a an of with in into the at to for that'.split() else 0)-(13 if s[j-1] in ',.?' else 0)
    i=min((j for j,z in enumerate(s) if z==' ' and max(j,len(s)-j-1)<=42),key=loss)
    return s[:i]+'\n'+s[i+1:]
def put(p,s):p.write_text(s.rstrip()+'\n',encoding='utf8')
chapters=[]
for n,lesson in enumerate(spec,1):
    name=lesson["stem"]
    start=0;lst=[];sub=[]
    for group in lesson["scenes"]:
        lst.append([start,group['title']])
        for cue in group["cues"]:
            a=start+cue["start"];b=start+cue["end"]
            assert (not sub or sub[-1][1]<a) and a<b<=start+group["seconds"]
            sub.append((a,b,wrap(cue["line"])))
        start+=group["seconds"]
    duration=start+6
    chapters.append(dict(duration=duration,chapters=lst))
    print(name, duration,len(lst),len(sub))
    for fmt in ('srt','vtt'):
        v=fmt=='vtt'
        lines=[('' if v else str(j)+'\n')+stamp(a,v)+' --> '+stamp(b,v)+'\n'+line for j,(a,b,line) in enumerate(sub,1)]
        put(root/f'{name}.en.{fmt}',('WEBVTT\n\n' if v else '')+'\n\n'.join(lines))
    title=lesson['title']+' | RxJS Deep Dive '+lesson['number']
    ch='\n'.join(f'{int(k)//60:02}:{int(k)%60:02} '+caption for k,caption in lst)
    url='https://github.com/hansschenker/rxjs-deep-dive-course-gpt/'
    desc=f"""{title}

{descs[n-1]}

{ch}

TypeScript example
{url}blob/main/labs/video-course/02/{name}.mts

All three samples and tests
{url}tree/main/labs/video-course/02

Course outline
{url}blob/main/video-course-outline.md#module-02--how-linq-made-queries-composable

Hans Schenker · Author and teaching direction
Created with the help of ChatGPT by OpenAI. English AI narration.
"""
    (root/'YouTube').mkdir(exist_ok=True)
    put(root/'YouTube'/f'02-{n}.txt',desc)
    if '--mux' not in sys.argv or ('--only' in sys.argv and str(n)!=sys.argv[sys.argv.index('--only')+1]):continue
    ffmeta=f';FFMETADATA1\ntitle={title}\nartist=Hans Schenker and ChatGPT (OpenAI)\nalbum=RxJS Deep Dive\ncomment=Created with the help of ChatGPT by OpenAI. English AI narration. RxJS 7.8.2.\n'
    for (a,s),(b,_) in zip(lst,lst[1:]+[[duration,'']]):
        ffmeta+=f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(a*1000)}\nEND={round(b*1000)}\ntitle={s}\n'
    put(work/f'chapters{n}.txt',ffmeta)
    def run(args):subprocess.run(['ffmpeg','-loglevel','error','-y',*args],check=True)
    run(['-i',f'movie{n}.mp4','-i',f'narration{n}.wav','-i',root/f'{name}.en.srt','-f','ffmetadata','-i',f'chapters{n}.txt','-map','0:v','-map','1:a','-map','2:s','-map_metadata','3','-map_chapters','3','-c:v','copy','-af','highpass=f=58,volume=3dB,alimiter=limit=0.88:attack=5:release=70:level=false:latency=true','-ar','48000','-ac','2','-c:a','aac','-b:a','160k','-metadata:s:a:0','language=eng','-c:s','mov_text','-disposition:s:0','0','-metadata:s:s:0','language=eng','-metadata:s:s:0','handler_name=English','-movflags','+faststart',root/f'{name}.mp4'])
    run(['-ss','2.75','-i',f'movie{n}.mp4','-frames:v','1','-q:v','2',root/f'{name}.jpg'])
put(root/'chapters.json',json.dumps(chapters,indent=2,ensure_ascii=False))
