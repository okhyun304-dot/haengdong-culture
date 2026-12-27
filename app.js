(function(){
'use strict';
var PAGE=document.body.getAttribute('data-page'), BASE=document.body.getAttribute('data-base')||'';
var APP=document.getElementById('app'), MODAL=document.getElementById('modal'), MB=document.getElementById('mb');
var SITE=location.href.replace(/[#?].*$/,'').replace(/(movie|music|game|2026)\/(index\.html)?$/,'').replace(/index\.html$/,'');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
function norm(s){return String(s||'').toLowerCase().replace(/[^0-9a-z\u3131-\u318e\uac00-\ud7a3]/g,'');}
var cache={};
function load(n){if(cache[n])return cache[n];cache[n]=fetch(BASE+'data/'+n+'.json?v=7').then(function(r){if(!r.ok)throw new Error(n);return r.json();});return cache[n];}
function $(id){return document.getElementById(id);}
function fmt(d){return d?String(d).replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$1.$2.$3'):'';}
function yt(v){return 'https://www.youtube.com/watch?v='+encodeURIComponent(v);}

/* 메뉴 */
document.getElementById('nav').innerHTML=[['home','홈',''],['year','2026','2026/'],['movie','영화','movie/'],['music','음악','music/'],['game','게임','game/']].map(function(x){
  return '<a href="'+BASE+x[2]+'" class="'+(PAGE===x[0]?'on':'')+'">'+x[1]+'</a>';}).join('');

/* 상세 창 (주소 끝 #아이디 로 바로 열림, 뒤로가기로 닫힘) */
var opener=null;
function openModal(html){MB.innerHTML=html;MODAL.hidden=false;document.body.classList.add('lock');MODAL.scrollTop=0;}
function closeModal(){MODAL.hidden=true;document.body.classList.remove('lock');}
$('mx').onclick=function(){if(location.hash)history.back();else closeModal();};
MODAL.addEventListener('click',function(e){if(e.target===MODAL)$('mx').onclick();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!MODAL.hidden)$('mx').onclick();});
function show(id){if(location.hash==='#'+id)route();else location.hash=id;}
function route(){var h=decodeURIComponent(location.hash.slice(1));if(!h){closeModal();return;}if(opener)opener(h);}
window.addEventListener('hashchange',route);
APP.addEventListener('click',function(e){var t=e.target.closest('[data-open]');if(t){e.preventDefault();show(t.getAttribute('data-open'));}});
MB.addEventListener('click',function(e){var t=e.target.closest('[data-open]');if(t){e.preventDefault();show(t.getAttribute('data-open'));}});

function tile(id,img,title,meta,badges,wide){
  return '<button class="tile'+(wide?' wide':'')+'" data-open="'+esc(id)+'"><div class="pic">'+(img?'<img loading="lazy" src="'+esc(BASE+img)+'" alt="">':'<b>'+esc(title)+'</b>')+'</div><div class="t">'+esc(title)+'</div><div class="m">'+esc(meta)+'</div>'+(badges?'<div class="badges">'+badges+'</div>':'')+'</button>';
}
function pager(list,n,render,box,step){
  var show=list.slice(0,n);box.innerHTML=render(show)+(list.length>n?'<button class="more">더 보기 ('+(list.length-n)+' 남음)</button>':'');
  var m=box.querySelector('.more');if(m)m.onclick=function(){pager(list,n+step,render,box,step);};
}

/* ================= 홈 ================= */
function home(){
  Promise.all([load('movies'),load('music'),load('games')]).then(function(r){
    var mv=r[0],mu=r[1],gm=r[2];var tracks=0,songs=0;mu.books.forEach(function(b){tracks+=b.tracks.length;b.tracks.forEach(function(t){songs+=t.songs.length;});});var shn=(mu.shared||[]).length;
    APP.innerHTML='<section class="hero"><h1>행동모임 문화 아카이브</h1><p>모임에서 공부하고, 추천하고, 감상한 영화·음악·게임을 작품별로 찾아봅니다.</p></section>'+
      '<a class="bigcard yr" href="2026/"><div><div class="nm">2026년 돌아보기</div><div class="ds">1월부터 12월까지, 매주 함께한 BMW와 과제, 영화, 활동을 날짜순으로 봅니다.</div></div><span>1년 보기 →</span></a><div class="big">'+
      card('movie','🎬','행동영화',mv.length+'편','BMW 지정작 '+mv.filter(function(x){return x.bmw.length}).length+'편 · 모임 감상작 · 대장님 말씀 · 강의')+
      card('music','🎧','행동음악','음악방 공유곡 '+shn+' · 행동힙합 '+mu.books.length+'권 '+songs+'곡','대장님 음악 코멘터리, 음악방에서 함께 들은 곡, 행동힙합에 실린 글과 곡')+
      card('game','🎮','행동게임',gm.length+'개 게임 · 강의록 꼭지','게임 정보와 행동게임 강의록 전문')+'</div>'+
      '<div class="foot">작품 정보는 행동모임 오피스·BMW 라이브러리·행동힙합·행동게임에 정리된 자료를 한곳에 모은 것입니다.</div>';
  });
  function card(p,ic,nm,ct,ds){return '<a class="bigcard" href="'+p+'/"><div class="ic">'+ic+'</div><div class="nm">'+nm+'</div><div class="ct">'+ct+'</div><div class="ds">'+ds+'</div><div class="url">'+esc(SITE+p+'/')+'</div></a>';}
}

/* ================= 영화 ================= */
var MLAB=['BMW 지정','모임 감상','대장님 말씀','강의'];
function mbadge(w){return w.labels.map(function(l){return '<span class="b '+(l==='BMW 지정'?'y':l==='모임 감상'?'g':l==='강의'?'bl':'y')+'">'+esc(l)+'</span>';}).join('')+(w.wc?'<span class="b p">월드컵 2026</span>':'');}
function movie(){
  load('movies').then(function(all){
    var by={};all.forEach(function(w){by[w.id]=w;w._n=norm([w.t,w.d,w.y,w.g.join(' '),w.desc].join(' '));});
    var st={q:'',f:'',g:'',s:'rec'};
    var gc={};all.forEach(function(w){w.g.forEach(function(g){gc[g]=(gc[g]||0)+1;});});
    APP.innerHTML='<div class="ph"><h1>🎬 행동영화</h1><p>모임에서 지정하고, 함께 보고, 대장님이 이야기한 영화 '+all.length+'편</p></div>'+
      '<div class="search"><input id="q" type="search" placeholder="제목·감독·장르·줄거리로 찾기" autocomplete="off"></div><div class="bar" id="chips"></div>'+
      '<div class="bar"><select id="gs"><option value="">장르 전체</option>'+Object.keys(gc).sort(function(a,b){return gc[b]-gc[a]}).map(function(g){return '<option>'+esc(g)+'</option>'}).join('')+'</select>'+
      '<select id="ss"><option value="rec">많이 다룬 순</option><option value="bmw">BMW 지정 최근순</option><option value="year">개봉 최신순</option><option value="name">가나다순</option></select></div><div id="cnt" class="count"></div><div id="res"></div>';
    function chips(){$('chips').innerHTML='<button class="chip'+(st.f?'':' on')+'" data-f="">전체 '+all.length+'</button>'+MLAB.map(function(l){return '<button class="chip'+(st.f===l?' on':'')+'" data-f="'+l+'">'+l+' '+all.filter(function(w){return w.labels.indexOf(l)>=0}).length+'</button>';}).join('');
      $('chips').querySelectorAll('.chip').forEach(function(b){b.onclick=function(){st.f=b.getAttribute('data-f');chips();draw();};});}
    function score(w){return w.bmw.length*3+w.rv.length+(w.qn?2:0)+w.lec.length*2;}
    function draw(){
      var nq=norm(st.q);
      var L=all.filter(function(w){return (!nq||w._n.indexOf(nq)>=0)&&(!st.f||w.labels.indexOf(st.f)>=0)&&(!st.g||w.g.indexOf(st.g)>=0);});
      L.sort(function(a,b){
        if(st.s==='name')return a.t.localeCompare(b.t,'ko');
        if(st.s==='year')return String(b.y).localeCompare(String(a.y));
        if(st.s==='bmw')return (b.bmw[b.bmw.length-1]||'').localeCompare(a.bmw[a.bmw.length-1]||'');
        return score(b)-score(a)||a.t.localeCompare(b.t,'ko');});
      $('cnt').textContent=L.length+'편';
      pager(L,60,function(s){return s.length?'<div class="grid">'+s.map(function(w){return tile(w.id,w.img,w.t,[w.d,w.y].filter(Boolean).join(' · '),mbadge(w));}).join('')+'</div>':'<div class="empty">찾는 영화가 없습니다.</div>';},$('res'),60);
    }
    $('q').oninput=function(e){st.q=e.target.value;draw();};
    $('gs').onchange=function(e){st.g=e.target.value;draw();};
    $('ss').onchange=function(e){st.s=e.target.value;draw();};
    chips();draw();
    opener=function(id){var w=by[id];if(!w)return closeModal();
      var h='<div class="dhead">'+(w.img?'<div class="pic"><img src="'+esc(BASE+w.img)+'" alt=""></div>':'')+'<div><div class="kicker">행동영화</div><h1>'+esc(w.t)+'</h1><div class="meta">'+esc([w.d&&('감독 '+w.d),w.y,w.g.join(' · ')].filter(Boolean).join(' · '))+'</div><div class="badges">'+mbadge(w)+'</div></div></div>';
      if(w.desc)h+='<p class="desc">'+esc(w.desc)+'</p>';
      if(w.bmw.length)h+='<div class="blk"><h2>BMW 지정일</h2><div class="dates">'+w.bmw.map(function(d){return '<span>'+fmt(d)+'</span>'}).join('')+'</div></div>';
      if(w.rv.length)h+='<div class="blk"><h2>멤버 복기가 올라온 날 · '+w.rv.length+'일</h2><div class="dates">'+w.rv.map(function(d){return '<span>'+fmt(d)+'</span>'}).join('')+'</div></div>';
      if(w.qn)h+='<div class="blk"><h2>대장님 말씀</h2>대장님이 이 영화를 두고 남긴 말씀 '+w.qn+'건이 BMW 기록에 있습니다.</div>';
      if(w.lec.length)h+='<div class="blk"><h2>관련 강의</h2>'+w.lec.map(lecHTML).join('')+'</div>';
      if(w.kino)h+='<div class="blk btns"><a href="'+esc(w.kino)+'" target="_blank" rel="noopener">작품 정보 · 보러 가기 ↗</a></div>';
      openModal(h);};
    route();
  });
}
function lecHTML(l){return '<div class="lec"><b>'+esc(l.t)+'</b>'+(l.v?' <a href="'+esc(l.v)+'" target="_blank" rel="noopener">▶ 강의 영상'+(l.dur?' ('+esc(l.dur)+')':'')+'</a>':'')+'<small>'+esc([l.ch,l.s].filter(Boolean).join(' · '))+'</small></div>';}

/* ================= 게임 ================= */
function game(){
  load('games').then(function(all){
    var by={};all.forEach(function(w){by[w.id]=w;w._n=norm([w.t,w.d,w.g.join(' '),w.desc].join(' '));});
    var st={q:'',f:''};
    APP.innerHTML='<div class="ph"><h1>🎮 행동게임</h1><p>모임에서 다룬 게임 '+all.length+'개와 행동게임 강의록 전문</p></div>'+
      '<div class="search"><input id="q" type="search" placeholder="게임 이름·개발사·장르로 찾기" autocomplete="off"></div>'+
      '<div class="bar"><button class="chip on" data-f="">전체 '+all.length+'</button><button class="chip" data-f="ch">강의록에 나오는 게임 '+all.filter(function(w){return w.ch.length}).length+'</button></div><div id="cnt" class="count"></div><div id="res"></div>'+
      '<h2 class="sec" id="toc">📖 행동게임 강의록 전체 꼭지</h2><div id="chs"><p class="empty">불러오는 중…</p></div>';
    APP.querySelectorAll('.bar .chip').forEach(function(b){b.onclick=function(){st.f=b.getAttribute('data-f');APP.querySelectorAll('.bar .chip').forEach(function(x){x.classList.toggle('on',x===b)});draw();};});
    function draw(){var nq=norm(st.q);
      var L=all.filter(function(w){return (!nq||w._n.indexOf(nq)>=0)&&(!st.f||w.ch.length);});
      $('cnt').textContent=L.length+'개';
      $('res').innerHTML=L.length?'<div class="grid">'+L.map(function(w){return tile(w.id,w.img,w.t,[w.d,w.y].filter(Boolean).join(' · '),(w.ch.length?'<span class="b y">강의록 '+w.ch.length+'꼭지</span>':'')+(w.lec.length?'<span class="b bl">강의</span>':''),true);}).join('')+'</div>':'<div class="empty">찾는 게임이 없습니다.</div>';}
    $('q').oninput=function(e){st.q=e.target.value;draw();};draw();
    var chap={};
    load('game_chapters').then(function(cs){
      cs.forEach(function(c){chap['c'+c.no]=c;});
      var h='',part='';cs.forEach(function(c){if(c.part!==part){part=c.part;h+='<h3 class="part">'+esc(part)+'</h3>';}
        h+='<button class="row" data-open="c'+c.no+'"><div class="t">'+c.no+'. '+esc(c.t)+'</div>'+(c.games.length?'<div class="m">'+c.games.map(function(g){return by[g]?esc(by[g].t):''}).filter(Boolean).join(' · ')+'</div>':'')+'</button>';});
      $('chs').innerHTML='<div class="rows">'+h+'</div>';route();
    });
    opener=function(id){
      if(id.charAt(0)==='c'){var c=chap[id];if(!c){return;}
        openModal('<div class="kicker">행동게임 강의록 · '+esc(c.part)+'</div><h1 style="font-size:23px;margin:4px 40px 0 0">'+c.no+'. '+esc(c.t)+'</h1>'+
          (c.games.length?'<div class="badges" style="margin-top:8px">'+c.games.map(function(g){return by[g]?'<a class="b y" href="#'+g+'" data-open="'+g+'">'+esc(by[g].t)+'</a>':''}).join('')+'</div>':'')+
          '<div class="reader">'+esc(c.body)+'</div>');return;}
      var w=by[id];if(!w)return closeModal();
      var h='<div class="dhead">'+(w.img?'<div class="pic" style="width:240px"><img src="'+esc(BASE+w.img)+'" alt=""></div>':'')+'<div><div class="kicker">행동게임</div><h1>'+esc(w.t)+'</h1><div class="meta">'+esc([w.d&&('개발 '+w.d),w.y,w.g.join(' · ')].filter(Boolean).join(' · '))+'</div></div></div>';
      if(w.desc)h+='<p class="desc">'+esc(w.desc)+'</p>';
      if(w.date)h+='<div class="blk"><h2>모임에 올라온 날</h2><div class="dates"><span>'+fmt(w.date)+'</span></div></div>';
      if(w.qn)h+='<div class="blk"><h2>대장님 말씀</h2>대장님이 이 게임을 두고 남긴 말씀 '+w.qn+'건이 BMW 기록에 있습니다.</div>';
      if(w.ch.length)h+='<div class="blk"><h2>행동게임 강의록에서 이 게임이 나오는 꼭지 · '+w.ch.length+'</h2><div class="rows">'+w.ch.map(function(n){var c=chap['c'+n];return '<button class="row" data-open="c'+n+'"><div class="t">'+n+'. '+esc(c?c.t:'')+'</div><div class="m">'+esc(c?c.part:'')+'</div></button>';}).join('')+'</div></div>';
      if(w.lec.length)h+='<div class="blk"><h2>관련 강의</h2>'+w.lec.map(lecHTML).join('')+'</div>';
      if(w.link)h+='<div class="blk btns"><a href="'+esc(w.link)+'" target="_blank" rel="noopener">'+esc(w.store||'스토어')+'에서 보기 ↗</a></div>';
      openModal(h);};
    route();
  });
}

/* ================= 음악 ================= */
function music(){
  Promise.all([load('music'),load('notes')]).then(function(rr){
    var d=rr[0],notes=rr[1],nby={};notes.forEach(function(n){nby[n.id]=n;});
    var tr={},flat=[];
    d.books.forEach(function(b){b.tracks.forEach(function(t){var id='t'+b.vol+'-'+t.no;t._id=id;t._b=b;tr[id]=t;
      t._n=norm([t.t,t.ch,b.name,t.songs.map(function(s){return s.t+' '+s.a}).join(' ')].join(' '));flat.push(t);});});
    var sh=d.shared||[],kby={};sh.forEach(function(x,i){x._i=i;kby[x.k]=x;x._n=norm(x.t+' '+x.a+' '+x.tags.join(' '));});
    var arc={};notes.forEach(function(n){n._n=norm(n.text+' '+n.ar.join(' ')+' '+n.al.join(' ')+' '+n.songs.map(function(s){return s.t+' '+s.a}).join(' '));n.ar.forEach(function(a){arc[a]=(arc[a]||0)+1;});});
    var arList=Object.keys(arc).filter(function(a){return arc[a]>=2;}).sort(function(a,b){return arc[b]-arc[a]||a.localeCompare(b,'ko');});
    var AL=d.alias||{};function canon(a){return AL[(a||'').toLowerCase()]||a;}
    // 행동힙합 꼭지를 가수별로: 꼭지에 실린 곡의 가수를 대표 이름으로 맞춰 둔다
    flat.forEach(function(t){t._ar=t.songs.map(function(s){return canon(s.a);});});
    notes.sort(function(a,b){return b.d.localeCompare(a.d)||b.id-a.id;});
    var withNote=sh.filter(function(x){return x.nt.length}).length;
    var st={v:'notes',b:d.books[0].vol,q:'',f:'',s:'last',ar:''};
    APP.innerHTML='<div class="ph"><h1>🎧 행동음악</h1><p>대장님 음악 코멘터리 '+notes.length+'편, 음악방에서 함께 들은 곡 '+sh.length+'곡, 행동힙합 '+d.books.length+'권</p></div>'+
      '<div class="search"><input id="q" type="search" placeholder="곡명·가수·코멘터리 내용으로 찾기" autocomplete="off"></div>'+
      '<div class="bar" id="tabs"><button class="chip on" data-v="notes">대장님 코멘터리 '+notes.length+'</button><button class="chip" data-v="shared">음악방에서 공유한 곡 '+sh.length+'</button><button class="chip" data-v="book">행동힙합 '+d.books.length+'권</button><button class="chip" data-v="tags">음악방에서 다룬 가수·주제 '+d.tags.length+'</button></div><div id="res"></div>';
    function songLinks(list){return list.map(function(x){if(typeof x==='string')x=kby[x];return x?'<a href="'+esc(x.u)+'" target="_blank" rel="noopener">▶ <span>'+esc(x.t)+(x.a?' <small>'+esc(x.a)+'</small>':'')+'</span></a>':'';}).join('');}
    function noteMeta(n){return '<div class="badges">'+n.ar.map(function(a){return '<span class="b p">'+esc(a)+'</span>';}).join('')+n.al.map(function(a){return '<span class="b g">앨범 &lt;'+esc(a)+'&gt;</span>';}).join('')+'</div>';}
    function notesView(nq){
      var L=notes.filter(function(n){return (!nq||n._n.indexOf(nq)>=0)&&(!st.ar||n.ar.indexOf(st.ar)>=0);});
      $('res').innerHTML='<p class="count">대장님이 곡을 올리며 쓴 해설, 추천 이유, 음악에 대한 관점입니다. 음악방과 다른 방에서 대장님이 쓴 글만 원문 그대로 모았습니다. 멤버 글·가사·외부 인용·개인적인 내용과, 행동힙합 책에 이미 실린 글은 뺐습니다.</p>'+
        '<div class="bar one" id="arb"><select id="ars"><option value="">가수별 보기 (전체 '+notes.length+'편)</option>'+arList.map(function(a){return '<option value="'+esc(a)+'"'+(st.ar===a?' selected':'')+'>'+esc(a)+' ('+arc[a]+')</option>';}).join('')+'</select>'+
        arList.slice(0,8).map(function(a){return '<button class="chip'+(st.ar===a?' on':'')+'" data-a="'+esc(a)+'">'+esc(a)+'</button>';}).join('')+(st.ar?'<button class="chip" data-a="">✕ 전체</button>':'')+'</div>';
      var hh=st.ar?flat.filter(function(t){return t._ar.indexOf(st.ar)>=0;}):[];
      if(hh.length)$('res').innerHTML+='<div class="blk"><h2 style="font-size:15px">행동힙합에 실린 '+esc(st.ar)+' 글 '+hh.length+'꼭지</h2><div class="rows">'+hh.map(function(t){return trackRow(t).replace('</button>','<div class="m">'+esc(t._b.name)+'</div></button>');}).join('')+'</div></div>';
      $('res').innerHTML+='<div class="count">'+L.length+'편</div><div id="sl"></div>';
      $('ars').onchange=function(e){st.ar=e.target.value;draw();};
      $('arb').querySelectorAll('.chip').forEach(function(b){b.onclick=function(){st.ar=b.getAttribute('data-a');draw();};});
      pager(L,40,function(s){return s.length?s.map(function(n){
        return '<div class="note"><div class="nd">'+fmt(n.d)+(n.songs.length?'':' · 음악 이야기')+'</div>'+(n.songs.length?'<div class="songs">'+songLinks(n.songs)+'</div>':'')+
          '<div class="tx">'+esc(n.text.length>420?n.text.slice(0,420)+'…':n.text)+'</div>'+(n.text.length>420?'<button class="x2" data-open="n'+n.id+'">전체 읽기</button>':'')+noteMeta(n)+'</div>';}).join(''):'<div class="empty">찾는 코멘터리가 없습니다.</div>';},$('sl'),40);
    }
    APP.querySelectorAll('#tabs .chip').forEach(function(b){b.onclick=function(){st.v=b.getAttribute('data-v');st.q='';$('q').value='';APP.querySelectorAll('#tabs .chip').forEach(function(x){x.classList.toggle('on',x===b)});draw();};});
    function sharedView(nq){
      var L=sh.filter(function(x){return (!nq||x._n.indexOf(nq)>=0)&&(!st.f||(st.f==='boss'?x.boss:st.f==='note'?x.nt.length:x.n>=2));});
      L.sort(function(a,b){return st.s==='n'?(b.n-a.n||b.last.localeCompare(a.last)):st.s==='name'?a.t.localeCompare(b.t,'ko'):b.last.localeCompare(a.last);});
      $('res').innerHTML='<div class="bar" id="sf"><button class="chip'+(st.f?'':' on')+'" data-f="">전체</button><button class="chip'+(st.f==='note'?' on':'')+'" data-f="note">대장님 코멘터리 있는 곡 '+withNote+'</button><button class="chip'+(st.f==='boss'?' on':'')+'" data-f="boss">대장님이 공유한 곡 '+sh.filter(function(x){return x.boss}).length+'</button><button class="chip'+(st.f==='many'?' on':'')+'" data-f="many">두 번 이상 공유된 곡 '+sh.filter(function(x){return x.n>=2}).length+'</button>'+
        '<select id="so"><option value="last">최근 공유순</option><option value="n">많이 공유된 순</option><option value="name">가나다순</option></select></div><div class="count">'+L.length+'곡</div><div id="sl"></div>';
      $('so').value=st.s;$('so').onchange=function(e){st.s=e.target.value;draw();};
      $('sf').querySelectorAll('.chip').forEach(function(b){b.onclick=function(){st.f=b.getAttribute('data-f');draw();};});
      pager(L,80,function(s){return s.length?'<div class="rows">'+s.map(function(x){
        var inner='<div class="t">▶ '+esc(x.t)+'</div><div class="m">'+esc([x.a,x.src,(x.first===x.last?fmt(x.first):fmt(x.first)+' ~ '+fmt(x.last))].filter(Boolean).join(' · '))+'</div>'+
          '<div class="badges">'+(x.nt.length?'<span class="b p">대장님 코멘터리</span>':'')+(x.boss?'<span class="b y">대장님 공유</span>':'')+(x.n>=2?'<span class="b g">'+x.n+'번 공유</span>':'')+x.tags.map(function(t){return '<span class="b">#'+esc(t)+'</span>';}).join('')+'</div>';
        return x.nt.length?'<button class="row" data-open="s'+x._i+'">'+inner+'</button>':'<a class="row" href="'+esc(x.u)+'" target="_blank" rel="noopener">'+inner+'</a>';}).join('')+'</div>':'<div class="empty">찾는 곡이 없습니다.</div>';},$('sl'),80);
    }
    function trackRow(t){return '<button class="row" data-open="'+t._id+'"><div class="t">'+esc(t.t)+'</div><div class="m">'+esc(t.songs.map(function(s){return (s.a?s.a+' — ':'')+s.t}).join(' / '))+'</div></button>';}
    function draw(){
      var nq=norm(st.q);
      if(st.v==='notes'){notesView(nq);return;}
      if(st.v==='shared'){sharedView(nq);return;}
      if(nq){var L=flat.filter(function(t){return t._n.indexOf(nq)>=0;});
        $('res').innerHTML='<div class="count">'+L.length+'꼭지</div>'+(L.length?'<div class="rows">'+L.map(function(t){return trackRow(t).replace('</button>','<div class="m">'+esc(t._b.name)+'</div></button>');}).join('')+'</div>':'<div class="empty">찾는 곡이 없습니다.</div>');return;}
      if(st.v==='tags'){$('res').innerHTML='<p class="count">음악방(음악 + 줌 공부방)에서 해시태그로 3번 이상 다룬 가수·주제입니다. 숫자는 다룬 횟수.</p><div class="tags">'+d.tags.map(function(x){return '<span>'+esc(x.t)+'<em>'+x.n+'</em></span>';}).join('')+'</div>';return;}
      var b=d.books.filter(function(x){return x.vol===st.b})[0];
      var h='<div class="books">'+d.books.map(function(x){return '<button class="book'+(x.vol===st.b?' on':'')+'" data-b="'+x.vol+'">'+(x.img?'<img loading="lazy" src="'+esc(BASE+x.img)+'" alt="">':'')+'<div>'+esc(x.name)+'<small>'+esc(x.year)+' · '+x.tracks.length+'꼭지</small></div></button>';}).join('')+'</div>';
      if(b.intro)h+='<p class="desc">'+esc(b.intro)+'</p>';
      var ch='';b.tracks.forEach(function(t){if(t.ch!==ch){ch=t.ch;h+='<h3 class="part">'+esc(ch||b.name)+'</h3>';}h+=trackRow(t);});
      $('res').innerHTML=h.replace(/(<h3 class="part">)/,'<div class="rows">$1')+'</div>';
      $('res').querySelectorAll('.book').forEach(function(x){x.onclick=function(){st.b=x.getAttribute('data-b');draw();};});
    }
    $('q').oninput=function(e){st.q=e.target.value;draw();};draw();
    opener=function(id){
      if(id.charAt(0)==='n'){var n=nby[+id.slice(1)];if(!n)return closeModal();
        openModal('<div class="kicker">대장님 코멘터리 · '+fmt(n.d)+'</div>'+(n.songs.length?'<div class="blk songs">'+songLinks(n.songs)+'</div>':'')+'<div class="reader">'+esc(n.text)+'</div>'+noteMeta(n));return;}
      if(id.charAt(0)==='s'){var x=sh[+id.slice(1)];if(!x)return closeModal();
        openModal('<div class="kicker">음악방에서 공유한 곡</div><h1 style="font-size:22px;margin:4px 40px 0 0">'+esc(x.t)+'</h1><div class="meta" style="color:var(--grey);font-size:14px">'+esc([x.a,(x.first===x.last?fmt(x.first):fmt(x.first)+' ~ '+fmt(x.last)),x.n+'번 공유'].filter(Boolean).join(' · '))+'</div>'+
          '<div class="blk songs">'+songLinks([x.k])+'</div>'+x.nt.map(function(i){var n=nby[i];if(!n)return '';var others=n.songs.filter(function(s){return s.k!==x.k;});
            return '<div class="blk"><h2>대장님 코멘터리 · '+fmt(n.d)+'</h2>'+(others.length?'<div class="songs" style="margin-bottom:8px">'+songLinks(others)+'</div>':'')+'<div class="reader" style="margin-top:6px">'+esc(n.text)+'</div></div>';}).join(''));return;}
      var t=tr[id];if(!t)return closeModal();
      openModal('<div class="kicker">'+esc(t._b.name)+(t.ch?' · '+esc(t.ch):'')+'</div><h1 style="font-size:23px;margin:4px 40px 0 0">'+esc(t.t)+'</h1>'+(t.date?'<div class="meta" style="color:var(--grey);font-size:14px">'+fmt(t.date)+'</div>':'')+
        (t.songs.length?'<div class="blk songs"><h2>이 글에 실린 곡</h2>'+t.songs.map(function(s){return '<a href="'+esc(yt(s.v))+'" target="_blank" rel="noopener">▶ <span>'+esc(s.t)+(s.a?' <small>'+esc(s.a)+'</small>':'')+'</span></a>';}).join('')+'</div>':'')+
        '<div class="reader">'+esc(t.text)+'</div>');};
    route();
  });
}

/* ================= 2026 돌아보기 (날짜순) ================= */
function year(){
  load('year2026').then(function(all){
    var bmw=all.filter(function(r){return r.k==='bmw';}),ev=all.filter(function(r){return r.k==='ev';});
    var hw=[],fm=[];
    bmw.forEach(function(r){r.h.forEach(function(h){hw.push({r:r,h:h});});r.f.forEach(function(f){fm.push({r:r,f:f});});});
    function md(d){return (+d.slice(5,7))+'월 '+(+d.slice(8))+'일';}
    function key(d){return d.slice(5,7)+d.slice(8);}
    function dot(d){return (+d.slice(5,7))+'.'+(+d.slice(8));}
    function filmHTML(f){var inner=(f.img?'<img loading="lazy" src="'+esc(BASE+f.img)+'" alt="">':'')+'<span>'+esc(f.t)+(f.m?'<small>'+esc(f.m)+'</small>':'')+'</span>';
      return f.id?'<a class="yf" href="'+BASE+'movie/#'+esc(f.id)+'">'+inner+'</a>':'<span class="yf">'+inner+'</span>';}
    function week(r){
      return '<article class="wk" id="d'+key(r.d)+'"><div class="cv'+(r.c?'':' no')+'">'+(r.c?'<img loading="lazy" src="'+esc(BASE+r.c)+'" alt="">':'')+'<b>'+dot(r.d)+'</b></div><div class="bd"><div class="kd">'+md(r.d)+' BMW</div><h3>'+esc(r.t)+'</h3><dl>'+
        '<dt>과제</dt><dd>'+r.h.map(function(h){return '<p><b>'+esc(h.t)+'</b>'+(h.s?'<br>'+esc(h.s):'')+'</p>';}).join('')+'</dd>'+
        '<dt>영화</dt><dd class="fs">'+r.f.map(filmHTML).join('')+'</dd>'+
        '<dt>강의·활동</dt><dd><ul>'+r.l.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></dd></dl>'+
        (r.m?'<details><summary>이 주에 음악방에서 나눈 곡 '+r.m.length+'</summary><div class="songs">'+r.m.map(function(x){return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener">▶ <span>'+esc(x.t)+(x.a?' <small>'+esc(x.a)+'</small>':'')+'</span></a>';}).join('')+'</div></details>':'')+'</div></article>';}
    function evt(r){return '<div class="ev"><div class="ed">'+md(r.d)+'</div><div><small>'+esc(r.g)+'</small><b>'+esc(r.t)+'</b><p>'+esc(r.s)+(r.u?' <a href="'+esc(BASE+r.u)+'">'+esc(r.ut)+' →</a>':'')+'</p></div></div>';}
    function gt(r,img,t,sub){return '<button class="tile" data-day="'+key(r.d)+'"><div class="pic">'+(img?'<img loading="lazy" src="'+esc(BASE+img)+'" alt="">':'<b class="nd2">'+dot(r.d)+'</b>')+'</div><div class="t">'+esc(t)+'</div><div class="m">'+esc(sub)+'</div></button>';}
    var V=[['all','날짜순',all.length],['hw','과제',hw.length],['fm','영화',fm.length],['ev','함께한 활동',ev.length]],v='all';
    APP.innerHTML='<div class="ph"><h1>2026년 돌아보기</h1><p>1월 4일부터 12월 27일까지, BMW '+bmw.length+'번의 일요일과 그 사이에 함께한 일들입니다.</p></div>'+
      '<div class="ybar"><div class="bar one" id="yv"></div><div class="bar one" id="ym"></div></div><div id="yr"></div>'+
      '<div class="foot">날짜는 BMW가 열린 일요일 기준입니다. 과제는 발표한 주에, 영화는 그 주에 다룬 작품으로 적었습니다.</div>';
    function months(fn){var h='',m='';all.forEach(function(r){var x=r.d.slice(5,7),s=fn(r);if(!s)return;if(x!==m){if(m)h+='</section>';m=x;h+='<section class="mo" id="m'+x+'"><h2>'+(+x)+'월</h2>';}h+=s;});return h+(m?'</section>':'');}
    function mgrid(list,fn){var h='',m='';list.forEach(function(o){var x=o.r.d.slice(5,7);if(x!==m){if(m)h+='</div></section>';m=x;h+='<section class="mo" id="m'+x+'"><h2>'+(+x)+'월</h2><div class="grid">';}h+=fn(o);});return h+'</div></section>';}
    function draw(){
      $('yv').innerHTML=V.map(function(x){return '<button class="chip'+(v===x[0]?' on':'')+'" data-v="'+x[0]+'">'+x[1]+(x[0]==='all'?'':' '+x[2])+'</button>';}).join('');
      $('yr').innerHTML=v==='all'?months(function(r){return r.k==='bmw'?week(r):evt(r);}):v==='ev'?months(function(r){return r.k==='ev'?evt(r):'';}):
        v==='hw'?mgrid(hw,function(o){return gt(o.r,o.h.c,o.h.t,md(o.r.d));}):mgrid(fm,function(o){return gt(o.r,o.f.img,o.f.t,md(o.r.d));});
      $('ym').innerHTML=[].map.call($('yr').querySelectorAll('.mo'),function(s){return '<button class="mm" data-m="'+s.id+'">'+(+s.id.slice(1))+'월</button>';}).join('');mark();}
    function mark(){var cur='',lim=$('ym').getBoundingClientRect().bottom+40;$('yr').querySelectorAll('.mo').forEach(function(s){if(!cur||s.getBoundingClientRect().top<=lim)cur=s.id;});
      $('ym').querySelectorAll('.mm').forEach(function(b){var on=b.getAttribute('data-m')===cur;if(on&&!b.classList.contains('on')){var p=$('ym');p.scrollLeft=b.offsetLeft-p.offsetLeft-p.clientWidth/2+b.offsetWidth/2;}b.classList.toggle('on',on);});}
    window.addEventListener('scroll',mark,{passive:true});
    $('yv').onclick=function(e){var b=e.target.closest('[data-v]');if(!b)return;v=b.getAttribute('data-v');if(location.hash)history.replaceState(null,'',location.pathname);draw();window.scrollTo(0,0);};
    $('ym').onclick=function(e){var b=e.target.closest('[data-m]');if(b)$(b.getAttribute('data-m')).scrollIntoView();};
    $('yr').onclick=function(e){var b=e.target.closest('[data-day]');if(b)location.hash=b.getAttribute('data-day');};
    opener=function(h){if(v!=='all'){v='all';draw();}var el=$(/^\d{4}$/.test(h)?'d'+h:'m'+h);if(el)el.scrollIntoView();};
    draw();route();
  });
}

if(PAGE==='year')year();else if(PAGE==='movie')movie();else if(PAGE==='music')music();else if(PAGE==='game')game();else home();
})();
