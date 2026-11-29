(function(){
var CFG={"blog": "https://studenttechcareerindia.blogspot.com", "name": "Student Tech & Career India", "locale": "en-IN", "t": {"all": "All", "search": "Search", "savedTitle": "Saved", "refresh": "Refresh", "offline": "You are offline. Showing saved articles.", "empty": "No articles found.", "privacy": "Privacy policy", "web": "Website", "save": "Save", "share": "Share", "copied": "Link copied"}};
var $=function(i){return document.getElementById(i)};
var posts=[],cat="*",saved=JSON.parse(localStorage.getItem("saved")||"[]"),showSaved=false,cur=null,fs=+(localStorage.getItem("fs")||18);
function parse(feed){return (feed.entry||[]).map(function(e){
  var link=(e.link||[]).filter(function(l){return l.rel==="alternate"})[0];
  var html=e.content?e.content.$t:"";
  var th=e["media$thumbnail"]?e["media$thumbnail"].url.replace(/\/s72-c\//,"/w600-h340-c/"):"";
  if(!th){var m=/<img[^>]+src="([^"]+)"/.exec(html);if(m)th=m[1];}
  return {id:e.id.$t,title:e.title.$t,date:e.published.$t,url:link?link.href:CFG.blog,cats:(e.category||[]).map(function(c){return c.term}),img:th,html:html};
});}
function strip(h){var d=document.createElement("div");d.innerHTML=h;return d.textContent||""}
function clean(html){var doc=new DOMParser().parseFromString(html,"text/html");
  doc.querySelectorAll("script,style,iframe,object,embed,form,link,meta").forEach(function(n){n.remove()});
  doc.querySelectorAll("*").forEach(function(n){[].slice.call(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name)});
    if(n.tagName==="A"){n.setAttribute("target","_blank");n.setAttribute("rel","noopener")}});
  return doc.body.innerHTML;}
function fmt(d){try{return new Date(d).toLocaleDateString(CFG.locale,{day:"numeric",month:"short",year:"numeric"})}catch(e){return d.slice(0,10)}}
function store(p){localStorage.setItem("posts",JSON.stringify(p));localStorage.setItem("at",Date.now())}
function cats(){var s={};posts.forEach(function(p){p.cats.forEach(function(c){s[c]=(s[c]||0)+1})});
  var names=Object.keys(s).sort(function(a,b){return s[b]-s[a]}).slice(0,12);
  var h='<button data-c="*" class="'+(cat==="*"?"on":"")+'">'+CFG.t.all+'</button>';
  names.forEach(function(n){h+='<button data-c="'+n.replace(/"/g,"&quot;")+'" class="'+(cat===n?"on":"")+'">'+n.replace(/</g,"&lt;")+'</button>'});
  $("cats").innerHTML=h;}
function render(){var q=($("q").value||"").toLowerCase();
  var l=posts.filter(function(p){return (!showSaved||saved.indexOf(p.id)>-1)&&(cat==="*"||p.cats.indexOf(cat)>-1)&&(!q||p.title.toLowerCase().indexOf(q)>-1||strip(p.html).toLowerCase().indexOf(q)>-1)});
  $("list").innerHTML="";
  l.forEach(function(p){var c=document.createElement("div");c.className="card";
    c.innerHTML=(p.img?'<img loading="lazy" alt="" src="'+p.img.replace(/"/g,"&quot;")+'">':"")+'<div class="b"><h2></h2><div class="meta"><span class="tag"></span> &middot; '+fmt(p.date)+'</div></div>';
    c.querySelector("h2").textContent=p.title;c.querySelector(".tag").textContent=p.cats[0]||"";
    c.onclick=function(){open_(p)};$("list").appendChild(c);});
  $("empty").classList.toggle("hidden",l.length>0);cats();}
function open_(p){cur=p;history.pushState({r:1},"");
  $("art").innerHTML="<h1></h1><div class='meta'>"+fmt(p.date)+"</div>"+clean(p.html);$("art").querySelector("h1").textContent=p.title;
  $("art").style.setProperty("--x","1");$("reader").classList.remove("hidden");$("reader").scrollTop=0;sv();setfs();}
function closeR(){$("reader").classList.add("hidden");cur=null}
function sv(){$("rSave").innerHTML=cur&&saved.indexOf(cur.id)>-1?"&#9733;":"&#9734;"}
function setfs(){document.documentElement.style.setProperty("--fs",fs+"px");localStorage.setItem("fs",fs)}
function net(){var off=!navigator.onLine;$("offline").classList.toggle("hidden",!off)}
function load(){
  var c=localStorage.getItem("posts");
  if(c){try{posts=JSON.parse(c)}catch(e){}}
  if(posts.length){render();}
  else fetch("seed.json").then(function(r){return r.json()}).then(function(f){posts=parse(f.feed||f);render()}).catch(function(){});
  refresh();}
function refresh(){net();
  fetch(CFG.blog+"/feeds/posts/default?alt=json&max-results=100").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(f){var p=parse(f.feed||f);if(p.length){posts=p;store(p);render()}}).catch(function(){net()});}
window.addEventListener("popstate",closeR);
window.addEventListener("online",function(){net();refresh()});window.addEventListener("offline",net);
$("btnRefresh").onclick=refresh;
$("btnSearch").onclick=function(){$("searchRow").classList.toggle("hidden");$("q").focus()};
$("q").oninput=render;
$("btnSaved").onclick=function(){showSaved=!showSaved;$("btnSaved").style.opacity=showSaved?1:.8;$("appTitle").textContent=showSaved?CFG.t.savedTitle:CFG.name;render()};
$("cats").onclick=function(e){var c=e.target.getAttribute&&e.target.getAttribute("data-c");if(c!==null){cat=c;render()}};
$("rBack").onclick=function(){history.back()};
$("rSave").onclick=function(){if(!cur)return;var i=saved.indexOf(cur.id);if(i>-1)saved.splice(i,1);else saved.push(cur.id);localStorage.setItem("saved",JSON.stringify(saved));sv()};
$("rShare").onclick=function(){if(!cur)return;if(navigator.share){navigator.share({title:cur.title,url:cur.url}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(cur.url);alert(CFG.t.copied)}};
$("rSmaller").onclick=function(){fs=Math.max(14,fs-2);setfs()};$("rBigger").onclick=function(){fs=Math.min(30,fs+2);setfs()};
load();
})();
