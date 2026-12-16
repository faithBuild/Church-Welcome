// To translate location names, addresses, or schedules separately, replace strings
// above with objects like {en:'Sunday 10 AM',es:'Domingo 10 a. m.'}.
const TRANSLATIONS = {
  en: {
    eyebrow: "YOU ARE WELCOME HERE",
    headline: "Two Locations. One Community.",
    intro:
      "Discover our congregations, explore our meeting times, and find a place to worship with us.",
    find: "Explore Our Locations",
    visit: "VISIT US",
    ourLocations: "Our Locations",
    choose: "Explore either location in your preferred language.",
    service: "Worship language",
    address: "Address",
    schedule: "Meeting times",
    explore: "Explore location",
    less: "Show less",
    gallery: "Photo gallery",
    social: "Stay connected",
    directions: "Get Directions",
    footer: "We look forward to welcoming you.",
    photo: "Photo coming soon",
    english: "English-speaking congregation",
    spanish: "Spanish-speaking congregation",
  },
  es: {
    eyebrow: "USTED ES BIENVENIDO AQUÍ",
    headline: "Dos Localidades. Una Comunidad.",
    intro:
      "Conozca nuestras congregaciones, nuestros horarios de reunión y encuentre un lugar para adorar con nosotros.",
    find: "Conozca Nuestras Localidades",
    visit: "VISÍTENOS",
    ourLocations: "Nuestras Localidades",
    choose: "Conozca ambas localidades en el idioma que prefiera.",
    service: "Idioma del culto",
    address: "Dirección",
    schedule: "Horarios de reunión",
    explore: "Conocer localidad",
    less: "Ver menos",
    gallery: "Galería de fotos",
    social: "Manténgase en contacto",
    directions: "Cómo llegar",
    footer: "Esperamos darle la bienvenida.",
    photo: "Foto próximamente",
    english: "Congregación de habla inglesa",
    spanish: "Congregación de habla española",
  },
};
const params = new URLSearchParams(location.search);
let lang =
  params.get("lang") === "es"
    ? "es"
    : params.get("lang") === "en"
      ? "en"
      : localStorage.getItem("church-lang") ||
        ((navigator.language || "en").toLowerCase().startsWith("es")
          ? "es"
          : "en");
if (!["en", "es"].includes(lang)) lang = "en";
const expanded = new Set();
const sectionStates = {}; // Store the state of each location's sections
function localized(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v)
    ? v[lang] || v.en || ""
    : v || "";
}
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function link(label, url, cls) {
  if (!url) return null;
  const a = el("a", cls, label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function detail(icon, label, value) {
  const d = el("div", "detail");
  d.append(el("div", "symbol", icon));
  const b = el("div");
  b.append(el("strong", "", label), el("span", "", localized(value)));
  d.append(b);
  return d;
}
function render() {
  const t = TRANSLATIONS[lang];
  document.documentElement.lang = lang;
  document.title =
    localized(SITE.name) + " | " + (lang === "en" ? "Welcome" : "Bienvenidos");
  document
    .querySelectorAll("[data-i18n]")
    .forEach((n) => (n.textContent = t[n.dataset.i18n]));
  document.getElementById("brand").textContent = localized(SITE.name);
  document.getElementById("footerName").textContent = localized(SITE.name);
  for (const l of ["en", "es"]) {
    const b = document.getElementById(l + "Btn");
    b.classList.toggle("active", lang === l);
    b.setAttribute("aria-pressed", String(lang === l));
  }

  // Colapsible sections for each location card
  const cards = document.getElementById("cards");
  cards.replaceChildren();

  SITE.locations.forEach((loc) => {
    const card = el("article", "card");

    // Cover photograph
    const cover = el("div", "photo");
    if (loc.cover) {
      const img = el("img");
      img.src = loc.cover;
      img.alt = localized(loc.name);
      cover.append(img);
    } else {
      cover.append(el("div", "placeholder", "📷"));
    }
    card.append(cover);

    const body = el("div", "card-body");
    const head = el("div", "card-heading");
    const title = el("h3", "", localized(loc.name) || t[loc.id]);

    head.append(title, el("span", "chip", loc.serviceLanguage));
    body.append(
      head,
      el("p", "service-note", t.service + ": " + loc.serviceLanguage),
    );

    // Create a collapsible section
    function section(label, icon, className) {
      const details = el("details", "info-section " + className);
      const summary = el("summary", "info-summary");

      const heading = el("span", "info-heading");
      heading.append(el("span", "info-icon", icon), el("span", "", label));

      summary.append(heading, el("span", "info-chevron", "⌄"));

      details.append(summary);
      return details;
    }

    // ADDRESS
    const addressSection = section(t.address, "⌖", "address-panel");
    const addressContent = el("div", "info-content");

    addressContent.append(el("p", "address-text", loc.address));

    const mapButtons = el("div", "map-buttons");

    const appleMaps = el("a", "map-button apple-maps");
    appleMaps.href =
      "https://maps.apple.com/?q=" + encodeURIComponent(loc.address);
    appleMaps.target = "_blank";
    appleMaps.rel = "noopener noreferrer";
    appleMaps.textContent = "Apple Maps";

    const googleMaps = el("a", "map-button google-maps");
    googleMaps.href =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(loc.address);
    googleMaps.target = "_blank";
    googleMaps.rel = "noopener noreferrer";
    googleMaps.textContent = "Google Maps";

    mapButtons.append(appleMaps, googleMaps);
    addressContent.append(mapButtons);
    addressSection.append(addressContent);

    // MEETING TIMES
    const scheduleSection = section(t.schedule, "◷", "schedule-panel");
    const scheduleContent = el("div", "info-content");

    if (Array.isArray(loc.schedule)) {
      loc.schedule.forEach((meeting) => {
        const item = el("div", "schedule-item");

        item.append(el("strong", "schedule-title", localized(meeting.name)));

        // Grouped services (Thursday and Sunday)
        if (Array.isArray(meeting.services)) {
          meeting.services.forEach((service) => {
            const row = el("div", "service-row");

            row.append(
              el("span", "service-day", localized(service.day)),
              el("span", "service-time", service.times),
            );

            item.append(row);
          });
        } else {
          // Regular meeting (Prayers)
          const row = el("div", "service-row");

          if (meeting.days) {
            row.append(el("span", "service-day", localized(meeting.days)));
          }

          if (meeting.times) {
            row.append(el("span", "service-time", meeting.times));
          }

          item.append(row);
        }

        scheduleContent.append(item);
      });
    } else {
      scheduleContent.append(el("p", "schedule-text", loc.schedule || ""));
    }

    scheduleSection.append(scheduleContent);

    // PHOTO GALLERY
    const gallerySection = section(t.gallery, "▧", "gallery-panel");
    const galleryContent = el("div", "info-content");
    const gallery = el("div", "gallery");

    (loc.photos || []).forEach((p, i) => {
      const shot = el("div", "shot");

      if (p) {
        const img = el("img");
        img.src = p;
        img.alt = localized(loc.name) + " photo " + (i + 1);
        img.loading = "lazy";
        shot.append(img);
      } else {
        shot.textContent = t.photo;
      }

      gallery.append(shot);
    });

    galleryContent.append(gallery);
    gallerySection.append(galleryContent);

    // SOCIAL MEDIA
    const socialSection = section(t.social, "◎", "social-panel");
    const socialContent = el("div", "info-content");
    const socials = el("div", "links");

    for (const [name, url] of [
      ["Facebook", loc.facebook],
      ["Instagram", loc.instagram],
    ]) {
      const a = link(name, url);
      if (a) socials.append(a);
    }

    if (!socials.children.length) {
      socials.append(
        el(
          "span",
          "service-note",
          lang === "en" ? "Social links coming soon" : "Enlaces próximamente",
        ),
      );
    }

    socialContent.append(socials);
    socialSection.append(socialContent);

    // All collapsible sections
    const sections = [
      addressSection,
      scheduleSection,
      gallerySection,
      socialSection,
    ];

    // Preserve the state of each section during re-rendering
    const openSections = sectionStates[loc.id] || new Set();

    // Container holding all information sections
    const informationPanel = el("div", "information-panel");

    // Remember whether the location is being explored
    const isExploring = expanded.has(loc.id);

    informationPanel.hidden = !isExploring;
    informationPanel.id = "details-" + loc.id;

    sections.forEach((panel, index) => {
      panel.open = openSections.has(index);

      panel.addEventListener("toggle", () => {
        const state = sectionStates[loc.id] || new Set();

        if (panel.open) {
          state.add(index);
        } else {
          state.delete(index);
        }

        sectionStates[loc.id] = state;
        updateExploreButton();
      });

      // body.append(panel);
      informationPanel.append(panel);
    });

    // EXPLORE LOCATION / SHOW LESS
    const button = el("button", "expand");
    button.type = "button";
    button.setAttribute("aria-controls", informationPanel.id);

    function updateExploreButton() {
      const isOpen = expanded.has(loc.id);

      button.textContent = isOpen ? t.less : t.explore;
      button.setAttribute("aria-expanded", String(isOpen));
      informationPanel.hidden = !isOpen;
    }

    button.addEventListener("click", () => {
      if (expanded.has(loc.id)) {
        expanded.delete(loc.id);
      } else {
        expanded.add(loc.id);
      }

      updateExploreButton();
    });

    updateExploreButton();

    // Display the button first, followed by the hidden sections
    body.append(informationPanel, button);

    card.append(body);
    cards.append(card);
  });
}
function setLanguage(next) {
  lang = next;
  localStorage.setItem("church-lang", lang);
  const u = new URL(location.href);
  u.searchParams.set("lang", lang);
  history.replaceState(null, "", u);
  render();
}
document
  .getElementById("enBtn")
  .addEventListener("click", () => setLanguage("en"));
document
  .getElementById("esBtn")
  .addEventListener("click", () => setLanguage("es"));
render();
