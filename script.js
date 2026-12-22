(() => {
  // ---------- config ----------
  const MODES = {
    focus: { label: "Focus", minutes: 25 },
    short: { label: "Short break", minutes: 5 },
    long:  { label: "Long break", minutes: 15 },
  };
  const SUBJECTS = [
    { id: "mathematics",      name: "Mathematics",      emoji: "➗", accent: "#A78BFA" },
    { id: "chemistry",        name: "Chemistry",        emoji: "🧪", accent: "#A3E635" },
    { id: "physics",          name: "Physics",          emoji: "⚛️", accent: "#60A5FA" },
    { id: "biology",          name: "Biology",          emoji: "🧬", accent: "#34D399" },
    { id: "tamil",            name: "Tamil",            emoji: "அ", accent: "#F87171" },
    { id: "hindi",            name: "Hindi",            emoji: "अ", accent: "#FB923C" },
    { id: "english",          name: "English",          emoji: "📖", accent: "#F59E7B" },
    { id: "history",          name: "History",          emoji: "🏛️", accent: "#D6A86B" },
    { id: "geography",        name: "Geography",        emoji: "🌍", accent: "#22D3EE" },
    { id: "economics",        name: "Economics",        emoji: "💹", accent: "#FACC15" },
    { id: "civics",           name: "Civics",           emoji: "⚖️", accent: "#818CF8" },
    { id: "arts",             name: "Arts",             emoji: "🎨", accent: "#F472B6" },
    { id: "computer-science", name: "Computer Science", emoji: "💻", accent: "#E879F9" },
    { id: "robotics",         name: "Robotics",         emoji: "🤖", accent: "#2DD4BF" },
    { id: "art-craft",        name: "Art & Craft",      emoji: "✂️", accent: "#FDBA74" },
  ].map((s) => ({ ...s, wall: `wallpapers/${s.id}.svg` }));
  const CIRC = 2 * Math.PI * 128;

  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const subjectById = (id) => SUBJECTS.find((s) => s.id === id) || SUBJECTS[0];

  const el = {
    time: $("time"), label: $("label"), bar: $("progress"), topic: $("topic"),
    toggle: $("toggle"), reset: $("reset"), dots: $("dots"), count: $("count"),
    chips: document.querySelectorAll(".chip"),
    tagEmoji: $("tagEmoji"), tagName: $("tagName"),
    grid: $("subjectGrid"), stats: $("stats"),
    upload: $("upload"), file: $("file"), resetWall: $("resetWall"), wallMsg: $("wallMsg"),
    wallA: $("wallA"), wallB: $("wallB"),
  };

  // ---------- state ----------
  let bySubject = {};
  try { bySubject = JSON.parse(store.get("sf.bySubject", "{}")) || {}; } catch { bySubject = {}; }
  const state = {
    mode: "focus",
    remaining: MODES.focus.minutes * 60,
    running: false,
    endAt: 0,
    sessions: parseInt(store.get("sf.sessions", "0"), 10) || 0,
    subject: subjectById(store.get("sf.subject", SUBJECTS[0].id)).id,
  };
  let timerId = null;
  let wakeLock = null;
  const total = () => MODES[state.mode].minutes * 60;
  const current = () => subjectById(state.subject);

  // ---------- wallpaper (cross-fade) ----------
  let front = el.wallA, back = el.wallB;
  const wallUrl = (s) => store.get("sf.wall." + s.id, "") || s.wall;
  function setWallpaper(url) {
    back.style.backgroundImage = `url("${url}")`;
    back.classList.add("show");
    front.classList.remove("show");
    [front, back] = [back, front];
  }

  // ---------- subject grid ----------
  function buildGrid() {
    el.grid.innerHTML = "";
    SUBJECTS.forEach((s) => {
      const b = document.createElement("button");
      b.className = "subj";
      b.dataset.id = s.id;
      b.setAttribute("aria-label", s.name);
      b.title = s.name;
      b.innerHTML = `<span class="pill"><span class="nm">${s.emoji} ${esc(s.name)}</span><small></small></span>`;
      b.addEventListener("click", () => selectSubject(s.id));
      el.grid.appendChild(b);
    });
  }
  function refreshGrid() {
    el.grid.querySelectorAll(".subj").forEach((b) => {
      const s = subjectById(b.dataset.id);
      b.style.backgroundImage = `url("${wallUrl(s)}")`;
      b.classList.toggle("active", s.id === state.subject);
      b.style.setProperty("--subject", s.accent);
      b.querySelector("small").textContent = bySubject[s.id] || 0;
    });
  }

  function selectSubject(id, initial = false) {
    state.subject = id;
    store.set("sf.subject", id);
    el.topic.value = store.get("sf.topic." + id, "");
    el.wallMsg.textContent = "";
    if (initial) { el.wallA.style.backgroundImage = `url("${wallUrl(current())}")`; }
    else setWallpaper(wallUrl(current()));
    render();
  }

  // ---------- stats ----------
  function renderStats() {
    const max = Math.max(1, ...SUBJECTS.map((s) => bySubject[s.id] || 0));
    el.stats.innerHTML = "";
    SUBJECTS.forEach((s) => {
      const n = bySubject[s.id] || 0;
      const row = document.createElement("div");
      row.className = "stat";
      row.innerHTML = `<span class="nm">${s.emoji} ${esc(s.name)}</span>
        <div class="barbg"><div class="barfg" style="width:${(n / max) * 100}%;background:${s.accent}"></div></div>
        <span>${n}</span>`;
      el.stats.appendChild(row);
    });
  }

  // ---------- render ----------
  function render() {
    const s = current();
    document.body.dataset.mode = state.mode;
    document.body.style.setProperty("--subject", s.accent);
    el.tagEmoji.textContent = s.emoji;
    el.tagName.textContent = s.name;
    el.time.textContent = fmt(state.remaining);
    const topic = el.topic.value.trim();
    el.label.textContent = state.mode === "focus" && topic ? topic : MODES[state.mode].label;
    el.bar.style.strokeDashoffset = CIRC * (1 - state.remaining / total());
    el.toggle.textContent = state.running ? "Pause" : "Start";
    el.chips.forEach((c) => c.classList.toggle("active", c.dataset.mode === state.mode));

    const inCycle = state.sessions % 4;
    el.dots.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const d = document.createElement("span");
      d.className = "dot" + (i < inCycle ? " on" : "");
      el.dots.appendChild(d);
    }
    el.count.textContent = `${state.sessions} session${state.sessions === 1 ? "" : "s"} completed`;
    document.title = state.running ? `${fmt(state.remaining)} · ${s.name} · Study Focuser` : "Study Focuser";
    refreshGrid();
    renderStats();
  }

  // ---------- timer (timestamp based) ----------
  function tick() {
    state.remaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
    if (state.remaining === 0) return finish();
    render();
  }
  function start() {
    if (state.running) return;
    state.running = true;
    state.endAt = Date.now() + state.remaining * 1000;
    timerId = setInterval(tick, 250);
    requestWake();
    render();
  }
  function pause() {
    state.running = false;
    clearInterval(timerId);
    releaseWake();
    render();
  }
  function resetTimer() { pause(); state.remaining = total(); render(); }
  function setMode(m) { pause(); state.mode = m; state.remaining = total(); render(); }

  function finish() {
    pause();
    chime();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    if (state.mode === "focus") {
      state.sessions += 1;
      bySubject[state.subject] = (bySubject[state.subject] || 0) + 1;
      store.set("sf.sessions", String(state.sessions));
      store.set("sf.bySubject", JSON.stringify(bySubject));
      state.mode = state.sessions % 4 === 0 ? "long" : "short";
    } else {
      state.mode = "focus";
    }
    state.remaining = total();
    render();
  }

  // ---------- screen wake lock ----------
  async function requestWake() { try { if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen"); } catch {} }
  function releaseWake() { try { wakeLock && wakeLock.release(); } catch {} wakeLock = null; }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.running) { requestWake(); tick(); }
  });

  // ---------- chime ----------
  function chime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [660, 880, 990].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        const t = ctx.currentTime + i * 0.22;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + 0.5);
      });
    } catch {}
  }

  // ---------- custom wallpaper upload ----------
  function loadAndShrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const maxW = 1920, scale = Math.min(1, maxW / img.width);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }

  el.upload.addEventListener("click", () => el.file.click());
  el.file.addEventListener("change", async () => {
    const f = el.file.files && el.file.files[0];
    el.file.value = "";
    if (!f) return;
    try {
      const data = await loadAndShrink(f);
      const saved = store.set("sf.wall." + state.subject, data);
      setWallpaper(data);
      el.wallMsg.textContent = saved
        ? `Saved as your ${current().name} wallpaper.`
        : "Applied for now, but it was too large to save in this browser.";
      refreshGrid();
    } catch {
      el.wallMsg.textContent = "That file could not be read as a picture.";
    }
  });
  el.resetWall.addEventListener("click", () => {
    store.del("sf.wall." + state.subject);
    setWallpaper(current().wall);
    el.wallMsg.textContent = `${current().name} is using its default wallpaper.`;
    refreshGrid();
  });

  // ---------- events ----------
  el.toggle.addEventListener("click", () => (state.running ? pause() : start()));
  el.reset.addEventListener("click", resetTimer);
  el.chips.forEach((c) => c.addEventListener("click", () => setMode(c.dataset.mode)));
  el.topic.addEventListener("input", () => { store.set("sf.topic." + state.subject, el.topic.value); render(); });
  document.addEventListener("keydown", (e) => {
    if (e.target === el.topic) return;
    if (e.code === "Space") { e.preventDefault(); state.running ? pause() : start(); }
  });

  // ---------- init ----------
  buildGrid();
  selectSubject(state.subject, true);
})();
