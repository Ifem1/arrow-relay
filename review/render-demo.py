import json, math, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
state=json.loads(Path("review/demo-state.json").read_text())
W,H=1280,720
FPS=6
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fonts={}
def font(sz,b=False):
 return fonts.setdefault((sz,b),ImageFont.truetype(bold if b else regular,sz))
def write(d,x,y,s,size=27,color="#e9dcf5",b=False):
 d.text((x,y),s,font=font(size,b),fill=color)
def linewrap(d,x,y,s,width,size=29,color="#dfcce9",b=False):
 c=""
 for w in s.split():
  if c and d.textlength(c+" "+w,font=font(size,b))>width:write(d,x,y,c,size,color,b);y+=size+12;c=w
  else:c=(c+" "+w).strip()
 if c:write(d,x,y,c,size,color,b)
 return y+size+12
def ribbon(d,p,n,x,y,unit,c):
 q=[(x+(v%n)*unit,y+(v//n)*unit) for v in p]
 d.line(q,fill=c,width=8,joint="curve")
 for a,b in q:d.ellipse((a-4,b-4,a+4,b+4),fill=c)
 a,b=q[-1];u,v=q[-2];dx=(a-u)/unit;dy=(b-v)/unit
 d.polygon([(a+14*dx,b+14*dy),(a-7*dx+12*dy,b-7*dy-12*dx),(a-7*dx-12*dy,b-7*dy+12*dx)],fill=c)
def draw_board(d,board,active,strikes,headline,changed=-1):
 d.rounded_rectangle((643,43,1211,678),radius=27,fill="#2a2138",outline="#68517c",width=2)
 write(d,680,68,headline,22,"#f7ebff",True)
 write(d,680,111,f"{sum(active)} ribbons  •  {strikes} / 4 strikes",19,"#e0cbe9")
 n=board['n']; unit=46; x=927-(n-1)*unit//2;y=389-(n-1)*unit//2
 for i,p in enumerate(board['paths']):
  if active[i]:ribbon(d,p,n,x,y,unit,"#ffe1a0" if i==changed else "#caaaf0")
 for i in range(4):
  xa=680+20*i;d.ellipse((xa,627,xa+12,639),fill="#d7b5f4" if i<strikes else None,outline="#d7b5f4",width=2)
 write(d,776,624,["Pip is smiling","Pip lost the smile","Pip is annoyed","Pip is furious","Pip went poof"][strikes],16,"#dcc6ec")
def scene(d,tag,title,body):
 write(d,64,78,tag,19,"#b68fd6",True)
 y=151
 for v in title:y=linewrap(d,65,y,v,541,56,"#faf0ff",True)+2
 for p in body:y=linewrap(d,68,y+16,p,520,25)
proof=Path("review/receipts.json")
facts=json.loads(proof.read_text()) if proof.exists() else {}
duration=49
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-vf','format=yuv420p','-preset','veryfast','-movflags','+faststart','review/Arrow Relay Demo.mp4']
enc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for frame in range(FPS*duration):
 t=frame/FPS
 im=Image.new('RGB',(W,H),'#1e172b');d=ImageDraw.Draw(im)
 d.rectangle((0,H-7,W,H),fill='#332544');d.rectangle((0,H-7,int(W*(t+.1)/duration),H),fill='#b795db')
 write(d,65,659,"ARROW RELAY  /  GNOME TAVERN",16,"#a98fbc",True)
 if t<7:
  scene(d,"THE GAME",["One tiny puzzle.","Pass it on."],["Pull out winding ribbons. If one is blocked, you take a strike. Four strikes ends your run."])
  draw_board(d,state['b'],[True]*13,0,"Level 3 · The Tangle")
 elif t<16:
  scene(d,"01 / SAVE",["Stuck?","Send this run."],["This save carries the board as it is, not a fresh level. Three ribbons are already cleared."])
  draw_board(d,state['b'],state['states'][0]['active'],2,"Sender · saved at two strikes")
 elif t<24:
  scene(d,"02 / OPEN",["No reset."],["A friend opens the same ten ribbons with the same two strikes used. They can play without a wallet."])
  draw_board(d,state['b'],state['states'][0]['active'],2,"Friend · exact same board")
 elif t<34:
  i=min(10,max(0,int((t-24)*1.65)))
  scene(d,"03 / RESCUE",["They finish","from there."],["The finishing taps continue the saved run. The friend sees a rescue confirmation."])
  draw_board(d,state['b'],state['states'][i]['active'],2,"Run rescued" if i==10 else "Friend · working through the run")
 elif t<42:
  scene(d,"04 / TRAP",["One bend.","A new challenge."],["The highlighted tip changed. The old clear order hits a blocker, but a different order still works."])
  draw_board(d,state['after'],[True]*13,0,"One Tile Trap",3)
 else:
  scene(d,"05 / VERIFY",["Don’t take","our word for it."],["Gno replays the starting taps and the finish. It rejects attempts that continue after strike four."])
  d.rounded_rectangle((643,43,1211,678),radius=27,fill="#2a2138",outline="#68517c",width=2)
  write(d,681,80,"ON-CHAIN CHECK",17,"#bd9adc",True)
  if facts.get('finish_tx'):
   k=write(d,681,135,"Verified on Onyx",32,"#fff1ff",True)
   for j,(label,tx) in enumerate([("Run published",facts['run_tx']),("Finish verified",facts['finish_tx']),("Trap published",facts['trap_tx'])]):
    y=231+108*j
    write(d,681,y,label,24,"#f3e3fb",True);write(d,681,y+39,tx[:26]+"…",20,"#c6aed5")
   write(d,681,601,"Full receipts are linked in the README.",17,"#d8c1e7")
  else:
   write(d,681,135,"Verified in local Gno tests",29,"#fff1ff",True)
   linewrap(d,681,215,"This preview does not claim an Onyx receipt for the finish.",440,25)
 enc.stdin.write(im.tobytes())
enc.stdin.close()
if enc.wait()!=0:sys.exit("Video encoder failed")
