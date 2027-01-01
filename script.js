document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.focus();
      }
    });
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const sections = [...document.querySelectorAll("main section[id]")];
  const links = [...document.querySelectorAll(".nav-links a")];
  const updateNav = () => {
    const position = window.scrollY + 120;
    let currentId = "hero";
    sections.forEach((section) => {
      if (position >= section.offsetTop && position < section.offsetTop + section.offsetHeight) {
        if (section.id === "achievements" || section.id === "opensource") return;
        currentId = section.id;
      }
    });
    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  };
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  const endpoint = "https://script.google.com/macros/s/AKfycbxiX86w5Py9WOR77u-UB-K3lano8u1EYIMd-e32KombUDxHwuMvgwZgLECMDVa2PzO8/exec"; // Google Apps Script web app URL ending in /exec
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const submit = form.querySelector("button");
  const show = (message, ok = false) => {
    status.textContent = message;
    status.style.display = "block";
    status.style.color = ok ? "#047857" : "#9a3412";
  };
  if (!endpoint) {
    submit.hidden = true;
    show("Online enquiries are not connected yet. Please use the email link below.");
  }
  let requestId;
  form.addEventListener("input", () => { requestId = null; });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!endpoint || submit.disabled) return;
    const data = new URLSearchParams(new FormData(form));
    requestId ||= crypto.randomUUID();
    data.set("requestId", requestId);
    const controls = Array.from(form.elements);
    controls.forEach(control => control.disabled = true);
    show("Sending…");
    try {
      const response = await fetch(endpoint, {method:"POST", body:data, credentials:"omit", signal:AbortSignal.timeout(30000)});
      if (!response.ok || (await response.json()).ok !== true) throw new Error();
      show("Thanks! Your enquiry has been received.", true);
      form.reset();
      requestId = null;
    } catch {
      show("We couldn’t confirm receipt. Wait a minute and retry, or email Vijaykumar directly.");
    } finally {
      controls.forEach(control => control.disabled = false);
    }
  });

});

const projectFilters = document.querySelector(".work-filter");
if (projectFilters) {
  const cards = document.querySelectorAll(".work-grid .work");
  const filters = projectFilters.querySelectorAll("button");
  projectFilters.hidden = false;
  filters.forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      document.querySelector(".video-control").hidden = !["0","1"].includes(category);
      filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      cards.forEach(card => {
        card.hidden = category !== "0" && card.dataset.kind !== category;
      });
    });
  });
}

const gideonPreview = document.querySelector("#gideon");
if (gideonPreview) {
  const videos = gideonPreview.querySelectorAll("video");
  const button = document.querySelector(".video-control");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = !motion.matches;
  let visible = false;
  function syncVideos() {
    button.textContent = enabled ? "Pause video previews" : "Play video previews";
    videos.forEach(video => {
      video.muted = true;
      if (visible && enabled) video.play().catch(() => {});
      else video.pause();
    });
  }
  button.hidden = false;
  button.addEventListener("click", () => { enabled = !enabled; syncVideos(); });
  motion.addEventListener("change", () => { enabled = !motion.matches; syncVideos(); });
  syncVideos();
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVideos();
  });
  visibility.observe(gideonPreview);
}
document.getElementById("footerYear").textContent = new Date().getFullYear();
