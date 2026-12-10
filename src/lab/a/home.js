// Home page behaviour. Everything here is an enhancement: the page is complete without it.

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Lake video: poster first, video only after the page has loaded and only if motion is welcome. */
function startLake() {
  const video = document.querySelector(".lake-video");
  if (!video || reduce.matches) return;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
  const begin = () => {
    video.src = video.dataset.src;
    video.addEventListener("playing", () => video.classList.add("is-playing"), { once: true });
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }
    });
    io.observe(video);
  };
  if (document.readyState === "complete") setTimeout(begin, 600);
  else window.addEventListener("load", () => setTimeout(begin, 600), { once: true });
}

/* Measurement bars: grow once, when the table scrolls into view. */
function watchLog() {
  const log = document.querySelector(".log");
  if (!log) return;
  if (!("IntersectionObserver" in window)) {
    log.classList.add("is-seen");
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        log.classList.add("is-seen");
        io.disconnect();
      }
    },
    { threshold: 0.25 },
  );
  io.observe(log);
}

/* The hexagon. Static SVG by default. Upgrade to the scroll-driven WebGL stage when it is safe to. */
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function setupHex() {
  const section = document.querySelector(".hex");
  if (!section || reduce.matches || !hasWebGL()) return;
  section.dataset.mode = "live";
  section.querySelector(".hex-step")?.classList.add("is-on");
  section.querySelector(".hex-progress i")?.classList.add("is-on");

  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      if (started || !entries.some((e) => e.isIntersecting)) return;
      started = true;
      io.disconnect();
      import("./hex.js")
        .then((m) => m.mountHex(section))
        .catch(() => {
          section.dataset.mode = "static";
        });
    },
    { rootMargin: "150% 0px" },
  );
  io.observe(section);

  // If someone turns reduced motion on mid-visit, fall back to the static version.
  reduce.addEventListener("change", () => {
    if (reduce.matches) window.location.reload();
  });
}

startLake();
watchLog();
setupHex();
