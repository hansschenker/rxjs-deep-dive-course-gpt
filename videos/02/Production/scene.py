"""RxJS Deep Dive / Module 02. Deterministic vector motion in 960 x 540 design units."""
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
        label(57,131,'MODULE 02    /    VIDEO 02.'+str(part),mint,15)
        txt(55,201,'Hans Schenker',45,paper)
        txt(57,234,'Author and teaching direction',21,'#d1e4ed',0)
        rail(57,275,338,t/5)
        txt(56,328,'Created with the help of',22,paper,0)
        txt(54,382,'ChatGPT by OpenAI',38,gold,fit=386)
        txt(56,417,'AI co-author and production assistance',18,'#d1e4ed',0,fit=375)
        label(57,479,'ENGLISH AI NARRATION',mint,14)
    else:
        label(57,132,'VIDEO 02.'+str(part)+'   /   RxJS 7.8.2',mint,16)
        titles=[['What did LINQ','let us ask?',''],['Which two','count?',''],['Who asks for','the next card?','']][part-1]
        for j,s in enumerate(titles):
            p=ease(t,.04+j*.08,.42)
            txt(53-14*(1-p),227+j*70,s,60,(gold if j==1 else paper),a=p,fit=422)
        rail(57,373,338,t/4.5)
        txt(56,434,'Hans Schenker',22,paper)
        txt(56,466,'with ChatGPT by OpenAI',18,'#d1e4ed',0)
def rail(x,y,w,p):
    line(x,y,x+w,y,'#47647b',2);line(x,y,x+w*clamp(p),y,mint,2)
    for j in range(8):disc(x+j*w/7,y,3,mint if j/7<=p else '#47647b')
    disc(x+w*clamp(p),y,5,gold)
def city(x,y,w,h,name,t):
    c.save();c.rectangle(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/365,h/144)
    bern=name=='Bern'
    square(0,0,365,144,'#b8e9e5' if bern else '#ffdcaa')
    disc(277,46,32,'#ffe293' if bern else '#fff3bd')
    for j,(xx,yy) in enumerate([(20,35),(187,26),(324,64)]):
        u=(xx+t*(2+j))%480-45
        poly(white,u,yy,u+16,yy-4,u+22,yy-4,u+30,yy-7,u+44,yy-2,u+59,yy,a=.8)
    if bern:
        poly('#76b9ba',0,85,41,53,66,78,126,27,171,70,221,41,260,76,287,61,365,88,365,144,0,144)
        poly(paper,91,57,126,27,151,51,129,41,124,49,118,44)
        poly('#438f94',0,99,45,79,135,95,189,60,223,75,275,87,365,67,365,145,0,145)
        for i in range(12):
            X=i*34-15;Y=88+8*sin(i*3.8)
            square(X,Y,34,50,['#e4b588','#ffe0ae','#ffefd4'][i%3])
            poly(['#cd5e3c','#974834'][i%2],X-2,Y+1,X+9,Y-15,X+28,Y-15,X+36,Y+1)
            for k in range(3):
                for n in range(2):square(X+5+10*k,Y+6+n*12,4,7,navy,.8)
        square(62,52,38,75,'#ffd5a0');poly('#853d32',54,55,79,7,108,55);square(78,4,3,10,navy)
        for i in [69,78,87]:square(i,91,5,20,navy)
        disc(81,70,14,navy);disc(81,70,11,paper);line(81,70,76,66,navy,2);line(81,70,88,68,navy,2)
        square(0,119,365,25,'#268c8e')
        for j in range(24):
            X=(j*47+4*t)%390-22;line(X,124+j%5*4,X+12+j%17,124+j%5*4,mint,1.6,.65)
        for i in range(3):
            c.arc(190+i*75,150,34,pi,2*pi);ink('#ffdeac');c.set_line_width(8);c.stroke()
        square(150,109,215,8,'#ffe7c4');square(151,105,214,4,navy)
    else:
        for i in range(23):
            X=i*18-5;Y=62+30*abs(sin(i*2.72))
            square(X,Y,18,90,'#c88163')
        for i in range(14):
            X=i*30-10;Y=83+20*sin(i*7.4)
            square(X,Y,29,80,'#704c50')
            for j in range(3):
                for k in range(5):square(X+4+j*8,Y+7+k*10,3,4,'#ffc080')
        poly(navy,83,140,89,5,92,5,101,140)
        disc(91,51,15,navy);line(77,51,105,51,'#de7657',3);line(91,1,91,32,'#ad3b33',2)
        for j in range(6):square(184+j*20,95,10,39,'#20374b')
        square(174,86,130,10,navy);square(180,82,118,6,navy);poly(navy,189,82,236,65,289,82)
        square(229,60,16,10,navy);disc(237,57,4,navy)
        square(0,132,365,17,navy)
        for j in range(4):
            X=21+j*93;disc(X,124,11,navy);square(X-2,123,4,15,navy)
    c.restore()
def board(x,y,query,t,result='',flip=1,zoom=1,hot=False):
    c.save();c.translate(x,y);c.scale(zoom,zoom)
    for d in (42,356):square(d,0,6,18,slate);square(d-6,0,18,5,navy)
    box(3,22,400,305,navy,15,.13);box(0,16,400,305,navy,15)
    label(200,48,'S T A T I O N   F I N D E R',mint,13,'c')
    for j,s in enumerate(query.upper().ljust(4)):
        X=18+j*92
        k=abs(cos(pi*clamp(flip))) if j==3 else 1
        box(X,60,86,82,'#263f56',5)
        c.save();c.translate(X+43,102);c.scale(1,max(.02,k))
        txt(0,22,s if flip>=.5 or j!=3 else '',62,gold if j==3 else paper,1,'c',mono)
        c.restore();line(X,101,X+86,101,'#102334',1.4,.9)
        for a in [X,X+82]:square(a,97,4,9,'#527087')
    if hot:edge(292,57,92,88,gold,8,2.8)
    if result:
        city(18,155,364,110,result,t)
        txt(21,300,result,29,paper);label(380,296,'STATION',mint,13,'r')
    else:
        for i in range(3):disc(173+i*27,213,5, mint,.6+.36*sin(t*5-1.7*i))
        txt(200,274,'Waiting for a reply',20,paper,0,'c')
    c.restore()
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
rawcards=['B',' Be ','Ber','Bern']
cards=['B','Be','Ber','Bern']
def title(text,tag):
    square(0,0,960,540,paper);swiss(53,33);txt(91,48,'RxJS Deep Dive',18)
    label(251,47,'02.'+str(part)+'   /   '+sheets[part-1].upper(),teal)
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
def scene1(i):
    if i==0:
        title('What did LINQ let us ask?','Station finder')
        board(55,139,'Bern',t,'Bern',zoom=.91,hot=True)
        label(475,169,'THE SAVED SEARCHES',teal,15)
        for j,s in enumerate(rawcards):
            y=209+j*57; p=step(5.1+j*1.06)
            if j==1:y-=2*step(14)
            color=gold if j==1 and t>=14 else white
            box(475,y-24,408,47,color,6,p);label(494,y+5,f'0{j+1}',slate,16,a=p)
            txt(577,y+8,'"'+s+'"',25,navy,1,'l',mono,p)
            if j==1:lift(845,y+7,'?',16,navy,27)
    if i==1:
        title('Two spaces are part of the value','Read the text')
        box(54,152,482,217,navy,14)
        for j,s in enumerate('" Be "'):
            xx=103+76*j
            if j in (1,4):
                p=step(.6+(j==4)*1.25)
                box(xx-31,202,62,92,'#2a5060',6,p)
                line(xx-19,277,xx+19,277,gold,3,p)
                for sign in [-1,1]:line(xx+19*sign,277,xx+19*sign,267,gold,3,p)
                label(xx,321,'SPACE',gold,12,'c',p)
            txt(xx,273,s,69,mint if j in (0,5) and t>=5.2 else white,1,'c',mono)
        note(586,184,'INPUT','One saved edit',t,.1)
        note(586,273,'TASK','Trim the edges',t,9.6)
        mid(421,'Which cards should stay?',14.9)
    if i==2:
        title('LINQ brought queries into C#','LINQ to Objects')
        label(57,165,'LANGUAGE INTEGRATED QUERY',teal,17,a=step(5))
        code(54,192,850,['cards.Select(text => text.Trim())'],[(13.9,0)],'C#    /    LINQ TO OBJECTS',28)
        for j,(s,m) in enumerate([('A sequence',9.3),('One rule',13.9),('A new sequence',17.9)]):
            x=56+296*j
            lift(x,373,s,m,teal if j==1 else navy,25,250)
            if j:arrow(x-86,364,x-20,teal,step(m))
    if i==3:
        title('One result for every card','Projection')
        ticket(184,230,' Be ',2,242,123,'focus')
        p=step(4.1,1.75);arrow(328,232,328+292*p,teal,p,4)
        lift(475,206,'Trim()',3.8,teal,26,190,True,mono)
        ticket(762,230,'Be',2,242,123,'ok',step(8.4))
        row(374,cards,['base','ok','base','base'],[12.7,12.2,13.4,14.1],h=84)
        for j in range(4):
            if step(16.9+j*.45):counter(228+216*j,333,j+1,step(16.9+j*.45))
    if i==4:
        title('The same question in RxJS','Sample 02.1')
        code(55,151,850,['const trim = (text: string) => text.trim()', 'const cards$ = from(cards)','const clean$ = cards$.pipe(map(trim))','clean$.subscribe(show)'],[(4.5,0),(9.35,2),(15.65,3)],'TYPESCRIPT    /    SAVED ARRAY',24)
        for j,s in enumerate(cards):
            p=step(16.9+j*.47,.38)
            box(55+216*j,375,198,49,teal,5,p)
            txt(154+216*j,407,'"'+s+'"',24,white,1,'c',mono,p)
    if i==5:
        title('The next step can use the result','Composition')
        label(57,170,'LINQ TO OBJECTS',teal,15)
        route(221,['cards','Select(…)','Where(…)'],[0,.8,12.95])
        label(57,305,'RxJS',teal,15)
        route(356,['cards$','map(trim)','filter(useful)'],[4.4,5.1,14.7])
        mid(430,'Reuse the trimmed sequence.',17.8,navy,23)
    if i==6:
        title('What if a card holds only spaces?','Try sample 02.1')
        row(213,['B','   ','Ber','Bern'],['base','focus','base','base'])
        if t<11.95:mid(371,'Three values or four?',4.75,navy,33)
        else:
            row(357,['B','','Ber','Bern'],['base','ok','base','base'],[12,12.5,13,13.5],h=83)
            mid(441,'An empty string is still a value.',15.85,teal,24)


def scene2(i):
    if i==0:
        title('The first two useful searches','The ticket desk')
        row(190,h=84)
        for j,when in enumerate([10,14]):
            x=58+j*440;p=step(when)
            box(x,276,405,111,navy,10,p)
            label(x+24,310,'CLERK '+('A' if not j else 'B'),mint,15,a=p)
            lift(x+22,357,['One card','Two cards'][j],when,white,29)
            for k in range(j+1):
                c.save();c.translate(x+300+k*47,333);c.rotate((k-.5)*.18)
                box(-27,-34,49,66,gold,5,p);line(-19,-20,13,-20,navy,3,p);line(-19,-9,3,-9,navy,3,p);c.restore()
        mid(435,'Where did the extra card come from?',17.8,teal,26)
    if i==1:
        title('Which searches are useful?','The rule')
        label(56,163,'AFTER TRIMMING',teal,15)
        row(235,cards,[('no' if not j else 'ok') if t>[10,13.9,14.6,15.3][j] else 'base' for j in range(4)],h=99)
        for j in range(4):
            x=155+216*j;p=step(j*.7+.5)
            txt(x,325,str(j+1)+(' letter' if not j else ' letters'),22,slate,1,'c',a=p)
            if t>=[10,13.9,14.6,15.3][j]:tick(x+70,317,j!=0,13)
        box(210,363,540,57,navy,8,step(5))
        lift(480,400,'text.length >= 2',5,gold,27,491,True,mono)
    if i==2:
        title('Who spends the second counter first?','Your prediction')
        for j in (0,1):
            y=213+133*j
            label(55,y-22,'CLERK '+('B' if j else 'A'),teal,15)
            lift(55,y+13,'Count matches' if j else 'Count inputs',9.5 if j else 4.6,navy,22,210)
            for k in range(2):counter(268+45*k,y-5,k+1,step(.5+j*1.4+k*.5))
            for k,v in enumerate(cards):ticket(417+139*k,y-3,v,k+1,120,84,'base')
        mid(438,'Pause and choose a card in each row.',14.6,teal,24)
    if i in (3,4):
        a=i==3
        title('A   Count the first two inputs' if a else 'B   Count the first two matches','Limit first' if a else 'Filter first')
        label(56,161,'COUNTERS LEFT',teal,15)
        times=[2.2,6.5] if a else [6.2,15.45]
        places=[0,1] if a else [1,2]
        st=['base']*4
        if a:
            if t>=2.7:st[0]='focus'
            if t>=7.1:st[1]='focus'
            if t>=9.4:st[2:]=['muted','muted']
            if t>=14:st[0]='no'
            if t>=17.55:st[1]='ok'
        else:
            if t>=2.25:st[0]='no'
            if t>=5.3:st[1]='ok'
            if t>=12.1:st[2]='focus'
            if t>=15.15:st[2]='ok'
            if t>=16.15:st[3]='muted'
        row(259,cards,st,h=107)
        for k in range(2):
            p=step(times[k],.91);x=225+50*k
            disc(x,155,20,light);disc(x,155,17,paper)
            counter(x*(1-p)+(239+216*places[k])*p,155+54*p-42*sin(p*pi),k+1)
        lift(465,163,'Stop after card 2' if a else 'Stop after card 3',9.65 if a else 16.2,burnt,24,426)
        for j in range(4):
            if st[j]=='muted':label(155+216*j,355,'UNREAD',dim,16,'c')
            if st[j] in ['no','ok']:
                ok=st[j]=='ok'
                tick(109+216*j,350,ok,13);txt(135+216*j,358,'Keep' if ok else 'Skip',21,teal if ok else burnt)
        mid(427,'Result     "Be"' if a else 'Result     "Be"    "Ber"',17.75 if a else 17.15,teal,27)
    if i==5:
        title('What reaches take(2)?','Sample 02.2')
        for j in (0,1):
            y=147+j*116; p=step(j*9.45)
            if p<=0:continue
            c.save();c.push_group()
            code(55,y,604,['take(2), filter(useful)' if not j else 'filter(useful), take(2)'],[(0 if not j else 9.45,0)],'A    /    LIMIT FIRST' if not j else 'B    /    FILTER FIRST',25)
            lift(696,y+41,'Inputs' if not j else 'Matches',4.9+j*8.9,teal,23)
            lift(696,y+77,'"Be"' if not j else '"Be"  "Ber"',6.3+j*8.5,navy,23,210,False,mono)
            c.pop_group_to_source();c.paint_with_alpha(p);c.restore()
        mid(425,'A limit counts what reaches it.',17.7,navy,27)
    if i==6:
        title('Raise the minimum to three letters','Try sample 02.2')
        row(206,cards,['no','no','ok','ok'] if t>=11 else ['base']*4,h=97)
        for j in (0,1):
            y=319+68*j;when=[10.95,15.05][j]
            label(57,y,'A   LIMIT FIRST' if not j else 'B   FILTER FIRST',slate,16)
            arrow(282,y-5,392,teal,step(4.7+j*.4))
            lift(438,y+3,('No matches' if not j else '"Ber"   "Bern"') if t>=when else '?',when if t>=when else 5+j*.5,burnt if not j else teal,25,450)
        mid(440,'How many cards did B read?',19.4,navy,24)


def dial(x,y,n,labelText,color,when):
    box(x,y,182,123,color,11)
    label(x+91,y+30,labelText,white,15,'c')
    txt(x+91,y+98,n,62+6*sin(pi*step(when,.45)),gold if color==navy else paper,1,'c',mono)
def scoreboard(reads,when):
    dial(53,289,reads,'CARDS READ',navy,when);dial(254,289,max(0,reads-1),'MATCHES',teal,when)
def scene3(i):
    if i==0:
        title('Two matches. How many reads?','Your prediction')
        ticket(165,215,'Be',2,203,99,'ok');ticket(392,215,'Ber',3,203,99,'ok')
        lift(552,226,'2, 3 or 4 reads?',7.4,navy,31,357)
        label(58,311,'THE TRIMMED INPUTS',teal,15,a=step(9.7))
        row(378,starts=[10.7,11.2,11.7,12.2],h=88)
    if i in (1,2):
        first=i==1
        title('The reader asks for a card' if first else 'Three calls to next()','Pull')
        changes=[8.95,99,99] if first else [0,2.4,10.4]
        n=sum(t>=s for s in changes)
        row(201,states=[('ok' if j else 'no') if j<n else 'muted' for j in range(4)],h=101)
        scoreboard(n,changes[n-1] if n else 0)
        if first:
            code(476,290,427,['const card = iterator.next()'],[(5,0)],'ASK FOR ONE CARD',22)
            lift(477,425,'Paused until the next call',14.1,burnt,22,414)
        else:
            label(478,311,'CALLS TO THE ITERATOR',teal,15)
            for j in range(4):
                x=493+111*j
                if j<3:line(x,354,x+111,354,steel,3)
                disc(x,354,20,navy if j<n else light)
                txt(x,361,str(j+1),20,white if j<n else slate,1,'c',mono)
            lift(477,424,'No fourth call. Bern stays unread.',13.4,teal,22,420)
    if i==3:
        title('One subscription starts this run','Push')
        code(53,151,851,['const result$ = from(cards).pipe(', '  tap(read), filter(useful), take(2)',')','result$.subscribe(show)'],[(0,0),(5.1,1),(9.8,3)],'RxJS    /    A PRIVATE RUN FOR EACH SUBSCRIBER',22)
        if t<10:
            lift(56,413,'Before subscribe',3.9,slate,23)
            lift(456,413,'0 reads',6.4,teal,26)
        else:
            arrow(252,403,644,teal,step(10.2),3)
            for j in range(3):
                p=step(10.9+1.05*j,2.3)
                if 0<p<1:disc(253+375*p,402,9,gold)
            txt(58,412,'Array source',24)
            lift(696,412,'Pipeline',10.4,teal,24)
    if i==4:
        title('Count each value before the filter','Sample 02.3')
        route(183,['tap(read)','filter(useful)','take(2)'],[0,4.75,6.7])
        times=[9.73,11.55,13.45]
        n=sum(t>=v for v in times)
        scoreboard(n,times[n-1] if n else 0)
        for j in range(3):
            if t>=times[j]:ticket(534+138*j,339,cards[j],j+1,125,94,'ok' if j else 'no',step(times[j],.35))
        lift(475,423,'Complete. Bern stays unread.',16.3,teal,22,425)
    if i==5:
        title('Has the search finished?','A live keyboard')
        row(196,['B','Be'],['no','ok'],[3.8,5.9],w=164,x0=139,dx=185,h=88)
        lift(453,195,'One match so far',9.9,teal,27)
        lift(454,230,'Waiting for a second match',11.85,slate,20)
        for j,s in enumerate(['Silence','Completion']):
            m=[13.7,17.65][j];y=309+86*j;p=step(m)
            lift(56,y+8,s,m,navy,24)
            line(243,y,588,y,steel,3,p)
            disc(277,y,9,burnt,p);disc(364,y,9,teal,p)
            if not j:
                for k in range(3):disc(544+k*17,y,4,slate,p*(.62+.35*sin(4*t-1.6*k)))
            else:line(581,y-15,581,y+15,teal,4,p)
            lift(636,y+8,'Still open' if not j else 'Done with one',m+.55,teal if j else burnt,24,265)
    if i==6:
        title('Try a three-letter minimum','Try sample 02.3')
        row(198,states=['no','no','ok','ok'] if t>=11.95 else ['base']*4,h=98)
        for j in (0,1):
            y=302+j*65; lift(56,y+8,['Iterator','Observable'][j],3.75+j*.45,navy,24)
            if t<11.95:
                lift(314,y+8,'?  reads',4.9+j*.35,teal,24)
                lift(581,y+8,'?  matches',5.4+j*.35,teal,24)
            else:
                lift(314,y+8,'4  reads',12+j*.4,teal,24)
                lift(581,y+8,'2  matches',13.1+j*.4,teal,24)
        mid(435,'Next up    /    From pull to push at Microsoft',18.25,navy,23)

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
