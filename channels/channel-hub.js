(function () {
  "use strict";
  const channels = Array.isArray(window.AKELA_CHANNEL_DATA) ? window.AKELA_CHANNEL_DATA : [];
  const content = window.AKELA_CREATOR_CONTENT || { videos: [] };
  const videos = Array.isArray(content.videos) ? content.videos : [];
  const pageId = document.body.dataset.channelId || "";
  const channel = channels.find((item) => item.id === pageId);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const safeUrl = (value) => { try { const url = new URL(String(value || "")); return ["https:","http:"].includes(url.protocol) ? url.href : ""; } catch (_) { return ""; } };
  const dateText = (value) => { const d = new Date(value); return value && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "Date not supplied"; };
  const countText = (value) => { if (value === null || value === undefined || value === "") return "Not supplied"; const n = Number(value); return Number.isFinite(n) && n >= 0 ? new Intl.NumberFormat("en-IN",{notation:n>=100000?"compact":"standard",maximumFractionDigits:1}).format(n) : "Not supplied"; };
  const byNewest = (a,b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
  const channelVideos = videos.filter((v) => v && v.isShort !== false && (pageId === "bikesauto" ? (v.topicSlug === "bikesauto" || (Array.isArray(v.topics) && v.topics.includes("bikesauto"))) : v.channelSlug === pageId)).sort(byNewest);

  function setText(id, value) { const node=document.getElementById(id); if(node) node.textContent=value || ""; }
  function renderProfiles() {
    const node=document.getElementById("channelProfiles");
    if(!node) return;
    if(channel.isTopic && !(channel.platforms || []).length) { node.innerHTML = '<span class="hub-topic-badge">EDITORIAL TOPIC HUB · NOT A SOCIAL PROFILE</span>'; return; }
    node.innerHTML=(channel.platforms || []).map((p) => {
      const url=safeUrl(p.url); if(!url) return "";
      return '<a class="hub-profile-button" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><span>'+esc(p.name)+'</span><b>'+esc(p.handle || "")+'</b><i>Open account ↗</i></a>';
    }).join("");
  }
  function videoCard(video, label, index) {
    const url=safeUrl(video.videoUrl);
    const thumb=safeUrl(video.thumbnailUrl);
    const image=thumb?'<img src="'+esc(thumb)+'" alt="" loading="lazy">':'<span class="hub-video-placeholder">▶</span>';
    const slug=encodeURIComponent(video.slug || "");
    return '<article class="hub-video-card"><a class="hub-video-image" href="../videos/watch.html?slug='+slug+'" aria-label="Read post: '+esc(video.title)+'">'+image+'</a><div class="hub-video-copy"><span class="hub-label">'+esc(label)+' · '+String(index+1).padStart(2,"0")+'</span><h3>'+esc(video.title || "Untitled Short")+'</h3><p>'+esc(video.summary || "Original Short record. Open the post for available details.")+'</p><div class="hub-video-meta"><span>'+esc(dateText(video.publishedAt))+'</span><span>'+esc(countText(video.views))+' views</span><span>'+esc(video.duration || "Duration unavailable")+'</span></div><div class="hub-video-actions"><a href="../videos/watch.html?slug='+slug+'">Read detailed post ↗</a>'+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Watch original ↗</a>':"")+'</div></div></article>';
  }
  function emptyMessage(kind) {
    const isYoutube=(channel.platforms || []).some((p) => p.name === "YouTube");
    let title="Verified video posts are not imported yet.";
    let detail="Is profile ke public Reels/posts ka verified archive connect hone par yahan ek-ek item aur uska detail page dikhega.";
    if(isYoutube) {
      title="Shorts archive data abhi import nahi hua.";
      detail="Public YouTube Shorts ki metadata import hone ke baad latest, most-viewed ranking aur poora archive yahan dikhega. Koi title, date ya view count guess nahi kiya jayega.";
    }
    return '<div class="hub-empty"><span class="hub-empty-mark">✳</span><h3>'+esc(title)+'</h3><p>'+esc(detail)+'</p><small>Channel: '+esc(channel.handle)+' · Content records: 0</small></div>';
  }
  function renderVideoSection(id, items, label) {
    const node=document.getElementById(id); if(!node) return;
    node.innerHTML=items.length?items.map((v,i)=>videoCard(v,label,i)).join(""):emptyMessage(label);
  }
  function renderVideos() {
    const recent=channelVideos.slice(0,4);
    const ranked=channelVideos.filter((v)=>Number.isFinite(Number(v.views)) && Number(v.views)>=0 && v.views!==null).sort((a,b)=>Number(b.views)-Number(a.views)).slice(0,4);
    const all=[...channelVideos].sort(byNewest);
    renderVideoSection("channelLatest",recent,"LATEST SHORT");
    renderVideoSection("channelTop",ranked,"MOST VIEWED");
    const archive=document.getElementById("channelArchive");
    if(archive) archive.innerHTML=all.length?all.map((v,i)=>videoCard(v,"ARCHIVE",i)).join(""):emptyMessage("ARCHIVE");
    setText("channelVideoCount",String(channelVideos.length));
    setText("channelArchiveStatus",channelVideos.length?channelVideos.length+" verified Short records imported":"Verified Shorts archive is waiting for channel data");
  }
  function renderPosts() {
    const node=document.getElementById("channelDailyPosts");
    const posts=Array.isArray(channel.posts)?channel.posts:[];
    if(!node) return;
    node.innerHTML=posts.length?posts.map((post,i)=>{
      const body=(post.body || []).map((p)=>"<p>"+esc(p)+"</p>").join("");
      const tags=(post.tags || []).map((tag)=>'<span class="hub-tag">'+esc(tag)+'</span>').join("");
      return '<article class="hub-daily-card"><div class="hub-daily-top"><span>'+esc(post.type || "DAILY NOTE")+'</span><time datetime="'+esc(post.date || "")+'">'+esc(dateText(post.date))+'</time></div><h3>'+esc(post.title)+'</h3><p class="hub-daily-summary">'+esc(post.summary || "")+'</p><div class="hub-daily-body">'+body+'</div><div class="hub-tags">'+tags+'</div></article>';
    }).join(""):'<div class="hub-empty"><h3>First daily post is being prepared.</h3><p>Jaise hi verified post publish hoga, yahan date-wise archive banega.</p></div>';
    setText("channelPostCount",String(posts.length));
  }
  function boot() {
    if(!channel) {
      const main=document.getElementById("channelHubMain");
      if(main) main.innerHTML='<section class="wrap hub-not-found"><h1>Channel not found</h1><p>Channel directory par wapas jaakar profile chunein.</p><a href="index.html">Open channel directory ↗</a></section>';
      return;
    }
    document.title=channel.name+" | Akela Daily";
    const desc=document.querySelector('meta[name="description"]'); if(desc) desc.setAttribute("content",channel.description);
    setText("channelEyebrow",channel.eyebrow);
    setText("channelTitle",channel.name);
    setText("channelTopic",channel.topic);
    setText("channelIntro",channel.description);
    setText("channelPurpose",channel.purpose);
    setText("channelThought",channel.thought);
    setText("channelFocus",channel.topic);
    setText("channelVisualLabel",channel.visualLabel || "THE CHANNEL DESK");
    setText("channelVisualValue",channel.visualValue || channel.name);
    setText("channelVisualNote",channel.visualNote || "Dedicated content, daily notes and a verified archive for this subject.");
    setText("channelNameInline",channel.name);
    setText("channelHandleInline",channel.handle || (channel.isTopic ? "EDITORIAL TOPIC HUB" : ""));
    const pillars=document.getElementById("channelPillars");
    if(pillars) pillars.innerHTML=(channel.pillars || []).map((p,i)=>'<article class="hub-pillar-card"><span>'+String(i+1).padStart(2,"0")+'</span><h3>'+esc(p[0])+'</h3><p>'+esc(p[1])+'</p></article>').join("");
    renderProfiles();
    renderVideos();
    renderPosts();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot,{once:true}); else boot();
})();