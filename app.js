const stories = [
  {
    id: 1, category: "Tech & AI", label: "EDITORIAL GUIDE", date: "INTRODUCTORY PERSPECTIVE", minutes: "4 MIN READ",
    title: "AI ko samajhna zaroori hai. Usse darna ya poojna nahi.",
    excerpt: "Artificial intelligence ko ek practical tool ki tarah samjhein — uski power, limits aur responsible use ke saath.",
    symbol: "✳", tone: "#d8ed78",
    body: "Artificial intelligence aaj writing, research, planning aur problem-solving jaise kaamon mein madad kar sakta hai. Lekin AI ko na insaan ka replacement samajhna chahiye aur na hi har jawab ko sach maan lena chahiye. Iske answers galat, adhure ya outdated ho sakte hain. Important claims ko reliable primary sources se verify karein, sensitive personal information share na karein, aur final decisions apni samajh se lein. AI tab sabse useful hota hai jab aap usse sawal poochhna, uske jawab ko test karna aur apni judgement lagana jaante hain."
  },
  {
    id: 2, category: "Bikes & Auto", label: "BUYER BASICS", date: "PRACTICAL CHECKLIST", minutes: "5 MIN READ",
    title: "Bike choose karte waqt mileage se aage bhi dekhein.",
    excerpt: "Comfort, service network, braking, parts aur ownership cost — ek sensible buying checklist.",
    symbol: "◉", tone: "#efa47f",
    body: "Bike kharidte waqt claimed mileage akela decision factor nahi hona chahiye. Apni daily distance, road condition, riding posture, seat comfort, braking performance, tyre replacement cost, service-centre availability aur insurance premium ko bhi compare karein. Test ride karein, official specifications padhein aur apne shehar ka on-road price check karein. Online reviews ko starting point samjhein, final proof nahi. Yeh general buyer checklist hai; kisi specific model ka current review ya recommendation nahi."
  },
  {
    id: 3, category: "Unsolved Files", label: "RESEARCH STANDARDS", date: "HOW TO INVESTIGATE", minutes: "6 MIN READ",
    title: "Unsolved cases ko facts ke saath kaise padhein?",
    excerpt: "Verified facts, attributed claims aur unanswered questions ko alag rakhne ka responsible framework.",
    symbol: "⌕", tone: "#b7d0de",
    body: "Kisi unresolved case mein confirmed record, official statement, court document, credible reporting aur online speculation alag-alag cheezein hain. Responsible investigation mein har important claim ka source aur date diya jata hai. Jahan information confirm na ho, wahan uncertainty ko clearly bataya jata hai. Kisi private person ko bina credible evidence suspect nahi batana chahiye. Victims aur families ki dignity, privacy aur safety hamesha priority honi chahiye. Yeh reporting standards ka introduction hai, kisi real case par allegation nahi."
  },
  {
    id: 4, category: "Jugaad Lab", label: "PRACTICAL THINKING", date: "SAFE PROBLEM-SOLVING", minutes: "3 MIN READ",
    title: "Ghar ke chhote problems solve karne ka safe method.",
    excerpt: "Problem ko define karein, low-risk test karein aur professional repair ki limit pehchanein.",
    symbol: "✣", tone: "#e5b7b0",
    body: "Kisi chhoti problem ko solve karne se pehle uska exact symptom note karein. User manual aur manufacturer guidance check karein. Low-risk fix ko chhote test ke saath try karein aur result observe karein. Gas, mains electricity, vehicle brakes, structural damage ya high-voltage equipment par DIY experiment na karein. Aise cases mein qualified professional ko bulana hi sahi choice hai. Jugaad ka matlab unsafe shortcut nahi — thoughtful, practical solution hai."
  },
  {
    id: 5, category: "Money Matters", label: "MONEY BASICS", date: "PERSONAL FINANCE 101", minutes: "5 MIN READ",
    title: "Budget banana restriction nahi, clarity hai.",
    excerpt: "Income, fixed bills, flexible spending, savings aur debt ko ek simple system mein track karein.",
    symbol: "₹", tone: "#e8e3d3",
    body: "Budget ki shuruaat actual take-home income aur pichhle mahine ke expenses likhne se karein. Rent, EMI aur utilities jaise fixed costs ko flexible spending se alag rakhein. Emergency savings ke liye realistic amount choose karein aur loans ki interest rate, fees aur repayment terms ko samjhein. Financial products ke rates, charges aur tax rules badal sakte hain; decision se pehle current official documents padhein. Yeh general financial education hai, individual investment ya loan advice nahi."
  },
  {
    id: 6, category: "Tech & AI", label: "DIGITAL LITERACY", date: "THINK BEFORE YOU SHARE", minutes: "4 MIN READ",
    title: "Online information sach hai ya nahi — paanch checks.",
    excerpt: "Source, date, evidence, independent confirmation aur original context ko verify karna seekhein.",
    symbol: "◎", tone: "#d8ed78",
    body: "Kisi viral claim ko share karne se pehle original source dekhein. Publication date aur event date mein farq samjhein. Image ya video ka original context check karein. Independent credible sources se cross-check karein aur headline ke bajay poori report padhein. Screenshot akela proof nahi hota. Agar evidence unclear ho, to claim ko fact ki tarah forward na karein. Thoda rukkar verify karna misinformation ko rokne ka simple tareeka hai."
  }
];

const grid = document.getElementById("storyGrid");
const dialog = document.getElementById("articleDialog");
const dialogContent = document.getElementById("dialogContent");
const searchInput = document.getElementById("storySearch");
const filterButtons = [...document.querySelectorAll(".filter")];
let activeFilter = "all";
let searchTerm = "";

function setFilter(filter) {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderStories();
}

function renderStories() {
  const normalized = searchTerm.trim().toLocaleLowerCase();
  const visible = stories.filter((story) => {
    const matchesCategory = activeFilter === "all" || story.category === activeFilter;
    const searchable = [story.title, story.excerpt, story.category, story.label].join(" ").toLocaleLowerCase();
    return matchesCategory && (!normalized || searchable.includes(normalized));
  });

  if (!visible.length) {
    grid.innerHTML = '<div class="no-results">Is search mein koi story nahi mili. Dusra keyword try karein.</div>';
    return;
  }

  grid.innerHTML = visible.map((story) => `
    <article class="story-card" tabindex="0" role="button" data-card-story="${story.id}" aria-label="Read: ${story.title}">
      <div class="story-art" style="background:${story.tone}">
        <span class="story-art-symbol" aria-hidden="true">${story.symbol}</span>
        <span>${story.category.toUpperCase()}</span>
        <span>AK / 0${story.id}</span>
      </div>
      <div class="story-body">
        <div class="story-meta-small">${story.label} &nbsp;·&nbsp; ${story.minutes}</div>
        <h3>${story.title}</h3>
        <p>${story.excerpt}</p>
        <button class="story-link" type="button" data-story="${story.id}">Read the story <span>↗</span></button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-card-story]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      showStory(Number(card.dataset.cardStory));
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showStory(Number(card.dataset.cardStory));
      }
    });
  });
  grid.querySelectorAll("[data-story]").forEach((button) => {
    button.addEventListener("click", () => showStory(Number(button.dataset.story)));
  });
}

function showStory(id) {
  const story = stories.find((item) => item.id === id);
  if (!story) return;
  dialogContent.innerHTML = `
    <div class="story-meta"><span class="meta-category">${story.category.toUpperCase()}</span><span>•</span><span>${story.label}</span></div>
    <h2>${story.title}</h2>
    <p><strong>${story.excerpt}</strong></p>
    <p>${story.body}</p>
    <div class="dialog-note">EDITORIAL PREVIEW · Yeh launch-stage sample content hai. Isse verified breaking news ya independently fact-checked report na samjhein.</div>
  `;
  if (!dialog.open) dialog.showModal();
}

document.getElementById("filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (button) setFilter(button.dataset.filter);
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  renderStories();
});

document.querySelectorAll("[data-jump]").forEach((link) => {
  link.addEventListener("click", () => setFilter(link.dataset.jump));
});

document.querySelectorAll("[data-story]").forEach((button) => {
  button.addEventListener("click", () => showStory(Number(button.dataset.story)));
});

document.getElementById("dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

window.__AKELA_HOME_APP_READY = true;
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

const now = new Date();
document.getElementById("today").textContent = now.toLocaleDateString("en-IN", {
  weekday: "short", day: "2-digit", month: "short", year: "numeric"
}).toUpperCase();
document.getElementById("year").textContent = String(now.getFullYear());
renderStories();
