const stories = [
 {id:1,category:"Tech & AI",date:"EDITORIAL GUIDE",title:"AI ko samajhne ka simple tareeka: tool nahi, thinking partner",excerpt:"Artificial intelligence kya kar sakta hai, kahan galti kar sakta hai aur ise zimmedari se kaise use karein.",symbol:"✳",tone:"#dceca2",body:"AI ek powerful tool hai, lekin ise insaan ki jagah faisla karne wala authority nahi samajhna chahiye. Isse ideas, learning, drafts aur research ko organize karne mein madad mil sakti hai. Important facts ko reliable sources se verify karein, personal ya sensitive data share na karein, aur final decision apni samajh se lein. Yeh Akela Daily ka introductory editorial preview hai, current product news nahi."},
 {id:2,category:"Bikes & Auto",date:"BUYER BASICS",title:"Bike kharidne se pehle mileage ke alawa kya dekhein?",excerpt:"Comfort, service network, braking, parts aur real ownership cost ko compare karne ki checklist.",symbol:"◉",tone:"#f3c19f",body:"Bike choose karte waqt sirf claimed mileage par decision na lein. Apni daily distance, road condition, riding posture, seat comfort, braking performance, tyre cost, service centre ki availability aur insurance ko bhi compare karein. Test ride karein aur official specifications ke saath local on-road price verify karein. Yeh general buyer checklist hai; kisi specific model ka current review nahi."},
 {id:3,category:"Unsolved Files",date:"RESEARCH STANDARDS",title:"Ek unsolved case ko responsibly kaise padha jaaye?",excerpt:"Verified facts, attributed claims aur unanswered questions ko alag rakhne ka framework.",symbol:"⌕",tone:"#c0d7e1",body:"Kisi unresolved case mein confirmed record, official statement, court document, media report aur online speculation alag cheezein hain. Responsible reporting mein har claim ka source aur date diya jata hai; kisi private person ko bina credible evidence suspect nahi bataya jata. Victims aur families ki dignity aur privacy ka dhyan rakha jata hai. Yeh editorial standards ka preview hai, kisi real case par allegation nahi."},
 {id:4,category:"Jugaad Lab",date:"PRACTICAL THINKING",title:"Ghar ke chhote problem solve karne ka safe method",excerpt:"Problem ko define karein, low-risk test karein aur repair ki limit pehchanein.",symbol:"✣",tone:"#e8c5c0",body:"Pehle problem ko clearly identify karein, phir user manual aur manufacturer guidance check karein. Low-risk fixes ko chhote test ke saath try karein. Gas, mains electricity, vehicle brakes, structural damage ya high-voltage equipment par DIY experiment na karein; qualified professional ko bulayein. Safety shortcut se zyada important hai."},
 {id:5,category:"Money Matters",date:"MONEY BASICS",title:"Monthly budget ko control karne ka practical framework",excerpt:"Income, fixed bills, flexible spending, emergency savings aur debt ko ek jagah track karein.",symbol:"₹",tone:"#e9e2c9",body:"Budget ki shuruaat actual take-home income aur pichhle mahine ke expenses likhne se karein. Rent, EMI aur utilities jaise fixed costs ko flexible spending se alag rakhein. Emergency savings ko realistic amount se shuru karein aur high-cost debt ki terms samjhein. Financial products ke rates, fees aur tax rules badal sakte hain; decision se pehle current official documents padhein. Yeh general education hai, personal investment advice nahi."},
 {id:6,category:"Tech & AI",date:"DIGITAL LITERACY",title:"Online information sach hai ya nahi — 5 checks",excerpt:"Source, date, evidence, independent confirmation aur original context verify karna seekhein.",symbol:"◎",tone:"#dceca2",body:"Kisi viral claim ko share karne se pehle original source dekhein, publication date check karein, image/video ka context verify karein, independent credible sources se compare karein aur headline ke bajay full report padhein. Screenshot akela proof nahi hota. Agar evidence unclear ho to claim ko fact ki tarah forward na karein."}
];
const grid=document.getElementById("storyGrid");
const dialog=document.getElementById("articleDialog");
const dialogContent=document.getElementById("dialogContent");
function render(filter="all"){
 const shown=filter==="all"?stories:stories.filter(s=>s.category===filter);
 grid.innerHTML=shown.map(s=>`<article class="story-card" tabindex="0" role="button" data-id="${s.id}" aria-label="Read ${s.title}"><div class="story-art" style="background:${s.tone}" data-symbol="${s.symbol}"><span>${s.category.toUpperCase()}</span><span>AK / 0${s.id}</span></div><div class="story-body"><div class="story-meta">${s.date} · 4 MIN READ</div><h3>${s.title}</h3><p>${s.excerpt}</p><span class="read-more">READ THE STORY ↗</span></div></article>`).join("");
 grid.querySelectorAll(".story-card").forEach(card=>{
  const open=()=>showStory(Number(card.dataset.id));
  card.addEventListener("click",open);
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
 });
}
function showStory(id){
 const s=stories.find(x=>x.id===id);if(!s)return;
 dialogContent.innerHTML=`<div class="eyebrow">${s.category.toUpperCase()} / ${s.date}</div><h2>${s.title}</h2><p>${s.body}</p><p><strong>Editorial note:</strong> Yeh launch-stage sample content hai. Isse verified breaking news ya independently fact-checked report na samjhein.</p>`;
 dialog.showModal();
}
document.getElementById("filters").addEventListener("click",e=>{
 const btn=e.target.closest("[data-filter]");if(!btn)return;
 document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===btn));
 render(btn.dataset.filter);
});
document.querySelectorAll("[data-jump]").forEach(link=>link.addEventListener("click",()=>{
 const filter=link.dataset.jump;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===filter));render(filter);
}));
document.getElementById("dialogClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
const toggle=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
const now=new Date();
document.getElementById("today").textContent=now.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase();
document.getElementById("year").textContent=now.getFullYear();
render();
