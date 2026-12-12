(()=>{
'use strict';
const q=id=>document.getElementById(id),cover=q('cover'),invite=q('invite'),slide=q('slide'),canvas=q('glass'),fallback=q('show'),paper=q('date-paper'),live=q('announcement');
const bgmBtn=q('bgm-toggle'),bgmLabel=q('bgm-label'),rsvpName=q('rsvp-name'),rsvpGuests=q('rsvp-guests'),rsvpLink=q('rsvp-link');
const cdDays=q('cd-days'),cdHours=q('cd-hours'),cdMins=q('cd-mins'),cdSecs=q('cd-secs');
const ctx=canvas.getContext('2d',{willReadFrequently:true}),rm=matchMedia('(prefers-reduced-motion:reduce)');
let moving=null,drawing=null,muteClick=0,opening=false,cleared=false,count=0,marked=false,ytPlayer=null,ytReady=false,wantPlay=true,userPaused=false,isPlaying=false;
const home=()=>scrollTo({top:0,behavior:'instant'});

function syncBgmUi(on){
 isPlaying=!!on;
 if(!bgmBtn)return;
 bgmBtn.classList.toggle('playing',isPlaying);
 bgmLabel.textContent=isPlaying?'Music On':'Music Off';
}
function playBgm(){
 wantPlay=true;userPaused=false;
 if(ytPlayer&&ytReady){
  try{ytPlayer.unMute();ytPlayer.setVolume(85);ytPlayer.playVideo();}catch(_){}
 }
}
function pauseBgm(){
 wantPlay=false;userPaused=true;
 if(ytPlayer&&ytReady){
  try{ytPlayer.pauseVideo();}catch(_){}
 }
 syncBgmUi(false);
}
if(bgmBtn){
 bgmBtn.addEventListener('click',e=>{
  e.stopPropagation();
  if(isPlaying)pauseBgm();
  else playBgm();
 });
}
function unlockBgm(){
 if(userPaused||isPlaying)return;
 playBgm();
}
for(const ev of ['pointerdown','touchstart','click','keydown'])document.addEventListener(ev,unlockBgm,{passive:true});

window.onYouTubeIframeAPIReady=function(){
 const vars={autoplay:1,mute:1,controls:0,disablekb:1,fs:0,loop:1,modestbranding:1,playlist:'6k6QTs7Ca6U',playsinline:1,rel:0};
 if(location.protocol.startsWith('http'))vars.origin=location.origin;
 ytPlayer=new YT.Player('bgm-player',{
  videoId:'6k6QTs7Ca6U',
  width:'1',
  height:'1',
  playerVars:vars,
  events:{
   onReady:()=>{
    ytReady=true;
    if(wantPlay&&!userPaused){
     try{
      ytPlayer.unMute();ytPlayer.setVolume(85);ytPlayer.playVideo();
     }catch(_){
      try{ytPlayer.mute();ytPlayer.playVideo();}catch(__){}
     }
    }
   },
   onStateChange:e=>{
    if(e.data===1){
     const muted=ytPlayer.isMuted&&ytPlayer.isMuted();
     syncBgmUi(!muted);
    }else if(e.data===2)syncBgmUi(false);
    else if(e.data===0&&wantPlay&&!userPaused){try{ytPlayer.playVideo();}catch(_){}}
   },
   onError:()=>{syncBgmUi(false);}
  }
 });
};
const ytScript=document.createElement('script');
ytScript.src='https://www.youtube.com/iframe_api';
ytScript.async=true;
document.head.appendChild(ytScript);

function open(){
 if(opening||cover.hidden)return;
 opening=true;
 cover.classList.add('unseal');
 if(!userPaused)playBgm();
 setTimeout(()=>{
  cover.hidden=true;
  invite.hidden=false;
  home();
  invite.classList.add('playing');
  q('cinema-title').focus({preventScroll:true});
  paint();
  opening=false;
 },rm.matches?0:6000);
}

slide.addEventListener('click',e=>{if(e.detail===0||Date.now()>muteClick)open();});
slide.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;moving={id:e.pointerId,x:e.clientX,p:0,max:slide.clientWidth-55};slide.classList.add('drag');slide.setPointerCapture(e.pointerId);});
slide.addEventListener('pointermove',e=>{if(moving?.id!==e.pointerId)return;moving.p=Math.max(0,Math.min(moving.max,e.clientX-moving.x));slide.style.setProperty('--x',moving.p+'px');});
function finish(e,ok){
 if(moving?.id!==e.pointerId)return;
 const {max,p,x}=moving,d=Math.max(p,e.clientX-x);
 moving=null;
 slide.classList.remove('drag');
 if(ok&&d>max*.64){slide.style.setProperty('--x',max+'px');open();return;}
 if(!ok||Math.abs(d)>7)muteClick=Date.now()+600;
 slide.style.setProperty('--x','0px');
}
slide.addEventListener('pointerup',e=>finish(e,true));
slide.addEventListener('pointercancel',e=>finish(e,false));

function paint(){
 if(!ctx||invite.hidden||cleared)return;
 const {width:w,height:h}=canvas.getBoundingClientRect(),dpi=Math.min(devicePixelRatio||1,2);
 if(!w||!h)return;
 const cw=Math.round(w*dpi),ch=Math.round(h*dpi);
 if(marked&&canvas.width===cw&&canvas.height===ch)return;
 marked=false;count=0;canvas.width=cw;canvas.height=ch;
 ctx.setTransform(dpi,0,0,dpi,0,0);
 ctx.globalCompositeOperation='source-over';
 const g=ctx.createLinearGradient(0,h,w,0);
 g.addColorStop(0,'#a09f9f');g.addColorStop(.47,'#e8e6e2');g.addColorStop(1,'#c3c5c6');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 let seed=321;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<200;i++){const x=rand()*w,y=rand()*h,r=rand()*1.55+.35;ctx.beginPath();ctx.ellipse(x,y,r,r*1.27,0,0,Math.PI*2);ctx.fillStyle=i%3?'#ffffff48':'#55555c32';ctx.fill();}
 ctx.strokeStyle='#f9f9f9a0';ctx.strokeRect(7.5,7.5,w-15,h-15);
 ctx.fillStyle='#333236';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='italic 22px "Cormorant Garamond",Georgia,serif';
 ctx.fillText('Brush away the mist',w/2,h/2);
}

function reveal(){
 if(cleared)return;
 cleared=true;
 canvas.classList.add('revealed');
 paper.removeAttribute('aria-hidden');
 fallback.classList.add('used');
 live.textContent='Wedding date: 8 August 2027.';
}

function erase(e,start){
 if(!ctx||cleared)return;
 const r=canvas.getBoundingClientRect(),p={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
 ctx.globalCompositeOperation='destination-out';
 ctx.lineWidth=22;
 ctx.lineCap='round';
 ctx.strokeStyle='#000';
 ctx.beginPath();
 ctx.moveTo(start?p.x+.02:drawing.x,start?p.y:drawing.y);
 ctx.lineTo(p.x,p.y);
 ctx.stroke();
 drawing=p;
 marked=true;
 if(++count%5===0){
  const {width:w,height:h}=canvas,data=ctx.getImageData(0,0,w,h).data;
  let holes=0,n=0;
  for(let y=8;y<h;y+=13)for(let x=8;x<w;x+=13){n++;if(data[(y*w+x)*4+3]<32)holes++;}
  if(holes/n>.72)reveal();
 }
}

canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;canvas.setPointerCapture(e.pointerId);erase(e,true);});
canvas.addEventListener('pointermove',e=>{if(drawing?.id===e.pointerId)erase(e,false);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>drawing=null);
fallback.addEventListener('click',reveal);

const targetTime=new Date('2027-08-08T00:00:00+05:30').getTime();
function tick(){
 if(!cdDays)return;
 const diff=Math.max(0,targetTime-Date.now());
 const d=Math.floor(diff/86400000),h=Math.floor((diff%86400000)/3600000),m=Math.floor((diff%3600000)/60000),s=Math.floor((diff%60000)/1000);
 const pad=n=>String(n).padStart(2,'0');
 cdDays.textContent=d;
 cdHours.textContent=pad(h);
 cdMins.textContent=pad(m);
 cdSecs.textContent=pad(s);
}
tick();
setInterval(tick,1000);

function updateRsvp(){
 if(!rsvpLink)return;
 const name=(rsvpName?.value||'').trim();
 const guests=rsvpGuests?.value||'';
 const who=name?`This is ${name}${guests?' ('+guests+')':''}. `:(guests?`Party size: ${guests}. `:'');
 const msg=`Assalamu Alaikum! ${who}We are delighted to RSVP for Shuhaib & Fathima’s wedding on 08 August 2027.`;
 rsvpLink.href='https://wa.me/971523840840?text='+encodeURIComponent(msg);
}
if(rsvpName)rsvpName.addEventListener('input',updateRsvp);
if(rsvpGuests)rsvpGuests.addEventListener('change',updateRsvp);
updateRsvp();

q('again').addEventListener('click',()=>{
 invite.hidden=true;cover.hidden=false;
 invite.classList.remove('playing');cover.classList.remove('unseal');
 slide.style.setProperty('--x','0px');
 muteClick=0;cleared=false;marked=false;drawing=null;
 canvas.classList.remove('revealed');
 paper.setAttribute('aria-hidden','true');
 fallback.classList.remove('used');
 live.textContent='';
 home();
 slide.focus({preventScroll:true});
 if(!ctx)reveal();
});

for(const a of document.querySelectorAll('a[href^="#"]'))a.addEventListener('click',e=>{
 const t=document.querySelector(a.getAttribute('href'));
 if(!t)return;
 e.preventDefault();
 t.scrollIntoView({behavior:rm.matches?'auto':'smooth'});
});

new ResizeObserver(paint).observe(canvas);
if(!ctx){canvas.hidden=true;reveal();}
})();
