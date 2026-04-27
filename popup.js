const I18N = {
  en: {
    appTitle: "Status67 Assistant",
    language: "Language",
    subtitle: "UAE-focused car repair, diagnostics, detailing, and emergency support.",
    targetCountry: "Target country: United Arab Emirates (UAE)",
    officialSite: "Official website: status67.com",
    emergency: "Emergency help",
    callNow: "Call now",
    whatsappNow: "WhatsApp now",
    warningLights: "Warning Lights",
    obdCodes: "OBD Codes",
    searchWarning: "Search warning light",
    searchObd: "Search OBD code",
    possibleCauses: "Possible causes:",
    canYouDrive: "Can you drive?",
    recommendedAction: "Recommended action:",
    bookInspection: "Book inspection",
    privacyPolicy: "Privacy policy",
    support: "Support",
    privacyNote: "No data collection: this extension does not send or sell personal data.",
    noMatches: "No matches found. Try another keyword/code.",
    loadError: "Unable to load local data. Please reload extension."
  },
  ar: {
    appTitle: "مساعد Status67",
    language: "اللغة",
    subtitle: "خدمة موجهة للإمارات لصيانة وتشخيص وتلميع ودعم طوارئ السيارات.",
    targetCountry: "الدولة المستهدفة: الإمارات العربية المتحدة",
    officialSite: "الموقع الرسمي: status67.com",
    emergency: "مساعدة الطوارئ",
    callNow: "اتصل الآن",
    whatsappNow: "واتساب الآن",
    warningLights: "أضواء التحذير",
    obdCodes: "أكواد OBD",
    searchWarning: "ابحث عن ضوء تحذير",
    searchObd: "ابحث عن كود OBD",
    possibleCauses: "الأسباب المحتملة:",
    canYouDrive: "هل يمكنك القيادة؟",
    recommendedAction: "الإجراء الموصى به:",
    bookInspection: "احجز فحصاً",
    privacyPolicy: "سياسة الخصوصية",
    support: "الدعم",
    privacyNote: "لا يتم جمع بيانات: هذه الإضافة لا ترسل أو تبيع البيانات الشخصية.",
    noMatches: "لا توجد نتائج. جرّب كلمة أخرى أو كود مختلف.",
    loadError: "تعذر تحميل البيانات المحلية. أعد تحميل الإضافة."
  }
};

const state = {
  tab: "warnings",
  warnings: [],
  obd: [],
  language: "en"
};

const tabButtons = document.querySelectorAll(".tab");
const queryInput = document.getElementById("query");
const queryLabel = document.getElementById("query-label");
const resultContainer = document.getElementById("results");
const template = document.getElementById("result-template");
const langSelect = document.getElementById("lang-select");

function t(key) {
  return I18N[state.language]?.[key] ?? I18N.en[key] ?? key;
}

async function loadData() {
  const [warningsRes, obdRes] = await Promise.all([
    fetch("data/warning_lights.json"),
    fetch("data/obd_codes.json")
  ]);

  state.warnings = await warningsRes.json();
  state.obd = await obdRes.json();
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  document.body.setAttribute("dir", state.language === "ar" ? "rtl" : "ltr");

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.getAttribute("data-i18n"));
  });

  queryLabel.textContent = state.tab === "warnings" ? t("searchWarning") : t("searchObd");
}

function setActiveTab(tab) {
  state.tab = tab;
  tabButtons.forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  queryLabel.textContent = tab === "warnings" ? t("searchWarning") : t("searchObd");
  queryInput.placeholder = tab === "warnings" ? "e.g. check engine" : "e.g. P0420";
  renderResults();
}

function normalize(text) {
  return String(text || "").toLowerCase().trim();
}

function formatCanDrive(value) {
  if (state.language === "ar") {
    if (value === "yes") return "نعم، لكن احجز صيانة قريباً.";
    if (value === "limited") return "مسافة قصيرة فقط وتجنب الضغط على السيارة.";
    return "لا، توقف واطلب المساعدة.";
  }

  if (value === "yes") return "Yes, but schedule service soon.";
  if (value === "limited") return "Only short distance and avoid heavy load.";
  return "No, stop and arrange assistance.";
}

function getData() {
  return state.tab === "warnings" ? state.warnings : state.obd;
}

function filterData(query) {
  const data = getData();
  const q = normalize(query);
  if (!q) return data.slice(0, 6);

  return data
    .filter((item) => {
      return (
        normalize(item.title).includes(q) ||
        normalize(item.id).includes(q) ||
        normalize(item.description).includes(q) ||
        item.possible_causes.some((cause) => normalize(cause).includes(q))
      );
    })
    .slice(0, 8);
}

function renderResults() {
  const list = filterData(queryInput.value);
  resultContainer.innerHTML = "";

  if (list.length === 0) {
    resultContainer.innerHTML = `<p class="empty">${t("noMatches")}</p>`;
    return;
  }

  list.forEach((item) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".title").textContent = `${item.title} (${item.id})`;
    const severityNode = node.querySelector(".severity");
    severityNode.textContent = item.severity;
    severityNode.classList.add(item.severity);
    node.querySelector(".description").textContent = item.description;
    node.querySelector(".causes").textContent = item.possible_causes.join(", ");
    node.querySelector(".can-drive").textContent = formatCanDrive(item.can_drive);
    node.querySelector(".action").textContent = item.recommended_action;
    resultContainer.appendChild(node);
  });
}

queryInput.addEventListener("input", renderResults);

langSelect.addEventListener("change", () => {
  state.language = langSelect.value;
  applyLanguage();
  renderResults();
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
});

loadData()
  .then(() => {
    applyLanguage();
    renderResults();
  })
  .catch(() => {
    resultContainer.innerHTML = `<p class="empty">${t("loadError")}</p>`;
  });
