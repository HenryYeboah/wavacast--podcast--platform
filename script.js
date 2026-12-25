const defaultPodcasts = [
  {
    id: 1,
    title: "The Future of AI Agents",
    host: "Sarah Chen",
    category: "Technology",
    duration: 1840,
    plays: 12400,
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Welcome to WaveCast. I am Sarah Chen, and today we talk about the future of AI agents.",
      "Unlike basic chatbots that answer one question, AI agents can plan multi-step tasks and use tools on their own.",
      "Soon, agents will help developers write code, book flights, and manage business workflows.",
      "The biggest challenge is making sure these agents are safe, transparent, and reliable.",
      "Thanks for listening to WaveCast."
    ]
  },
  {
    id: 2,
    title: "Building Bootstrapped SaaS",
    host: "Marcus Vance",
    category: "Business",
    duration: 1450,
    plays: 8900,
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Hello and welcome to WaveCast Business. I am Marcus Vance.",
      "Today we discuss building software as a service without venture capital.",
      "Bootstrapping means solving a painful problem and charging customers from day one.",
      "Focus on keeping costs low and talking directly to your first ten users.",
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
    image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Welcome to the science hour. I am Dr. Elena Rostova.",
      "Today we explore black holes and the strange nature of quantum time.",
      "Near a black hole, gravity is so strong that time slows down relative to outside observers.",
      "At the quantum level, time may be broken into tiny discrete ticks.",
      "Understanding both worlds is one of the greatest mysteries in physics."
    ]
  },
  {
    id: 4,
    title: "Design Systems in 2025",
    host: "David Kim",
    category: "Technology",
    duration: 1320,
    plays: 6100,
    image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Welcome to WaveCast Design. I am David Kim.",
      "A design system is more than a folder of buttons and colors.",
      "Great design systems combine accessible components, clear docs, and reusable code.",
      "This helps teams ship faster while keeping the user experience consistent.",
      "Start small by documenting your core components first."
    ]
  },
  {
    id: 5,
    title: "Ancient Cities & Modern Life",
    host: "Amara Okafor",
    category: "Culture",
    duration: 1950,
    plays: 9300,
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Welcome to Culture Stories. I am Amara Okafor.",
      "Many ancient settlements were designed around walkability and public squares.",
      "Modern cities are returning to these ideas with green spaces and mixed-use neighborhoods.",
      "History reminds us that good cities are built for people, not just cars."
    ]
  },
  {
    id: 6,
    title: "How to Learn Anything Faster",
    host: "Prof. Liam Reid",
    category: "Education",
    duration: 1180,
    plays: 18700,
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Hello learners. I am Professor Liam Reid.",
      "The secret to learning faster is active recall and spaced repetition.",
      "Close your book and test yourself from memory instead of re-reading.",
      "Review after one day, three days, and one week to lock it into long-term memory."
    ]
  },
  {
    id: 7,
    title: "Cybersecurity Weekly",
    host: "Nadia Al-Mansoor",
    category: "Technology",
    duration: 1620,
    plays: 7500,
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "This is Cybersecurity Weekly. I am Nadia Al-Mansoor.",
      "This week we cover passkeys and multi-factor authentication.",
      "Passwords alone are no longer enough to protect online accounts.",
      "Always enable two-step verification and keep software updated."
    ]
  },
  {
    id: 8,
    title: "Venture Capital Decoded",
    host: "James Sterling",
    category: "Business",
    duration: 1740,
    plays: 5800,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
    sentences: [
      "Welcome to Venture Capital Decoded. I am James Sterling.",
      "Investors look at three things: founding team, market size, and traction.",
      "A great pitch deck tells a clear story about the problem and your solution.",
      "Venture capital is fuel for growth, not a substitute for a business model."
    ]
  }
];

let customPodcasts = JSON.parse(localStorage.getItem("wavecast_custom") || "[]");
let podcasts = [...customPodcasts, ...defaultPodcasts];
let savedIds = JSON.parse(localStorage.getItem("wavecast_saved") || "[]");
let currentCategory = "All";
let currentPodcast = null;
let currentSentenceIndex = 0;
let isPlaying = false;
let currentSeconds = 0;
let progressTimer = null;
let speedIndex = 0;
let autoQueue = true;
let selectedVoiceTone = "default";
const speeds = [1, 1.25, 1.5, 2];
const audioPlayer = new Audio();

function saveState() {
  // Save custom metadata (blob audio URLs only live in current session)
  const storable = podcasts.filter(p => p.isCustom).map(p => ({
    ...p,
    audioUrl: p.audioUrl && p.audioUrl.startsWith("blob:") ? null : p.audioUrl
  }));
  localStorage.setItem("wavecast_custom", JSON.stringify(storable));
  localStorage.setItem("wavecast_saved", JSON.stringify(savedIds));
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

function renderFeatured() {
  const banner = document.getElementById("featuredBanner");
  const top = [...podcasts].sort((a, b) => b.plays - a.plays)[0];
  if (!top) return;
  banner.innerHTML = `
    <div class="featured-left">
      <div class="featured-cover" style="background-image:url('${top.image}')"></div>
      <div>
        <span class="featured-badge">🔥 Featured Episode</span>
        <h3>${top.title}</h3>
        <p>Hosted by ${top.host} • ${top.category} • ▶ ${formatPlays(top.plays)} plays</p>
      </div>
    </div>
    <button class="btn" onclick="selectPodcast(${top.id})">▶ Play Featured</button>
  `;
}

function renderPodcasts(list) {
  const grid = document.getElementById("podcastGrid");
  document.getElementById("resultCount").textContent = `Showing ${list.length} episodes`;

  if (list.length === 0) {
    grid.innerHTML = `<p style="color: var(--muted); grid-column: 1/-1;">No episodes found. Try another category or search.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const isSaved = savedIds.includes(p.id);
    const delBtn = p.isCustom
      ? `<button class="delete-btn" onclick="deletePodcast(${p.id})" title="Delete">🗑</button>`
      : "";
    const mp3Badge = p.audioUrl ? `<span class="badge-mp3">🎵 MP3 Audio</span>` : "";
    return `
      <div class="card">
        <div class="card-img" style="background-image: url('${p.image}')">
          ${delBtn}
          <button class="save-btn ${isSaved ? "saved" : ""}" onclick="toggleSave(${p.id})">♥</button>
          ${mp3Badge}
          <div class="play-overlay" onclick="selectPodcast(${p.id})">
            <div class="play-circle">▶</div>
          </div>
        </div>
        <div class="card-body">
          <span class="tag">${p.category}</span>
          <h3>${p.title}</h3>
          <p class="host">Hosted by ${p.host}</p>
          <div class="card-footer">
            <span>⏱ ${formatTime(p.duration)}</span>
            <span>▶ ${formatPlays(p.plays)} plays</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function getFilteredList() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const sort = document.getElementById("sortSelect").value;

  let filtered = podcasts.filter(p => {
    const matchesCategory =
      currentCategory === "All" ||
      (currentCategory === "Saved" ? savedIds.includes(p.id) : p.category === currentCategory);
    const matchesSearch =
      p.title.toLowerCase().includes(query) ||
      p.host.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sort === "az") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "long") filtered.sort((a, b) => b.duration - a.duration);
  if (sort === "short") filtered.sort((a, b) => a.duration - b.duration);
  return filtered;
}

function filterPodcasts() {
  renderPodcasts(getFilteredList());
  renderFeatured();
}

function setCategory(cat, btnElement) {
  currentCategory = cat;
  document.querySelectorAll(".category-pill").forEach(b => b.classList.remove("active"));
  btnElement.classList.add("active");
  filterPodcasts();
}

function toggleSave(id) {
  if (savedIds.includes(id)) savedIds = savedIds.filter(x => x !== id);
  else savedIds.push(id);
  saveState();
  filterPodcasts();
}

function deletePodcast(id) {
  podcasts = podcasts.filter(p => p.id !== id);
  savedIds = savedIds.filter(x => x !== id);
  saveState();
  filterPodcasts();
}

function renderTranscript() {
  const list = document.getElementById("transcriptList");
  if (!currentPodcast) {
    list.innerHTML = "<p>Select an episode to view transcript.</p>";
    return;
  }
  const lines = currentPodcast.sentences || ["Audio episode playing."];
  list.innerHTML = lines.map((line, idx) => `
    <div class="transcript-line ${idx === currentSentenceIndex ? "active" : ""}">
      ${idx + 1}. ${line}
    </div>
  `).join("");
}

function toggleTranscript() {
  const box = document.getElementById("transcriptBox");
  const isOpen = box.style.display === "flex";
  box.style.display = isOpen ? "none" : "flex";
  if (!isOpen) renderTranscript();
}

function stopAllAudio() {
  window.speechSynthesis.cancel();
  audioPlayer.pause();
}

function updateWaveform() {
  const wf = document.getElementById("waveform");
  if (isPlaying) wf.classList.add("playing");
  else wf.classList.remove("playing");
}

function speakCurrentSentence() {
  if (!currentPodcast) return;
  window.speechSynthesis.cancel();

  const sentences = currentPodcast.sentences || [];
  if (currentSentenceIndex >= sentences.length) {
    finishEpisode();
    return;
  }

  renderTranscript();
  const utter = new SpeechSynthesisUtterance(sentences[currentSentenceIndex]);
  utter.lang = "en-US";
  utter.rate = speeds[speedIndex];
  utter.volume = parseFloat(document.getElementById("volumeSlider").value);

  const voices = window.speechSynthesis.getVoices();
  if (voices.length) {
    if (selectedVoiceTone === "female") {
      const v = voices.find(v => /female|zira|samantha|victoria|karen/i.test(v.name));
      if (v) utter.voice = v;
    } else if (selectedVoiceTone === "male") {
      const v = voices.find(v => /male|david|daniel|alex|george/i.test(v.name));
      if (v) utter.voice = v;
    }
  }

  utter.onend = () => {
    if (!isPlaying) return;
    currentSentenceIndex++;
    if (currentSentenceIndex < sentences.length) speakCurrentSentence();
    else finishEpisode();
  };

  window.speechSynthesis.speak(utter);
}

function finishEpisode() {
  if (autoQueue) {
    const list = getFilteredList();
    const idx = list.findIndex(p => p.id === currentPodcast?.id);
    if (idx !== -1 && idx + 1 < list.length) {
      selectPodcast(list[idx + 1].id);
      return;
    }
  }
  isPlaying = false;
  document.getElementById("playPauseBtn").textContent = "▶";
  updateWaveform();
}

function selectPodcast(id) {
  const podcast = podcasts.find(p => p.id === id);
  if (!podcast) return;

  stopAllAudio();
  currentPodcast = podcast;
  currentSentenceIndex = 0;
  currentSeconds = 0;
  isPlaying = true;

  podcast.plays += 1;
  saveState();
  filterPodcasts();

  document.getElementById("playerTitle").textContent = podcast.title;
  document.getElementById("playerHost").textContent = podcast.host;
  document.getElementById("playerThumb").style.backgroundImage = `url('${podcast.image}')`;
  document.getElementById("totalTime").textContent = formatTime(podcast.duration);
  document.getElementById("playPauseBtn").textContent = "⏸";
  document.getElementById("currentTime").textContent = "0:00";
  document.getElementById("progressFill").style.width = "0%";

  updateWaveform();
  renderTranscript();

  if (podcast.audioUrl) {
    audioPlayer.src = podcast.audioUrl;
    audioPlayer.volume = parseFloat(document.getElementById("volumeSlider").value);
    audioPlayer.playbackRate = speeds[speedIndex];
    audioPlayer.play();
  } else {
    speakCurrentSentence();
  }
}

function togglePlay() {
  if (!currentPodcast) {
    selectPodcast(podcasts[0].id);
    return;
  }
  if (isPlaying) {
    isPlaying = false;
    stopAllAudio();
    document.getElementById("playPauseBtn").textContent = "▶";
  } else {
    isPlaying = true;
    document.getElementById("playPauseBtn").textContent = "⏸";
    if (currentPodcast.audioUrl) {
      audioPlayer.play();
    } else {
      speakCurrentSentence();
    }
  }
  updateWaveform();
}

function seek(step) {
  if (!currentPodcast) return;
  if (currentPodcast.audioUrl) {
    audioPlayer.currentTime = Math.max(0, Math.min(audioPlayer.duration || 0, audioPlayer.currentTime + step * 10));
    return;
  }
  const max = (currentPodcast.sentences?.length || 1) - 1;
  currentSentenceIndex = Math.max(0, Math.min(max, currentSentenceIndex + step));
  if (isPlaying) speakCurrentSentence();
  else renderTranscript();
}

function setProgress(e) {
  if (!currentPodcast) return;
  const pct = Math.min(1, Math.max(0, e.offsetX / e.currentTarget.clientWidth));
  if (currentPodcast.audioUrl) {
    audioPlayer.currentTime = pct * (audioPlayer.duration || 0);
    return;
  }
  const total = currentPodcast.sentences?.length || 1;
  currentSentenceIndex = Math.min(total - 1, Math.floor(pct * total));
  currentSeconds = Math.floor(pct * currentPodcast.duration);
  document.getElementById("progressFill").style.width = `${pct * 100}%`;
  document.getElementById("currentTime").textContent = formatTime(currentSeconds);
  if (isPlaying) speakCurrentSentence();
  else renderTranscript();
}

function cycleSpeed() {
  speedIndex = (speedIndex + 1) % speeds.length;
  document.getElementById("speedBtn").textContent = speeds[speedIndex] + "x";
  audioPlayer.playbackRate = speeds[speedIndex];
  if (isPlaying && currentPodcast && !currentPodcast.audioUrl) speakCurrentSentence();
}

function toggleQueue() {
  autoQueue = !autoQueue;
  const btn = document.getElementById("queueBtn");
  btn.textContent = autoQueue ? "🔁 Next: ON" : "⏹ Next: OFF";
  btn.classList.toggle("active", autoQueue);
}

function changeVoice() {
  selectedVoiceTone = document.getElementById("voiceSelect").value;
  if (isPlaying && currentPodcast && !currentPodcast.audioUrl) speakCurrentSentence();
}

function changeVolume(val) {
  audioPlayer.volume = parseFloat(val);
  if (isPlaying && currentPodcast && !currentPodcast.audioUrl) speakCurrentSentence();
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
  document.getElementById("themeBtn").textContent = isDark ? "🌙 Dark" : "☀️ Light";
}

function openModal() {
  document.getElementById("podcastModal").classList.add("open");
}

function closeModal() {
  document.getElementById("podcastModal").classList.remove("open");
}

function addPodcast(e) {
  e.preventDefault();
  const title = document.getElementById("newTitle").value.trim();
  const host = document.getElementById("newHost").value.trim();
  const category = document.getElementById("newCategory").value;
  const script = document.getElementById("newScript").value.trim();
  const fileInput = document.getElementById("newAudioFile");
  const file = fileInput.files[0];

  const sentences = script
    ? script.split(/(?<=[.!?])\s+/).filter(s => s.length > 0)
    : ["This episode plays an uploaded audio recording."];

  const newPodcast = {
    id: Date.now(),
    title,
    host,
    category,
    duration: Math.max(60, sentences.length * 15),
    plays: 1,
    image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80",
    sentences,
    isCustom: true,
    audioUrl: file ? URL.createObjectURL(file) : null
  };

  podcasts.unshift(newPodcast);
  saveState();
  filterPodcasts();
  closeModal();
  e.target.reset();
  selectPodcast(newPodcast.id);
}

function openStats() {
  const modal = document.getElementById("statsModal");
  const content = document.getElementById("statsContent");

  const totalShows = podcasts.length;
  const totalPlays = podcasts.reduce((sum, p) => sum + p.plays, 0);
  const totalSaved = savedIds.length;
  const totalDuration = podcasts.reduce((sum, p) => sum + p.duration, 0);

  // Category breakdown
  const catCounts = {};
  podcasts.forEach(p => { catCounts[p.category] = (catCounts[p.category] || 0) + 1; });
  const maxCat = Math.max(...Object.values(catCounts), 1);

  const barsHtml = Object.entries(catCounts).map(([cat, count]) => `
    <div class="bar-row">
      <div style="display:flex; justify-content:space-between;">
        <span>${cat}</span><strong>${count}</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${(count / maxCat) * 100}%"></div>
      </div>
    </div>
  `).join("");

  content.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><strong>${totalShows}</strong><span>Total Episodes</span></div>
      <div class="stat-card"><strong>${formatPlays(totalPlays)}</strong><span>Total Plays</span></div>
      <div class="stat-card"><strong>${totalSaved}</strong><span>Saved Favorites</span></div>
      <div class="stat-card"><strong>${Math.round(totalDuration / 60)}m</strong><span>Total Content</span></div>
    </div>
    <h4 style="margin-bottom:0.6rem; font-size:0.9rem; color:var(--muted);">EPISODES BY CATEGORY</h4>
    ${barsHtml}
  `;
  modal.classList.add("open");
}

function closeStats() {
  document.getElementById("statsModal").classList.remove("open");
}

// Audio element listeners for uploaded MP3s
audioPlayer.addEventListener("timeupdate", () => {
  if (!currentPodcast || !currentPodcast.audioUrl) return;
  const dur = audioPlayer.duration || 1;
  const pct = (audioPlayer.currentTime / dur) * 100;
  document.getElementById("progressFill").style.width = `${pct}%`;
  document.getElementById("currentTime").textContent = formatTime(audioPlayer.currentTime);
  if (audioPlayer.duration && !isNaN(audioPlayer.duration)) {
    document.getElementById("totalTime").textContent = formatTime(audioPlayer.duration);
  }
});

audioPlayer.addEventListener("ended", finishEpisode);

// Clock for TTS episodes
function startClock() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    if (!isPlaying || !currentPodcast || currentPodcast.audioUrl) return;
    currentSeconds = Math.min(currentPodcast.duration, currentSeconds + 1);
    const pct = (currentSeconds / currentPodcast.duration) * 100;
    document.getElementById("progressFill").style.width = `${pct}%`;
    document.getElementById("currentTime").textContent = formatTime(currentSeconds);
  }, 1000);
}

// Keyboard shortcuts
document.addEventListener("keydown", e => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
  if (e.code === "Space") {
    e.preventDefault();
    togglePlay();
  }
  if (e.code === "ArrowRight") seek(1);
  if (e.code === "ArrowLeft") seek(-1);
});

document.getElementById("searchInput").addEventListener("input", filterPodcasts);
window.speechSynthesis.onvoiceschanged = () => {};
filterPodcasts();
startClock();