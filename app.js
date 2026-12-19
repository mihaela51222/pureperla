// Pura Perla – Clean Skin Ritual Advisor
// Plain HTML, CSS and JavaScript only (no innerHTML, no saved user data).

const DISCLAIMER_TEXT =
  "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";

const app = document.getElementById("app");
const brandLink = document.getElementById("brandLink");
const navHome = document.getElementById("navHome");
const navAdvisor = document.getElementById("navAdvisor");
const navCatalogue = document.getElementById("navCatalogue");
const navAbout = document.getElementById("navAbout");

const NAV_BUTTONS = [navHome, navAdvisor, navCatalogue, navAbout];

// Quiz state (kept only in memory on this page)
let currentStep = 0;
let answers = {};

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
}

// Render the welcome (home) screen.
function start() {
  clearApp();
  setActiveNav(navHome);

  const hero = createEl("section", "hero-card");

  const eyebrow = createEl("span", "hero-eyebrow", "Природна нега · Скопје");
  const title = createEl(
    "h1",
    "hero-title",
    "Pura Perla – Советник за чиста нега на кожата"
  );
  const intro = createEl(
    "p",
    "hero-text",
    "Одговорете на неколку кратки прашања за вашата кожа и добијте персонализиран ритуал од вистински Pura Perla производи."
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

  hero.appendChild(eyebrow);
  hero.appendChild(title);
  hero.appendChild(intro);
  hero.appendChild(actions);
  hero.appendChild(highlights);

  app.appendChild(hero);
}

// Start the questionnaire from the first question.
function startQuiz() {
  resetQuiz();
  showQuestion(currentStep);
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

  const progressRow = createEl("div", "progress-row");
  progressRow.appendChild(
    createEl("p", "progress-text", `Прашање ${index + 1} од ${total}`)
  );
  progressRow.appendChild(createEl("span", "group-label", question.group));

  const track = createEl("div", "progress-track");
  const fill = createEl("div", "progress-fill");
  fill.style.width = `${((index + 1) / total) * 100}%`;
  track.appendChild(fill);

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
  validationMsg.hidden = true;

  question.options.forEach((option) => {
    const btn = createEl("button", "option-btn", option.label);
    btn.type = "button";

    const currentValue = answers[question.id];
    const isSelected = question.multiple
      ? Array.isArray(currentValue) && currentValue.includes(option.value)
      : currentValue === option.value;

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
    } else {
      answers[question.id] = [...current, value];
      btn.classList.add("is-selected");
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
    validationMsg.textContent = question.multiple
      ? "Ве молиме изберете барем еден одговор за да продолжите."
      : "Ве молиме изберете одговор за да продолжите.";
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
  const link = createEl("a", "btn btn-secondary btn-small", "Види на puraperla.mk");
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  footer.appendChild(link);
  body.appendChild(footer);

  card.appendChild(imgWrap);
  card.appendChild(body);
  return card;
}

// Render the personalized result screen with routine cards and disclaimer.
function showResult(userAnswers) {
  clearApp();
  setActiveNav(navAdvisor);

  const routine = getRoutine(userAnswers);
  const isBasic = routine.id === "basic";

  const header = createEl("section", "result-header");
  header.appendChild(
    createEl(
      "span",
      "result-badge",
      isBasic ? "Основна рутина" : `Рутина сет ${routine.id}`
    )
  );
  header.appendChild(
    createEl("h1", "result-title", "Вашиот Pura Perla ритуал за нега")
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

  const grid = createEl("section", "product-grid");
  routine.products.forEach((product) => {
    grid.appendChild(createProductCard(product));
  });
  app.appendChild(grid);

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

  const actions = createEl("div", "result-actions");
  const restartBtn = createEl("button", "btn btn-primary", "Почни одново");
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

  actions.appendChild(restartBtn);
  actions.appendChild(catalogueBtn);
  app.appendChild(actions);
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
        createEl("div", "empty-state", "Нема производи")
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

// Connect navigation buttons to their screens.
brandLink.addEventListener("click", (event) => {
  event.preventDefault();
  start();
});
navHome.addEventListener("click", start);
navAdvisor.addEventListener("click", startQuiz);
navCatalogue.addEventListener("click", showCatalogue);
navAbout.addEventListener("click", showAbout);

// Start the app on page load.
start();
