from pathlib import Path
import json,subprocess,re,sys,wave
import numpy as np
root=Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent.parent)
spec=json.loads((root/'Production/script.json').read_text())
def run(*args):return subprocess.check_output(args)
def readSubs(txt):
 txt=txt.replace("\r","")
 a=[]
 for block in re.split(r'\n\n+',txt.strip()):
  if '-->' not in block:continue
  times,words=block[block.find('00:'):].split('\n',1)
  assert all(len(s)<=42 for s in words.splitlines()),words
  assert len(words.splitlines())<=2
  a.append((times.replace(',','.'),words.strip()))
 return a
for n,(f,chap) in enumerate(zip(spec,json.loads((root/'chapters.json').read_text())),1):
 file=root/(f['stem']+'.mp4')
 probe=json.loads(run('ffprobe','-loglevel','error','-show_format','-show_chapters','-show_streams','-of','json',file))
 bytype={x['codec_type']:x for x in probe['streams']}
 v=bytype['video']
 assert v['codec_name']=='h264' and v['height']==1080 and v['width']==1920 and v['r_frame_rate']=='30/1'
 assert bytype['audio']['codec_name']=='aac' and bytype['audio']['tags']['language']=='eng'
 assert bytype['subtitle']['codec_name']=='mov_text' and bytype['subtitle']['tags']['language']=='eng'
 assert abs(float(probe['format']['duration'])-chap['duration'])<0.05
 assert [[float(a['start_time']),a['tags']['title']] for a in probe['chapters']]==chap['chapters']
 sub=readSubs(run('ffmpeg','-v','error','-i',file,'-map','0:s:0','-f','srt','-').decode())
 assert len(sub)==35
 for ext in ('vtt','srt'):
  assert readSubs((root/(f['stem']+'.en.'+ext)).read_text())==sub
 audio=np.frombuffer(run('ffmpeg','-v','error','-i',file,'-map','0:a','-ac','1','-ar','16000','-f','s16le','-'),'<i2').astype(float)/32768
 def rms(x):return float(np.mean(x*x)**.5)
 assert max(abs(audio))<.999
 assert rms(audio[-5*16000:])<.001
 offset=0
 for scene in f['scenes']:
  for q in scene['cues']:
   a,b=[int(16000*(offset+q[x])) for x in ('start','end')]
   assert rms(audio[a:b])>.012, q
  offset+=scene['seconds']
 print(file,chap['duration'],'s',len(sub),'cues',len(chap['chapters']),'chapters',v['nb_frames'],'frames',round(20*np.log10(rms(audio)),1),'dB rms',flush=True)
 subprocess.run(['ffmpeg','-v','error','-xerror','-threads','3','-i',file,'-f','null','-'],check=True)
print('Full decode and metadata checks passed.')
