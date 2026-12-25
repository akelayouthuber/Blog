(function () {
  "use strict";
  const config = window.AKELA_SITE_CONFIG || {};
  const content = window.AKELA_CREATOR_CONTENT || { videos: [] };
  const videos = Array.isArray(content.videos) ? content.videos : [];
  const profiles = config.profiles || {};
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const safeHttpUrl = (value) => { try { const url = new URL(String(value || "")); return ["http:","https:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } };
  const formatDate = (value) => { const date = new Date(value); if (!value || Number.isNaN(date.getTime())) return "Date not supplied"; return date.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}); };
  const formatViews = (value) => { const count=Number(value); if(!Number.isFinite(count)||count<=0)return "Views not supplied"; return new Intl.NumberFormat("en-IN",{notation:count>=100000?"compact":"standard",maximumFractionDigits:1}).format(count)+" views"; };

  function setupSharedLinks() {
    document.querySelectorAll("[data-social-link]").forEach((link) => {
      const platform=link.dataset.socialLink, url=safeHttpUrl(profiles[platform]?.url);
      if(url){link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.classList.remove("is-pending");}
      else{link.removeAttribute("href");link.classList.add("is-pending");link.setAttribute("aria-disabled","true");link.title="Official profile URL is not configured yet.";}
    });
    document.querySelectorAll("[data-profile-button]").forEach((button) => {
      const platform=button.dataset.profileButton, profile=profiles[platform]||{}, url=safeHttpUrl(profile.url);
      if(url){button.href=url;button.target="_blank";button.rel="noopener noreferrer";button.classList.remove("is-disabled");button.removeAttribute("aria-disabled");button.title=profile.handle||profile.displayName||"";}
      else{button.removeAttribute("href");button.classList.add("is-disabled");button.setAttribute("aria-disabled","true");button.textContent=platform==="facebook"?"Facebook profile link not verified yet":"Official profile link will be added after verification";}
    });
    document.querySelectorAll("[data-profile-state]").forEach((item) => {
      const profile=profiles[item.dataset.profileState]||{}, url=safeHttpUrl(profile.url);
      item.textContent=url?(profile.handle||profile.displayName||"Official profile connected"):"Official profile link pending verification";
      item.classList.toggle("is-connected",Boolean(url));
    });
  }

  function videoCard(video, rankLabel) {
    const slug=encodeURIComponent(video.slug||""), thumbnail=safeHttpUrl(video.thumbnailUrl);
    const thumb=thumbnail?'<img src="'+escapeHtml(thumbnail)+'" alt="" loading="lazy">':'<span class="video-post-play">▶</span>';
    return '<article class="video-post-card"><div class="video-post-thumb">'+thumb+'</div><div class="video-post-content">'+
      '<div class="video-post-meta">'+escapeHtml(rankLabel||video.category||"AKELA DAILY SHORT")+'</div>'+
      '<h3>'+escapeHtml(video.title||"Untitled video")+'</h3><p>'+escapeHtml(video.summary||"Original Short description and metadata.")+'</p>'+
      '<div class="video-post-stats"><span>'+escapeHtml(formatDate(video.publishedAt))+'</span><span>'+escapeHtml(formatViews(video.views))+'</span><span>'+escapeHtml(video.duration||"Duration not supplied")+'</span></div>'+
      '<a href="watch.html?slug='+slug+'">Open this Short post ↗</a></div></article>';
  }
  function renderVideoLists() {
    const ordered=[...videos].filter(v=>v&&v.slug&&v.title).sort((a,b)=>new Date(b.publishedAt||0)-new Date(a.publishedAt||0));
    const ranked=[...ordered].filter(v=>Number(v.views)>0).sort((a,b)=>Number(b.views)-Number(a.views));
    const latestNode=document.getElementById("latestVideos"), topNode=document.getElementById("topVideos"), archiveNode=document.getElementById("allVideos");
    if(latestNode)latestNode.innerHTML=ordered.length?ordered.slice(0,6).map((v,i)=>videoCard(v,"LATEST / 0"+(i+1))).join(""):'<div class="video-empty-state">No verified Shorts posts are published yet. Import the channel Shorts metadata to show it here.</div>';
    if(topNode)topNode.innerHTML=ranked.length?ranked.slice(0,6).map((v,i)=>videoCard(v,"MOST VIEWED / 0"+(i+1))).join(""):'<div class="video-empty-state">Verified Short view counts are not available yet. The ranking will appear when real platform counts are imported.</div>';
    if(archiveNode)archiveNode.innerHTML=ordered.length?ordered.map((v,i)=>videoCard(v,"ARCHIVE / "+String(i+1).padStart(3,"0"))).join(""):'<div class="video-empty-state">The complete Shorts archive will appear after public Shorts metadata is imported from the channel.</div>';
  }
  function renderVideoPost() {
    const header=document.getElementById("videoPostHeader"), body=document.getElementById("videoPostBody");
    if(!header||!body)return;
    const slug=new URLSearchParams(window.location.search).get("slug")||"", video=videos.find(v=>v.slug===slug);
    if(!video)return;
    const url=safeHttpUrl(video.videoUrl), match=url&&url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    const player=match?'<div class="video-player-frame video-short-player"><iframe src="https://www.youtube-nocookie.com/embed/'+match[1]+'" title="'+escapeHtml(video.title)+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>':'<div class="video-player-frame"><div class="video-player-placeholder">Open the original video on its verified platform.</div></div>';
    const original=url?'<a class="original-video-link" href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">Watch on the original platform ↗</a>':'<span class="creator-data-note">Original video URL not supplied yet.</span>';
    header.innerHTML='<span class="platform-label">AKELA DAILY / '+escapeHtml(video.category||"VIDEO STORY")+'</span><h1>'+escapeHtml(video.title)+'</h1><p>'+escapeHtml(video.summary||"")+'</p>';
    const paragraphs=Array.isArray(video.article)?video.article:[], points=Array.isArray(video.keyPoints)?video.keyPoints:[], sources=Array.isArray(video.sources)?video.sources:[], tags=Array.isArray(video.tags)?video.tags:[];
    const pHtml=paragraphs.map(p=>'<p>'+escapeHtml(p)+'</p>').join("");
    const pointsHtml=points.length?'<h2>Key takeaways</h2><ul class="video-keypoints">'+points.map(p=>'<li>'+escapeHtml(p)+'</li>').join("")+'</ul>':"";
    const tagsHtml=tags.length?'<h2>Video tags</h2><ul class="video-keypoints">'+tags.map(p=>'<li>'+escapeHtml(p)+'</li>').join("")+'</ul>':"";
    const likesHtml=video.likes!==null&&video.likes!==undefined?'<span>'+escapeHtml(new Intl.NumberFormat("en-IN").format(Number(video.likes)))+' likes</span>':"";
    const sourcesHtml=sources.length?'<h2>Sources & useful links</h2><div class="video-source-list">'+sources.map(s=>{const u=safeHttpUrl(s.url);return u?'<a href="'+escapeHtml(u)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(s.label||u)+' ↗</a>':"";}).join("")+'</div>':"";
    const articleHeading=(video.descriptionSource==="youtube-shorts"||video.descriptionSource==="youtube")?"Original YouTube Shorts description":"Story behind the Short";
    const emptyDescription=video.descriptionSource==="youtube"?"No public Short description was available in the channel metadata.":"Full article details will be added after the video and its source material are verified.";
    body.innerHTML=player+original+'<div class="video-article-meta"><span>'+escapeHtml(formatDate(video.publishedAt))+'</span><span>'+escapeHtml(formatViews(video.views))+'</span><span>'+escapeHtml(video.duration||"Duration not supplied")+'</span><span>'+escapeHtml(video.platform||"Platform not supplied")+'</span><span>'+escapeHtml(video.channel||"")+'</span>'+likesHtml+'</div><h2>'+articleHeading+'</h2>'+(pHtml||'<p>'+emptyDescription+'</p>')+pointsHtml+tagsHtml+sourcesHtml+'<div class="dialog-note">Archive record: metadata and original description are sourced from the public YouTube Shorts listing. View and like counts can change over time.</div>';
    document.title=video.title+" | Akela Daily";
  }
  function renderBook() {
    const book=config.book||{}, title=document.querySelector(".book-cover-art b"), details=document.getElementById("bookFacts"), button=document.getElementById("bookOrderButton"), note=document.getElementById("bookOrderNote"), description=document.querySelector(".book-page-copy>p");
    if(title&&book.coverText)title.textContent=book.coverText;
    if(description&&book.description)description.textContent=book.description;
    if(details)details.innerHTML='<span>Official title <b>'+escapeHtml(book.title||"To be confirmed")+'</b></span><span>Format & price <b>'+escapeHtml(book.formatPrice||"To be confirmed")+'</b></span><span>Availability <b>'+escapeHtml(book.availability||"Coming soon")+'</b></span>';
    const orderUrl=safeHttpUrl(book.orderUrl);
    if(button&&orderUrl){button.href=orderUrl;button.target="_blank";button.rel="noopener noreferrer";button.classList.remove("is-disabled");button.removeAttribute("aria-disabled");button.textContent="Order the book ↗";}
    if(note&&orderUrl)note.textContent="Official order link configured. Please check seller, price and delivery details before payment.";
  }
  function setupNavigation() {
    const toggle=document.getElementById("menuToggle"), nav=document.getElementById("mainNav");
    if(!toggle||!nav)return;
    toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");});
    nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
  }
  document.querySelectorAll("[data-year]").forEach(node=>{node.textContent=String(new Date().getFullYear());});
  setupSharedLinks();renderVideoLists();renderVideoPost();renderBook();if(!window.__AKELA_HOME_APP_READY)setupNavigation();
})();