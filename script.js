const defaultEpisodes = [
  {
    id: 1,
    title: "The Future of AI Agents",
    host: "Sarah Chen",
    category: "Technology",
    duration: 1840,
    plays: 12400,
    status: "published",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80",
    audioUrl: null,
    sentences: [
      "Welcome to WaveCast. I am Sarah Chen, and today we talk about the future of AI agents.",
      "Unlike basic chatbots, AI agents can plan multi-step tasks and use tools on their own.",
      "The biggest challenge is making sure these agents are safe, transparent, and reliable."
    ]
  },
  {
    id: 2,
    title: "Building Bootstrapped SaaS",
    host: "Marcus Vance",
    category: "Business",
    duration: 1450,
    plays: 8900,
    status: "published",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80",
    audioUrl: null,
    sentences: [
      "Hello and welcome to WaveCast Business. I am Marcus Vance.",
      "Bootstrapping means solving a painful problem and charging customers from day one.",
      "Steady growth beats chasing vanity metrics."
    ]
  },
  {
    id: 3,
    title: "Black Holes & Quantum Time",
    host: "Dr. Elena Rostova",
    category: "Science",
    duration: 2100,
    plays: 15200,
    status: "published",
    image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
    audioUrl: null,
    sentences: [
      "Welcome to the science hour. I am Dr. Elena Rostova.",
      "Near a black hole, gravity is so strong that time slows down relative to outside observers.",
      "Understanding both worlds is one of the greatest mysteries in physics."
    ]
  },
  {
    id: 4,
    title: "How to Learn Anything Faster",
    host: "Prof. Liam Reid",
    category: "Education",
    duration: 1180,
    plays: 18700,
    status: "published",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    audioUrl: null,
    sentences: [
      "Hello learners. I am Professor Liam Reid.",
      "The secret to learning faster is active recall and spaced repetition.",
      "Test yourself from memory instead of re-reading your notes."
    ]
  },
  {
    id: 5,
    title: "Ancient Cities & Modern Life",
    host: "Amara Okafor",
    category: "Culture",
    duration: 1950,
    plays: 9300,
    status: "published",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    audioUrl: null,
    sentences: [
      "Welcome to Culture Stories. I am Amara Okafor.",
      "Many ancient settlements were designed around walkability and public squares.",
      "History reminds us that good cities are built for people, not just cars."
    ]
  }
];

const stepData = {
  1: {
    badge: "STEP 1 OF 5",
    icon: "⬆️",
    title: "Upload your episode",
    text: "Add your MP3 or WAV audio file, or write a script and let WaveCast's built-in voice engine generate playable audio automatically."
  },
  2: {
    badge: "STEP 2 OF 5",
    icon: "📅",
    title: "Publish or schedule",
    text: "Publish immediately for your listeners or schedule episodes ahead of time to go live automatically."
  },
  3: {
    badge: "STEP 3 OF 5",
    icon: "📡",
    title: "Create your RSS feed",
    text: "WaveCast creates and updates your RSS feed every time you publish. Copy one link for every platform."
  },
  4: {
    badge: "STEP 4 OF 5",
    icon: "🌐",
    title: "Get listed in podcast apps",
    text: "Submit your show to Spotify, Apple Podcasts, YouTube Music, and Amazon Music in a few clicks."
  },
  5: {
    badge: "STEP 5 OF 5",
    icon: "📊",
    title: "Track your growth",
    text: "Watch plays, category trends, saved favorites, and listener activity update in your Creator Studio."
  }
};

let users = JSON.parse(localStorage.getItem("wc2_users") || "[]");
let currentUser = JSON.parse(localStorage.getItem("wc2_user") || "null");
let customEpisodes = JSON.parse(localStorage.getItem("wc2_custom") || "[]");
let savedIds = JSON.parse(localStorage.getItem("wc2_saved") || "[]");
let episodes = [...customEpisodes, ...defaultEpisodes];

let authMode = "signup";
let currentCategory = "All";
let currentEpisode = null;
let currentSentenceIndex = 0;
let isPlaying = false;
let autoQueue = true;
let currentSeconds = 0;
let speedIndex = 0;
let progressTimer = null;
const speeds = [1, 1.25, 1.5, 2];
const audioEl = new Audio();

function saveAll() {
  localStorage.setItem("wc2_users", JSON.stringify(users));
  localStorage.setItem("wc2_user", JSON.stringify(currentUser));
  localStorage.setItem("wc2_saved", JSON.stringify(savedIds));
  const storable = episodes.filter(e => e.isCustom).map(e => ({
    ...e,
    audioUrl: e.audioUrl && e.audioUrl.startsWith("blob:") ? null : e.audioUrl
  }));
  localStorage.setItem("wc2_custom", JSON.stringify(storable));
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function formatPlays(n) {
  return n >= 1000 ? (n / 1000).toFixed(1) + "k" : n;
}

// MOBILE MENU & THEME
function toggleMobileMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}

function toggleTheme() {
  const html = document.documentElement;
  const isLight = html.getAttribute("data-theme") === "light";
  html.setAttribute("data-theme", isLight ? "dark" : "light");
  document.getElementById("themeBtn").textContent = isLight ? "☀️" : "🌙";
}

// INTERACTIVE STEPS
function setStep(num, btn) {
  document.querySelectorAll(".step-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const d = stepData[num];
  document.getElementById("previewBadge").textContent = d.badge;
  document.getElementById("previewIcon").textContent = d.icon;
  document.getElementById("previewTitle").textContent = d.title;
  document.getElementById("previewText").textContent = d.text;
}

// AUTH
function openAuth(mode) {
  authMode = mode;
  updateAuthModal();
  document.getElementById("authModal").classList.add("open");
}

function closeAuth() {
  document.getElementById("authModal").classList.remove("open");
}

function toggleAuthMode() {
  authMode = authMode === "signup" ? "login" : "signup";
  updateAuthModal();
}

function updateAuthModal() {
  const isSignup = authMode === "signup";
  document.getElementById("authTitle").textContent = isSignup ? "Create Your Free Account" : "Welcome Back";
  document.getElementById("authSubtitle").textContent = isSignup
    ? "Start hosting your podcast in under a minute."
    : "Log in to open your Creator Studio.";
  document.getElementById("authNameGroup").style.display = isSignup ? "block" : "none";
  document.getElementById("authSubmitBtn").textContent = isSignup ? "Create Account" : "Log In";
  document.getElementById("authSwitchText").textContent = isSignup ? "Already have an account?" : "Need an account?";
  document.getElementById("authSwitchBtn").textContent = isSignup ? "Log In" : "Sign Up Free";
}

function submitAuth(e) {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const name = document.getElementById("authName")?.value.trim();

  if (authMode === "signup") {
    if (!name) return alert("Please enter your full name.");
    if (users.find(u => u.email === email)) {
      alert("Account already exists. Please log in.");
      authMode = "login";
      updateAuthModal();
      return;
    }
    users.push({ name, email, password });
    currentUser = { name, email };
  } else {
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return alert("Invalid email or password.");
    currentUser = { name: found.name, email: found.email };
  }

  saveAll();
  closeAuth();
  syncUI();
  e.target.reset();
}

function loginDemo() {
  currentUser = { name: "Henry Yeboah", email: "henry@wavecast.fm" };
  saveAll();
  closeAuth();
  syncUI();
  document.getElementById("studio").scrollIntoView({ behavior: "smooth" });
}

function logout() {
  currentUser = null;
  saveAll();
  syncUI();
}

function syncUI() {
  const loggedIn = !!currentUser;
  document.getElementById("lockedBanner").style.display = loggedIn ? "none" : "block";
  document.getElementById("dashboardArea").style.display = loggedIn ? "block" : "none";
  document.getElementById("studioAuthBtn").style.display = loggedIn ? "none" : "inline-block";
  document.getElementById("demoBtn").style.display = loggedIn ? "none" : "inline-block";
  document.getElementById("logoutBtn").style.display = loggedIn ? "inline-block" : "none";

  const navAuthBtn = document.getElementById("navAuthBtn");
  const navStartBtn = document.getElementById("navStartBtn");

  if (loggedIn) {
    navAuthBtn.textContent = `Hi, ${currentUser.name.split(" ")[0]}`;
    navAuthBtn.onclick = () => document.getElementById("studio").scrollIntoView({ behavior: "smooth" });
    navStartBtn.textContent = "Open Studio";
    navStartBtn.onclick = () => document.getElementById("studio").scrollIntoView({ behavior: "smooth" });
    document.getElementById("studioSubtitle").textContent = `Welcome back, ${currentUser.name}! Manage your episodes below.`;
    const slug = currentUser.email.split("@")[0];
    document.getElementById("rssUrl").textContent = `https://wavecast.fm/feed/${slug}.xml`;
  } else {
    navAuthBtn.textContent = "Log In";
    navAuthBtn.onclick = () => openAuth("login");
    navStartBtn.textContent = "Start Free";
    navStartBtn.onclick = () => openAuth("signup");
    document.getElementById("studioSubtitle").textContent = "Sign in or create a free account to publish episodes and view analytics.";
  }

  renderAnalytics();
  renderDirectory();
}

// PUBLISH EPISODE
function publishEpisode(e) {
  e.preventDefault();
  if (!currentUser) return openAuth("signup");

  const title = document.getElementById("epTitle").value.trim();
  const host = document.getElementById("epHost").value.trim();
  const category = document.getElementById("epCategory").value;
  const status = document.getElementById("epSchedule").value;
  const image = document.getElementById("epCover").value;
  const script = document.getElementById("epScript").value.trim();
  const file = document.getElementById("epFile").files[0];

  const sentences = script
    ? script.split(/(?<=[.!?])\s+/).filter(Boolean)
    : ["This episode plays an uploaded audio recording."];

  const newEp = {
    id: Date.now(),
    title,
    host,
    category,
    duration: Math.max(60, sentences.length * 15),
    plays: 1,
    status,
    image,
    audioUrl: file ? URL.createObjectURL(file) : null,
    sentences,
    isCustom: true
  };

  episodes.unshift(newEp);
  saveAll();
  renderAnalytics();
  renderDirectory();
  e.target.reset();
  selectEpisode(newEp.id);
}

function deleteEpisode(id) {
  episodes = episodes.filter(e => e.id !== id);
  saveAll();
  renderAnalytics();
  renderDirectory();
}

function copyRss() {
  const url = document.getElementById("rssUrl").textContent;
  navigator.clipboard?.writeText(url);
  alert("RSS Feed link copied:\n" + url);
}

// ANALYTICS
function renderAnalytics() {
  const totalEps = episodes.length;
  const totalPlays = episodes.reduce((s, e) => s + e.plays, 0);
  document.getElementById("kpiEpisodes").textContent = totalEps;
  document.getElementById("kpiPlays").textContent = formatPlays(totalPlays);
  document.getElementById("kpiSaved").textContent = savedIds.length;

  const counts = {};
  episodes.forEach(e => { counts[e.category] = (counts[e.category] || 0) + 1; });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  document.getElementById("kpiTopCat").textContent = sorted[0] ? sorted[0][0] : "—";

  const max = sorted[0]?.[1] || 1;
  document.getElementById("categoryBars").innerHTML = sorted.map(([cat, count]) => `
    <div class="bar-item">
      <div class="bar-top"><span>${cat}</span><strong>${count}</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${(count / max) * 100}%"></div></div>
    </div>
  `).join("");

  const myList = episodes.filter(e => e.isCustom);
  const listEl = document.getElementById("myEpisodesList");
  if (!myList.length) {
    listEl.innerHTML = `<p style="color:var(--muted); font-size:0.85rem;">No custom episodes published yet. Use the form to upload your first show!</p>`;
  } else {
    listEl.innerHTML = myList.map(ep => `
      <div class="my-ep-row">
        <div>
          <strong>${ep.title}</strong>
          <span style="color:var(--muted);">• ${ep.status}</span>
        </div>
        <button class="del-btn" onclick="deleteEpisode(${ep.id})" title="Delete">🗑</button>
      </div>
    `).join("");
  }
}

// DIRECTORY
function setCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll("#categoryPills .pill").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  renderDirectory();
}

function renderDirectory() {
  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const filtered = episodes.filter(ep => {
    const matchCat =
      currentCategory === "All" ||
      (currentCategory === "Saved" ? savedIds.includes(ep.id) : ep.category === currentCategory);
    const matchSearch =
      ep.title.toLowerCase().includes(query) ||
      ep.host.toLowerCase().includes(query) ||
      ep.category.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  const grid = document.getElementById("podcastGrid");
  if (!filtered.length) {
    grid.innerHTML = `<p style="color:var(--muted); grid-column:1/-1;">No episodes match your search.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(ep => {
    const saved = savedIds.includes(ep.id);
    const badge = ep.status === "scheduled" ? `<span class="tag">📅 Scheduled</span>` : `<span class="tag">${ep.category}</span>`;
    return `
      <div class="card">
        <div class="card-img" style="background-image:url('${ep.image}')">
          <button class="save-btn ${saved ? "saved" : ""}" onclick="toggleSave(${ep.id})">♥</button>
          <div class="play-overlay" onclick="selectEpisode(${ep.id})">
            <div class="play-circle">▶</div>
          </div>
        </div>
        <div class="card-body">
          ${badge}
          <h3>${ep.title}</h3>
          <p class="host">Hosted by ${ep.host}</p>
          <div class="card-footer">
            <span>⏱ ${formatTime(ep.duration)}</span>
            <span>▶ ${formatPlays(ep.plays)} plays</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function toggleSave(id) {
  if (savedIds.includes(id)) savedIds = savedIds.filter(x => x !== id);
  else savedIds.push(id);
  saveAll();
  renderAnalytics();
  renderDirectory();
}

// PLAYER
function stopPlayback() {
  window.speechSynthesis.cancel();
  audioEl.pause();
}

function selectEpisode(id) {
  const ep = episodes.find(e => e.id === id);
  if (!ep) return;

  stopPlayback();
  currentEpisode = ep;
  currentSentenceIndex = 0;
  currentSeconds = 0;
  isPlaying = true;
  ep.plays += 1;
  saveAll();
  renderAnalytics();
  renderDirectory();

  document.getElementById("playerTitle").textContent = ep.title;
  document.getElementById("playerHost").textContent = ep.host;
  document.getElementById("playerThumb").style.backgroundImage = `url('${ep.image}')`;
  document.getElementById("playPauseBtn").textContent = "⏸";
  document.getElementById("currentTime").textContent = "0:00";
  document.getElementById("totalTime").textContent = formatTime(ep.duration);
  document.getElementById("progressFill").style.width = "0%";

  if (ep.audioUrl) {
    audioEl.src = ep.audioUrl;
    audioEl.playbackRate = speeds[speedIndex];
    audioEl.volume = parseFloat(document.getElementById("volumeSlider").value);
    audioEl.play();
  } else {
    speakSentence(ep.sentences, 0);
  }
}

function speakSentence(sentences, idx) {
  if (!isPlaying || !currentEpisode) return;
  window.speechSynthesis.cancel();
  if (idx >= sentences.length) {
    finishEpisode();
    return;
  }
  const utter = new SpeechSynthesisUtterance(sentences[idx]);
  utter.rate = speeds[speedIndex];
  utter.volume = parseFloat(document.getElementById("volumeSlider").value);
  utter.onend = () => {
    if (!isPlaying) return;
    speakSentence(sentences, idx + 1);
  };
  window.speechSynthesis.speak(utter);
}

function finishEpisode() {
  if (autoQueue) {
    const idx = episodes.findIndex(e => e.id === currentEpisode?.id);
    if (idx !== -1 && idx + 1 < episodes.length) {
      selectEpisode(episodes[idx + 1].id);
      return;
    }
  }
  isPlaying = false;
  document.getElementById("playPauseBtn").textContent = "▶";
}

function togglePlay() {
  if (!currentEpisode) return selectEpisode(episodes[0].id);
  if (isPlaying) {
    isPlaying = false;
    stopPlayback();
    document.getElementById("playPauseBtn").textContent = "▶";
  } else {
    isPlaying = true;
    document.getElementById("playPauseBtn").textContent = "⏸";
    if (currentEpisode.audioUrl) audioEl.play();
    else speakSentence(currentEpisode.sentences, 0);
  }
}

function seek(step) {
  if (!currentEpisode) return;
  if (currentEpisode.audioUrl) {
    audioEl.currentTime = Math.max(0, Math.min(audioEl.duration || 0, audioEl.currentTime + step * 10));
    return;
  }
  const max = (currentEpisode.sentences?.length || 1) - 1;
  currentSentenceIndex = Math.max(0, Math.min(max, currentSentenceIndex + step));
  if (isPlaying) speakSentence(currentEpisode.sentences, currentSentenceIndex);
}

function setProgress(e) {
  if (!currentEpisode) return;
  const pct = Math.min(1, Math.max(0, e.offsetX / e.currentTarget.clientWidth));
  if (currentEpisode.audioUrl && audioEl.duration) {
    audioEl.currentTime = pct * audioEl.duration;
  }
  document.getElementById("progressFill").style.width = `${pct * 100}%`;
}

function toggleQueue() {
  autoQueue = !autoQueue;
  const btn = document.getElementById("queueBtn");
  btn.textContent = autoQueue ? "🔁 Next: ON" : "⏹ Next: OFF";
  btn.classList.toggle("active", autoQueue);
}

function cycleSpeed() {
  speedIndex = (speedIndex + 1) % speeds.length;
  document.getElementById("speedBtn").textContent = speeds[speedIndex] + "x";
  audioEl.playbackRate = speeds[speedIndex];
}

function changeVolume(val) {
  audioEl.volume = parseFloat(val);
}

audioEl.addEventListener("timeupdate", () => {
  if (!currentEpisode || !currentEpisode.audioUrl) return;
  const dur = audioEl.duration || 1;
  const pct = (audioEl.currentTime / dur) * 100;
  document.getElementById("progressFill").style.width = `${pct}%`;
  document.getElementById("currentTime").textContent = formatTime(audioEl.currentTime);
});

audioEl.addEventListener("ended", finishEpisode);

function startClock() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    if (!isPlaying || !currentEpisode || currentEpisode.audioUrl) return;
    currentSeconds = Math.min(currentEpisode.duration, currentSeconds + 1);
    const pct = (currentSeconds / currentEpisode.duration) * 100;
    document.getElementById("progressFill").style.width = `${pct}%`;
    document.getElementById("currentTime").textContent = formatTime(currentSeconds);
  }, 1000);
}

// INIT
updateAuthModal();
syncUI();
startClock();