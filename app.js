// Pura Perla – Clean Skin Ritual Advisor
// Plain HTML, CSS and JavaScript only (no innerHTML, no saved user data).

const DISCLAIMER_TEXT =
  "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";

const FLAG_LABELS_MK = {
  oily: "масна кожа",
  dry: "сува кожа",
  tight: "чувство на затегнатост",
  sensitive: "чувствителна кожа",
  pores: "проширени пори",
  peeling: "сувост и лупење",
  spots: "дамки",
  blackheads: "затнати пори и црнки",
  acneRed: "црвени акни",
  acneWhiteOrNone: "бели или без акни",
  anyAcne: "акни",
  under14: "возраст под 14 години",
  over20: "возраст 20+ години",
  shortRoutine: "кратка рутина (2–3 мин.)",
  longRoutine: "подолга рутина (10+ мин.)",
};

const app = document.getElementById("app");
const brandLink = document.getElementById("brandLink");
const navHome = document.getElementById("navHome");
const navAdvisor = document.getElementById("navAdvisor");
const navTracker = document.getElementById("navTracker");
const navCatalogue = document.getElementById("navCatalogue");
const navAbout = document.getElementById("navAbout");

const NAV_BUTTONS = [
  navHome,
  navAdvisor,
  navTracker,
  navCatalogue,
  navAbout,
];

const STORAGE_KEYS = {
  routineSteps: "puraPerlaRoutineSteps",
  trackerDays: "puraPerlaTrackerDays",
  skinNotes: "puraPerlaSkinNotes",
};

// Quiz state (kept only in memory on this page)
let currentStep = 0;
let answers = {};
let lastProgressPercent = 0;
let lastRecommendedRoutine = null;

// Safely read JSON data from localStorage with a fallback value.
function loadLocalData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

// Safely save JSON data to localStorage without throwing on storage errors.
function saveLocalData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// Return today's local date key formatted as YYYY-MM-DD.
function getTodayKey(dateObj = new Date()) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Create a DOM element with an optional class name and safe textContent.
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

// Clear the main app container before rendering a new screen.
function clearApp() {
  while (app.firstChild) {
    app.removeChild(app.firstChild);
  }
}

// Highlight the active navigation button.
function setActiveNav(activeBtn) {
  NAV_BUTTONS.forEach((btn) => {
    btn.classList.toggle("is-active", btn === activeBtn);
  });
}

// Reset all quiz answers and step progress.
function resetQuiz() {
  currentStep = 0;
  answers = {};
  lastProgressPercent = 0;
}

// Build a warm, respectful Macedonian greeting using gender and age if provided.
function getPersonalizedGreeting(userAnswers) {
  const base = "Добредојдовте во вашиот личен ритуал за нега.";
  if (!userAnswers) {
    return base;
  }

  let genderNote = "";
  if (userAnswers.gender === "female") {
    genderNote = " Подготвен со внимание за вас.";
  } else if (userAnswers.gender === "male") {
    genderNote = " Прилагоден на вашата секојдневна нега.";
  }

  let ageNote = "";
  if (userAnswers.age) {
    const ageQuestion = QUESTIONS.find((q) => q.id === "age");
    const ageOption = ageQuestion
      ? ageQuestion.options.find((opt) => opt.value === userAnswers.age)
      : null;
    if (ageOption) {
      ageNote = ` (Возраст: ${ageOption.label.replace(/\.$/, "")})`;
    }
  }

  return `${base}${genderNote}${ageNote}`;
}

// Render the welcome (home) screen.
function start() {
  clearApp();
  setActiveNav(navHome);

  const hero = createEl("section", "hero-card");
  const layout = createEl("div", "hero-layout");
  const content = createEl("div", "hero-content");

  const title = createEl(
    "h1",
    "hero-title",
    "Откријте ја вашата совршена skincare рутина"
  );
  const intro = createEl(
    "p",
    "hero-text",
    "Одговорете на прашалникот на Pura Perla и добијте персонализиран ритуал со вистински природни производи од puraperla.mk."
  );

  const actions = createEl("div", "hero-actions");
  const startBtn = createEl("button", "btn btn-primary", "Започни");
  startBtn.type = "button";
  startBtn.addEventListener("click", startQuiz);

  const aboutBtn = createEl("button", "btn btn-secondary", "За брендот");
  aboutBtn.type = "button";
  aboutBtn.addEventListener("click", showAbout);

  actions.appendChild(startBtn);
  actions.appendChild(aboutBtn);

  content.appendChild(title);
  content.appendChild(intro);
  content.appendChild(actions);
  layout.appendChild(content);

  const featuredProduct = PRODUCTS.find((item) => item.image);
  if (featuredProduct) {
    const media = createEl("div", "hero-media");
    const img = createEl("img", "hero-image");
    img.src = featuredProduct.image;
    img.alt = `${featuredProduct.name} – Pura Perla`;
    media.appendChild(img);
    layout.appendChild(media);
  }

  const highlights = createEl("div", "hero-highlights");
  const items = [
    {
      title: "16 кратки прашања",
      desc: "Прашалникот на Pura Perla, едно прашање на екран.",
    },
    {
      title: "Чиста формула",
      desc: "Предлози од вистински природни производи од puraperla.mk.",
    },
    {
      title: "Приватно и брзо",
      desc: "Одговорите не се зачувуваат и не се испраќаат никаде.",
    },
  ];

  items.forEach((item) => {
    const box = createEl("div", "highlight-item");
    box.appendChild(createEl("h2", "highlight-title", item.title));
    box.appendChild(createEl("p", "highlight-desc", item.desc));
    highlights.appendChild(box);
  });

  hero.appendChild(layout);
  hero.appendChild(highlights);

  app.appendChild(hero);
}

// Start the questionnaire from the first question.
function startQuiz() {
  resetQuiz();
  showQuestion(currentStep);
}

// Return to the questionnaire from results while preserving all existing answers.
function editAnswers() {
  const resumeIndex =
    currentStep >= 0 && currentStep < QUESTIONS.length ? currentStep : 0;
  showQuestion(resumeIndex);
}

// Check if the current question has at least one selected answer.
function hasAnswer(question) {
  const value = answers[question.id];
  if (question.multiple) {
    return Array.isArray(value) && value.length > 0;
  }
  return value !== undefined && value !== "";
}

// Render one question screen from QUESTIONS by index.
function showQuestion(index) {
  currentStep = index;
  const question = QUESTIONS[index];
  const total = QUESTIONS.length;

  clearApp();
  setActiveNav(navAdvisor);

  const card = createEl("section", "quiz-card");

  const newPercent = Math.round(((index + 1) / total) * 100);
  const progressRow = createEl("div", "progress-row");
  const progressLeft = createEl("div", "progress-left");
  progressLeft.appendChild(
    createEl("p", "progress-text", `Прашање ${index + 1} од ${total}`)
  );
  progressLeft.appendChild(
    createEl("span", "progress-percent", `${newPercent}%`)
  );
  progressRow.appendChild(progressLeft);
  progressRow.appendChild(createEl("span", "group-label", question.group));

  const track = createEl("div", "progress-track");
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");
  track.setAttribute("aria-valuenow", String(newPercent));
  track.setAttribute("aria-label", "Напредок во прашалникот");

  const fill = createEl("div", "progress-fill");
  fill.style.width = `${lastProgressPercent}%`;
  track.appendChild(fill);

  requestAnimationFrame(() => {
    fill.style.width = `${newPercent}%`;
    lastProgressPercent = newPercent;
  });

  const title = createEl("h1", "question-title", question.text);
  const hint = createEl(
    "p",
    "question-hint",
    question.multiple
      ? "Можете да изберете повеќе одговори, па кликнете „Продолжи“."
      : "Изберете еден одговор."
  );

  const optionsList = createEl("div", "options-list");
  const validationMsg = createEl("p", "validation-msg");
  validationMsg.setAttribute("role", "alert");
  validationMsg.hidden = true;

  question.options.forEach((option) => {
    const btn = createEl("button", "option-btn", option.label);
    btn.type = "button";

    const currentValue = answers[question.id];
    const isSelected = question.multiple
      ? Array.isArray(currentValue) && currentValue.includes(option.value)
      : currentValue === option.value;

    btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    if (isSelected) {
      btn.classList.add("is-selected");
    }

    btn.addEventListener("click", () => {
      handleOptionClick(question, option.value, btn, validationMsg);
    });

    optionsList.appendChild(btn);
  });

  const actions = createEl("div", "quiz-actions");
  const backBtn = createEl("button", "btn btn-secondary", "Назад");
  backBtn.type = "button";
  backBtn.addEventListener("click", goBack);
  actions.appendChild(backBtn);

  const nextBtn = createEl("button", "btn btn-primary", "Продолжи");
  nextBtn.type = "button";
  nextBtn.addEventListener("click", () => {
    goNext(question, validationMsg);
  });
  actions.appendChild(nextBtn);

  card.appendChild(progressRow);
  card.appendChild(track);
  if (answers.gender || answers.age) {
    card.appendChild(
      createEl("p", "quiz-greeting", getPersonalizedGreeting(answers))
    );
  }
  card.appendChild(title);
  card.appendChild(hint);
  card.appendChild(optionsList);
  card.appendChild(validationMsg);
  card.appendChild(actions);

  app.appendChild(card);
}

// Handle clicking an answer option for single or multiple choice questions.
function handleOptionClick(question, value, btn, validationMsg) {
  validationMsg.hidden = true;

  if (question.multiple) {
    const current = Array.isArray(answers[question.id])
      ? answers[question.id]
      : [];
    if (current.includes(value)) {
      answers[question.id] = current.filter((item) => item !== value);
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    } else {
      answers[question.id] = [...current, value];
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
    }
    return;
  }

  answers[question.id] = value;

  // Client rule: normal skin stops the questions early and gets the Basic routine.
  if (question.id === "skinType" && value === "normal") {
    showResult(answers);
    return;
  }

  if (currentStep < QUESTIONS.length - 1) {
    showQuestion(currentStep + 1);
  } else {
    showResult(answers);
  }
}

// Move to the previous question or back to the welcome screen.
function goBack() {
  if (currentStep > 0) {
    showQuestion(currentStep - 1);
  } else {
    start();
  }
}

// Validate and move to the next question or result screen.
function goNext(question, validationMsg) {
  if (!hasAnswer(question)) {
    validationMsg.textContent = "Ве молиме изберете одговор за да продолжите.";
    validationMsg.hidden = false;
    return;
  }

  if (question.id === "skinType" && answers.skinType === "normal") {
    showResult(answers);
    return;
  }

  if (currentStep < QUESTIONS.length - 1) {
    showQuestion(currentStep + 1);
  } else {
    showResult(answers);
  }
}

// Convert user answers into true/false flags matching FLAGS in rules.js.
function getFlags(userAnswers) {
  const problems = Array.isArray(userAnswers.problems)
    ? userAnswers.problems
    : [];

  return {
    oily: userAnswers.skinType === "oily",
    dry: userAnswers.skinType === "dry",
    tight:
      userAnswers.afterWash === "tight" ||
      userAnswers.afterWash === "partly-tight",
    sensitive:
      userAnswers.sensitivity === "often" || userAnswers.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots:
      problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads:
      userAnswers.blackheads !== undefined && userAnswers.blackheads !== "no",
    acneRed: userAnswers.acne === "red",
    acneWhiteOrNone:
      userAnswers.acne === "white" || userAnswers.acne === "none",
    anyAcne:
      problems.includes("acne") ||
      (userAnswers.acne !== undefined && userAnswers.acne !== "none"),
    under14: userAnswers.age === "under-14",
    over20:
      userAnswers.age !== undefined &&
      userAnswers.age !== "under-14" &&
      userAnswers.age !== "14-20",
    shortRoutine: userAnswers.routineTime === "2-3-min",
    longRoutine: userAnswers.routineTime === "10-min",
  };
}

// Find the matching routine set from rules.js and map product IDs to PRODUCTS.
function getRoutine(userAnswers) {
  let chosenSet = BASIC_ROUTINE;

  if (userAnswers.skinType !== "normal") {
    const flags = getFlags(userAnswers);
    const matched = ROUTINE_SETS.find((set) => {
      const needsMet = set.needs.every((flag) => flags[flag] === true);
      const hasForbidden = set.mustNot.some((flag) => flags[flag] === true);
      return needsMet && !hasForbidden;
    });

    if (matched) {
      chosenSet = matched;
    }
  }

  const products = chosenSet.products
    .map((id) => PRODUCTS.find((product) => product.id === id))
    .filter((product) => product !== undefined);

  return {
    id: chosenSet.id,
    products,
    missing: chosenSet.missing ? chosenSet.missing : [],
  };
}

// Build a single product card element using real data from PRODUCTS.
function createProductCard(product) {
  const card = createEl("article", "product-card");

  const imgWrap = createEl("div", "product-image-wrap");
  const img = createEl("img", "product-image");
  img.src = product.image;
  img.alt = product.name;
  img.loading = "lazy";
  imgWrap.appendChild(img);

  const body = createEl("div", "product-body");

  const meta = createEl("div", "product-meta");
  meta.appendChild(createEl("span", "collection-pill", product.collection));
  const stockBadge = createEl(
    "span",
    product.inStock ? "stock-pill in-stock" : "stock-pill out-of-stock",
    product.inStock ? "На залиха" : "Моментално нема на залиха"
  );
  meta.appendChild(stockBadge);

  const name = createEl("h2", "product-name", product.name);
  body.appendChild(meta);
  body.appendChild(name);

  if (product.size) {
    body.appendChild(createEl("p", "product-size", product.size));
  }

  if (product.description) {
    body.appendChild(createEl("p", "product-desc", product.description));
  }

  const footer = createEl("div", "product-footer");
  const detailsBtn = createEl(
    "button",
    "btn btn-secondary btn-small",
    "Повеќе детали"
  );
  detailsBtn.type = "button";
  detailsBtn.setAttribute(
    "aria-label",
    `Повеќе детали за ${product.name}`
  );
  detailsBtn.addEventListener("click", () => {
    openProductModal(product, detailsBtn);
  });

  const link = createEl("a", "btn btn-secondary btn-small", "Види на puraperla.mk");
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `Види го ${product.name} на puraperla.mk`);

  footer.appendChild(detailsBtn);
  footer.appendChild(link);
  body.appendChild(footer);

  card.appendChild(imgWrap);
  card.appendChild(body);
  return card;
}

// Open an accessible quick-view modal with full real product details from PRODUCTS.
function openProductModal(product, triggerBtn) {
  const overlay = createEl("div", "modal-overlay");
  const dialog = createEl("div", "modal-dialog");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "modalProductTitle");

  const topBar = createEl("div", "modal-topbar");
  if (product.collection) {
    topBar.appendChild(createEl("span", "collection-pill", product.collection));
  }
  const closeBtn = createEl("button", "modal-close", "Затвори ✕");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Затвори детали за производот");
  topBar.appendChild(closeBtn);
  dialog.appendChild(topBar);

  if (product.image) {
    const imgWrap = createEl("div", "modal-image-wrap");
    const img = createEl("img", "modal-image");
    img.src = product.image;
    img.alt = product.name;
    imgWrap.appendChild(img);
    dialog.appendChild(imgWrap);
  }

  const title = createEl("h2", "modal-title", product.name);
  title.id = "modalProductTitle";
  dialog.appendChild(title);

  const metaRow = createEl("div", "modal-meta");
  if (product.size) {
    metaRow.appendChild(createEl("span", "modal-size", product.size));
  }
  if (typeof product.inStock === "boolean") {
    metaRow.appendChild(
      createEl(
        "span",
        product.inStock ? "stock-pill in-stock" : "stock-pill out-of-stock",
        product.inStock ? "На залиха" : "Моментално нема на залиха"
      )
    );
  }
  if (metaRow.childNodes.length > 0) {
    dialog.appendChild(metaRow);
  }

  if (product.description) {
    dialog.appendChild(createEl("p", "modal-desc", product.description));
  }

  if (product.url) {
    const link = createEl("a", "btn btn-primary modal-link", "Види на puraperla.mk");
    link.href = product.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    dialog.appendChild(link);
  }

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  const focusable = Array.from(
    dialog.querySelectorAll(
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
  );
  if (focusable.length > 0) {
    focusable[0].focus();
  }

  const closeModal = () => {
    document.removeEventListener("keydown", onKeyDown);
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    if (triggerBtn && typeof triggerBtn.focus === "function") {
      triggerBtn.focus();
    }
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key === "Tab" && focusable.length > 0) {
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  closeBtn.addEventListener("click", closeModal);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeModal();
    }
  });
  document.addEventListener("keydown", onKeyDown);
}

// Format the recommended routine as plain Macedonian text for copying.
function formatRoutineText(routine) {
  const lines = ["МОЈОТ ЛИЧЕН РИТУАЛ", ""];

  routine.products.forEach((product, index) => {
    lines.push(`Производ ${index + 1}: ${product.name}`);
    if (product.collection) {
      lines.push(`Колекција: ${product.collection}`);
    }
    if (product.url) {
      lines.push(`Линк: ${product.url}`);
    }
    lines.push("");
  });

  lines.push("Pura Perla – Clean Skin Ritual Advisor");
  return lines.join("\n");
}

// Copy the formatted routine to clipboard, with a manual fallback if copying fails.
async function copyRoutine(routine, statusEl, manualWrap) {
  const text = formatRoutineText(routine);
  while (manualWrap.firstChild) {
    manualWrap.removeChild(manualWrap.firstChild);
  }
  manualWrap.hidden = true;

  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      copied = false;
    }
  }

  if (!copied) {
    try {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      copied = document.execCommand("copy");
      document.body.removeChild(temp);
    } catch (error) {
      copied = false;
    }
  }

  if (copied) {
    statusEl.className = "copy-status is-success";
    statusEl.textContent = "Рутината е успешно копирана!";
    statusEl.hidden = false;
    return;
  }

  statusEl.className = "copy-status is-error";
  statusEl.textContent =
    "Автоматското копирање не успеа. Означете го и копирајте го текстот подолу рачно.";
  statusEl.hidden = false;

  const box = createEl("textarea", "manual-copy-box");
  box.readOnly = true;
  box.rows = 6;
  box.value = text;
  box.setAttribute("aria-label", "Текст на препорачаната рутина");
  manualWrap.appendChild(box);
  manualWrap.hidden = false;
  box.select();
}

// Build a factual Macedonian explanation for why the routine was selected.
function getRoutineExplanation(routine, userAnswers) {
  if (!routine || routine.id === "basic") {
    if (userAnswers && userAnswers.skinType === "normal") {
      return "Според вашиот избор за нормален тип на кожа, прашалникот завршува рано и се препорачува основната рутина на Pura Perla (GLOWY SKIN SERUM и THE ULTIMATE HYALURONIC MOISTURIZER).";
    }
    return "Вашите одговори не се совпаѓаат со некој од 6-те специфични сетови во матрицата на Pura Perla, па затоа се препорачува основната рутина на брендот.";
  }

  const matchedSet = ROUTINE_SETS.find((set) => set.id === routine.id);
  if (!matchedSet) {
    return "Оваа рутина е избрана според вашите одговори и матрицата за одлучување на Pura Perla.";
  }

  const matchedReasons = matchedSet.needs
    .map((flag) => FLAG_LABELS_MK[flag])
    .filter((label) => label !== undefined);

  if (matchedReasons.length === 0) {
    return `Избрана е Рутина сет ${matchedSet.id} според вашите одговори.`;
  }

  return `Избрана е Рутина сет ${matchedSet.id} затоа што вашите одговори ги исполнуваат условите од матрицата: ${matchedReasons.join(", ")}.`;
}

// Group recommended products strictly by explicit morning/evening info in PRODUCTS.
function createRitualSections(products) {
  const wrapper = createEl("section", "ritual-section");
  wrapper.appendChild(
    createEl("h2", "ritual-heading", "Вашиот дневен skin ritual")
  );

  const morningProducts = [];
  const eveningProducts = [];
  const generalProducts = [];

  products.forEach((product) => {
    const desc = (product.description || "").toLowerCase();
    const hasMorning = desc.includes("наутро");
    const hasEvening = desc.includes("навечер");

    if (hasMorning && !hasEvening) {
      morningProducts.push(product);
    } else if (hasEvening && !hasMorning) {
      eveningProducts.push(product);
    } else {
      generalProducts.push(product);
    }
  });

  const groups = [];
  if (morningProducts.length > 0) {
    groups.push({ title: "Утринска нега", items: morningProducts });
  }
  if (eveningProducts.length > 0) {
    groups.push({ title: "Вечерна нега", items: eveningProducts });
  }
  if (generalProducts.length > 0) {
    groups.push({ title: "Препорачани производи", items: generalProducts });
  }

  let cardIndex = 0;
  groups.forEach((group) => {
    const groupBox = createEl("div", "ritual-group");
    groupBox.appendChild(createEl("h3", "ritual-subheading", group.title));

    const grid = createEl("div", "product-grid");
    group.items.forEach((product) => {
      const card = createProductCard(product);
      card.classList.add("reveal-card");
      card.style.animationDelay = `${cardIndex * 80}ms`;
      cardIndex += 1;
      grid.appendChild(card);
    });

    groupBox.appendChild(grid);
    wrapper.appendChild(groupBox);
  });

  return wrapper;
}

// Render the personalized result screen with routine cards and disclaimer.
function showResult(userAnswers) {
  clearApp();
  setActiveNav(navAdvisor);

  const routine = getRoutine(userAnswers);
  lastRecommendedRoutine = routine;
  const isBasic = routine.id === "basic";

  const header = createEl("section", "result-header reveal-header");
  const journeyNote =
    userAnswers.skinType === "normal"
      ? "Прашалникот заврши рано · Нормална кожа (3 од 16)"
      : "Завршено · 16 од 16 прашања";
  header.appendChild(createEl("p", "journey-complete", journeyNote));
  header.appendChild(
    createEl(
      "span",
      "result-badge",
      isBasic ? "Основна рутина" : `Рутина сет ${routine.id}`
    )
  );
  header.appendChild(
    createEl("h1", "result-title", "Твојот личен ритуал")
  );
  header.appendChild(
    createEl("p", "result-greeting", getPersonalizedGreeting(userAnswers))
  );
  header.appendChild(
    createEl(
      "p",
      "result-intro",
      userAnswers.skinType === "normal"
        ? "Бидејќи вашата кожа е нормална, ви ја препорачуваме основната рутина на Pura Perla за одржување свежина и хидратација."
        : isBasic
        ? "Врз основа на вашите одговори, ви ја препорачуваме основната рутина на Pura Perla — едноставен и нежен избор за секојдневна нега."
        : "Врз основа на вашите одговори, подготвивме предлог-рутина од производите на Pura Perla според правилата на брендот."
    )
  );

  app.appendChild(header);

  const whySection = createEl("section", "why-routine-box");
  whySection.appendChild(
    createEl("h2", "why-routine-title", "Зошто ја избравме оваа рутина?")
  );
  whySection.appendChild(
    createEl("p", "why-routine-text", getRoutineExplanation(routine, userAnswers))
  );
  app.appendChild(whySection);

  app.appendChild(createRitualSections(routine.products));

  if (routine.missing.length > 0) {
    const missingBox = createEl("div", "missing-note");
    missingBox.appendChild(
      createEl(
        "p",
        "missing-note-title",
        "Производи кои сè уште не се достапни на puraperla.mk:"
      )
    );
    const list = createEl("ul", "missing-list");
    routine.missing.forEach((item) => {
      list.appendChild(createEl("li", "", item));
    });
    missingBox.appendChild(list);
    app.appendChild(missingBox);
  }

  // Optional extra: skin-weather tip
  app.appendChild(createWeatherSection());

  // Mandatory disclaimer (exact text from SPEC.md)
  const disclaimer = createEl("p", "disclaimer-box", DISCLAIMER_TEXT);
  app.appendChild(disclaimer);

  const copyStatus = createEl("p", "copy-status");
  copyStatus.setAttribute("role", "status");
  copyStatus.setAttribute("aria-live", "polite");
  copyStatus.hidden = true;

  const manualWrap = createEl("div", "manual-copy-wrap");
  manualWrap.hidden = true;

  const actions = createEl("div", "result-actions");
  const copyBtn = createEl(
    "button",
    "btn btn-primary",
    "Копирај ја мојата рутина"
  );
  copyBtn.type = "button";
  copyBtn.addEventListener("click", () => {
    copyRoutine(routine, copyStatus, manualWrap);
  });

  const editBtn = createEl(
    "button",
    "btn btn-secondary",
    "Измени ги одговорите"
  );
  editBtn.type = "button";
  editBtn.addEventListener("click", editAnswers);

  const restartBtn = createEl("button", "btn btn-secondary", "Почни одново");
  restartBtn.type = "button";
  restartBtn.addEventListener("click", () => {
    resetQuiz();
    start();
  });
  const catalogueBtn = createEl(
    "button",
    "btn btn-secondary",
    "Види ги сите производи"
  );
  catalogueBtn.type = "button";
  catalogueBtn.addEventListener("click", showCatalogue);

  actions.appendChild(copyBtn);
  actions.appendChild(editBtn);
  actions.appendChild(restartBtn);
  actions.appendChild(catalogueBtn);
  app.appendChild(actions);
  app.appendChild(copyStatus);
  app.appendChild(manualWrap);
}

// Fetch live weather for a city using Open-Meteo APIs, with SAMPLE_WEATHER fallback.
async function getWeather(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city
  )}&count=1&language=mk`;
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) {
    throw new Error("Geocoding failed");
  }
  const geoData = await geoRes.json();
  if (!geoData.results || geoData.results.length === 0) {
    throw new Error("City not found");
  }

  const place = geoData.results[0];
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m&daily=uv_index_max&timezone=auto`;
  const weatherRes = await fetch(weatherUrl);
  if (!weatherRes.ok) {
    throw new Error("Weather forecast failed");
  }
  const weatherData = await weatherRes.json();

  return {
    city: place.name,
    temperature: weatherData.current.temperature_2m,
    humidity: weatherData.current.relative_humidity_2m,
    uvIndexMax:
      weatherData.daily && weatherData.daily.uv_index_max
        ? weatherData.daily.uv_index_max[0]
        : 0,
    isSample: false,
  };
}

// Return a general skincare tip based on temperature, humidity, and UV index.
function getSkinTip(weather) {
  const tips = [];

  if (weather.temperature <= 5) {
    tips.push("Времето е студено — нанесете побогата хидратација пред излегување.");
  } else if (weather.temperature >= 28) {
    tips.push("Времето е топло — избирајте лесни текстури и редовно освежувајте ја кожата.");
  }

  if (weather.humidity < 40) {
    tips.push("Воздухот е сув — обрнете дополнително внимание на хидратација.");
  } else if (weather.humidity > 75) {
    tips.push("Влажноста е висока — нежно чистење помага кожата да остане свежа.");
  }

  if (weather.uvIndexMax >= 6) {
    tips.push("UV индексот е висок — не заборавајте заштита од сонце.");
  }

  if (tips.length === 0) {
    tips.push("Времето е пријатно — продолжете со вашата редовна дневна нега.");
  }

  return tips.join(" ");
}

// Build the optional skin-weather tip card for the result screen.
function createWeatherSection() {
  const section = createEl("section", "weather-card");
  section.appendChild(createEl("h2", "weather-title", "Совет според времето"));
  section.appendChild(
    createEl(
      "p",
      "weather-subtitle",
      "Внесете град за општ совет за нега според денешните временски услови."
    )
  );

  const form = createEl("form", "weather-form");
  const input = createEl("input", "text-input");
  input.type = "text";
  input.value = "Скопје";
  input.placeholder = "Внесете град (пр. Скопје)";
  input.setAttribute("aria-label", "Град");

  const btn = createEl("button", "btn btn-primary btn-small", "Провери време");
  btn.type = "submit";

  form.appendChild(input);
  form.appendChild(btn);

  const output = createEl("div", "weather-output");
  output.hidden = true;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const city = input.value.trim() || "Скопје";
    output.hidden = false;
    while (output.firstChild) {
      output.removeChild(output.firstChild);
    }
    output.appendChild(createEl("p", "", "Се вчитува…"));

    let weather;
    try {
      weather = await getWeather(city);
    } catch (error) {
      weather = SAMPLE_WEATHER;
    }

    while (output.firstChild) {
      output.removeChild(output.firstChild);
    }
    output.appendChild(
      createEl(
        "p",
        "weather-stats",
        `${weather.city}: ${weather.temperature}°C · Влажност ${weather.humidity}% · UV ${weather.uvIndexMax}`
      )
    );
    output.appendChild(createEl("p", "weather-tip", getSkinTip(weather)));

    if (weather.isSample) {
      output.appendChild(
        createEl(
          "p",
          "weather-sample-note",
          "Се прикажуваат пример-податоци (немаше врска со временската услуга)."
        )
      );
    }
  });

  const credit = createEl(
    "p",
    "weather-credit",
    "Weather data by Open-Meteo.com"
  );

  section.appendChild(form);
  section.appendChild(output);
  section.appendChild(credit);
  return section;
}

// Return unique collection names from PRODUCTS.
function getCollections() {
  const seen = [];
  PRODUCTS.forEach((product) => {
    if (!seen.includes(product.collection)) {
      seen.push(product.collection);
    }
  });
  return seen;
}

// Filter PRODUCTS by search query, collection, and gender rules.
function filterProducts(query, collection, gender) {
  const normalized = query.trim().toLowerCase();

  return PRODUCTS.filter((product) => {
    const matchesSearch =
      normalized === "" || product.name.toLowerCase().includes(normalized);
    const matchesCollection =
      collection === "all" || product.collection === collection;
    const matchesGender =
      gender === "all" ||
      product.gender === "any" ||
      product.gender === gender;

    return matchesSearch && matchesCollection && matchesGender;
  });
}

// Render the optional product catalogue screen with search and filters.
function showCatalogue() {
  clearApp();
  setActiveNav(navCatalogue);

  const header = createEl("section", "catalogue-header");
  header.appendChild(createEl("h1", "section-title", "Производи од Pura Perla"));
  header.appendChild(
    createEl(
      "p",
      "section-text",
      "Пребарајте го целосниот каталог од puraperla.mk и филтрирајте по колекција или намена."
    )
  );
  app.appendChild(header);

  const filtersBar = createEl("div", "filters-bar");

  // Search input
  const searchGroup = createEl("div", "filter-group");
  const searchLabel = createEl("label", "filter-label", "Пребарување");
  searchLabel.htmlFor = "catalogueSearch";
  const searchInput = createEl("input", "text-input");
  searchInput.type = "search";
  searchInput.id = "catalogueSearch";
  searchInput.placeholder = "Внесете име на производ…";
  searchGroup.appendChild(searchLabel);
  searchGroup.appendChild(searchInput);

  // Collection filter
  const colGroup = createEl("div", "filter-group");
  const colLabel = createEl("label", "filter-label", "Колекција");
  colLabel.htmlFor = "catalogueCollection";
  const colSelect = createEl("select", "select-input");
  colSelect.id = "catalogueCollection";
  const allColOpt = createEl("option", "", "Сите колекции");
  allColOpt.value = "all";
  colSelect.appendChild(allColOpt);
  getCollections().forEach((col) => {
    const opt = createEl("option", "", col);
    opt.value = col;
    colSelect.appendChild(opt);
  });
  colGroup.appendChild(colLabel);
  colGroup.appendChild(colSelect);

  // Gender filter
  const genderGroup = createEl("div", "filter-group");
  const genderLabel = createEl("label", "filter-label", "Намена");
  genderLabel.htmlFor = "catalogueGender";
  const genderSelect = createEl("select", "select-input");
  genderSelect.id = "catalogueGender";
  [
    { value: "all", label: "Сите" },
    { value: "female", label: "За неа" },
    { value: "male", label: "За него" },
  ].forEach((item) => {
    const opt = createEl("option", "", item.label);
    opt.value = item.value;
    genderSelect.appendChild(opt);
  });
  genderGroup.appendChild(genderLabel);
  genderGroup.appendChild(genderSelect);

  filtersBar.appendChild(searchGroup);
  filtersBar.appendChild(colGroup);
  filtersBar.appendChild(genderGroup);
  app.appendChild(filtersBar);

  const countText = createEl("p", "catalogue-count");
  const resultsWrap = createEl("div");
  app.appendChild(countText);
  app.appendChild(resultsWrap);

  const updateList = () => {
    const matched = filterProducts(
      searchInput.value,
      colSelect.value,
      genderSelect.value
    );
    while (resultsWrap.firstChild) {
      resultsWrap.removeChild(resultsWrap.firstChild);
    }
    countText.textContent = `Прикажани: ${matched.length} од ${PRODUCTS.length} производи`;

    if (matched.length === 0) {
      resultsWrap.appendChild(
        createEl("div", "empty-state", "Не се пронајдени производи.")
      );
      return;
    }

    const grid = createEl("section", "product-grid");
    matched.forEach((product) => {
      grid.appendChild(createProductCard(product));
    });
    resultsWrap.appendChild(grid);
  };

  searchInput.addEventListener("input", updateList);
  colSelect.addEventListener("change", updateList);
  genderSelect.addEventListener("change", updateList);

  updateList();
}

// Render short information about Pura Perla.
function showAbout() {
  clearApp();
  setActiveNav(navAbout);

  const card = createEl("section", "info-card");
  card.appendChild(createEl("h1", "section-title", "За Pura Perla"));
  card.appendChild(
    createEl(
      "p",
      "section-text",
      "Pura Perla е македонски бренд на природна, рачно изработена козметика основан во 2019 година во Скопје."
    )
  );
  card.appendChild(
    createEl(
      "p",
      "section-text",
      "Брендот ја следи филозофијата на чиста формула — без:"
    )
  );

  const list = createEl("ul", "about-list");
  [
    "Парабени, синтетички бои и мириси",
    "Едноставни алкохоли, минерални масла и сулфати",
    "Силикони, палмино масло и состојки од животинско потекло",
    "Тестирање на животни",
  ].forEach((item) => {
    list.appendChild(createEl("li", "", item));
  });
  card.appendChild(list);

  const cta = createEl("button", "btn btn-primary", "Започни го советникот");
  cta.type = "button";
  cta.addEventListener("click", startQuiz);
  card.appendChild(cta);

  app.appendChild(card);
}

// Return products from the latest advisor result for daily progress tracking.
function getMyRoutineProducts() {
  if (lastRecommendedRoutine && lastRecommendedRoutine.products.length > 0) {
    return {
      source: "advisor",
      products: lastRecommendedRoutine.products,
    };
  }

  return { source: "none", products: [] };
}

const MONTH_NAMES_MK = [
  "Јануари",
  "Февруари",
  "Март",
  "Април",
  "Мај",
  "Јуни",
  "Јули",
  "Август",
  "Септември",
  "Октомври",
  "Ноември",
  "Декември",
];

const WEEKDAYS_MK = ["Пон", "Вто", "Сре", "Чет", "Пет", "Саб", "Нед"];

// Build a YYYY-MM-DD key from year, month (0-11), and day.
function formatDateKey(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

// Render Feature 2: Skincare Tracker ("Мој skincare tracker").
function showTracker(viewYear, viewMonth) {
  clearApp();
  setActiveNav(navTracker);

  const now = new Date();
  const year = typeof viewYear === "number" ? viewYear : now.getFullYear();
  const month = typeof viewMonth === "number" ? viewMonth : now.getMonth();
  const todayKey = getTodayKey(now);

  let completedDays = loadLocalData(STORAGE_KEYS.trackerDays, []);
  if (!Array.isArray(completedDays)) {
    completedDays = [];
  }

  const header = createEl("section", "catalogue-header");
  header.appendChild(createEl("h1", "section-title", "Мој skincare tracker"));
  header.appendChild(
    createEl(
      "p",
      "section-text",
      "Означете ги деновите кога ја завршивте вашата рутина. Податоците се чуваат само локално во вашиот прелистувач."
    )
  );
  app.appendChild(header);

  const trackerCard = createEl("section", "tracker-card");

  // Month navigation
  const navRow = createEl("div", "tracker-nav");
  const prevBtn = createEl("button", "btn btn-secondary btn-small", "← Претходен");
  prevBtn.type = "button";
  prevBtn.setAttribute("aria-label", "Претходен месец");
  prevBtn.addEventListener("click", () => {
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    showTracker(prevYear, prevMonth);
  });

  const monthTitle = createEl(
    "h2",
    "tracker-month-title",
    `${MONTH_NAMES_MK[month]} ${year}`
  );

  const nextBtn = createEl("button", "btn btn-secondary btn-small", "Следен →");
  nextBtn.type = "button";
  nextBtn.setAttribute("aria-label", "Следен месец");
  nextBtn.addEventListener("click", () => {
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    showTracker(nextYear, nextMonth);
  });

  navRow.appendChild(prevBtn);
  navRow.appendChild(monthTitle);
  navRow.appendChild(nextBtn);
  trackerCard.appendChild(navRow);

  // Monthly stats & progress bar
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;

  const statsRow = createEl("div", "progress-row");
  const statsText = createEl("p", "progress-text");
  const statsPercent = createEl("span", "progress-percent");
  statsRow.appendChild(statsText);
  statsRow.appendChild(statsPercent);

  const track = createEl("div", "progress-track");
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");
  const fill = createEl("div", "progress-fill");
  track.appendChild(fill);

  trackerCard.appendChild(statsRow);
  trackerCard.appendChild(track);

  const updateTrackerStats = () => {
    const monthCount = completedDays.filter((key) =>
      key.startsWith(monthPrefix)
    ).length;
    const pct = Math.round((monthCount / daysInMonth) * 100);
    statsText.textContent = `Завршени денови овој месец: ${monthCount} од ${daysInMonth}`;
    statsPercent.textContent = `${pct}%`;
    fill.style.width = `${pct}%`;
    track.setAttribute("aria-valuenow", String(pct));
  };

  // Weekday headers
  const calendarGrid = createEl("div", "calendar-grid");
  WEEKDAYS_MK.forEach((dayName) => {
    calendarGrid.appendChild(createEl("div", "calendar-weekday", dayName));
  });

  // Leading empty cells (Monday = 0 ... Sunday = 6)
  const firstDay = new Date(year, month, 1).getDay();
  const leadingBlanks = (firstDay + 6) % 7;
  for (let i = 0; i < leadingBlanks; i += 1) {
    calendarGrid.appendChild(createEl("div", "calendar-blank"));
  }

  // Day buttons
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = formatDateKey(year, month, day);
    const isCompleted = completedDays.includes(dateKey);
    const isToday = dateKey === todayKey;

    const dayBtn = createEl("button", "calendar-day", String(day));
    dayBtn.type = "button";
    if (isCompleted) {
      dayBtn.classList.add("is-completed");
    }
    if (isToday) {
      dayBtn.classList.add("is-today");
    }
    dayBtn.setAttribute("aria-pressed", isCompleted ? "true" : "false");
    dayBtn.setAttribute(
      "aria-label",
      `${day} ${MONTH_NAMES_MK[month]} ${year}${isToday ? " (Денес)" : ""}`
    );

    dayBtn.addEventListener("click", () => {
      if (completedDays.includes(dateKey)) {
        completedDays = completedDays.filter((item) => item !== dateKey);
      } else {
        completedDays = [...completedDays, dateKey];
      }
      saveLocalData(STORAGE_KEYS.trackerDays, completedDays);

      const nowDone = completedDays.includes(dateKey);
      dayBtn.classList.toggle("is-completed", nowDone);
      dayBtn.setAttribute("aria-pressed", nowDone ? "true" : "false");
      updateTrackerStats();
    });

    calendarGrid.appendChild(dayBtn);
  }

  trackerCard.appendChild(calendarGrid);

  // Legend & Reset
  const footerRow = createEl("div", "tracker-footer");
  const legend = createEl("div", "tracker-legend");

  const doneLegend = createEl("span", "legend-item");
  doneLegend.appendChild(createEl("span", "legend-dot is-completed"));
  doneLegend.appendChild(document.createTextNode("Завршена рутина"));

  const todayLegend = createEl("span", "legend-item");
  todayLegend.appendChild(createEl("span", "legend-dot is-today"));
  todayLegend.appendChild(document.createTextNode("Денес"));

  legend.appendChild(doneLegend);
  legend.appendChild(todayLegend);

  const resetBtn = createEl(
    "button",
    "btn btn-secondary btn-small",
    "Ресетирај tracker"
  );
  resetBtn.type = "button";
  const statusMsg = createEl("p", "tracker-status");
  statusMsg.setAttribute("role", "status");
  statusMsg.setAttribute("aria-live", "polite");
  statusMsg.hidden = true;

  resetBtn.addEventListener("click", () => {
    completedDays = [];
    saveLocalData(STORAGE_KEYS.trackerDays, []);
    calendarGrid.querySelectorAll(".calendar-day").forEach((btn) => {
      btn.classList.remove("is-completed");
      btn.setAttribute("aria-pressed", "false");
    });
    updateTrackerStats();
    statusMsg.textContent = "Сите означени денови се ресетирани.";
    statusMsg.hidden = false;
  });

  footerRow.appendChild(legend);
  footerRow.appendChild(resetBtn);
  trackerCard.appendChild(footerRow);
  trackerCard.appendChild(statusMsg);

  app.appendChild(trackerCard);
  updateTrackerStats();

  // Weekly progress overview (last 7 days)
  const weeklyCard = createEl("section", "progress-extra-card");
  weeklyCard.appendChild(
    createEl("h2", "builder-panel-title", "Неделен преглед (последни 7 дена)")
  );
  const weekRow = createEl("div", "weekly-grid");
  let weekDoneCount = 0;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = getTodayKey(d);
    const done = completedDays.includes(key);
    if (done) {
      weekDoneCount += 1;
    }

    const pill = createEl("div", done ? "week-day is-done" : "week-day");
    pill.appendChild(
      createEl("span", "week-day-num", `${d.getDate()}.${d.getMonth() + 1}`)
    );
    pill.appendChild(createEl("span", "week-day-mark", done ? "✓" : "·"));
    weekRow.appendChild(pill);
  }

  weeklyCard.appendChild(
    createEl(
      "p",
      "section-text",
      `Завршени денови оваа недела: ${weekDoneCount} од 7`
    )
  );
  weeklyCard.appendChild(weekRow);
  app.appendChild(weeklyCard);

  // Daily checkboxes for completed skincare steps
  const { products } = getMyRoutineProducts();
  const stepsCard = createEl("section", "progress-extra-card");
  stepsCard.appendChild(
    createEl("h2", "builder-panel-title", "Денешни чекори од рутината")
  );

  if (products.length === 0) {
    stepsCard.appendChild(
      createEl(
        "p",
        "section-text",
        "Пополнете го советникот или Routine Builder за да ги означите денешните чекори."
      )
    );
  } else {
    const storedSteps = loadLocalData(STORAGE_KEYS.routineSteps, {});
    let todaySteps = Array.isArray(storedSteps[todayKey])
      ? storedSteps[todayKey]
      : [];
    const checkList = createEl("div", "daily-steps-list");

    products.forEach((product) => {
      const label = createEl("label", "daily-step-check");
      const checkbox = createEl("input");
      checkbox.type = "checkbox";
      checkbox.checked = todaySteps.includes(product.id);

      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          if (!todaySteps.includes(product.id)) {
            todaySteps = [...todaySteps, product.id];
          }
        } else {
          todaySteps = todaySteps.filter((id) => id !== product.id);
        }
        saveLocalData(STORAGE_KEYS.routineSteps, {
          ...storedSteps,
          [todayKey]: todaySteps,
        });
      });

      label.appendChild(checkbox);
      label.appendChild(createEl("span", "", product.name));
      checkList.appendChild(label);
    });

    stepsCard.appendChild(checkList);
  }
  app.appendChild(stepsCard);

  // Daily skin notes (saved locally in localStorage)
  const notesCard = createEl("section", "progress-extra-card");
  notesCard.appendChild(
    createEl("h2", "builder-panel-title", "Дневни белешки за кожата")
  );
  notesCard.appendChild(
    createEl(
      "p",
      "section-text",
      `Запишете кратка белешка како се чувствува вашата кожа денес (${todayKey}).`
    )
  );

  const savedNotes = loadLocalData(STORAGE_KEYS.skinNotes, {});
  const noteInput = createEl("textarea", "manual-copy-box");
  noteInput.rows = 3;
  noteInput.placeholder = "Пр. Кожата денес се чувствува мека и хидрирана…";
  noteInput.value = typeof savedNotes[todayKey] === "string" ? savedNotes[todayKey] : "";
  noteInput.setAttribute("aria-label", "Дневна белешка за кожата");

  const noteStatus = createEl("p", "builder-status");
  noteStatus.setAttribute("role", "status");
  noteStatus.setAttribute("aria-live", "polite");
  noteStatus.hidden = true;

  const saveNoteBtn = createEl(
    "button",
    "btn btn-primary btn-small",
    "Зачувај белешка"
  );
  saveNoteBtn.type = "button";
  saveNoteBtn.addEventListener("click", () => {
    const ok = saveLocalData(STORAGE_KEYS.skinNotes, {
      ...savedNotes,
      [todayKey]: noteInput.value.trim(),
    });
    noteStatus.className = ok
      ? "builder-status is-success"
      : "builder-status is-error";
    noteStatus.textContent = ok
      ? "Белешката е зачувана локално!"
      : "Не можеше да се зачува белешката.";
    noteStatus.hidden = false;
  });

  notesCard.appendChild(noteInput);
  notesCard.appendChild(saveNoteBtn);
  notesCard.appendChild(noteStatus);
  app.appendChild(notesCard);
}

// Connect navigation buttons to their screens.
brandLink.addEventListener("click", (event) => {
  event.preventDefault();
  start();
});
navHome.addEventListener("click", start);
navAdvisor.addEventListener("click", startQuiz);
navTracker.addEventListener("click", showTracker);
navCatalogue.addEventListener("click", showCatalogue);
navAbout.addEventListener("click", showAbout);

// Start the app on page load.
start();
