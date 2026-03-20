const defaultFilters = {
  brightness: { value: 100, unit: "%", min: 0, max: 200 },
  contrast: { value: 100, unit: "%", min: 0, max: 200 },
  saturate: { value: 100, unit: "%", min: 0, max: 200 },
  blur: { value: 0, unit: "px", min: 0, max: 10 },
  grayscale: { value: 0, unit: "%", min: 0, max: 100 },
  sepia: { value: 0, unit: "%", min: 0, max: 100 },
  "hue-rotate": { value: 0, unit: "deg", min: -180, max: 180 },
  opacity: { value: 100, unit: "%", min: 0, max: 100 },
  invert: { value: 0, unit: "%", min: 0, max: 100 }
};

let filters = cloneFilters();

const filterSection = document.querySelector(".filters");
const imgCanvas = document.getElementById("img-canvas");
const ctx = imgCanvas.getContext("2d");
const imgFile = document.getElementById("img-file");
const downloadBtn = document.getElementById("download");
const resetBtn = document.getElementById("reset");
const presetsContainer = document.querySelector(".Presets");
const zoomSlider = document.getElementById("zoom-range");
const zoomValue = document.querySelector("[data-zoom-value]");
const zoomInBtn = document.getElementById("zoom-in");
const zoomOutBtn = document.getElementById("zoom-out");
const canvasWrapper = document.getElementById("canvas-wrapper");

let image = null;
let currentZoom = 1;
let objectUrl = null;

const presets = {
  normal: {
    brightness: 100,
    contrast: 100,
    saturate: 100,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    "hue-rotate": 0,
    opacity: 100,
    invert: 0
  },
  cinematic: {
    brightness: 95,
    contrast: 140,
    saturate: 110,
    blur: 0,
    grayscale: 10,
    sepia: 15,
    "hue-rotate": -10,
    opacity: 100,
    invert: 0
  },
  vintage: {
    brightness: 105,
    contrast: 90,
    saturate: 70,
    blur: 0,
    grayscale: 20,
    sepia: 60,
    "hue-rotate": 10,
    opacity: 100,
    invert: 0
  },
  sunset: {
    brightness: 115,
    contrast: 105,
    saturate: 140,
    blur: 0,
    grayscale: 0,
    sepia: 35,
    "hue-rotate": 15,
    opacity: 100,
    invert: 0
  },
  cool: {
    brightness: 100,
    contrast: 110,
    saturate: 120,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    "hue-rotate": 180,
    opacity: 100,
    invert: 0
  },
  warm: {
    brightness: 110,
    contrast: 105,
    saturate: 130,
    blur: 0,
    grayscale: 0,
    sepia: 30,
    "hue-rotate": 20,
    opacity: 100,
    invert: 0
  },
  blackwhite: {
    brightness: 100,
    contrast: 120,
    saturate: 0,
    blur: 0,
    grayscale: 100,
    sepia: 0,
    "hue-rotate": 0,
    opacity: 100,
    invert: 0
  },
  dramatic: {
    brightness: 110,
    contrast: 160,
    saturate: 120,
    blur: 0,
    grayscale: 10,
    sepia: 0,
    "hue-rotate": 0,
    opacity: 100,
    invert: 0
  }
};

function cloneFilters() {
  return JSON.parse(JSON.stringify(defaultFilters));
}

function toLabel(key) {
  const cleaned = key.replace(/-/g, " ");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function createFilterElement(name, value, unit, min, max) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("filter");

  const head = document.createElement("div");
  head.classList.add("filter-head");

  const label = document.createElement("p");
  label.innerText = toLabel(name);

  const valueBadge = document.createElement("span");
  valueBadge.classList.add("filter-value");
  valueBadge.innerText = `${value}${unit}`;

  head.append(label, valueBadge);

  const input = document.createElement("input");
  input.type = "range";
  input.min = min;
  input.max = max;
  input.value = value;
  input.classList.add("range");
  input.id = name;

  input.addEventListener("input", () => {
    filters[name].value = Number(input.value);
    valueBadge.innerText = `${input.value}${unit}`;
    applyFilter();
  });

  wrapper.append(head, input);
  return wrapper;
}

function renderFilters() {
  filterSection.innerHTML = "";
  Object.keys(filters).forEach((key) => {
    const f = filters[key];
    const el = createFilterElement(key, f.value, f.unit, f.min, f.max);
    filterSection.append(el);
  });
}

renderFilters();

imgFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
  }

  objectUrl = URL.createObjectURL(file);
  const img = new Image();
  img.src = objectUrl;

  img.onload = () => {
    image = img;
    imgCanvas.width = image.width;
    imgCanvas.height = image.height;
    filters = cloneFilters();
    syncSliders();
    clearActivePresets();
    setZoom(1);
    applyFilter();
  };
});

function applyFilter() {
  if (!image) return;

  const filterString = Object.keys(filters)
    .map((key) => `${key}(${filters[key].value}${filters[key].unit})`)
    .join(" ");

  ctx.clearRect(0, 0, imgCanvas.width, imgCanvas.height);
  ctx.filter = filterString;
  ctx.drawImage(image, 0, 0);
}

function syncSliders() {
  Object.keys(filters).forEach((key) => {
    const slider = document.getElementById(key);
    const badge = slider?.previousElementSibling?.querySelector(".filter-value");
    if (slider) {
      slider.value = filters[key].value;
    }
    if (badge) {
      badge.innerText = `${filters[key].value}${filters[key].unit}`;
    }
  });
}

resetBtn.addEventListener("click", () => {
  filters = cloneFilters();
  syncSliders();
  clearActivePresets();
  setZoom(1);
  applyFilter();
});

downloadBtn.addEventListener("click", () => {
  if (!image) return;
  const link = document.createElement("a");
  link.download = "edited-image.png";
  link.href = imgCanvas.toDataURL("image/png");
  link.click();
});

function clearActivePresets() {
  document.querySelectorAll(".presetBtn").forEach((b) => b.classList.remove("active"));
}

function setZoom(value) {
  const clamped = Math.min(3, Math.max(0.25, value));
  currentZoom = clamped;
  imgCanvas.style.transform = `scale(${clamped})`;
  imgCanvas.style.transformOrigin = "center center";
  if (zoomSlider) {
    zoomSlider.value = Math.round(clamped * 100);
  }
  if (zoomValue) {
    zoomValue.textContent = `${Math.round(clamped * 100)}%`;
  }
}

if (zoomSlider) {
  zoomSlider.addEventListener("input", (e) => setZoom(Number(e.target.value) / 100));
}

if (zoomInBtn) {
  zoomInBtn.addEventListener("click", () => setZoom(currentZoom + 0.1));
}

if (zoomOutBtn) {
  zoomOutBtn.addEventListener("click", () => setZoom(currentZoom - 0.1));
}

function applyPresetButtons() {
  Object.keys(presets).forEach((key) => {
    const btn = document.createElement("button");
    btn.classList.add("presetBtn");
    btn.innerHTML = `<span class="preset-dot"></span>${toLabel(key)}`;

    presetsContainer.append(btn);

    btn.addEventListener("click", () => {
      clearActivePresets();
      btn.classList.add("active");

      const preset = presets[key];
      Object.keys(preset).forEach((filterName) => {
        filters[filterName].value = preset[filterName];
      });

      syncSliders();
      applyFilter();
    });
  });
}

applyPresetButtons();
setZoom(1);
