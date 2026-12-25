(function(){
var N=window.NIGHT,S=N.songs,$=function(i){return document.getElementById(i);};
var FADE=3,up=100;                // 앞 곡은 끝까지 나오고, 마지막 3초에만 다음 곡이 겹쳐 들어온다
var touch=matchMedia('(pointer:coarse)').matches; // 휴대폰은 영상 두 개를 동시에 못 틀어서 바로 이어 튼다
var ALT={b:'행동주의자',s:'브레익스루'},tab='all',cur=0,A=0,decks=[],ready=0,started=false,mix=null,seeking=false,bad={},skipT=0;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var mmss=function(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);};
var cnt=function(d){return S.filter(function(x){return x.dj===d;}).length;};
var store={get:function(){try{return +localStorage.getItem('dj261224')||0;}catch(e){return 0;}},set:function(v){try{localStorage.setItem('dj261224',v);}catch(e){}}};

if(touch){$('mixl').hidden=true;$('mix').checked=false;}

function inQ(i){return S[i]&&(tab==='all'||S[i].dj===tab)&&!bad[i];}
function step(i,d){for(i+=d;i>=0&&i<S.length;i+=d)if(inQ(i))return i;return -1;}
function noteHTML(x){
 var h=x.notes.map(function(n){
  var by=n.k==='그날'?'행동주의자가 그날 밤 쓴 글':n.k==='스루'?'브레익스루가 그날 밤 쓴 글':'행동주의자가 '+n.k.replace(/^(\d+)-0?(\d+)-0?(\d+)$/,'$1년 $2월 $3일')+'에 쓴 글';
  return '<div class="note '+(n.k==='스루'?'s':'b')+'"><h3>'+by+'</h3><p>'+esc(n.x)+'</p></div>';}).join('');
 if(!h)h='<p class="empty">'+(x.req?'신청곡입니다. ':'')+'이 곡에는 따로 남긴 글이 없습니다.</p>';
 if(x.also)h+='<p class="also">글에 함께 나온 곡: '+x.also.map(function(a){return '<a target="_blank" rel="noopener" href="https://youtu.be/'+a.v+'">'+esc(a.a+' – '+a.t)+'</a>';}).join(', ')+'</p>';
 return h;}

function rows(){
 $('tabs').innerHTML=[['all','전체 '+S.length],['b','행동주의자 '+cnt('b')],['s','브레익스루 '+cnt('s')]].map(function(t){return '<button data-tab="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+'</button>';}).join('');
 var h='',last='';
 S.forEach(function(x,i){
  if(tab!=='all'&&x.dj!==tab)return;
  if(x.dj!==last){last=x.dj;h+=x.dj==='b'?'<div class="turn b"><h3>DJ 행동주의자</h3></div>':'<div class="turn s"><h3>DJ 브레익스루</h3><p>행동주의자: “'+esc(N.handover)+'”</p></div>';}
  h+='<div class="row '+x.dj+(bad[i]?' bad':'')+'" id="r'+i+'"><button class="go" data-i="'+i+'"><time>'+x.time+'</time><img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+x.v+'/mqdefault.jpg"><span><b>'+esc(x.t)+'</b><small>'+esc(x.a)+'</small></span></button>'+(x.notes.length?'<button class="rd" data-n="'+i+'" aria-expanded="false" aria-label="'+esc(x.t)+' 글 읽기">글</button>':'<span></span>')+'</div>';});
 if(tab!=='b')h+='<div class="turn s"><h3>브레익스루의 마무리</h3><p>'+esc(N.closing)+'</p></div>';
 $('rows').innerHTML=h;mark();}
function mark(){document.querySelectorAll('.row.on').forEach(function(e){e.classList.remove('on');e.querySelector('.go').removeAttribute('aria-current');});var r=$('r'+cur);if(r){r.classList.add('on');r.querySelector('.go').setAttribute('aria-current','true');}}
function show(){
 var x=S[cur];document.body.classList.toggle('s',x.dj==='s');
 $('tt').textContent=$('bt').textContent=x.t;$('ar').textContent=$('bs').textContent=x.a;$('who').textContent=$('bw').textContent='DJ '+ALT[x.dj];$('bimg').src=th(x.v);
 var n=$('notes');n.innerHTML=noteHTML(x);n.scrollTop=0;n.classList.remove('clip');
 var big=n.scrollHeight>270;n.classList.toggle('clip',big);$('more').hidden=!big;
 document.title=(started?x.t+' – '+x.a+' | ':'')+'크리스마스 간담회';mark();disc();}
function follow(){var r=$('r'+cur);if(r&&innerWidth>860){var b=r.getBoundingClientRect();if(b.top<60||b.bottom>innerHeight-130)scrollTo({top:scrollY+b.top-innerHeight/3,behavior:'smooth'});}}
function say(h){$('msg').hidden=!h;$('msg').innerHTML=h||'';}

function front(d){A=d;document.querySelectorAll('.deck').forEach(function(e,i){e.classList.toggle('on',i===d);});}
function setCur(i){cur=i;store.set(i);say('');clearTimeout(skipT);show();follow();}
function load(d,i,vol){decks[d].idx=i;decks[d].setVolume(vol);decks[d].loadVideoById({videoId:S[i].v});}
function go(i){
 if(i<0)return;
 started=true;$('start').hidden=true;document.body.classList.add('live');
 if(ready<2){pending=i;setCur(i);return;}
 if(mix){mix=null;}decks[1-A].stopVideo();decks[1-A].idx=-1;
 setCur(i);up=100;load(A,i,100);}
var pending=-1;
function finish(){ // 앞 곡이 다 끝나면 다음 곡을 앞으로 (소리가 덜 커졌으면 tick 이 마저 키운다)
 var m=mix;mix=null;decks[A].stopVideo();decks[A].idx=-1;up=m.v;front(m.d);if(cur!==m.i)setCur(m.i);}
function nextUp(){var n=step(cur,1);if(mix)return finish();if(n>=0)go(n);else say('마지막 곡까지 다 들었습니다.');}

function tick(){
 if(ready<2||!started)return;
 var p=decks[A],x=S[cur],t=p.getCurrentTime()||0,D=x.end||p.getDuration()||0;
 if(p.idx!==cur)return;
 if(!seeking&&D){$('seek').value=Math.round(t/D*1000);$('seek').style.setProperty('--p',(t/D*100).toFixed(2)+'%');$('time').textContent=mmss(t)+' / '+mmss(D);}
 if(mix){
  var q=decks[mix.d],left=D-t;
  if(q.getPlayerState()===1&&q.getCurrentTime()>0){mix.v=Math.max(mix.v,Math.min(100,Math.round(100*q.getCurrentTime()/FADE)));q.setVolume(mix.v);}
  p.setVolume(Math.round(100*Math.min(1,Math.max(.25,left/FADE+.2))));
  if(left<=FADE/2&&!mix.sw){mix.sw=1;document.querySelectorAll('.deck').forEach(function(e,i){e.classList.toggle('on',i===mix.d);});}
  if(p.getPlayerState()===0||(x.end&&left<=0))finish();
  return;}
 if(up<100&&p.getPlayerState()===1){up=Math.min(100,up+15);p.setVolume(up);}
 if(!D||p.getPlayerState()!==1)return;
 if($('mix').checked&&D>60&&D-t<=FADE+.6){var n=step(cur,1);if(n>=0){mix={d:1-A,i:n,v:0};load(1-A,n,0);return;}}
 if(x.end&&t>=x.end)nextUp();}

function onState(d,e){
 if(d===A){var on=e.data===1||e.data===3;$('pi').setAttribute('d',on?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l13-8z');$('play').setAttribute('aria-label',on?'멈춤':'재생');document.body.classList.toggle('playing',on);
  if(e.data===0&&decks[d].idx===cur)nextUp();}}
function onError(d){
 var i=decks[d].idx;if(i<0)return;bad[i]=1;var r=$('r'+i);if(r)r.classList.add('bad');
 if(mix&&d===mix.d){mix=null;decks[d].idx=-1;return;}
 say(esc(S[i].t)+'은(는) 여기서 재생되지 않는 영상입니다. 다음 곡으로 넘어갑니다. <a target="_blank" rel="noopener" href="https://youtu.be/'+S[i].v+'">유튜브에서 듣기</a>');
 clearTimeout(skipT);skipT=setTimeout(function(){var n=step(i,1);if(n>=0)go(n);},4000);}

window.onYouTubeIframeAPIReady=function(){[0,1].forEach(function(d){
 decks[d]=new YT.Player('d'+d,{width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},events:{onReady:function(){if(++ready===2&&pending>=0){var i=pending;pending=-1;go(i);}},onStateChange:function(e){onState(d,e);},onError:function(){onError(d);}}});
 decks[d].idx=-1;});};
var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';sc.onerror=function(){say('유튜브를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.');};document.head.appendChild(sc);
setInterval(tick,250);

$('start').onclick=function(){go(cur);};
$('play').onclick=function(){if(!started)return go(cur);if(ready<2)return;var p=decks[A],on=p.getPlayerState()===1||p.getPlayerState()===3;if(on){p.pauseVideo();if(mix)decks[mix.d].pauseVideo();}else{p.playVideo();if(mix)decks[mix.d].playVideo();}};
$('next').onclick=function(){var n=step(mix?mix.i-1:cur,1);if(n>=0)go(n);};
$('prev').onclick=function(){if(started&&ready===2&&decks[A].getCurrentTime()>5&&!mix){decks[A].seekTo(0,true);return;}go(step(cur,-1));};
function letgo(){seeking=false;$('bs').textContent=S[cur].a;}
$('seek').oninput=function(){seeking=true;this.style.setProperty('--p',this.value/10+'%');var D=started&&ready===2?S[cur].end||decks[A].getDuration()||0:0;if(D)$('bs').textContent=$('time').textContent=mmss(D*this.value/1000)+' / '+mmss(D);};
['pointerup','pointercancel','touchend','blur'].forEach(function(e){$('seek').addEventListener(e,function(){setTimeout(letgo,60);});}); // 제자리에서 놓아도 막대가 멈춰 있지 않게
$('seek').onchange=function(){letgo();if(!started||ready<2)return;if(mix){decks[mix.d].stopVideo();mix=null;front(A);up=100;decks[A].setVolume(100);}var D=S[cur].end||decks[A].getDuration();decks[A].seekTo(D*this.value/1000,true);};
$('more').onclick=function(){$('notes').classList.remove('clip');this.hidden=true;};
$('tabs').onclick=function(e){var b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;if(!started&&!inQ(cur)){cur=step(-1,1);show();poster();}rows();};
$('rows').onclick=function(e){var g=e.target.closest('[data-i]'),n=e.target.closest('[data-n]');
 if(g){delete bad[+g.dataset.i];go(+g.dataset.i);}
 else if(n){var r=n.parentNode,o=r.querySelector('.in');if(o)o.remove();else{o=document.createElement('div');o.className='in';o.innerHTML=noteHTML(S[+n.dataset.n]);r.appendChild(o);}n.setAttribute('aria-expanded',!!r.querySelector('.in'));n.textContent=r.querySelector('.in')?'접기':'글';}};

// ── 홈 화면
var th=function(v){return 'https://i.ytimg.com/vi/'+v+'/mqdefault.jpg';};
function lab(d,v){document.querySelectorAll('.lab-'+d).forEach(function(e){e.src=th(v);});}
function disc(){var x=S[cur];if(started)lab(x.dj,x.v);}
function view(){var play=location.hash==='#play';document.body.classList.toggle('home',!play);scrollTo(0,0);if(play){show();follow();}}
function playFrom(t,i){tab=t;rows();location.hash='play';go(i);}
function home(){
 var first=function(d){return S.findIndex(function(x){return x.dj===d;});};
 var saved=store.get();if(saved>0&&saved<S.length){$('resume').hidden=false;$('resume').textContent='이어서 듣기: '+S[saved].t;$('resume').onclick=function(){playFrom('all',saved);};}
 $('hplay').onclick=function(){playFrom('all',0);};
 var cov={b:['Sunday Table','Disintegration','스물 다섯','혼자하는 사랑'],s:['IN THIS WORLD','Season in the Sun','Breakthru','lovememore.']};
 ['b','s'].forEach(function(d){
  $('cov-'+d).innerHTML=cov[d].map(function(t){return '<img alt="" src="'+th(S.find(function(x){return x.t===t;}).v)+'">';}).join('');
  $('n-'+d).textContent=cnt(d)+'곡';$('line-'+d).textContent=N.lines[d];
  $('go-'+d).onclick=function(){playFrom(d,first(d));};
  $('shelf-'+d).innerHTML=S.map(function(x,i){return x.dj===d&&x.q?'<button class="card" data-c="'+i+'"><img loading="lazy" alt="" src="'+th(x.v)+'"><b>'+esc(x.t)+'</b><small>'+esc(x.a)+'</small><q>'+esc(x.q.replace(/^"|"$/g,''))+'</q></button>':'';}).join('');
  $('shelf-'+d).onclick=function(e){var c=e.target.closest('[data-c]');if(c)playFrom('all',+c.dataset.c);};
  lab(d,S.find(function(x){return x.t===cov[d][0];}).v);});
 document.querySelectorAll('[data-sc]').forEach(function(b){b.onclick=function(){var s=$('shelf-'+b.dataset.sc);s.scrollBy({left:(b.dataset.d==='1'?1:-1)*s.clientWidth*.8,behavior:'smooth'});};});
 $('nm').onclick=function(){if(document.body.classList.contains('home'))location.hash='play';else scrollTo({top:0,behavior:'smooth'});};
 addEventListener('hashchange',view);view();}
function poster(){$('start').style.backgroundImage='url(https://i.ytimg.com/vi/'+S[cur].v+'/hqdefault.jpg)';$('startt').textContent=cur?'이어서 듣기: '+S[cur].t:'첫 곡부터 듣기';}
cur=Math.min(store.get(),S.length-1);poster();rows();show();home();
window.__dj={decks:decks,state:function(){return{cur:cur,A:A,ready:ready,mix:mix,bad:Object.keys(bad)};}};
})();
