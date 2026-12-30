"""RxJS Deep Dive / Module 03. Deterministic vector motion in 960 x 540 design units."""
import cairo, math,sys,json,mmap,os
from pathlib import Path
from math import sin,cos,pi
from functools import lru_cache
D=Path(__file__).resolve().parent
W,H,FPS=1920,1080,30
navy='#12293f'; slate='#425870'; paper='#fbf8ef'; white='#ffffff'; teal='#007968'; mint='#a1ece0'; gold='#ffc453'; orange='#dd6b30'; burnt='#a44217'; red='#bd3a35'; light='#d6e5df'; dim='#536471'; sky='#d1efeb'
font='Space Grotesk';mono='DejaVu Sans Mono'
clamp=lambda p:max(0.,min(1.,p))
def ease(t,start,length=.55):
    p=clamp((t-start)/length)
    return p*p*(3-2*p)
def interp(t,keys):
    if t<=keys[0][0]:return keys[0][1]
    for (a,x),(b,y) in zip(keys,keys[1:]):
        if t<=b: return x+(y-x)*(t-a)/(b-a)
    return keys[-1][1]
@lru_cache(None)
def rgb(col):return tuple(int(col[i:i+2],16)/255 for i in (1,3,5))
def ink(col,a=1):c.set_source_rgba(*rgb(col),a)
def square(x,y,w,h,col,a=1):
    c.rectangle(x,y,w,h);ink(col,a);c.fill()
def roundpath(x,y,w,h,r):
    r=max(0,min(w/2,h/2,r));c.new_sub_path()
    for u,v,i in [(x+w-r,y+r,3),(x+w-r,y+h-r,0),(x+r,y+h-r,1),(x+r,y+r,2)]:c.arc(u,v,r,i*pi/2,(i+1)*pi/2)
    c.close_path()
def box(x,y,w,h,col,r=9,a=1):
    roundpath(x,y,w,h,r);ink(col,a);c.fill()
def edge(x,y,w,h,col,r=9,lw=1.5,a=1):
    roundpath(x,y,w,h,r);ink(col,a);c.set_line_width(lw);c.stroke()
def disc(x,y,r,col,a=1):
    c.arc(x,y,max(.01,r),0,2*pi);ink(col,a);c.fill()
def line(x,y,X,Y,col,w=1,a=1):
    c.move_to(x,y);c.line_to(X,Y);c.set_line_width(w);ink(col,a);c.stroke()
def poly(col,*coords,a=1):
    c.move_to(coords[0],coords[1])
    for i in range(2,len(coords),2):c.line_to(coords[i],coords[i+1])
    c.close_path();ink(col,a);c.fill()
def txt(x,y,s,sz=20,col=navy,b=1,align='l',family=font,a=1,fit=None):
    if a<=0:return
    s=str(s)
    c.select_font_face(family,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if b else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(sz);w=c.text_extents(s).x_advance
    if fit and w>fit:
        c.set_font_size(sz*fit/w);w=c.text_extents(s).x_advance
    xx=x-(w if align=='r' else w/2 if align=='c' else 0)
    c.move_to(xx,y);ink(col,a);c.show_text(s)
def label(x,y,s,col=teal,sz=14,align='l',a=1):txt(x,y,s,sz,col,0,align,mono,a)
def pill(x,y,w,s,bg=teal,fg=white,sz=16,a=1):
    box(x,y,w,33,bg,16,a);txt(x+w/2,y+22,s,sz,fg,1,'c',a=a,fit=w-13)
def swiss(x,y,k=1):
    c.save();c.translate(x,y);c.scale(k,k)
    poly('#e65144',5,0,29,0,24,17,0,17)
    line(9,8.5,20,8.5,white,2.8);line(14.5,3,14.5,14,white,2.8);c.restore()

raw=None
def train_bg(t):
    global raw
    if raw is None:
        file=open(D/'train/title.bgra','rb')
        raw=mmap.mmap(file.fileno(),0,access=mmap.ACCESS_COPY)
    i=min(191,max(0,int(t*30)))
    arr=memoryview(raw)[i*1040*1080*4:(i+1)*1040*1080*4]
    im=cairo.ImageSurface.create_for_data(arr,cairo.FORMAT_RGB24,1040,1080)
    square(0,0,960,540,navy)
    c.save();c.move_to(584,0);c.line_to(960,0);c.line_to(960,540);c.line_to(450,540);c.line_to(450,380);c.close_path();c.clip()
    c.scale(.5,.5);c.set_source_surface(im,880,0);c.paint();c.restore();im.finish()
    poly(navy,0,0,587,0,458,370,458,540,0,540)
    # A narrow edge joins the course's Alpine shot to this lesson's title.
    poly(navy,450,350,465,350,450,540,438,540)
def cover(part,t,credit=False):
    train_bg(t)
    swiss(56,51,1.28);txt(106,73,'RxJS Deep Dive',26,paper)
    if credit:
        label(57,131,'MODULE 03    /    VIDEO 03.'+str(part),mint,15)
        txt(55,201,'Hans Schenker',45,paper)
        txt(57,234,'Author and teaching direction',21,'#d1e4ed',0)
        rail(57,275,338,t/5)
        txt(56,328,'Created with the help of',22,paper,0)
        txt(54,382,'ChatGPT by OpenAI',38,gold,fit=386)
        txt(56,417,'AI co-author and production assistance',18,'#d1e4ed',0,fit=375)
        label(57,479,'ENGLISH AI NARRATION',mint,14)
    else:
        label(57,132,'VIDEO 03.'+str(part)+'   /   RxJS 7.8.2',mint,16)
        titles=[['What changes when','the producer takes','the initiative?'],['What does an','Observer hear?'],['One result or','many over time?']][part-1]
        for j,s in enumerate(titles):
            p=ease(t,.04+j*.08,.42)
            yy=(190+j*59) if part==1 else 226+j*65
            txt(53-14*(1-p),yy,s,54 if part>1 else 46,(gold if j==len(titles)-1 else paper),a=p,fit=409)
        rail(57,373,338,t/4.5)
        txt(56,434,'Hans Schenker',22,paper)
        txt(56,466,'with ChatGPT by OpenAI',18,'#d1e4ed',0)
def rail(x,y,w,p):
    line(x,y,x+w,y,'#47647b',2);line(x,y,x+w*clamp(p),y,mint,2)
    for j in range(8):disc(x+j*w/7,y,3,mint if j/7<=p else '#47647b')
    disc(x+w*clamp(p),y,5,gold)
def tick(x,y,ok,sz=15):
    disc(x,y,sz,teal if ok else red)
    if ok:line(x-sz*.51,y,x-sz*.14,y+.38*sz,white,2.7);line(x-sz*.14,y+.38*sz,x+.49*sz,y-.4*sz,white,2.7)
    else:
        for d in (-1,1):line(x-sz*.38,y-sz*.38*d,x+sz*.38,y+sz*.38*d,white,2.7)
def note(x,y,title,sub,t,start=0,color=navy):
    a=ease(t,start);yy=y+9*(1-a)
    label(x,yy,title,teal if color==navy else color,15,a=a)
    txt(x,yy+35,sub,27,color,a=a,fit=370)
def tinytrain(x,y,col,t):
    c.save();c.translate(x,y)
    box(-92,0,91,24,col,4);poly(col,-12,0,-2,0,9,17,9,24,-16,24)
    poly(navy,-8,3,-3,3,4,14,-8,14)
    for i in range(4):box(-84+i*17,4,13,10,paper,1.5)
    line(-92,18,7,18,paper,2);line(-52,0,-44,-6,navy,2);line(-44,-6,-59,-10,navy,2);line(-65,-10,-48,-10,navy,2)
    for i in [-81,-66,-23,-8]:disc(i,25,4,navy);disc(i,25,1.6,paper)
    c.restore()

# All times are in scene seconds. The final 100 design units are kept clear for subtitles.
script=json.loads((D/'script.json').read_text())
sheets=['Intuition','Specification','Verification']
cloud='#e1f2ed'; peach='#ffe4d4'; steel='#c8d8d4'; smoke='#ecf0eb'

cards=['B','Be','Ber','Bern']
def title(text,tag):
    square(0,0,960,540,paper);swiss(53,33);txt(91,48,'RxJS Deep Dive',18)
    label(251,47,'03.'+str(part)+'   /   '+sheets[part-1].upper(),teal)
    label(905,47,f'{idx+1:02}   {tag.upper()}',teal,14,'r')
    txt(52,114+6*(1-ease(t,0)),text,39,fit=850)
    for i in range(7):
        box(53+i*123,500,114,3,light,1.5)
        if i<=idx:box(53+i*123,500,114*(1 if i<idx else clamp(t/length)),3,teal,1.5)
def step(m,d=.55):return ease(t,m,d)
def lift(x,y,text,when,col=navy,sz=26,width=850,center=False,face=font):
    p=step(when)
    txt(x,y+10*(1-p),text,sz,col,1,'c' if center else 'l',face,a=p,fit=width)
def mid(y,s,m=0,col=navy,sz=27):
    lift(480,y,s,m,col,sz,842,True)
def arrow(x,y,X,col=teal,a=1,w=3):
    k=1 if X>=x else -1
    line(x,y,X-k*8,y,col,w,a)
    poly(col,X,y,X-12*k,y-7,X-12*k,y+7,a=a)
def counter(x,y,n,p=1):
    if p<=0:return
    c.save();c.translate(x,y);c.scale(p,p)
    disc(0,2,20,'#bb742c');disc(0,0,20,gold);disc(0,0,15,'#f2a938');disc(0,0,13,'#ffcf67')
    txt(0,7,n,19,navy,1,'c',mono);c.restore()
def ticket(x,y,s,num,w=182,h=111,state='base',p=1,quote=True,coin=0):
    if p<=0:return
    c.save();c.translate(x,y+13*(1-p));c.scale(.92+.08*p,.92+.08*p)
    if p<1:c.push_group()
    bg,fg,strip,cap={
    'base':(white,navy,navy,paper),'ok':(cloud,teal,teal,white),
    'no':(peach,burnt,burnt,white),'muted':(smoke,'#828d8c','#ccd5d2',slate),
    'focus':(navy,white,gold,navy),'dark':(navy,white,teal,white)
    }[state]
    X=-w/2;Y=-h/2;bh=min(29,h*.32)
    box(X+1,Y+4,w,h,navy,8,.08);box(X,Y,w,h,bg,8)
    edge(X,Y,w,h,strip,8,1.6,.65 if state!='base' else .23)
    box(X,Y,w,bh,strip,8);square(X,Y+bh/2,w,bh/2,strip)
    if h>=88:label(X+12,Y+bh*.70,'CARD   0'+str(num),cap,13)
    else:label(X+10,Y+bh*.75,'0'+str(num),cap,12)
    for j in range(6):square(w/2-40+j*5,Y+bh*.27,(1,3,1,2,3,1)[j],bh*.44,cap,.74)
    size=min(33,h*.35)
    txt(0,bh*.5+size*.32,'"'+s+'"' if quote else s,size,fg,1,'c',mono,fit=w-16)
    for i in (1,-1):disc(i*w/2,Y+bh,4.8,paper)
    if coin:counter(w/2-6,Y+5,coin)
    if p<1:c.pop_group_to_source();c.paint_with_alpha(p)
    c.restore()
def row(y,vals=cards,states=None,starts=None,coins=None,w=188,x0=155,dx=216,h=111):
    for i,s in enumerate(vals):
        ticket(x0+i*dx,y,s,i+1,w,h,states[i] if states else 'base',step(starts[i]) if starts else 1,coin=coins[i] if coins else 0)
def code(x,y,w,rows,stages,caption,size=21):
    h=63+len(rows)*36
    box(x,y,w,h,navy,12)
    label(x+21,y+30,caption,mint,14)
    line(x+20,y+44,x+w-20,y+44,'#3a5267')
    active=-1
    for when,k in stages:
        if t>=when:active=k
    for j,s in enumerate(rows):
        yy=y+73+j*36
        if j==active:box(x+9,yy-25,w-18,34,'#2c495b',5)
        txt(x+21,yy,s,size,gold if j==active else paper,1 if j==active else 0,'l',mono,fit=w-41)
def route(y,values,when,inks=None):
    xs=[193,480,767]
    for i,(s,time) in enumerate(zip(values,when)):
        p=step(time)
        col=(inks or [navy,teal,navy])[i]
        if i:arrow(xs[i]-168,y,xs[i]-121,teal,p)
        box(xs[i]-112,y-32,224,64,col,9,p)
        txt(xs[i],y+8,s,23,white,1,'c',mono,p,200)
def split(i,name,left,right,st1,st2):
    yy=196+i*88
    line(55,yy+39,905,yy+39,light,1.2)
    lift(56,yy+9,name,st1,slate,22,223)
    lift(306,yy+9,left,st1,navy,24,240,False,mono)
    arrow(531,yy,605,teal,step(st2))
    lift(645,yy+9,right,st2,teal,24,255,False,mono)

# Lesson 03.1. The two desks stay fixed as control and values travel.
def ledger(x,y,heading,items,when):
    box(x+3,y+4,392,236,navy,9,.08);box(x,y,392,236,white,9)
    box(x,y,392,48,navy,9);square(x,y+36,392,12,navy)
    label(x+21,y+30,heading,mint,16)
    for k,s in enumerate(items):
        yy=y+80+43*k;line(x+18,yy+11,x+375,yy+11,light,1)
        label(x+21,yy,'0'+str(k+1),dim,14)
        lift(x+102,yy,s,when+.94*k,navy,24,229,False,mono)
def desk(x,y,name,col):
    box(x,y,200,92,col,10)
    txt(x+100,y+55,name,25,paper,1,'c',fit=178)
    for dx in [18,175]:square(x+dx,y+92,7,14,col)
    line(x-8,y+106,x+208,y+106,col,4)
def desks(one):
    desk(55,187,'Iterator' if one else 'Source',navy)
    desk(705,187,'Reader' if one else 'Observer',teal)
    arrow(678,194,282,slate)
    arrow(282,270,678,teal)
    label(480,167,'ASK FOR ONE' if one else 'CONNECT ONCE',slate,15,'c')
    label(480,313,'RESPONSE' if one else 'DELIVERY',teal,15,'c')
def packet1(y,s,start,reverse=False,d=.89,color=teal):
    if t<start or t>start+d+.42:return
    a=step(start,.13)*(1-step(start+d+.2,.2));x=340+280*step(start,d)
    if reverse:x=960-x
    w=max(89,len(s)*14+32)
    box(x-w/2,y-21,w,42,color,8,a);txt(x,y+7,s,21,navy if color==gold else white,1,'c',mono,a,w-18)
def ledgerline(y,vals,times,delayed=False):
    widths=[112,62,70,82,94,159,103] if len(vals)==7 else [112,62,70,82,94,103]
    x=57
    for j,(word,m,w) in enumerate(zip(vals,times,widths)):
        if word=='complete':w=145
        if word=='after':w=97
        p=step(m,.39)
        col=navy if word in ('before','after') else teal
        if word=='complete':col=slate
        if word=='after':
            box(x,y,w,58,gold,7,p);txt(x+w/2,y+36,word,21,navy,1,'c',mono,p,w-10)
        else:
            box(x,y,w,58,col,7,p);txt(x+w/2,y+36,word,22,white,1,'c',mono,p,w-11)
        x+=w+16
def scene1(i):
    if i==0:
        title('Two readers, the same four lines','Station finder')
        ledger(57,150,'SHEET   01',cards,5.35);ledger(508,150,'SHEET   02',cards,5.85)
        mid(433,'Which reader asked for each card?',14.12,teal,26)
    if i==1:
        title('How does the reader discover the end?','Pull')
        desks(True)
        for j,ts in enumerate([.65,4.54,6.93,9.45,17.88]):
            packet1(194,'next()',ts,True,.76,navy)
            packet1(270,'done' if j==4 else cards[j],ts+.98,False,.84,gold if j==4 else teal)
        for k,time in enumerate([2.32,6.22,8.63,11.06,19.55]):
            x=130+175*k
            p=step(time,.43)
            if k<4:ticket(x,393,cards[k],k+1,147,83,'ok',p)
            else:
                edge(x-71,352,142,82,steel,8,2,step(13.1))
                if t<19.55:lift(x,403,'?',13.4,slate,30,117,True)
                else:
                    box(x-71,352,142,82,gold,8,p)
                    txt(x,403,'done',25,navy,1,'c',mono,p)
    if i==2:
        title('Erik Meijer’s question at Microsoft','Rx.NET')
        for j,(head,x1,x2,src,dst) in enumerate([('PULL',211,741,'IEnumerator<T>','Reader'),('PUSH',211,741,'IObservable<T>','IObserver<T>')]):
            y=198+j*135;m=[.4,9.4][j];p=step(m)
            label(55,y-42,head,teal,15,a=p)
            for x,s,col in [(x1,src,navy),(x2,dst,teal)]:
                box(x-155,y-28,310,64,col,8,p);txt(x,y+12,s,25,white,1,'c',mono,p,287)
            if j==0:
                arrow(565,y-3,380,navy,step(5.12));lift(468,y-18,'MoveNext()',5.1,navy,18,172,True,mono)
                lift(468,y+32,'Read Current',7.5,slate,17,172,True)
            else:
                arrow(565,y-22,380,slate,step(9.84));lift(470,y-36,'Subscribe',9.82,slate,17,165,True,mono)
                arrow(380,y+23,565,teal,step(14.1));lift(472,y+8,'OnNext',14.13,teal,19,165,True,mono)
        mid(427,'The source can announce the end with OnCompleted.',18.7,navy,23)
    if i==3:
        title('Connect once and receive the whole deck','Push')
        desks(False);packet1(194,'subscribe',4.28,True,1.08,navy)
        for j,m in enumerate([5.6,6.66,7.72,8.78]):
            packet1(270,cards[j],m,False,.68,teal)
            ticket(130+175*j,394,cards[j],j+1,147,83,'ok',step(m+.67,.42))
        packet1(270,'complete',10.65,False,1.3,gold)
        box(752,353,153,82,gold,8,step(11.9))
        lift(828,402,'complete',11.98,navy,21,130,True,mono)
        if t>14.4:
            box(280,176,400,43,paper)
            lift(480,202,'No fifth request',14.4,navy,22,382,True)
    if i==4:
        title('Which appears first in the log?','Your prediction')
        code(55,135,850,["show('before')","from(cards).subscribe({ next: show,","  complete: () => show('complete') })","show('after')"],[(4.88,0),(7.14,1),(8.35,2),(9.52,3)],'TYPESCRIPT   /   OBSERVER LOG',22)
        for j,(s,m) in enumerate([('Bern first',13.95),('after first',15.84)]):
            x=56+436*j;p=step(m)
            box(x,359,407,66,cloud if not j else '#ffebbb',9,p)
            txt(x+204,399,s,26,navy,1,'c',mono,p)
    if i==5:
        title('Both runs finish in the same turn','Sample 03.1')
        label(55,170,'PULL    /    for...of',teal,16)
        ledgerline(185,['before',*cards,'after'],[.06,.38,.63,.89,1.21,3.3])
        label(55,289,'PUSH    /    from(cards)',teal,16,a=step(.55))
        ledgerline(304,['before',*cards,'complete','after'],[.45,.74,1.08,1.36,1.64,2.48,3.56])
        mid(422,'Every card arrives before subscribe returns.',5.1,navy,24)
        if t>17.9:
            square(35,379,891,59,paper)
            mid(422,'Who initiates each delivery?',17.95,teal,27)
    if i==6:
        title('Move the deliveries ten milliseconds later','Try sample 03.1')
        code(56,149,846,["from(cards).pipe(observeOn(clock, 10))"],[(2.69,0)],'RxJS   /   VIRTUAL CLOCK',24)
        label(55,300,'0 ms',navy,17,a=step(4.6));label(297,300,'10 ms',teal,17,a=step(9.37))
        for j,(s,m) in enumerate(zip(['before','after','B','Be','Ber','Bern','complete'],[4.9,5.73,10,10.53,11.06,11.59,12.3])):
            x=[56,171,296,388,476,576,686][j];w=[104,92,82,78,90,100,152][j];p=step(m,.4)
            box(x,319,w,57,navy if j==0 else gold if j==1 else teal,6,p)
            txt(x+w/2,354,s,21,navy if j==1 else white,1,'c',mono,p,w-12)
        line(276,284,276,384,steel,2,step(5.85))
        mid(431,'Same initiative. Different timing.',14.1,teal,25)

# Lesson 03.2. The board retains the most recent value. The trace also retains the ending.
def board2(x,j):
    for dx in (45,355):
        square(x+dx,140,6,40,slate)
    box(x+3,175,398,158,slate,13,.13);box(x,169,398,158,navy,13)
    label(x+24,205,'BERN   /   FEED 0'+str(j+1),mint,15)
    txt(x+24,257,'Platform',30,white)
    line(x+24,278,x+227,278,slate,1.5)
    for i in range(6):box(x+24+i*34,297,24,5,gold if i<3 else slate,2)
    p=step(5.58+j*.62,.75)
    box(x+258,185,120,126,'#233e57',9)
    c.save();c.translate(x+318,248);c.scale(1,max(.01,abs(1-2*p)))
    txt(0,31,'A' if p>.5 else '–',95,gold,1,'c',mono)
    c.restore()
    square(x+258,246,120,4,navy)
    for dx in (254,373):box(x+dx,240,10,16,slate,3)
    p=step([9.55,11.81][j]);col=[teal,burnt][j]
    box(x,341,398,47,[cloud,peach][j],7,p)
    disc(x+27,365,7,col,p);lift(x+47,372,['Finished normally','Connection lost'][j],9.55 if not j else 11.81,col,21,327)
def notif(x,y,w,s,tm,col=teal,fg=white):
    p=step(tm,.42)
    box(x-w/2,y-29+7*(1-p),w,58,col,9,p)
    txt(x,y+8+7*(1-p),s,23,fg,1,'c',mono,p,w-17)
def scene2(i):
    if i==0:
        title('What did the screens leave out?','Departure board')
        for j in (0,1):board2(56+450*j,j)
        if t>18:
            square(45,391,869,53,paper)
            mid(431,'How would you tell the two runs apart?',18.11,teal,24)
    if i==1:
        title('Three ways to notify a reader','Rx.NET to RxJS')
        for x,h in [(55,'WHAT HAPPENED'),(305,'.NET   /   IObserver<T>'),(646,'RxJS   /   Observer<T>')]:
            label(x,155,h,teal,15)
        for j,(word,net,js,tm) in enumerate([('A value','OnNext(A)','next(A)',5.06),('Normal ending','OnCompleted()','complete()',9.5),('Failure','OnError(err)','error(err)',13.67)]):
            y=205+j*88
            line(55,y+44,905,y+44,light,1.5)
            lift(55,y+8,word,tm,navy,23,229)
            lift(305,y+8,net,tm,navy,22,210,False,mono)
            arrow(508,y,600,teal,step(17.9+.4*j))
            lift(646,y+8,js,18.18+.4*j,teal if j!=2 else burnt,24,253,False,mono)
    if i==2 or i==3:
        bad=i==3
        title('Can a failure be followed by complete?' if bad else 'How many notifications for one letter?', 'Error' if bad else 'Completion')
        if bad:
            code(54,142,852,["concat(of('A'),", "  throwError(() => new Error('offline')))"],[(.1,0),(5.85,1)],'RxJS   /   FAILURE',22)
        else:code(54,142,852,["of('A').subscribe(observer)"],[(.46,0)],'RxJS   /   SUCCESS',24)
        y=332 if bad else 302
        label(54,y+5,'OBSERVER',slate,16)
        line(168,y,207,y,steel,3)
        a,b=(3.98,6.01) if bad else (5.,9.55)
        notif(299,y,186,"next('A')",a)
        arrow(405,y,464,slate,step(b-.43))
        notif(626,y,302 if bad else 241,"error('offline')" if bad else 'complete()',b,burnt if bad else navy)
        line(807,y-30,807,y+30,burnt if bad else navy,6,step(b+.64))
        if bad:
            if t<15.18:lift(862,y+12,'?',9.81,slate,36,58,True)
            mid(421,'The error ends this run.',15.22,burnt,26)
        else:
            for x,s,m in [(237,'1 value',15.23),(674,'2 notifications',19.27)]:
                p=step(m);box(x-175,375,350,57,cloud,8,p);lift(x,412,s,m,teal,24,315,True)
    if i==4:
        title('Keep a record of each notification','Sample 03.2')
        code(55,141,850,['source$.pipe(materialize())'],[(5.04,0)],'RxJS   /   RECORD',23)
        for x,s in [(55,'SOURCE'),(310,'FIRST RECORD'),(628,'FINAL RECORD')]:label(x,278,s,slate,15,a=step(.48))
        for j,word in enumerate(('Success','Failure')):
            y=324+j*78
            lift(55,y+8,word,1.22+j*.53,navy,24,204)
            line(55,y+37,905,y+37,light,1.3)
            notif(423,y,267,"N   next('A')",10.16+.44*j)
            arrow(568,y,613,slate,step(14.44+1.99*j))
            notif(765,y,258,['C   complete','E   error'][j],14.77+1.98*j,[navy,burnt][j])
    if i==5:
        title('Which stream just completed?','Two streams')
        label(56,155,'SOURCE   /   FAILURE',slate,16)
        label(56,310,'RECORDING',slate,16,a=step(1.37))
        for y,m in [(203,.32),(355,1.39)]:line(58,y,642 if y==203 else 850,y,steel,3,step(m))
        notif(207,203,195,"next('A')",.73)
        notif(480,203,270,"error('offline')",1.84,burnt)
        line(642,175,642,231,burnt,6,step(2.51))
        for x,m in [(207,6.52),(480,14.19)]:
            p=step(m,.89)
            line(x,237,x,237+81*p,teal,2.4,p)
            poly(teal,x,243+81*p,x-7,232+81*p,x+7,232+81*p,a=p)
        notif(207,355,195,'next(N)',7.25)
        notif(480,355,195,'next(E)',14.95)
        notif(742,355,216,'complete()',3.34,navy)
        if t>=10:edge(336,166,288,74,burnt,13,3,step(10)*(1-step(14.45)))
        if t>=18.7:edge(624,318,236,74,gold,13,4,step(18.77))
        mid(432,'The error record is a value in the second stream.',15.89,teal,23)
    if i==6:
        title('What does the reader hear on cancellation?','Try sample 03.2')
        code(55,141,850,["const source$ = concat(of('A'), NEVER)",'const sub = source$.pipe(materialize()).subscribe(log)','sub.unsubscribe()'],[(.67,0),(4.8,1),(7.85,2)],'RxJS   /   CANCEL',21)
        label(55,366,'RECORDS',slate,16)
        notif(291,360,229,"N   next('A')",5.35)
        line(421,360,632,360,steel,3,step(5.91));line(632,334,632,386,slate,5,step(8.2))
        lift(663,368,'Closed by reader',8.24,slate,22,237)
        if t<15.23:mid(433,'Do we also record C?',9.71,navy,24)
        else:mid(433,'One value record. No completion record.',15.38,teal,24)


# 03.3. Keep the clock and the two sources in the same places across runs.
def job3_color(tag):
    return navy if tag=='A' else teal

def job3_value(x,y,tag,p=1,r=20):
    if p<=0:return
    col=job3_color(tag)
    c.save();c.translate(x,y);s=.66+.34*p+.11*sin(p*pi);c.scale(s,s)
    disc(0,0,r+2,paper,p);disc(0,0,r,col,p)
    txt(0,.36*r,tag,1.16*r,white,1,'c',mono,p)
    c.restore()

def job3_pair(x,y,p=1):
    if p<=0:return
    c.save();c.translate(x,y+7*(1-p));s=.85+.15*p;c.scale(s,s)
    box(-67,-23,134,46,gold,9,p)
    txt(0,8,'[A, B]',24,navy,1,'c',mono,p)
    c.restore()

def job3_pos(ms,end):
    return 238+568*ms/end

def job3_clock(now,end,ys):
    x=job3_pos(now,end)
    label(55,163,'VIRTUAL TIME',slate,16)
    for n in range(0,end+1,10):
        k=job3_pos(n,end)
        line(k,182,k,ys[-1]+21,steel,1,.85)
        txt(k,164,str(n)+' ms',18,slate,0,'c',mono)
    line(x,182,x,ys[-1]+21,gold,3)
    poly(gold,x-6,175,x+6,175,x,184)
    for y in ys:line(238,y,898,y,steel,2,.76)

def job3_end(x,y,p=1,col=navy):
    if p<=0:return
    line(x,y-17*p,x,y+17*p,col,4,p)
    disc(x,y,4.7,col,p)

def job3_source(y,tag,now,end,delivery,finish,appear=1):
    col=job3_color(tag);last=job3_pos(finish,end);x=job3_pos(delivery,end)
    txt(55,y+8,'Job '+tag,23,col,a=appear)
    if appear<=0:return
    line(238,y,job3_pos(min(now,delivery),end),y,col,4,appear)
    disc(238,y,5,col,appear)
    if now<delivery:
        dot=job3_pos(now,end)
        disc(dot,y,7,col,appear);disc(dot,y,3,paper,appear)
    else:
        if finish>delivery:
            k=job3_pos(min(finish,now),end);d=x
            while d<k:
                line(d,y,min(k,d+6),y,col,3,appear);d+=12
            if now<finish:disc(k,y,6,col,appear)
        job3_value(x,y,tag,appear,18)
    if now>=finish:job3_end(last+(26 if finish==delivery else 0),y,appear,col)

def job3_pointer(x,top,bottom,when):
    d=step(when,.66)
    if 0<d<1:
        y=top+(bottom-top)*d
        line(x,top,x,y,gold,3,.8)
        disc(x,y,8,navy);disc(x,y,4,gold)

def job3_pair_trace(y,p,end):
    x=job3_pos(end,end)
    job3_pair(x,y,p)
    job3_end(x+78,y,p)

def job3_run(i):
    # Keys below map screen seconds to virtual milliseconds. The clock
    # pauses on each answer to allow time for the explanation.
    end=50 if i>3 else 30
    ys={1:[230,322],2:[213,278,365],3:[213,278,365],4:[213,285],5:[205,267,336,400]}[i]
    knots={1:[(2,0),(6.4,10),(8.9,10),(11.65,30)],
           2:[(2.7,0),(5.95,10),(8.55,10),(10.62,30)],
           3:[(7.45,0),(10.35,10),(12.95,10),(14.9,30)],
           4:[(2.5,0),(5.45,10),(7.6,10),(10.87,30)],
           5:[(.25,0),(1.76,10),(2.55,10),(3.84,30),(8.9,30),(10.75,50)]}[i]
    now=interp(t,knots)
    job3_clock(now,end,ys)
    job3_source(ys[0],'A',now,end,30,30)
    job3_source(ys[1],'B',now,end,10,10 if end==30 else 50)
    if i==1:
        for y,n,when,caption in [(ys[0],30,11.9,'Fare'),(ys[1],10,6.65,'Platform')]:
            x=job3_pos(n,end)
            lift(x-104,y-15,caption,when,navy,20,120,True)
        if t<18:
            a=step(14.25)
            job3_end(270,405,a)
            lift(301,412,'Each job completes with its answer.',14.25,navy,22,595)
        else:mid(413,'Which letter reaches the display first?',18.1,teal,25)
    if i in (2,5):
        y=ys[2]
        txt(55,y+7,'merge',23,navy,1,'l',mono)
        for v,when,sy,tag in [(10,5.95 if i==2 else 1.76,ys[1],'B'),(30,10.62 if i==2 else 3.84,ys[0],'A')]:
            x=job3_pos(v,end)
            job3_pointer(x,sy+21,y-17,when)
            job3_value(x,y,tag,step(when+.4,.38))
        if i==2:
            job3_end(job3_pos(30,end)+26,y,step(11.18))
            if t<13.95:mid(424,'merge(a$, b$)',.5,teal,24)
            elif t<18:mid(424,'Both jobs have completed.',14,teal,23)
            else:mid(424,'Two deliveries in arrival order',18,teal,24)
        else:
            job3_end(job3_pos(50,end),y,step(10.74))
            if 5<t<10:
                pill(601,251,166,'Still open',cloud,teal,18,step(5.15)*(1-step(9.35)))
            if t>19.02:
                p=step(19.02,.85)
                c.arc(job3_pos(50,end),y,23,0,2*pi*p);ink(orange,p);c.set_line_width(3);c.stroke()
    if i==3 or i==5:
        yy=ys[-1]
        txt(55,yy+7,'forkJoin',23,navy,1,'l',mono)
        if i==3:
            lift(480,424,'forkJoin([a$, b$])',4.48,teal,24,600,True,mono)
            if 10.42<t<14.56:
                pill(325,yy-16,205,'Waiting for A',cloud,teal,18,step(10.43)*(1-step(13.9)))
            job3_pair_trace(yy,step(14.89),end)
        else:
            # Both results close at the same virtual instant. Emphasise the pair
            # when it is named in the narration, then the display's end marker.
            if 10.7<t<14.4:
                p=step(10.8)*(1-step(13.78))
                pill(425,yy-16,253,'Both jobs complete',cloud,teal,18,p)
            job3_pair_trace(yy,step(10.74),end)
            if 14<t<18.95:
                edge(733,yy-28,146,56,teal,11,3,step(14)*(1-step(18.34)))
    if i==4:
        p=step(5.2)
        dest=job3_pos(50,end)
        # Preview the scheduled close without advancing the virtual clock.
        if p:
            line(dest,ys[1]-23,dest,ys[1]+23,teal,2,p)
            label(dest,ys[1]+46,'DUE TO CLOSE',teal,14,'c',p)
        lift(476,337,'B is still open',9.7,teal,20,343,True)
        if t<13.8:mid(405,'Both answers are in by 30 ms',10.82,navy,27)
        else:
            for j,s in enumerate(['Display','Printer']):
                x=56+434*j
                box(x,367,414,58,navy,9,step(13.92+.6*j))
                lift(x+22,404,s,14+.6*j,white,24,160)
                lift(x+213,404,'When?',14.12+.6*j,gold,23,175)

def job3_opening():
    title('Two jobs at the ticket desk','Station finder')
    for j,(tag,name,when,arrives,col) in enumerate([
        ('A','Fare',4.88,16.7,navy),('B','Platform',7.04,12.18,teal)]):
        y=201+86*j
        p=step(when)
        job3_value(78,y,tag,p,23)
        lift(119,y+9,name,when,col,25,145)
        line(269,y+13,663,y+13,steel,3,p)
        for k in range(23):line(271+17*k,y+15,271+17*k,y+19,steel,2,p)
        x=358+292*step(9.53,arrives-9.53)
        if p>.01:
            c.save();c.translate(x,y-16);c.scale(.89*p,.89*p)
            tinytrain(0,0,col,t);c.restore()
        box(699,y-30,200,60,light,8,p)
        if t<arrives:txt(799,y+8,'Waiting',21,slate,1,'c',a=p)
        else:
            a=step(arrives,.32)
            box(699,y-30,200,60,col,8,a)
            txt(799,y+8,name+' ready',21,white,1,'c',a=a)
    for j,(kind,when) in enumerate([('Show B right away?',14),('Print both together?',18.25)]):
        x=56+435*j
        p=step(when)
        if j==0:
            box(x,354,408,67,navy,8,p)
            disc(x+32,387,6,mint,p)
        else:
            box(x,354,408,67,gold,8,p)
            for z in (x,x+408):disc(z,387,9,paper,p)
            for z in range(9):line(x+32,360+6*z,x+32,363+6*z,navy,1.5,p*.72)
        lift(x+58,396,kind,when,white if j==0 else navy,23,326)

def job3_swap():
    title('Swap the finishing times','Try sample 03.3')
    columns=[462,764]
    for j,x in enumerate(columns):
        label(x,161,['ORIGINAL','SWAPPED'][j],teal,16,'c',step(.17+.8*j))
        for k,tag in enumerate(['A','B'] if j else ['B','A']):
            xx=x-72+144*k
            p=step(.7+2.5*j+.57*k)
            job3_value(xx,204,tag,p,19)
            txt(xx,248,['10 ms','30 ms'][k],18,slate,0,'c',mono,p)
    label(57,200,'ARRIVAL',slate,16)
    line(55,263,907,263,steel,1.4)
    for j,which in enumerate(['Display','Printer']):
        y=303+j*64
        txt(55,y+8,which,24,navy)
        for k,x in enumerate(columns):
            known=not k or t>=(10.65 if j==0 else 14.66)
            if not known:
                txt(x,y+8,'?',26,slate,1,'c',mono,step(4.1))
            elif not j:
                for z,tag in enumerate(['A','B'] if k else ['B','A']):
                    p=step((10.66 if k else .45)+.75*z)
                    job3_value(x+(z-.5)*115,y,tag,p)
                arrow(x-25,y,x+25,slate,step(10.94 if k else 1))
            else:
                job3_pair(x,y,step(14.7 if k else .5))
    if t<10.45:mid(426,'What changes when A arrives first?',5,teal,24)
    else:mid(426,'Which rule fits a live search?',18.7,teal,24)

def scene3(i):
    if i==0:job3_opening()
    elif i==6:job3_swap()
    else:
        text,tag=[
            ('One clock for both jobs','The two inputs'),
            ('Show each answer as it arrives','Live display'),
            ('Print one ticket in input order','Printer'),
            ('What if job B stays open?','Your prediction'),
            ('The printer waits for both jobs to end','The result')
        ][i-1]
        title(text,tag)
        job3_run(i)

def draw():
    if idx==7:
        cover(part,t,True);return
    if idx==0 and t<4.8:
        cover(part,t);return
    if part==1:scene1(idx)
    elif part==2:scene2(idx)
    else:scene3(idx)
    if t>length-.32:
        p=step(length-.32,.32)
        poly(teal,-120,0,-120+1200*p,0,-240+1200*p,540,-240,540)
        poly(navy,-120,0,-142+1200*p,0,-262+1200*p,540,-240,540)
def render(n,i,preview=None,scale=2):
    global c,part,idx,t,length
    part=n;idx=i;length=script[n-1]['scenes'][idx]['seconds'] if i<7 else 6
    surf=cairo.ImageSurface(cairo.FORMAT_RGB24,round(scale*960),round(scale*540))
    c=cairo.Context(surf);c.scale(scale,scale);c.set_line_cap(cairo.LINE_CAP_ROUND)
    fo=cairo.FontOptions();fo.set_hint_style(cairo.HINT_STYLE_NONE);fo.set_hint_metrics(cairo.HINT_METRICS_OFF);c.set_font_options(fo)
    for frame in ([round(preview*FPS)] if preview is not None else range(round(length*FPS))):
        t=frame/FPS;c.save();draw();c.restore()
        if preview is not None:surf.write_to_png(f'{part}{idx+1}-{preview}.png')
        else:sys.stdout.buffer.write(surf.get_data())
if __name__=='__main__':
    n=int(sys.argv[1])
    if sys.argv[2]=='proof':
        for i in range(8):
            for s in ([2,15] if i==0 else [3,4] if i==7 else [7,19]):render(n,i,s,1)
    elif sys.argv[2]=='all':
        for i in range(8):render(n,i)
    else:render(n,int(sys.argv[2])-1,float(sys.argv[3]) if len(sys.argv)>3 else None)
