import { buildDeck, createHtmlExport } from "./generator.mjs";

const els = {
  title: document.querySelector("#titleInput"),
  subtitle: document.querySelector("#subtitleInput"),
  dataEditor: document.querySelector("#dataEditor"),
  jsonStatus: document.querySelector("#jsonStatus"),
  applyJson: document.querySelector("#applyJson"),
  loadSample: document.querySelector("#loadSample"),
  downloadPack: document.querySelector("#downloadPack"),
  activeSlide: document.querySelector("#activeSlide"),
  thumbStrip: document.querySelector("#thumbStrip"),
  slideCount: document.querySelector("#slideCount"),
  prevSlide: document.querySelector("#prevSlide"),
  nextSlide: document.querySelector("#nextSlide"),
  claimScore: document.querySelector("#claimScore"),
  warningCount: document.querySelector("#warningCount"),
  assetOutput: document.querySelector("#assetOutput"),
  warningList: document.querySelector("#warningList"),
  copyCaption: document.querySelector("#copyCaption"),
  tabs: Array.from(document.querySelectorAll(".tab"))
};

let sample = null;
let state = null;
let deck = null;
let activeIndex = 0;
let activeTab = "caption";
let autoplay = null;

async function boot() {
  sample = await fetch("./examples.json").then((response) => response.json());
  state = structuredClone(sample);
  syncEditor();
  render();
  bind();
  startAutoplay();
}

function bind() {
  els.applyJson.addEventListener("click", applyJson);
  els.loadSample.addEventListener("click", () => {
    state = structuredClone(sample);
    activeIndex = 0;
    syncEditor();
    render();
  });
  els.title.addEventListener("input", () => {
    state.title = els.title.value;
    render();
  });
  els.subtitle.addEventListener("input", () => {
    state.subtitle = els.subtitle.value;
    render();
  });
  els.prevSlide.addEventListener("click", () => setSlide(activeIndex - 1));
  els.nextSlide.addEventListener("click", () => setSlide(activeIndex + 1));
  els.downloadPack.addEventListener("click", downloadPack);
  els.copyCaption.addEventListener("click", copyActiveAsset);
  els.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTab = tab.dataset.tab;
      renderOutputs();
    });
  });
}

function syncEditor() {
  els.title.value = state.title || "";
  els.subtitle.value = state.subtitle || "";
  els.dataEditor.value = JSON.stringify(state.projects || [], null, 2);
  setStatus("Ready");
}

function applyJson() {
  try {
    const projects = JSON.parse(els.dataEditor.value);
    if (!Array.isArray(projects)) {
      throw new Error("Projects JSON must be an array.");
    }
    state.projects = projects;
    activeIndex = 0;
    setStatus(`${projects.length} projects loaded`);
    render();
  } catch (error) {
    setStatus(error.message, true);
  }
}

function render() {
  deck = buildDeck(state);
  activeIndex = wrapIndex(activeIndex, deck.slides.length);
  els.slideCount.textContent = `${deck.slides.length} slides`;
  renderSlide();
  renderThumbs();
  renderOutputs();
}

function renderSlide() {
  const slide = deck.slides[activeIndex];
  els.activeSlide.innerHTML = `
    <div class="slide-content">
      <span class="slide-kicker">${escapeHtml(slide.kicker)}</span>
      <h3>${escapeHtml(slide.title)}</h3>
      <p class="slide-body">${escapeHtml(slide.body)}</p>
      <div class="signal-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    </div>
    <p class="slide-footer">${escapeHtml(slide.footer)}</p>
  `;
}

function renderThumbs() {
  els.thumbStrip.innerHTML = "";
  deck.slides.forEach((slide, index) => {
    const button = document.createElement("button");
    button.className = `thumb${index === activeIndex ? " active" : ""}`;
    button.type = "button";
    button.textContent = index === 0 ? "Cover" : index === deck.slides.length - 1 ? "End" : String(index);
    button.title = slide.title;
    button.addEventListener("click", () => setSlide(index));
    els.thumbStrip.append(button);
  });
}

function renderOutputs() {
  els.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === activeTab);
  });

  const readyClaims = deck.projects.length - new Set(deck.warnings.map((warning) => warning.project)).size;
  els.claimScore.textContent = Math.max(0, readyClaims);
  els.warningCount.textContent = deck.warnings.length;

  const output = {
    caption: deck.caption,
    script: deck.shortsScript,
    checklist: deck.checklist.map((item) => `- ${item}`).join("\n")
  }[activeTab];

  els.assetOutput.textContent = output;
  els.warningList.innerHTML = deck.warnings.length
    ? deck.warnings
        .map((warning) => `<div class="warning-item"><strong>${escapeHtml(warning.project)}</strong>: ${escapeHtml(warning.message)}</div>`)
        .join("")
    : `<div class="warning-item">No claim warnings.</div>`;
}

function setSlide(index) {
  activeIndex = wrapIndex(index, deck.slides.length);
  renderSlide();
  renderThumbs();
  startAutoplay();
}

function startAutoplay() {
  window.clearInterval(autoplay);
  autoplay = window.setInterval(() => {
    activeIndex = wrapIndex(activeIndex + 1, deck.slides.length);
    renderSlide();
    renderThumbs();
  }, 4800);
}

function downloadPack() {
  const payload = {
    deck,
    projects: state.projects,
    exportedAt: new Date().toISOString()
  };
  download("reporeel-studio-pack.json", JSON.stringify(payload, null, 2), "application/json");
  download("reporeel-studio-slides.html", createHtmlExport(deck), "text/html");
}

async function copyActiveAsset() {
  await navigator.clipboard.writeText(els.assetOutput.textContent);
  els.copyCaption.textContent = "Copied";
  window.setTimeout(() => {
    els.copyCaption.textContent = "Copy";
  }, 1200);
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function setStatus(message, isError = false) {
  els.jsonStatus.textContent = message;
  els.jsonStatus.classList.toggle("error", isError);
}

function wrapIndex(index, length) {
  if (!length) return 0;
  return (index + length) % length;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

boot();
