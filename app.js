// Add or update videos here — just paste any YouTube / youtu.be link.
const VIDEOS = [
  {
    title: "Foundation — Part 1",
    category: "Foundation",
    url: "https://youtu.be/LAcYs-xC1lo",
    description: "Conference setup, Organizer Desk overview, and committee structure."
  },
  {
    title: "Foundation — Part 2",
    category: "Foundation",
    url: "https://youtu.be/ELtWt5mL8vk",
    description: "Joining as Executive Board, Roll Call, and running the main floor."
  },
  {
    title: "Motions & Floor Flow",
    category: "Motions",
    url: "https://youtu.be/gpIJhh6gUoM",
    description: "Raising motions, disruptiveness ranking, caucuses, and floor controls."
  },
  {
    title: "Draft Resolution & Voting",
    category: "Draft Resolution",
    url: "https://youtu.be/Z3vFCYjUjuQ",
    description: "Submitting draft resolutions, introduction timers, amendments, and voting."
  },
  {
    title: "Reports, Settings, Chat & Chair Tools",
    category: "Chair Tools",
    url: "https://youtu.be/jUGIS872Llo",
    description: "Committee reports, scoreboard & marksheet, settings, chat, and chairperson tools."
  },
  {
    title: "Final Organizer Window",
    category: "Organizer",
    url: "https://youtu.be/DB0r2-88edI",
    description: "End-to-end organizer desk wrap-up, awards approval, reports, and certificates."
  }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractYouTubeId(url) {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace(/^\/+/, "").split("/")[0];
    }
    if (u.searchParams.get("v")) {
      return u.searchParams.get("v");
    }
    const parts = u.pathname.split("/").filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1];
    }
  } catch {
    // fallback if a raw ID was passed
  }
  return url.trim();
}

(function init() {
  const player = document.getElementById("ytPlayer");
  const titleEl = document.getElementById("activeTitle");
  const catEl = document.getElementById("activeCategory");
  const descEl = document.getElementById("activeDesc");
  const indexEl = document.getElementById("activeIndex");
  const ytLink = document.getElementById("ytLink");
  const playlistEl = document.getElementById("playlist");
  const countEl = document.getElementById("videoCount");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (!VIDEOS.length) return;

  countEl.textContent = `${VIDEOS.length} Video${VIDEOS.length === 1 ? "" : "s"}`;

  let current = 0;
  const hashNum = parseInt(location.hash.replace("#", ""), 10);
  if (!Number.isNaN(hashNum) && hashNum >= 1 && hashNum <= VIDEOS.length) {
    current = hashNum - 1;
  }

  function renderPlaylist() {
    playlistEl.innerHTML = "";
    VIDEOS.forEach((v, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "video-item" + (i === current ? " active" : "");
      btn.innerHTML = `
        <span class="video-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="video-info">
          <span class="video-cat">${escapeHtml(v.category)}</span>
          <span class="video-title">${escapeHtml(v.title)}</span>
          ${v.description ? `<span class="video-sub">${escapeHtml(v.description)}</span>` : ""}
        </span>
      `;
      btn.addEventListener("click", () => select(i));
      li.appendChild(btn);
      playlistEl.appendChild(li);
    });
  }

  function select(idx) {
    current = Math.max(0, Math.min(VIDEOS.length - 1, idx));
    const v = VIDEOS[current];
    const id = extractYouTubeId(v.url);

    player.src = `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`;
    player.title = v.title;
    titleEl.textContent = v.title;
    catEl.textContent = v.category;
    descEl.textContent = v.description || "";
    descEl.style.display = v.description ? "block" : "none";
    indexEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(VIDEOS.length).padStart(2, "0")}`;
    ytLink.href = v.url;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === VIDEOS.length - 1;

    try {
      history.replaceState(null, "", `#${current + 1}`);
    } catch {
      // ignore
    }
    renderPlaylist();
  }

  prevBtn.addEventListener("click", () => select(current - 1));
  nextBtn.addEventListener("click", () => select(current + 1));

  window.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select")) return;
    if (e.key === "ArrowLeft" && current > 0) select(current - 1);
    if (e.key === "ArrowRight" && current < VIDEOS.length - 1) select(current + 1);
  });

  select(current);
})();
