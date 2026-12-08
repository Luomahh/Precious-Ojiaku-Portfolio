// ============ Theme (dark by default, remembers choice) ============
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");

function applyTheme(t) {
  root.setAttribute("data-theme", t);
  themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
applyTheme(saved || "dark");

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// ============ Images: auto-detect .jpg / .jpeg / .png / .webp ============
// Put files in /images and set data-img to the name WITHOUT the extension.
const exts = ["jpg", "jpeg", "png", "webp"];
document.querySelectorAll("img[data-img]").forEach(img => {
  const base = img.dataset.img;
  let i = 0;
  img.addEventListener("load", () => img.classList.add("loaded"));
  img.addEventListener("error", () => {
    i++;
    if (i < exts.length) img.src = base + "." + exts[i];
    else img.remove(); // no image found: the placeholder stays visible
  });
  img.src = base + "." + exts[0];
});

// ============ Mobile menu ============
const menu = document.getElementById("menu");
document.getElementById("menuBtn").addEventListener("click", () => menu.classList.toggle("open"));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

// ============ Typing effect ============
const phrases = ["Mobile applications", "Backend integration", "Cross-platform products", "AI-powered features"];
const typedEl = document.getElementById("typed");
let p = 0, c = 0, del = false;
(function type() {
  const word = phrases[p];
  typedEl.textContent = word.slice(0, c);
  if (!del && c < word.length) { c++; return setTimeout(type, 65); }
  if (!del && c === word.length) { del = true; return setTimeout(type, 1500); }
  if (del && c > 0) { c--; return setTimeout(type, 32); }
  del = false; p = (p + 1) % phrases.length;
  setTimeout(type, 300);
})();

// ============ Scroll reveal ============
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ============ Counters ============
document.querySelectorAll("[data-count]").forEach(el => {
  const target = +el.dataset.count;
  let n = 0;
  setTimeout(() => {
    const t = setInterval(() => {
      el.textContent = ++n;
      if (n >= target) clearInterval(t);
    }, 220);
  }, 900);
});

// ============ Scroll behaviour: progress bar, nav, active link, back-to-top ============
const bar = document.getElementById("progress");
const nav = document.getElementById("nav");
const toTop = document.getElementById("toTop");
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".menu a");
const timeline = document.querySelector(".timeline");
let lastY = 0;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (y / max) * 100 + "%";

  nav.classList.toggle("scrolled", y > 30);
  nav.classList.toggle("hide", y > lastY && y > 500 && !menu.classList.contains("open"));
  lastY = y;

  let cur = "";
  sections.forEach(s => { if (y >= s.offsetTop - 140) cur = s.id; });
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  toTop.classList.toggle("show", y > 600);

  if (timeline) {  // draws the timeline line as you scroll
    const r = timeline.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
    timeline.style.setProperty("--line", pct * 100 + "%");
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ============ Desktop-only effects: card tilt + spotlight, hero parallax ============
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".tilt").forEach(card => {
    card.addEventListener("mousemove", e => {
      if (e.target.closest(".portrait-media")) { card.style.transform = ""; return; }   // keep video controls steady
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");   // spotlight position
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });

  // subtle parallax on the hero portrait ring
  const portrait = document.getElementById("portrait");
  const hero = document.querySelector(".hero");
  if (portrait && hero) {
    hero.addEventListener("mousemove", e => {
      const x = (e.clientX / innerWidth - 0.5) * 12;
      const y = (e.clientY / innerHeight - 0.5) * 12;
      portrait.style.transform = `translate(${x}px, ${y}px)`;
    });
  }
}

// ============ Portrait demo video ============
// Hover = starts a silent preview with the normal video controls (play/pause, seek bar, volume, fullscreen).
// Once you touch the video (pause, seek, click) it stays where you leave it. Tap/click the big button on touch screens.
document.querySelectorAll(".portrait-media").forEach(box => {
  const v = box.querySelector("video");
  if (!v) return;
  const hoverCapable = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const touched = () => box.dataset.touched === "1";

  v.controls = true;                                   // native controls, shown on hover
  v.setAttribute("controlsList", "nodownload noplaybackrate");
  v.disablePictureInPicture = true;

  const showError = (why) => {
    box.classList.remove("started");
    console.error("[Demo video] " + why);
    if (!box.querySelector(".video-error")) {
      const m = document.createElement("div");
      m.className = "video-error";
      m.textContent = "Demo video is unavailable right now.";
      box.appendChild(m);
    }
  };
  const lastSource = v.querySelector("source:last-of-type");
  if (lastSource) lastSource.addEventListener("error", () => showError("No source could be loaded."));
  v.addEventListener("error", () => showError("The browser could not decode the video."));
  v.addEventListener("play", () => box.classList.add("started"));

  const play = () => {
    if (v.readyState === 0) v.load();
    const p = v.play();
    if (p && p.catch) p.catch(err => { if (err.name !== "AbortError") showError(err.name + ": " + err.message); });
  };

  if (hoverCapable) {
    box.addEventListener("mouseenter", () => { if (!touched()) play(); });
    box.addEventListener("mouseleave", () => {
      if (touched()) return;                           // user took control: leave it as is
      v.pause();
      try { v.currentTime = 0; } catch (e) {}
      box.classList.remove("started");                 // poster comes back
    });
  }

  // any press on the video surface or its controls = the visitor is in charge now
  box.addEventListener("pointerdown", () => { box.dataset.touched = "1"; });

  // big play button (first tap on phones): start WITH sound
  box.querySelector(".play-btn").addEventListener("click", () => {
    box.dataset.touched = "1";
    v.muted = false;
    play();
  });
});

// ============ Project filter (animated) ============
const filterBtns = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");
filterBtns.forEach(btn => btn.addEventListener("click", () => {
  filterBtns.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  let k = 0;
  projects.forEach(card => {
    const show = f === "all" || card.dataset.cat.split(" ").includes(f);
    card.classList.toggle("hide", !show);
    card.classList.remove("pop");
    if (!show) {                        // stop any demo video in a hidden card
      const v = card.querySelector("video");
      if (v) {
        v.pause(); v.muted = true;
        try { v.currentTime = 0; } catch (e) {}
        const pm = card.querySelector(".portrait-media");
        if (pm) { delete pm.dataset.touched; pm.classList.remove("started"); }
      }
    }
    if (show) {
      card.classList.add("visible");
      card.style.animationDelay = (k++ * 0.07) + "s";
      void card.offsetWidth;            // restart animation
      card.classList.add("pop");
    }
  });
}));

// ============ Email chooser: opens the visitor's own mail (Gmail, Outlook, Yahoo or default app) ============
const MY_EMAIL = "precious.oluoma.ojiaku@gmail.com";
function mailTargets(subject, body) {
  const q = encodeURIComponent;
  return [
    ["Gmail", `https://mail.google.com/mail/?view=cm&fs=1&to=${MY_EMAIL}&su=${q(subject)}&body=${q(body)}`, true],
    ["Outlook", `https://outlook.live.com/mail/0/deeplink/compose?to=${MY_EMAIL}&subject=${q(subject)}&body=${q(body)}`, true],
    ["Yahoo Mail", `https://compose.mail.yahoo.com/?to=${MY_EMAIL}&subject=${q(subject)}&body=${q(body)}`, true],
    ["Default mail app", `mailto:${MY_EMAIL}?subject=${q(subject)}&body=${q(body)}`, false]
  ];
}
const mailPop = document.createElement("div");
mailPop.className = "mail-pop";
mailPop.setAttribute("role", "menu");
mailPop.hidden = true;
document.body.appendChild(mailPop);

function openMailPop(anchor) {
  mailPop.innerHTML = '<p>Send me an email with</p>';
  mailTargets("Hello from your portfolio", "Hi Precious,\n\n").forEach(([label, url, blank]) => {
    const a = document.createElement("a");
    a.href = url; a.textContent = label; a.setAttribute("role", "menuitem");
    if (blank) { a.target = "_blank"; a.rel = "noopener"; }
    a.addEventListener("click", closeMailPop);
    mailPop.appendChild(a);
  });
  const copy = document.createElement("button");
  copy.type = "button"; copy.textContent = "Copy address";
  copy.addEventListener("click", () => {
    (navigator.clipboard ? navigator.clipboard.writeText(MY_EMAIL) : Promise.reject()).then(
      () => { copy.textContent = "Copied ✓"; setTimeout(closeMailPop, 900); },
      () => { copy.textContent = MY_EMAIL; }
    );
  });
  mailPop.appendChild(copy);
  mailPop.hidden = false;
  const r = anchor.getBoundingClientRect();
  mailPop.style.top = Math.min(r.bottom + 8, innerHeight - mailPop.offsetHeight - 12) + "px";
  mailPop.style.left = Math.max(12, Math.min(r.left, innerWidth - mailPop.offsetWidth - 12)) + "px";
  mailPop.dataset.for = anchor.textContent;
}
function closeMailPop() { mailPop.hidden = true; }

document.querySelectorAll(".email-link").forEach(a => {
  a.addEventListener("click", e => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;   // phones: native mailto opens the mail app
    e.preventDefault();
    if (!mailPop.hidden && mailPop.dataset.for === a.textContent) return closeMailPop();
    openMailPop(a);
  });
});
document.addEventListener("click", e => { if (!e.target.closest(".email-link") && !e.target.closest(".mail-pop")) closeMailPop(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeMailPop(); });
window.addEventListener("scroll", closeMailPop, { passive: true });

// ============ Contact form: posts to /api/contact (a Vercel function that emails you) ============
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
const form = document.getElementById("contactForm");
const msg = document.getElementById("formMsg");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const website = document.getElementById("website").value;           // hidden honeypot field
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = "Please fill in all fields with a valid email address.";
    msg.className = "form-msg error";
    return;
  }
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  msg.textContent = "Sending…";
  msg.className = "form-msg";
  const subject = "Portfolio enquiry from " + name;
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message, website })
    });
    let data = {};
    try { data = await res.json(); } catch (err) { throw new Error("No JSON from /api/contact (HTTP " + res.status + ")"); }
    if (!res.ok || !data.success) throw new Error(data.message || "Request failed (HTTP " + res.status + ")");
    msg.textContent = "Thanks, " + name.split(" ")[0] + "! Your message has been sent.";
    msg.className = "form-msg ok";
    form.reset();
  } catch (err) {
    console.error("[Contact form]", err);
    const body = message + "\n\nFrom: " + name + " (" + email + ")";
    const links = mailTargets(subject, body).map(([label, url, blank]) =>
      `<a href="${url}"${blank ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`).join(" · ");
    msg.innerHTML = "Sorry, your message could not be sent. You can send it from your own email instead (it's already filled in): " + links +
      (isLocal ? "<br><small>(Debug, localhost only: " + String(err.message || err).replace(/</g, "&lt;") +
        ". The /api/contact function only runs on Vercel, or locally with <code>npx vercel dev</code>.)</small>" : "");
    msg.className = "form-msg error";
  } finally {
    btn.disabled = false;
  }
});

document.getElementById("year").textContent = new Date().getFullYear();