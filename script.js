'use strict';
// Notes are [midiNote, beats]; 0 = rest. Melodies are original generated patterns.
var TRACKS=[
{title:'Morning Circuit',mood:'Bright arpeggio',tempo:112,wave:'triangle',notes:[[60,1],[64,1],[67,1],[72,1],[71,1],[67,1],[64,1],[60,1],[62,1],[65,1],[69,1],[74,1],[72,2],[69,1],[67,1],[64,2],[0,1],[60,1],[64,1],[67,1],[72,2],[76,1],[74,1],[72,2],[0,2]]},
{title:'Rainy Window',mood:'Slow and soft',tempo:76,wave:'sine',notes:[[57,2],[60,2],[64,2],[62,2],[60,2],[57,2],[55,2],[57,4],[53,2],[57,2],[60,2],[59,2],[57,4],[0,2],[57,2],[64,2],[62,2],[60,4],[0,2]]},
{title:'Night Drive Bass',mood:'Driving pulse',tempo:124,wave:'sawtooth',notes:[[45,1],[45,1],[52,1],[45,1],[48,1],[45,1],[50,1],[52,1],[43,1],[43,1],[50,1],[43,1],[47,1],[43,1],[45,2],[45,1],[45,1],[52,1],[45,1],[55,1],[52,1],[50,1],[48,1],[45,4]]},
{title:'Garden Bells',mood:'Light bells',tempo:96,wave:'sine',notes:[[72,1],[76,1],[79,1],[76,1],[81,2],[79,1],[76,1],[74,2],[72,1],[74,1],[76,2],[69,2],[72,1],[76,1],[79,2],[84,2],[79,1],[76,1],[72,4]]},
{title:'Desert Walk',mood:'Minor groove',tempo:100,wave:'triangle',notes:[[50,1],[53,1],[57,1],[56,1],[53,1],[50,1],[48,1],[50,2],[46,1],[50,1],[53,1],[57,1],[62,2],[60,1],[57,1],[53,2],[50,4]]},
{title:'Final Level',mood:'Fast chiptune feel',tempo:140,wave:'square',notes:[[64,0.5],[67,0.5],[72,0.5],[76,0.5],[74,0.5],[72,0.5],[67,0.5],[64,0.5],[65,0.5],[69,0.5],[72,0.5],[77,0.5],[76,1],[74,1],[72,2],[71,0.5],[74,0.5],[79,0.5],[83,0.5],[81,1],[79,1],[76,2],[0,1]]}];
TRACKS.forEach(function(t){t.duration=t.notes.reduce(function(a,n){return a+n[1]},0)*60/t.tempo});
var current=0,playing=false,position=0,startedAt=0,ctx=null,master=null,analyser=null,sources=[],timer=null,shuffle=false,repeat=false;
function $(id){return document.getElementById(id)}
var ICON_PLAY='<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-2px"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>',ICON_PAUSE='<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-2px"><rect x="5" y="4" width="5" height="16" fill="currentColor"/><rect x="14" y="4" width="5" height="16" fill="currentColor"/></svg>';
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function ensureCtx(){
 if(ctx)return true;
 var AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){$('msg').textContent='Error: WebAudio is not supported in this browser, so generated tracks cannot play.';return false}
 ctx=new AC();master=ctx.createGain();master.gain.value=$('volume').value/100;
 if(ctx.createAnalyser){analyser=ctx.createAnalyser();analyser.fftSize=64;master.connect(analyser);analyser.connect(ctx.destination)}
 else master.connect(ctx.destination);
 return true;
}
function stopSources(){sources.forEach(function(s){try{s.stop()}catch(e){}});sources=[]}
function schedule(fromPos){
 stopSources();
 var track=TRACKS[current],beatSec=60/track.tempo,elapsed=0;
 track.notes.forEach(function(n){
  var dur=n[1]*beatSec,start=elapsed;elapsed+=dur;
  if(n[0]===0||start+dur<=fromPos)return;
  var offset=Math.max(0,fromPos-start),playDur=dur-offset;
  var osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=track.wave;osc.frequency.value=440*Math.pow(2,(n[0]-69)/12);
  var t0=ctx.currentTime+Math.max(0,start-fromPos);
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(0.32,t0+0.03);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+playDur);
  osc.connect(g);g.connect(master);osc.start(t0);osc.stop(t0+playDur+0.05);sources.push(osc);
 });
 startedAt=ctx.currentTime-fromPos;
}
function play(fromPos){
 if(!ensureCtx())return;
 if(ctx.resume)ctx.resume();
 position=(typeof fromPos==='number')?fromPos:position;
 if(position>=TRACKS[current].duration)position=0;
 schedule(position);playing=true;updateUI();
 clearInterval(timer);timer=setInterval(tick,200);drawViz();
}
function pause(){
 if(ctx)position=Math.min(TRACKS[current].duration,ctx.currentTime-startedAt);
 stopSources();playing=false;clearInterval(timer);updateUI();
}
function tick(){
 if(!playing||!ctx)return;
 position=ctx.currentTime-startedAt;
 if(position>=TRACKS[current].duration){
  if(repeat){play(0);return}
  next(true);return;
 }
 updateProgress();
}
function loadTrack(i,autoplay){
 current=((i%TRACKS.length)+TRACKS.length)%TRACKS.length;position=0;
 if(autoplay)play(0);else{stopSources();playing=false;clearInterval(timer);updateUI()}
}
function next(auto){
 if(shuffle&&TRACKS.length>1){var n;do{n=Math.floor(Math.random()*TRACKS.length)}while(n===current);loadTrack(n,true);return}
 if(auto&&current===TRACKS.length-1){pause();position=0;updateUI();$('msg').textContent='Playlist finished.';return}
 loadTrack(current+1,true);
}
function updateProgress(){
 var d=TRACKS[current].duration;
 $('curTime').textContent=fmt(position);$('durTime').textContent=fmt(d);
 if(document.activeElement!==$('seek'))$('seek').value=d?(position/d*100):0;
}
function updateUI(){
 var t=TRACKS[current];
 $('nowTitle').textContent=t.title;$('nowMeta').textContent=t.mood+' · '+t.tempo+' BPM · generated '+t.wave+' tones';
 $('discLabel').innerHTML=t.title.toUpperCase().replace(' ','<br>');
 $('playBtn').innerHTML=playing?ICON_PAUSE+' Pause':ICON_PLAY+' Play';
 $('disc').className='disc'+(playing?' spin':'');
 $('shuffleBtn').textContent='Shuffle: '+(shuffle?'on':'off');$('shuffleBtn').className='ghost'+(shuffle?' on':'');$('shuffleBtn').setAttribute('aria-pressed',shuffle);
 $('repeatBtn').textContent='Repeat: '+(repeat?'on':'off');$('repeatBtn').className='ghost'+(repeat?' on':'');$('repeatBtn').setAttribute('aria-pressed',repeat);
 $('playlist').innerHTML=TRACKS.map(function(tr,i){
  return '<button class="track'+(i===current?' active':'')+'" data-i="'+i+'"><span>'+(i===current?(playing?ICON_PLAY:ICON_PAUSE):(i+1))+'</span><span><strong>'+tr.title+'</strong><br><span class="meta">'+tr.mood+' · '+tr.tempo+' BPM</span></span><span class="meta">'+fmt(tr.duration)+'</span><span class="meta">generated</span></button>'}).join('');
 updateProgress();
}
function drawViz(){
 var canvas=$('viz'),c=canvas.getContext('2d');if(!c)return;
 function frame(){
  c.clearRect(0,0,canvas.width,canvas.height);
  var bars=32,data=null;
  if(analyser&&analyser.getByteFrequencyData){data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data)}
  for(var i=0;i<bars;i++){
   var v=data?data[Math.floor(i/bars*data.length)]/255:(playing?0.25+0.2*Math.sin(Date.now()/180+i):0.06);
   var h=Math.max(3,v*canvas.height),w=canvas.width/bars;
   c.fillStyle='#e8a04c';c.fillRect(i*w+2,canvas.height-h,w-4,h);
  }
  if(playing)requestAnimationFrame(frame);
 }
 frame();
}
$('playBtn').addEventListener('click',function(){$('msg').textContent='';if(playing)pause();else play()});
$('nextBtn').addEventListener('click',function(){next(false)});
$('prevBtn').addEventListener('click',function(){if(position>3){play(0)}else loadTrack(current-1,true)});
$('shuffleBtn').addEventListener('click',function(){shuffle=!shuffle;updateUI()});
$('repeatBtn').addEventListener('click',function(){repeat=!repeat;updateUI()});
$('seek').addEventListener('input',function(){
 var target=Number(this.value)/100*TRACKS[current].duration;
 position=target;$('curTime').textContent=fmt(target);
 if(playing)play(target);
});
$('volume').addEventListener('input',function(){
 $('volLabel').textContent=this.value+'%';
 if(master)master.gain.value=this.value/100;
});
$('playlist').addEventListener('click',function(e){
 var b=e.target.closest('button[data-i]');if(!b)return;
 var i=Number(b.dataset.i);
 if(i===current){if(playing)pause();else play()}else loadTrack(i,true);
});
updateUI();drawViz();
