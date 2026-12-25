(function(){
 "use strict";
 const data=window.AKELA_CREATOR_CONTENT||{videos:[]};
 const videos=Array.isArray(data.videos)?data.videos.filter(v=>v&&v.slug&&v.title):[];
 const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const safeUrl=value=>{try{const u=new URL(String(value||""));return ["http:","https:"].includes(u.protocol)?u.href:"";}catch{return "";}};
 const date=value=>{const d=new Date(value);return value&&!Number.isNaN(d.getTime())?d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"Date not supplied";};
 const latest=[...videos].sort((a,b)=>new Date(b.publishedAt||0)-new Date(a.publishedAt||0))[0];
 const top=[...videos].filter(v=>Number(v.views)>0).sort((a,b)=>Number(b.views)-Number(a.views))[0];
 function render(node,video,label){
  if(!node)return;
  if(!video){node.setAttribute("aria-label",label+" not added");return;}
  const url="videos/watch.html?slug="+encodeURIComponent(video.slug);
  const thumb=safeUrl(video.thumbnailUrl);
  node.innerHTML=(thumb?'<img class="home-video-thumb" src="'+escapeHtml(thumb)+'" alt="" loading="lazy">':'<span class="'+(label==="MOST VIEWED"?"creator-crown":"creator-play")+'">'+(label==="MOST VIEWED"?"✦":"▶")+'</span>')+
   '<strong>'+escapeHtml(video.title)+'</strong><small>'+escapeHtml(date(video.publishedAt))+' · '+escapeHtml(video.views>0?Number(video.views).toLocaleString("en-IN")+" views":"View count not supplied")+'</small><a class="home-video-link" href="'+url+'">Read video story ↗</a>';
  node.classList.add("has-video");
 }
 render(document.querySelector('[data-home-video="latest"]'),latest,"LATEST VIDEO");
 render(document.querySelector('[data-home-video="top"]'),top,"MOST VIEWED");
})();