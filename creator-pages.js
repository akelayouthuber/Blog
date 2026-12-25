(function () {
  "use strict";
  const config = window.AKELA_SITE_CONFIG || {};
  const content = window.AKELA_CREATOR_CONTENT || { videos: [] };
  const curatedVideos = Array.isArray(content.videos) ? content.videos : [];
  const manifestVideos = Array.isArray(window.AKELA_SHORTS_DATA) ? window.AKELA_SHORTS_DATA.map(function(item) {
    return { slug:item.slug, title:item.title, platform:"youtube-shorts", isShort:true,
      videoUrl:"https://www.youtube.com/shorts/"+item.video_id, publishedAt:item.upload_date ? item.upload_date.slice(0,4)+"-"+item.upload_date.slice(4,6)+"-"+item.upload_date.slice(6,8) : "", views:item.view_count, duration:"",
      category:item.channel, thumbnailUrl:"https://i.ytimg.com/vi/"+item.video_id+"/hqdefault.jpg", summary:item.summary,
      descriptionSource:"youtube-shorts", article:["This archive card uses the supplied verified Shorts manifest metadata.","No transcript or full video description was supplied; no unseen video content is inferred."],
      keyPoints:[], sources:[], tags:["YouTube Shorts","Verified manifest"] };
  }) : [];
  const curatedSlugs = new Set(curatedVideos.map(function(item) { return item.slug; }));
  const videos = curatedVideos.concat(manifestVideos.filter(function(item) { return !curatedSlugs.has(item.slug); }));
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
    const slug=encodeURIComponent(video.slug||"");
    const rawUrl=safeHttpUrl(video.videoUrl);
    const match=rawUrl&&rawUrl.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    const videoId=match?match[1]:"";
    const youtubeUrl=videoId?"https://www.youtube.com/shorts/"+videoId:rawUrl;
    const thumb=videoId?"https://i.ytimg.com/vi/"+videoId+"/hqdefault.jpg":safeHttpUrl(video.thumbnailUrl);
    const image=thumb?'<img src="'+escapeHtml(thumb)+'" alt="'+escapeHtml(video.title||"YouTube Short")+'" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/'+videoId+'/mqdefault.jpg\'">':'<span class="video-post-play">▶</span>';
    return '<article class="video-post-card"><a class="video-post-thumb" href="'+escapeHtml(youtubeUrl||"#")+'" target="_blank" rel="noopener noreferrer" aria-label="Watch on YouTube">'+image+'<span class="video-post-play">▶</span></a><div class="video-post-content">'+
      '<div class="video-post-meta">'+escapeHtml(rankLabel||video.category||"AKELA DAILY SHORT")+'</div>'+
      '<h3>'+escapeHtml(video.title||"Untitled video")+'</h3><p>'+escapeHtml(video.summary||"Original Short description and metadata.")+'</p>'+
      '<div class="video-post-stats"><span>'+escapeHtml(formatDate(video.publishedAt))+'</span><span>'+escapeHtml(formatViews(video.views))+'</span><span>'+escapeHtml(video.duration||"Duration not supplied")+'</span></div>'+
      '<a href="'+escapeHtml(youtubeUrl||"#")+'" target="_blank" rel="noopener noreferrer">▶ Watch Video on YouTube</a> <a href="watch.html?slug='+slug+'">Read this Short post ↗</a></div></article>';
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
    const youtubeUrl=match?"https://www.youtube.com/shorts/"+match[1]:url;
    const thumbnail=match?"https://i.ytimg.com/vi/"+match[1]+"/hqdefault.jpg":safeHttpUrl(video.thumbnailUrl);
    const player=match?'<a class="video-player-frame video-short-player video-thumb-link" href="'+escapeHtml(youtubeUrl)+'" target="_blank" rel="noopener noreferrer"><img src="'+escapeHtml(thumbnail)+'" alt="'+escapeHtml(video.title)+'" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/'+match[1]+'/mqdefault.jpg\'"><span class="video-player-play">▶</span></a>':'<div class="video-player-frame"><div class="video-player-placeholder">Open the original video on its verified platform.</div></div>';
    const original=youtubeUrl?'<a class="original-video-link" href="'+escapeHtml(youtubeUrl)+'" target="_blank" rel="noopener noreferrer">▶ Watch Video on YouTube</a>':'<span class="creator-data-note">Original video URL not supplied yet.</span>';
    header.innerHTML='<span class="platform-label">AKELA DAILY / '+escapeHtml(video.category||"VIDEO STORY")+'</span>'+original+'<h1>'+escapeHtml(video.title)+'</h1><p>'+escapeHtml(video.summary||"")+'</p>';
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

  const LANGUAGE_OPTIONS = [
    {value:"hi",label:"हिन्दी"},{value:"en",label:"English"},
    {value:"as",label:"অসমীয়া"},{value:"awa",label:"अवधी"},{value:"bn",label:"বাংলা"},
    {value:"bho",label:"भोजपुरी"},{value:"brx",label:"बड़ो"},{value:"doi",label:"डोगरी"},{value:"gom",label:"कोंकणी"},
    {value:"gu",label:"ગુજરાતી"},{value:"gon",label:"गोंडी"},{value:"hne",label:"हरियाणवी"},{value:"kn",label:"ಕನ್ನಡ"},
    {value:"ks-ar",label:"کٲشُر · Kashmiri"},{value:"ks-de",label:"कॉशुर · Kashmiri"},
    {value:"kha",label:"Khasi"},{value:"lus",label:"Mizo"},{value:"mag",label:"मगही"},
    {value:"mai",label:"मैथिली"},{value:"ml",label:"മലയാളം"},{value:"mr",label:"मराठी"},{value:"unr",label:"मुंडारी"},
    {value:"mni-bn",label:"মণিপুরী"},{value:"mni-mt",label:"ꯃꯤꯇꯩꯂꯣꯟ"},
    {value:"ne",label:"नेपाली"},{value:"or",label:"ଓଡ଼ିଆ"},{value:"pa",label:"ਪੰਜਾਬੀ"},
    {value:"sa",label:"संस्कृतम्"},{value:"sat",label:"ᱥᱟᱱᱛᱟᱲᱤ"},
    {value:"sd-ar",label:"سنڌي"},{value:"sd-de",label:"सिन्धी"},
    {value:"ta",label:"தமிழ்"},{value:"te",label:"తెలుగు"},{value:"ur",label:"اردو"},
    {value:"ar",label:"العربية"},{value:"zh",label:"中文"},{value:"fr",label:"Français"},
    {value:"de",label:"Deutsch"},{value:"ja",label:"日本語"},{value:"pt",label:"Português"},
    {value:"ru",label:"Русский"},{value:"es",label:"Español"}
  ];
  const TRANSLATE_API = "https://akela-daily-translator.akela-core.workers.dev/";
  const ORIGINAL_TEXT = new WeakMap();
  const TRANSLATION_CACHE = new Map();
  const NO_TRANSLATE = "script,style,noscript,code,pre,textarea,input,select,option,svg,.brand,.platform-badge,.channel-icon,.large-platform-mark,.creator-play,.watch-play,.video-post-play,.akela-language-switcher,[data-no-translate]";
  let activeLanguage = "en";
  function getTextNodes(){
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];
    let node;
    while((node=walker.nextNode())){
      const parent=node.parentElement;
      if(!parent||parent.closest(NO_TRANSLATE)||parent.closest('[hidden],[aria-hidden="true"]'))continue;
      if(parent.closest('a[href*="youtube.com"],a[href*="instagram.com"],a[href*="facebook.com"]'))continue;
      const original=ORIGINAL_TEXT.has(node)?ORIGINAL_TEXT.get(node):node.nodeValue;
      if(!ORIGINAL_TEXT.has(node))ORIGINAL_TEXT.set(node,original);
      if(original.trim().length<2||original.length>700||!/[A-Za-z\u0900-\u097F\u0980-\u09FF\u0A80-\u0AFF\u0B80-\u0BFF\u0C00-\u0C7F]/.test(original))continue;
      nodes.push({node,original});
    }
    return nodes;
  }
  function makeLanguageControl(){
    if(document.querySelector(".akela-language-switcher"))return;
    const wrap=document.createElement("div");
    wrap.className="akela-language-switcher";
    wrap.setAttribute("data-no-translate","true");
    wrap.innerHTML='<label for="akelaLanguageSelect">🌐 भाषा / Language</label><select id="akelaLanguageSelect" aria-label="Choose page language"><optgroup label="भारतीय भाषाएँ"></optgroup><optgroup label="अन्य भाषाएँ"></optgroup></select><small id="akelaLanguageStatus" role="status" aria-live="polite">हिन्दी में दिखाया जा रहा है</small>';
    const groups=wrap.querySelectorAll("optgroup");
    LANGUAGE_OPTIONS.forEach(item=>{
      const option=document.createElement("option");
      option.value=item.value;option.textContent=item.label;
      (["ar","zh","fr","de","ja","pt","ru","es","en"].includes(item.value)?groups[1]:groups[0]).appendChild(option);
    });
    document.body.appendChild(wrap);
  }
  function getDefaultLanguage(){
    try{
      const saved=localStorage.getItem("akelaDailyLanguage");
      if(saved&&LANGUAGE_OPTIONS.some(x=>x.value===saved))return saved;
    }catch{}
    const browser=String(navigator.language||"").slice(0,2).toLowerCase();
    const regional={hi:"hi",bn:"bn",as:"as",gu:"gu",mr:"mr",ta:"ta",te:"te",kn:"kn",ml:"ml",pa:"pa",or:"or",ur:"ur",ne:"ne"};
    return regional[browser]||"hi";
  }
  function getBatches(items){
    const batches=[];let batch=[],size=0;
    for(const item of items){
      const length=item.original.length;
      if(batch.length&&(batch.length>=12||size+length>4500)){batches.push(batch);batch=[];size=0;}
      batch.push(item);size+=length;
    }
    if(batch.length)batches.push(batch);
    return batches;
  }
  async function translatePage(language){
    activeLanguage=language;
    const status=document.getElementById("akelaLanguageStatus");
    const select=document.getElementById("akelaLanguageSelect");
    const all=getTextNodes();
    all.forEach(item=>{item.node.nodeValue=item.original;});
    document.documentElement.lang=language==="en"?"en":language.split("-")[0];
    document.documentElement.dir=(language==="ur"||language==="ar"||language==="ks-ar"||language==="sd-ar")?"rtl":"ltr";
    try{localStorage.setItem("akelaDailyLanguage",language);}catch{}
    if(select)select.value=language;
    if(language==="en"){
      if(status)status.textContent="English · Original text";
      return;
    }
    const todo=all.filter(item=>!TRANSLATION_CACHE.has(language+"|"+item.original));
    if(status)status.textContent="अनुवाद हो रहा है…";
    if(select)select.disabled=true;
    const batches=getBatches(todo);
    let completed=0,failed=0;
    try{
      for(let i=0;i<batches.length;i+=2){
        const group=batches.slice(i,i+2);
        const results=await Promise.all(group.map(async batch=>{
          const response=await fetch(TRANSLATE_API,{
            method:"POST",mode:"cors",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({targetLang:language,texts:batch.map(x=>x.original)})
          });
          if(!response.ok)throw new Error("Translation request failed");
          const data=await response.json();
          if(!Array.isArray(data.translations)||data.translations.length!==batch.length)throw new Error("Invalid translation response");
          return {batch,translations:data.translations};
        }));
        results.forEach(result=>{
          result.batch.forEach((item,index)=>{
            TRANSLATION_CACHE.set(language+"|"+item.original,String(result.translations[index]||item.original));
          });
          completed+=result.batch.length;
        });
        if(status)status.textContent="अनुवाद हो रहा है… "+Math.min(completed,all.length)+"/"+all.length;
      }
    }catch(error){failed=1;}
    all.forEach(item=>{
      const translated=TRANSLATION_CACHE.get(language+"|"+item.original);
      if(translated)item.node.nodeValue=translated;
    });
    if(select)select.disabled=false;
    if(status)status.textContent=failed?"कुछ सामग्री मूल भाषा में है · पुनः प्रयास करें":(language==="hi"?"हिन्दी में पढ़ रहे हैं":"चुनी हुई भाषा लागू है");
  }
  function setupLanguageSwitcher(){
    makeLanguageControl();
    const select=document.getElementById("akelaLanguageSelect");
    if(!select)return;
    select.addEventListener("change",()=>translatePage(select.value));
    translatePage(getDefaultLanguage());
  }
  document.querySelectorAll("[data-year]").forEach(node=>{node.textContent=String(new Date().getFullYear());});
  setupSharedLinks();renderVideoLists();renderVideoPost();renderBook();if(!window.__AKELA_HOME_APP_READY)setupNavigation();setupLanguageSwitcher();
  const enhancementScript=document.createElement("script");enhancementScript.src="/site-enhancements.js";enhancementScript.async=false;document.body.appendChild(enhancementScript);
})();