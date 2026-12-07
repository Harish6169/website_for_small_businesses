// Kranti Medical Hall – site scripts

const SHOP_WHATSAPP = "918019737673";

// ---------- Mobile menu ----------
const navToggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.textContent = open ? "Close" : "Menu";
  });

  // Close the phone menu after picking a section
  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.textContent = "Menu";
    });
  });
}

// ---------- Highlight the menu item for the section on screen ----------
const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => observer.observe(s));
}

// ---------- Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ---------- Medicine finder ----------
const MEDICINES = [
  { salt: "Paracetamol", use: "Fever, headache, body pain", brands: ["Dolo 650", "Crocin", "Calpol"], rx: false },
  { salt: "Paracetamol + Ibuprofen", use: "Pain and fever", brands: ["Combiflam"], rx: false },
  { salt: "Cetirizine", use: "Allergy, sneezing, runny nose", brands: ["Okacet", "Cetzine"], rx: false },
  { salt: "Oral rehydration salts (ORS)", use: "Dehydration from loose motions or heat", brands: ["Electral"], rx: false },
  { salt: "Pantoprazole", use: "Acidity, gastric trouble", brands: ["Pan 40", "Pantocid"], rx: true },
  { salt: "Ondansetron", use: "Nausea and vomiting", brands: ["Emeset", "Ondem"], rx: true },
  { salt: "Metformin", use: "Type 2 diabetes", brands: ["Glycomet", "Gluformin"], rx: true },
  { salt: "Glimepiride", use: "Type 2 diabetes", brands: ["Amaryl"], rx: true },
  { salt: "Amlodipine", use: "High blood pressure", brands: ["Amlong", "Amlokind"], rx: true },
  { salt: "Telmisartan", use: "High blood pressure", brands: ["Telma", "Telmikind"], rx: true },
  { salt: "Atorvastatin", use: "High cholesterol", brands: ["Atorva", "Lipicure"], rx: true },
  { salt: "Levothyroxine", use: "Low thyroid (hypothyroidism)", brands: ["Thyronorm", "Eltroxin"], rx: true },
  { salt: "Montelukast + Levocetirizine", use: "Allergy, allergic cough", brands: ["Montair LC", "Montek LC"], rx: true },
  { salt: "Azithromycin", use: "Bacterial infections (antibiotic)", brands: ["Azithral", "Azee"], rx: true },
  { salt: "Amoxicillin + Clavulanic acid", use: "Bacterial infections (antibiotic)", brands: ["Augmentin", "Moxclav"], rx: true },
  { salt: "Diclofenac", use: "Joint and muscle pain", brands: ["Voveran"], rx: true },
];

const finderInput = document.getElementById("finder-input");
const finderResults = document.getElementById("finder-results");

function normalise(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function renderResults(query) {
  const q = normalise(query);
  const matches = q
    ? MEDICINES.filter((m) =>
        normalise(m.salt).includes(q) || m.brands.some((b) => normalise(b).includes(q))
      )
    : MEDICINES.slice(0, 6);

  finderResults.innerHTML = "";

  if (matches.length === 0) {
    const li = document.createElement("li");
    li.className = "results-empty";
    const msg = encodeURIComponent(`Hello, do you have "${query.trim()}" or its generic?`);
    li.innerHTML = `"${escapeHtml(query.trim())}" isn't in this short list. <a href="https://wa.me/${SHOP_WHATSAPP}?text=${msg}" target="_blank" rel="noopener">Ask the shop on WhatsApp</a> or call <a href="tel:+918019737673">80197 37673</a>.`;
    finderResults.appendChild(li);
    return;
  }

  matches.forEach((m) => {
    const li = document.createElement("li");
    li.className = "result";
    li.innerHTML = `
      <span><span class="result-salt">${m.salt}</span><br><span class="result-use">${m.use}</span></span>
      <span class="tag ${m.rx ? "tag-rx" : "tag-otc"}">${m.rx ? "Needs prescription" : "Over the counter"}</span>
      <span class="result-brands">Sold as: ${m.brands.join(", ")}</span>`;
    finderResults.appendChild(li);
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

if (finderInput && finderResults) {
  renderResults("");
  finderInput.addEventListener("input", (e) => renderResults(e.target.value));
}

// ---------- Enquiry form ----------
const form = document.getElementById("enquiry-form");

function setError(input, message) {
  const err = document.getElementById(input.id + "-err");
  if (err) err.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.elements.name;
    const phone = form.elements.phone;
    const meds = form.elements.medicines;
    let firstInvalid = null;

    const nameOk = name.value.trim().length >= 2;
    setError(name, nameOk ? "" : "Enter your name so we know who the order is for.");
    if (!nameOk) firstInvalid = firstInvalid || name;

    const digits = phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const phoneOk = /^[6-9]\d{9}$/.test(digits);
    setError(phone, phoneOk ? "" : "Enter a 10-digit mobile number, like 98765 43210.");
    if (!phoneOk) firstInvalid = firstInvalid || phone;

    const medsOk = meds.value.trim().length >= 3;
    setError(meds, medsOk ? "" : "List at least one medicine you need.");
    if (!medsOk) firstInvalid = firstInvalid || meds;

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const pref = form.elements.pref.value;
    const note = form.elements.note.value.trim();

    const lines = [
      "Hello Kranti Medical Hall,",
      "",
      `Name: ${name.value.trim()}`,
      `Phone: ${digits}`,
      "Medicines needed:",
      meds.value.trim(),
      `Preference: ${pref}`,
    ];
    if (note) lines.push(`Note: ${note}`);

    const url = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");

    form.hidden = true;
    const done = document.getElementById("form-done");
    done.hidden = false;
    done.focus();
  });
}
