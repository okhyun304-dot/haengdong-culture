(function(){
'use strict';
var APP=document.getElementById('app'), NAV=document.getElementById('nav');
var URL_GAME='https://okhyun304-dot.github.io/actiongame/public/';
var URL_OFFICE='https://haengdong-office.vercel.app/';
var cache={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
function norm(s){return String(s||'').toLowerCase().replace(/[^0-9a-z\u3131-\u318e\uac00-\ud7a3]/g,'');}
function load(name){
  if(cache[name]) return Promise.resolve(cache[name]);
  return fetch('data/'+name+'.json').then(function(r){if(!r.ok)throw new Error(name);return r.json();}).then(function(d){
    d.forEach(function(w){w._n=norm([w.t,w.d,w.a,(w.g||[]).join(' '),(w.hip||[]).map(function(h){return h.book+' '+h.essay}).join(' ')].join(' '));});
    cache[name]=d;return d;});
}
function parse(){
  var h=location.hash.replace(/^#\/?/,''), q='', p=h.indexOf('?');
  if(p>=0){q=h.slice(p+1);h=h.slice(0,p);}
  var params={};q.split('&').forEach(function(kv){if(!kv)return;var a=kv.split('=');params[decodeURIComponent(a[0])]=decodeURIComponent((a[1]||'').replace(/\+/g,' '));});
  return {page:h||'home',params:params};
}
function go(page,params){
  var q=Object.keys(params||{}).filter(function(k){return params[k]}).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(params[k])}).join('&');
  var nh='#/'+page+(q?'?'+q:'');
  if(location.hash===nh) route(); else location.hash=nh;
}
function nav(cur){
  NAV.innerHTML=[['home','홈'],['movie','영화'],['music','음악']].map(function(x){return '<a href="#/'+(x[0]==='home'?'':x[0])+'" class="'+(cur===x[0]?'on':'')+'">'+x[1]+'</a>';}).join('')+
   '<a href="'+URL_GAME+'" target="_blank" rel="noopener">게임 ↗</a><a href="'+URL_OFFICE+'#/book" target="_blank" rel="noopener">책 ↗</a>';
}
function badge(l){var c=l==='BMW 선정작'?'dj':l==='모임 감상작'?'ml':l==='대장님 해설'?'dj':l==='강의에서 다룸'?'lc':'';return '<span class="b '+c+'">'+esc(l)+'</span>';}
function year(d){return d?String(d).slice(0,4):'';}

/* ---------- 홈 ---------- */
function home(){
  nav('home');
  Promise.all([load('movies'),load('music')]).then(function(r){
    var m=r[0],u=r[1], songs=u.filter(function(x){return x.kind==='곡'}).length, arts=u.length-songs;
    var bmw=m.filter(function(x){return x.labels.indexOf('BMW 선정작')>=0}).length;
    APP.innerHTML='<section class="hero"><h1>행동모임 문화 아카이브</h1><p>모임에서 공부하고, 추천하고, 감상한 영화와 음악을 한눈에 봅니다.</p>'+
      '<form class="search" id="sf"><input id="sq" type="search" placeholder="영화·감독·가수·곡 이름으로 찾기" autocomplete="off"><button>검색</button></form></section>'+
      '<div class="catgrid">'+
      '<a class="catcard" href="#/movie"><div class="ic">🎬</div><div class="nm">영화</div><div class="ct">'+m.length+'편</div><div class="ds">BMW 선정작 '+bmw+'편 · 모임 감상작 · 대장님 해설 · 강의</div></a>'+
      '<a class="catcard" href="#/music"><div class="ic">🎧</div><div class="nm">음악</div><div class="ct">곡 '+songs+' · 가수·주제 '+arts+'</div><div class="ds">행동힙합 수록곡 · 음악방에서 다룬 가수</div></a>'+
      '<a class="catcard" href="'+URL_GAME+'" target="_blank" rel="noopener"><div class="ic">🎮</div><div class="nm">게임 ↗</div><div class="ct">행동게임 전자책</div><div class="ds">별도 전자책으로 정리되어 있습니다</div></a>'+
      '<a class="catcard" href="'+URL_OFFICE+'#/book" target="_blank" rel="noopener"><div class="ic">📚</div><div class="nm">책 ↗</div><div class="ct">아지트 서재</div><div class="ds">행동모임 오피스에서 열람</div></a>'+
      '</div>'+
      '<h2 class="sec">BMW에서 다룬 영화 <a href="#/movie?f=BMW+%EC%84%A0%EC%A0%95%EC%9E%91"><small>전체 보기</small></a></h2><div class="list">'+
      m.filter(function(x){return x.bmw.length}).sort(function(a,b){return b.bmw[b.bmw.length-1].localeCompare(a.bmw[a.bmw.length-1]);}).slice(0,6).map(function(x){return movieCard(x,false)}).join('')+'</div>'+
      '<div class="foot sites"><b>같이 보면 좋은 사이트</b><br>'+
      '<a href="'+URL_OFFICE+'" target="_blank" rel="noopener">행동모임 오피스</a><a href="https://bmw-library.vercel.app" target="_blank" rel="noopener">BMW 라이브러리</a>'+
      '<a href="https://okhyun304-dot.github.io/actionmusic/" target="_blank" rel="noopener">행동힙합</a><a href="'+URL_GAME+'" target="_blank" rel="noopener">행동게임 전자책</a>'+
      '<a href="https://okhyun304-dot.github.io/action-class/" target="_blank" rel="noopener">행동강의실</a></div>';
    document.getElementById('sf').addEventListener('submit',function(e){e.preventDefault();var q=document.getElementById('sq').value.trim();if(q)go('search',{q:q});});
    bindOpen();
  });
}

/* ---------- 영화 ---------- */
function movieCard(w,open){
  var sub=[w.d,year(w.y),(w.g||[]).join('·')].filter(Boolean).join(' · ');
  return '<article class="card" data-id="'+esc(w.id)+'"><div class="hd" style="cursor:pointer"><div class="t">'+esc(w.t)+'</div><div class="m">'+esc(sub)+'</div><div class="badges">'+w.labels.map(badge).join('')+(w.wc?'<span class="b wc">월드컵 2026 후보</span>':'')+'</div></div><div class="body"'+(open?'':' hidden')+'>'+movieDetail(w)+'</div></article>';
}
function movieDetail(w){
  var h='';
  if(w.links&&w.links.length) h+='<div class="box links"><h3>바로가기</h3>'+w.links.map(function(l){return '<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.site)+' ↗</a>';}).join('')+'</div>';
  if(w.bmw.length) h+='<div class="box"><h3>BMW에서 다룬 날</h3><div class="dates">'+w.bmw.map(function(d){return '<span>'+esc(d)+'</span>';}).join('')+'</div></div>';
  if(w.rv.length) h+='<div class="box"><h3>멤버 복기가 올라온 날 ('+w.rv.length+'일)</h3><div class="dates">'+w.rv.slice(-30).map(function(d){return '<span>'+esc(d)+'</span>';}).join('')+'</div></div>';
  if(w.qn) h+='<div class="box"><h3>대장님 해설</h3>행동모임 오피스에 해설 '+w.qn+'건이 정리되어 있습니다. 위 <b>행동모임 오피스 영화관</b> 링크에서 열어보세요.</div>';
  if(w.lec&&w.lec.length) h+='<div class="box"><h3>관련 강의</h3>'+w.lec.map(function(l){return '<a class="lec" href="'+esc(l.u)+'" target="_blank" rel="noopener">'+esc(l.t)+'<small>'+esc(l.ch)+(l.s?' · '+esc(l.s):'')+'</small></a>';}).join('')+'</div>';
  return h||'<div class="box">연결된 자료가 아직 없습니다.</div>';
}
var LABELS=['BMW 선정작','모임 감상작','대장님 해설','강의에서 다룸'];
function movies(p){
  nav('movie');
  load('movies').then(function(all){
    var st={q:p.q||'',f:p.f||'',g:p.g||'',s:p.s||'rec',n:+(p.n||40)};
    var genres={};all.forEach(function(w){(w.g||[]).forEach(function(g){genres[g]=(genres[g]||0)+1;});});
    var gl=Object.keys(genres).sort(function(a,b){return genres[b]-genres[a]});
    function draw(){
      var nq=norm(st.q);
      var L=all.filter(function(w){
        if(nq&&w._n.indexOf(nq)<0)return false;
        if(st.f&&w.labels.indexOf(st.f)<0)return false;
        if(st.g&&(w.g||[]).indexOf(st.g)<0)return false;return true;});
      var s=st.s;
      L.sort(function(a,b){
        if(s==='name')return a.t.localeCompare(b.t,'ko');
        if(s==='year')return String(b.y).localeCompare(String(a.y));
        if(s==='bmw'){var x=a.bmw.length?a.bmw[a.bmw.length-1]:'',y=b.bmw.length?b.bmw[b.bmw.length-1]:'';return y.localeCompare(x);}
        return b.labels.length-a.labels.length||(b.bmw.length+b.rv.length)-(a.bmw.length+a.rv.length)||a.t.localeCompare(b.t,'ko');});
      var show=L.slice(0,st.n);
      document.getElementById('res').innerHTML='<div class="count">'+L.length+'편'+(L.length>show.length?' 중 '+show.length+'편 표시':'')+'</div><div class="list">'+
        (show.map(function(w){return movieCard(w,false)}).join('')||'<div class="empty">찾는 영화가 없습니다.</div>')+'</div>'+(L.length>show.length?'<button class="more" id="more">더 보기 ('+(L.length-show.length)+'편 남음)</button>':'');
      var mb=document.getElementById('more');if(mb)mb.onclick=function(){st.n+=40;draw();};
      bindOpen();
    }
    APP.innerHTML='<div class="crumb"><a href="#/">홈</a> › 영화</div><div class="dt"><h1>🎬 영화</h1><div class="sub">모임에서 선정하고 감상하고 해설을 들은 영화</div></div>'+
      '<form class="search" style="margin-top:16px" id="qf"><input id="q" type="search" placeholder="영화 제목·감독·장르" value="'+esc(st.q)+'" autocomplete="off"><button>검색</button></form>'+
      '<div class="bar" id="chips"></div><div class="bar"><select id="gs"><option value="">장르 전체</option>'+gl.map(function(g){return '<option'+(st.g===g?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select>'+
      '<select id="ss"><option value="rec">많이 다룬 순</option><option value="bmw">BMW 최근순</option><option value="year">개봉 최신순</option><option value="name">가나다순</option></select></div><div id="res"></div>';
    document.getElementById('ss').value=st.s;
    function chips(){var c=document.getElementById('chips');c.innerHTML='<button class="chip'+(st.f?'':' on')+'" data-f="">전체</button>'+LABELS.map(function(l){var n=all.filter(function(w){return w.labels.indexOf(l)>=0}).length;return '<button class="chip'+(st.f===l?' on':'')+'" data-f="'+esc(l)+'">'+esc(l)+' '+n+'</button>';}).join('');
      c.querySelectorAll('.chip').forEach(function(b){b.onclick=function(){st.f=b.getAttribute('data-f');st.n=40;chips();draw();sync();};});}
    function sync(){var q='#/movie?'+['q','f','g','s'].filter(function(k){return st[k]&&!(k==='s'&&st.s==='rec')}).map(function(k){return k+'='+encodeURIComponent(st[k])}).join('&');history.replaceState(null,'',q.replace(/\?$/,''));}
    document.getElementById('qf').addEventListener('submit',function(e){e.preventDefault();st.q=document.getElementById('q').value;st.n=40;draw();sync();});
    document.getElementById('q').addEventListener('input',function(e){st.q=e.target.value;st.n=40;draw();});
    document.getElementById('gs').onchange=function(e){st.g=e.target.value;st.n=40;draw();sync();};
    document.getElementById('ss').onchange=function(e){st.s=e.target.value;draw();sync();};
    chips();draw();
  });
}

/* ---------- 음악 ---------- */
function musicCard(w){
  var h='';
  if(w.kind==='곡'){
    var books=w.hip.map(function(x){return x.book;}).filter(function(v,i,a){return a.indexOf(v)===i;});
    h='<article class="card" data-id="'+esc(w.id)+'"><div class="hd" style="cursor:pointer"><div class="t">'+esc(w.t)+'</div><div class="m">'+esc(w.a||'')+'</div><div class="badges">'+books.map(function(b){return '<span class="b dj">'+esc(b)+'</span>';}).join('')+(w.wc?'<span class="b wc">월드컵 2026 후보</span>':'')+'</div></div><div class="body" hidden>';
    h+='<div class="box links"><h3>바로가기</h3>'+w.links.map(function(l){return '<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.site)+' ↗</a>';}).join('')+'</div>';
    h+='<div class="box"><h3>행동힙합에 실린 글</h3>'+w.hip.map(function(x){return '<div>'+esc(x.book)+' · '+esc(x.chapter)+' '+esc(x.no)+'번<br><span style="color:var(--grey)">'+esc(x.essay)+'</span></div>';}).join('')+'</div></div></article>';
  }else{
    h='<article class="card"><div class="t">'+esc(w.t)+'</div><div class="m">음악방에서 공유 '+w.n+'회 · '+esc(w.first)+' ~ '+esc(w.last)+'</div><div class="badges"><span class="b ml">가수·주제</span></div></article>';
  }
  return h;
}
function musics(p){
  nav('music');
  load('music').then(function(all){
    var st={q:p.q||'',k:p.k||'곡',b:p.b||'',n:+(p.n||50)};
    var bookSet={};all.forEach(function(w){(w.hip||[]).forEach(function(h){bookSet[h.book]=1;});});
    var books=Object.keys(bookSet).sort();
    function draw(){
      var nq=norm(st.q);
      var L=all.filter(function(w){
        if(w.kind!==st.k)return false;
        if(nq&&w._n.indexOf(nq)<0)return false;
        if(st.b&&!(w.hip||[]).some(function(h){return h.book===st.b;}))return false;return true;});
      var show=L.slice(0,st.n);
      document.getElementById('res').innerHTML='<div class="count">'+L.length+(st.k==='곡'?'곡':'개')+(L.length>show.length?' 중 '+show.length+' 표시':'')+'</div><div class="list">'+(show.map(musicCard).join('')||'<div class="empty">찾는 항목이 없습니다.</div>')+'</div>'+(L.length>show.length?'<button class="more" id="more">더 보기 ('+(L.length-show.length)+' 남음)</button>':'');
      var mb=document.getElementById('more');if(mb)mb.onclick=function(){st.n+=50;draw();};
      bindOpen();
    }
    function bar(){var c=document.getElementById('chips');
      var ns=all.filter(function(w){return w.kind==='곡'}).length,na=all.length-ns;
      c.innerHTML='<button class="chip'+(st.k==='곡'?' on':'')+'" data-k="곡">행동힙합 수록곡 '+ns+'</button><button class="chip'+(st.k!=='곡'?' on':'')+'" data-k="가수·주제">음악방에서 다룬 가수·주제 '+na+'</button>';
      c.querySelectorAll('.chip').forEach(function(b){b.onclick=function(){st.k=b.getAttribute('data-k');st.n=50;st.b='';bar();bs();draw();sync();};});}
    function bs(){var s=document.getElementById('bs');s.style.display=st.k==='곡'?'':'none';}
    function sync(){var q='#/music?'+['q','k','b'].filter(function(k){return st[k]&&!(k==='k'&&st.k==='곡')}).map(function(k){return k+'='+encodeURIComponent(st[k])}).join('&');history.replaceState(null,'',q.replace(/\?$/,''));}
    APP.innerHTML='<div class="crumb"><a href="#/">홈</a> › 음악</div><div class="dt"><h1>🎧 음악</h1><div class="sub">행동힙합에 실린 곡과, 음악방에서 함께 다룬 가수·주제</div></div>'+
      '<form class="search" style="margin-top:16px" id="qf"><input id="q" type="search" placeholder="곡명·가수·글 제목" value="'+esc(st.q)+'" autocomplete="off"><button>검색</button></form>'+
      '<div class="bar" id="chips"></div><div class="bar"><select id="bs"><option value="">행동힙합 전체 권</option>'+books.map(function(b){return '<option'+(st.b===b?' selected':'')+'>'+esc(b)+'</option>'}).join('')+'</select></div><div id="res"></div>';
    document.getElementById('qf').addEventListener('submit',function(e){e.preventDefault();st.q=document.getElementById('q').value;st.n=50;draw();sync();});
    document.getElementById('q').addEventListener('input',function(e){st.q=e.target.value;st.n=50;draw();});
    document.getElementById('bs').onchange=function(e){st.b=e.target.value;st.n=50;draw();sync();};
    bar();bs();draw();
  });
}

/* ---------- 전체 검색 ---------- */
function search(p){
  nav('');
  var q=p.q||'',nq=norm(q);
  Promise.all([load('movies'),load('music')]).then(function(r){
    var mv=r[0].filter(function(w){return nq&&w._n.indexOf(nq)>=0});
    var mu=r[1].filter(function(w){return nq&&w._n.indexOf(nq)>=0});
    APP.innerHTML='<div class="crumb"><a href="#/">홈</a> › 검색</div><form class="search" id="qf"><input id="q" type="search" value="'+esc(q)+'" autocomplete="off"><button>검색</button></form>'+
      '<h2 class="sec">영화 '+mv.length+'편</h2><div class="list">'+(mv.slice(0,30).map(function(w){return movieCard(w,false)}).join('')||'<div class="empty">결과 없음</div>')+'</div>'+
      '<h2 class="sec">음악 '+mu.length+'</h2><div class="list">'+(mu.slice(0,30).map(musicCard).join('')||'<div class="empty">결과 없음</div>')+'</div>';
    document.getElementById('qf').addEventListener('submit',function(e){e.preventDefault();var v=document.getElementById('q').value.trim();if(v)go('search',{q:v});});
    bindOpen();
  });
}
function bindOpen(){
  APP.querySelectorAll('.card .hd').forEach(function(h){h.onclick=function(){var b=h.parentNode.querySelector('.body');if(b){b.hidden=!b.hidden;}};});
}
function route(){
  var r=parse();window.scrollTo(0,0);
  if(r.page==='movie')movies(r.params);
  else if(r.page==='music')musics(r.params);
  else if(r.page==='search')search(r.params);
  else home();
}
window.addEventListener('hashchange',route);
route();
})();
