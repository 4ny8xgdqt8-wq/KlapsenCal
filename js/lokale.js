export function createLokaleGuide({
  db, collection, onSnapshot, doc, setDoc, deleteDoc, ensureAuth,
  getAuthors, getAuthorAvatarPath, uiIcon, escapeLokalHtml, renderEmptyState,
}) {
let allLokale = [];
let selectedLokalFilter = "alle";
let editingLokalId = null;
let lokalParticipants = {}; // { [name]: "yes" }

const lokalCatLabels = {
  Deutsch: "Deutsche Küche",
  Italienisch: "Italienisch",
  "Steak & Burger": "Steak & Burger",
  Griechisch: "Griechisch",
  Brauhaus: "Brauhaus / Biergarten",
  Asiatisch: "Asiatisch",
  Kneipe: "Kneipe / Bar",
  Café: "Café & Brunch",
  "Fast Food": "Imbiss & Fast Food",
  Spanisch: "Spanisch / Tapas",
  Mexikanisch: "Mexikanisch",
  Eisdiele: "Eisdiele",
  International: "International / Sonstiges",
  // Kompatibilität mit alten Einträgen
  Biergarten: "Brauhaus / Biergarten",
  Restaurant: "Restaurant",
  Spiele: "Dart & Billard",
  Event: "Fest & Event",
};

const lokalCatIcons = {
  Deutsch: "food",
  Italienisch: "food",
  "Steak & Burger": "beef",
  Griechisch: "globe",
  Brauhaus: "beer",
  Asiatisch: "bowl",
  Kneipe: "beer",
  Café: "coffee",
  "Fast Food": "burger",
  Spanisch: "bowl",
  Mexikanisch: "bowl",
  Eisdiele: "cake",
  International: "globe",
  Biergarten: "beer",
  Restaurant: "food",
  Spiele: "target",
  Event: "tent",
};

function initLokaleListener() {
  const colRef = collection(db, "data_einkehr");
  onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.name) {
          list.push({ id: docSnap.id, ...data });
        }
      });
      allLokale = list;
      updateLokaleStats();
      renderLokaleView();
    },
    (error) => {
      console.error("Fehler beim Laden der Lokal-Einträge:", error);
    },
  );
}

function updateLokaleStats() {
  const visited = allLokale.filter((e) => e.status !== "geplant");
  const planned = allLokale.filter((e) => e.status === "geplant");

  const totalVisited = visited.length;
  const totalPlanned = planned.length;

  let avg = "0.0";
  if (totalVisited > 0) {
    const sum = visited.reduce((acc, curr) => {
      const score = Number(curr.gesamtRating) || Number(curr.rating) || 0;
      return acc + score;
    }, 0);
    avg = (sum / totalVisited).toFixed(1);
  }

  const totalEl =
    document.getElementById("lokal-stat-total") ||
    document.getElementById("einkehr-stat-total");
  const plannedEl = document.getElementById("lokal-stat-planned");
  const avgEl =
    document.getElementById("lokal-stat-avg-rating") ||
    document.getElementById("einkehr-stat-avg-rating");

  if (totalEl) totalEl.textContent = totalVisited;
  if (plannedEl) plannedEl.textContent = totalPlanned;
  if (avgEl) avgEl.textContent = `${avg} ⭐`;
}

function renderStarsString(rating) {
  const r = Math.round(Number(rating) || 0);
  let str = "";
  for (let i = 1; i <= 5; i++) {
    str +=
      i <= r
        ? "⭐"
        : '<span style="filter: grayscale(1) opacity(0.25); display: inline-block;">⭐</span>';
  }
  return str;
}

// ------------------------------------------
// Kriterien Interaktionen
// ------------------------------------------
function calculateOverallLokalScore() {
  const essen =
    parseInt(document.getElementById("lokal-rating-essen")?.value) || 3;
  const service =
    parseInt(document.getElementById("lokal-rating-service")?.value) || 3;
  const sauberkeit =
    parseInt(document.getElementById("lokal-rating-sauberkeit")?.value) || 3;
  const preis =
    parseInt(document.getElementById("lokal-rating-preis")?.value) || 3;

  const avg = ((essen + service + sauberkeit + preis) / 4).toFixed(1);
  const preview = document.getElementById("lokal-overall-preview");
  if (preview) preview.textContent = `${avg} ⭐`;
  return parseFloat(avg);
}

window.setLokalCriterion = function (criterion, val) {
  const hiddenInput = document.getElementById(`lokal-rating-${criterion}`);
  if (hiddenInput) hiddenInput.value = val;

  document
    .querySelectorAll(`.star-btn-crit[data-crit="${criterion}"]`)
    .forEach((btn) => {
      const starVal = parseInt(btn.getAttribute("data-val") || "0");
      btn.classList.toggle("active", starVal <= val);
    });

  const badge = document.getElementById(`score-badge-${criterion}`);
  if (badge) badge.textContent = `${val} / 5`;

  calculateOverallLokalScore();
};

window.setLokalStatus = function (status) {
  const statusInput = document.getElementById("lokal-status");
  if (statusInput) statusInput.value = status;

  const btnBesucht = document.getElementById("status-btn-besucht");
  const btnGeplant = document.getElementById("status-btn-geplant");
  if (btnBesucht) btnBesucht.classList.toggle("active", status === "besucht");
  if (btnGeplant) btnGeplant.classList.toggle("active", status === "geplant");

  const ratingsSection = document.getElementById("lokal-ratings-section");
  if (ratingsSection) {
    ratingsSection.style.display = status === "besucht" ? "block" : "none";
  }

  const pLabel = document.getElementById("lokal-participants-label");
  if (pLabel) {
    pLabel.innerHTML = status === "besucht"
      ? `${uiIcon("users")} Wer war alles dabei?`
      : `${uiIcon("users")} Wer möchte alles mit? / Interesse`;
  }

  const modalTitle = document.getElementById("lokal-modal-title");
  if (modalTitle) {
    const title =
      status === "besucht"
        ? editingLokalId
          ? "Lokal bearbeiten"
          : "Restaurant / Lokal bewerten"
        : editingLokalId
          ? "Geplantes Lokal bearbeiten"
          : "Geplantes Lokal vormerken";
    const icon = editingLokalId ? "edit" : status === "besucht" ? "food" : "pin";
    modalTitle.innerHTML = `${uiIcon(icon)} ${title}`;
  }

  const submitBtn = document.getElementById("submit-lokal-btn");
  if (submitBtn) {
    submitBtn.innerHTML =
      status === "besucht"
        ? "Lokal & Bewertung speichern"
        : `${uiIcon("pin")} Auf Wunschliste speichern`;
  }
};

// ------------------------------------------
// Teilnehmer-Auswahl im Modal
// ------------------------------------------
function renderLokalParticipants() {
  const container = document.getElementById("lokal-participants-container");
  if (!container) return;
  container.innerHTML = "";

  getAuthors().forEach((name) => {
    const isSelected = lokalParticipants[name] === "yes";
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `form-participant-chip ${isSelected ? "selected" : ""}`;
    chip.innerHTML = `
      <img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" class="form-participant-avatar" alt="${name}">
      <span class="form-participant-name">${name}</span>
      ${isSelected ? '<span class="form-participant-check">✓</span>' : ""}
    `;
    chip.onclick = () => {
      if (lokalParticipants[name] === "yes") {
        delete lokalParticipants[name];
      } else {
        lokalParticipants[name] = "yes";
      }
      renderLokalParticipants();
    };
    container.appendChild(chip);
  });
}
window.renderLokalParticipants = renderLokalParticipants;

window.selectAllLokalParticipants = function (selectAll = true) {
  if (selectAll) {
    getAuthors().forEach((n) => {
      lokalParticipants[n] = "yes";
    });
  } else {
    lokalParticipants = {};
    const currentAuthor = document.getElementById("lokal-author")?.value;
    if (currentAuthor) lokalParticipants[currentAuthor] = "yes";
  }
  renderLokalParticipants();
};

// ------------------------------------------
// View Rendering & Filter
// ------------------------------------------
function renderLokaleView() {
  const container =
    document.getElementById("lokal-list-container") ||
    document.getElementById("einkehr-list-container");
  if (!container) return;

  const searchInput =
    document.getElementById("lokal-search") ||
    document.getElementById("einkehr-search");
  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : "";

  let filtered = [...allLokale];

  // Filter nach Chip
  if (selectedLokalFilter === "besucht") {
    filtered = filtered.filter((e) => e.status !== "geplant");
  } else if (selectedLokalFilter === "geplant") {
    filtered = filtered.filter((e) => e.status === "geplant");
  } else if (selectedLokalFilter !== "alle") {
    filtered = filtered.filter((e) => e.kategorie === selectedLokalFilter);
  }

  // Textsuche
  if (searchTerm) {
    filtered = filtered.filter(
      (e) =>
        (e.name && e.name.toLowerCase().includes(searchTerm)) ||
        (e.ort && e.ort.toLowerCase().includes(searchTerm)) ||
        (e.kategorie && e.kategorie.toLowerCase().includes(searchTerm)) ||
        (e.notizen && e.notizen.toLowerCase().includes(searchTerm)),
    );
  }

  // Sortierung:
  // 1. Besuchte vor Geplanten
  // 2. Besuchte rein nach höchster Gesamtnote, dann alphabetisch
  // 3. Geplante nach Name
  filtered.sort((a, b) => {
    const isPlanA = a.status === "geplant" ? 1 : 0;
    const isPlanB = b.status === "geplant" ? 1 : 0;
    if (isPlanA !== isPlanB) return isPlanA - isPlanB;

    const rateA = Number(a.gesamtRating) || Number(a.rating) || 0;
    const rateB = Number(b.gesamtRating) || Number(b.rating) || 0;
    if (rateA !== rateB) return rateB - rateA;

    return (a.name || "").localeCompare(b.name || "");
  });

  container.innerHTML = "";

  if (filtered.length === 0) {
    const hasActiveFilters =
      allLokale.length > 0 &&
      (!!searchTerm || selectedLokalFilter !== "alle");
    renderEmptyState(container, {
      icon: hasActiveFilters ? "🔎" : "🍽️",
      title: hasActiveFilters
        ? "Keine passenden Lokale"
        : "Noch keine Lokale gespeichert",
      description: hasActiveFilters
        ? searchTerm
          ? "Passe den Suchbegriff oder den gewählten Filter an."
          : "Für diese Kategorie gibt es aktuell keine Einträge."
        : "Speichere einen ersten Restauranttipp für die Gruppe.",
      actionLabel: hasActiveFilters
        ? "Suche & Filter zurücksetzen"
        : "Erstes Lokal eintragen",
      isSearch: hasActiveFilters,
      onAction: hasActiveFilters
        ? () => {
            if (searchInput) searchInput.value = "";
            const allChip = document.querySelector(
              "#lokal-filter-chips .filter-chip",
            );
            window.filterLokale("alle", allChip);
          }
        : () => window.openLokalModal(),
    });
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("div");
    const isGeplant = item.status === "geplant";
    card.className = `lokal-card ${isGeplant ? "geplant" : ""}`;

    const cleanCatLabel =
      lokalCatLabels[item.kategorie] || item.kategorie || "Restaurant";
    const catIcon = uiIcon(lokalCatIcons[item.kategorie] || "food");
    const overallScore = item.gesamtRating || item.rating || "4.5";
    const starsHtml = renderStarsString(overallScore);

    let linksHtml = "";
    if (item.webLink) {
      linksHtml += `<a href="${item.webLink}" target="_blank" rel="noopener noreferrer" class="btn-lokal-link">${uiIcon("clipboard")} Speisekarte / Website ↗</a>`;
    }

    const authorAvatar = item.author
      ? getAuthorAvatarPath(item.author)
      : "logo.png";

    // Google Maps Link für Standort
    let locationLinkHtml = "";
    if (item.ort) {
      const mapsQuery = encodeURIComponent(
        (item.name ? item.name + " " : "") + item.ort,
      );
      locationLinkHtml = `
        <a href="https://www.google.com/maps/search/?api=1&query=${mapsQuery}" target="_blank" rel="noopener noreferrer" class="lokal-location-link" title="In Google Maps öffnen">
          ${uiIcon("pin")}<span>${escapeLokalHtml(item.ort)}</span>
        </a>
      `;
    }

    // Teilnehmer ermitteln
    const tMap = item.teilnehmer || {};
    const attendedAuthors = getAuthors().filter((name) => tMap[name] === "yes");

    // HTML für Teilnehmer-Avatar-Stack
    let participantsHtml = "";
    if (attendedAuthors.length > 0) {
      let avatarStack = "";
      attendedAuthors.slice(0, 5).forEach((name, idx) => {
        avatarStack += `
          <img
            src="${getAuthorAvatarPath(name)}"
            onerror="this.onerror=null; this.src='logo.png';"
            class="lokal-stack-avatar"
            style="z-index: ${10 - idx};"
            alt="${name}"
            title="${name}"
          />
        `;
      });
      const namesList = attendedAuthors.join(", ");
      const extraCount =
        attendedAuthors.length > 5 ? ` +${attendedAuthors.length - 5}` : "";

      participantsHtml = `
        <div class="lokal-participants-bar" title="${isGeplant ? "Möchten mit: " : "Dabei waren: "} ${namesList}">
          <div class="lokal-avatar-stack">
            ${avatarStack}
          </div>
          <div class="lokal-participants-info">
            <span class="lokal-participants-title">${isGeplant ? "Möchten mit:" : "Dabei waren:"}</span>
            <span class="lokal-participants-names">${namesList}${extraCount}</span>
          </div>
        </div>
      `;
    }

    // Score-Klasse je Wert
    const scoreClass = (v) => (v >= 4.5 ? "high" : v >= 3.5 ? "mid" : "low");

    // Kriterien-Raster (2×2 Score-Pills)
    let criteriaRowHtml = "";
    if (!isGeplant) {
      const rEssen = Number(item.ratingEssen) || Number(item.rating) || 5;
      const rService = Number(item.ratingService) || Number(item.rating) || 5;
      const rSauberkeit =
        Number(item.ratingSauberkeit) || Number(item.rating) || 5;
      const rPreis = Number(item.ratingPreis) || 4;

      criteriaRowHtml = `
        <div class="lokal-score-grid">
          <div class="lokal-score-pill ${scoreClass(rEssen)}" title="Essen & Trinken: ${rEssen} / 5">
            <span class="lokal-score-pill-icon">${uiIcon("food")}</span>
            <span class="lokal-score-pill-label">Essen</span>
            <span class="lokal-score-pill-val">${rEssen.toFixed(1).replace(".0", "")}</span>
          </div>
          <div class="lokal-score-pill ${scoreClass(rService)}" title="Service & Freundlichkeit: ${rService} / 5">
            <span class="lokal-score-pill-icon">${uiIcon("smile")}</span>
            <span class="lokal-score-pill-label">Service</span>
            <span class="lokal-score-pill-val">${rService.toFixed(1).replace(".0", "")}</span>
          </div>
          <div class="lokal-score-pill ${scoreClass(rSauberkeit)}" title="Sauberkeit & Ambiente: ${rSauberkeit} / 5">
            <span class="lokal-score-pill-icon">${uiIcon("sparkle")}</span>
            <span class="lokal-score-pill-label">Ambiente</span>
            <span class="lokal-score-pill-val">${rSauberkeit.toFixed(1).replace(".0", "")}</span>
          </div>
          <div class="lokal-score-pill ${scoreClass(rPreis)}" title="Preis-Leistung: ${rPreis} / 5">
            <span class="lokal-score-pill-icon">${uiIcon("wallet")}</span>
            <span class="lokal-score-pill-label">Preis</span>
            <span class="lokal-score-pill-val">${rPreis.toFixed(1).replace(".0", "")}</span>
          </div>
        </div>
      `;
    } else {
      criteriaRowHtml = `
        <div class="lokal-planned-info-row">
        <span>${uiIcon("sparkle")} Geplante Einkehr / Vormerkung auf der Wunschliste</span>
        </div>
      `;
    }

    // Notizen falls vorhanden (als aufklappbares Details-Akkordeon)
    let notesHtml = "";
    if (item.notizen) {
      notesHtml = `
        <details class="lokal-notes-accordion">
          <summary class="lokal-notes-summary">
            <span class="lokal-notes-summary-label">
              <span class="notes-icon">${uiIcon("chat")}</span>
              <span>Erfahrungsbericht &amp; Notizen</span>
            </span>
            <span class="lokal-notes-chevron">▾</span>
          </summary>
          <div class="lokal-notes-content">
            ${escapeLokalHtml(item.notizen)}
          </div>
        </details>
      `;
    }

    card.innerHTML = `
      <!-- Restaurant-Schild / Banner (Kompakt Vorschlag A) -->
      <div class="lokal-sign-banner">
        <div class="lokal-sign-left">
          <span class="lokal-sign-icon">${catIcon}</span>
          <div class="lokal-sign-text">
            <h3 class="lokal-sign-title">${escapeLokalHtml(item.name || "")}</h3>
            <div class="lokal-sign-sub-row">
              <span class="lokal-sign-sub">${escapeLokalHtml(cleanCatLabel)}</span>
              ${locationLinkHtml}
            </div>
          </div>
        </div>
        <div class="lokal-sign-right">
          ${
            !isGeplant
              ? `<div class="lokal-sign-score" title="Gesamtnote: ${overallScore} von 5 Sternen">
                   <span>★</span><span>${overallScore}</span>
                 </div>`
              : `<div class="lokal-planned-badge-compact">
                   <span>${uiIcon("pin")} Wunschliste</span>
                 </div>`
          }
        </div>
      </div>

      <!-- Kriterien-Raster -->
      ${criteriaRowHtml}

      <!-- Notizen falls vorhanden -->
      ${notesHtml}

      <!-- Teilnehmer Avatar-Stack -->
      ${participantsHtml}

      <!-- Footer: Autor links, Aktionen & Link rechts -->
      <div class="lokal-card-footer">
        <div class="lokal-author-info">
          <img src="${authorAvatar}" onerror="this.src='logo.png'" class="lokal-author-img" alt="${escapeLokalHtml(item.author || "Anonym")}" />
          <span>Von <strong>${escapeLokalHtml(item.author || "Anonym")}</strong></span>
        </div>
        <div class="lokal-footer-actions">
          ${linksHtml}
          <div class="lokal-action-btns">
            <button type="button" class="btn-card-action" onclick="window.openLokalModal('${item.id}')" title="Lokal bearbeiten" aria-label="Lokal bearbeiten">${uiIcon("edit")}</button>
            <button type="button" class="btn-card-action btn-card-action-del" onclick="window.deleteLokal('${item.id}')" title="Lokal löschen" aria-label="Lokal löschen">${uiIcon("delete")}</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}
window.renderLokaleView = renderLokaleView;

window.filterLokale = function (filter, el) {
  selectedLokalFilter = filter;
  const chipContainer =
    document.getElementById("lokal-filter-chips") ||
    document.getElementById("einkehr-filter-chips");
  if (chipContainer) {
    chipContainer
      .querySelectorAll(".filter-chip")
      .forEach((c) => c.classList.remove("active"));
  }
  if (el) el.classList.add("active");
  renderLokaleView();
};

window.filterAndRenderLokale = function () {
  renderLokaleView();
};

// ------------------------------------------
// Modal öffnen / schließen / speichern / löschen
// ------------------------------------------
window.openLokalModal = function (id = null, prefill = null) {
  const modal =
    document.getElementById("lokal-modal-container") ||
    document.getElementById("einkehr-modal-container");
  if (!modal) return;

  editingLokalId = id;
  const submitBtn = document.getElementById("submit-lokal-btn");

  if (id) {
    const item = allLokale.find((e) => e.id === id);
    if (!item) return;

    const isGeplant = item.status === "geplant";
    window.setLokalStatus(isGeplant ? "geplant" : "besucht");

    document.getElementById("lokal-id").value = item.id;
    document.getElementById("lokal-name").value = item.name || "";
    document.getElementById("lokal-kategorie").value =
      item.kategorie || "Italienisch";
    document.getElementById("lokal-ort").value = item.ort || "";
    document.getElementById("lokal-web-link").value = item.webLink || "";
    document.getElementById("lokal-notizen").value = item.notizen || "";

    // Kriterien setzen
    window.setLokalCriterion("essen", item.ratingEssen || item.rating || 5);
    window.setLokalCriterion("service", item.ratingService || item.rating || 5);
    window.setLokalCriterion(
      "sauberkeit",
      item.ratingSauberkeit || item.rating || 5,
    );
    window.setLokalCriterion("preis", item.ratingPreis || 4);

    // Ersteller
    const authorSelect = document.getElementById("lokal-author");
    if (authorSelect && item.author) {
      authorSelect.value = item.author;
      const img = document.getElementById("lokal-author-avatar");
      if (img) {
        img.src = getAuthorAvatarPath(item.author);
        img.onerror = () => {
          img.src = "logo.png";
        };
      }
    }

    // Teilnehmer
    lokalParticipants = { ...(item.teilnehmer || {}) };
    renderLokalParticipants();

    if (submitBtn) {
      submitBtn.textContent = "Änderungen speichern";
    }
  } else if (prefill) {
    window.setLokalStatus("besucht");

    document.getElementById("lokal-id").value = "";
    document.getElementById("lokal-name").value = prefill.name || "";
    document.getElementById("lokal-kategorie").value = "Italienisch";
    document.getElementById("lokal-ort").value = prefill.ort || "";

    document.getElementById("lokal-web-link").value = prefill.link || "";
    document.getElementById("lokal-notizen").value = "";

    window.setLokalCriterion("essen", 3);
    window.setLokalCriterion("service", 3);
    window.setLokalCriterion("sauberkeit", 3);
    window.setLokalCriterion("preis", 3);

    const authorSelect = document.getElementById("lokal-author");
    if (authorSelect && prefill.author) {
      authorSelect.value = prefill.author;
      const img = document.getElementById("lokal-author-avatar");
      if (img) {
        img.src = getAuthorAvatarPath(prefill.author);
        img.onerror = () => {
          img.src = "logo.png";
        };
      }
    }

    lokalParticipants =
      prefill.teilnehmer && Object.keys(prefill.teilnehmer).length > 0
        ? { ...prefill.teilnehmer }
        : prefill.author
          ? { [prefill.author]: "yes" }
          : {};
    renderLokalParticipants();

    if (submitBtn) {
      submitBtn.textContent = "Lokal & Bewertung speichern";
    }
  } else {
    window.setLokalStatus("besucht");

    document.getElementById("lokal-id").value = "";
    document.getElementById("lokal-name").value = "";
    document.getElementById("lokal-kategorie").value = "Italienisch";
    document.getElementById("lokal-ort").value = "";
    document.getElementById("lokal-web-link").value = "";
    document.getElementById("lokal-notizen").value = "";

    window.setLokalCriterion("essen", 3);
    window.setLokalCriterion("service", 3);
    window.setLokalCriterion("sauberkeit", 3);
    window.setLokalCriterion("preis", 3);

    lokalParticipants = {};
    const authorSelect = document.getElementById("lokal-author");
    if (authorSelect && authorSelect.value) {
      lokalParticipants[authorSelect.value] = "yes";
    }
    renderLokalParticipants();

    if (submitBtn) {
      submitBtn.textContent = "Lokal & Bewertung speichern";
    }
  }

  modal.style.display = "flex";
};

window.closeLokalModal = function () {
  const modal =
    document.getElementById("lokal-modal-container") ||
    document.getElementById("einkehr-modal-container");
  if (!modal) return;
  editingLokalId = null;
  modal.style.display = "none";
};

window.saveLokalEntry = async function () {
  const id = document.getElementById("lokal-id").value;
  const status = document.getElementById("lokal-status")?.value || "besucht";
  const author = document.getElementById("lokal-author").value;
  const name = document.getElementById("lokal-name").value.trim();
  const kategorie = document.getElementById("lokal-kategorie").value;
  const ort = document.getElementById("lokal-ort").value.trim();
  const webLink = document.getElementById("lokal-web-link").value.trim();
  const notizen = document.getElementById("lokal-notizen").value.trim();

  if (!name) {
    window.showAppModal("Hinweis", "Bitte gib den Namen des Lokals an.");
    return;
  }
  if (!author) {
    window.showAppModal("Hinweis", "Bitte wähle deinen Namen / Ersteller aus.");
    return;
  }

  const ratingEssen =
    parseInt(document.getElementById("lokal-rating-essen")?.value) || 3;
  const ratingService =
    parseInt(document.getElementById("lokal-rating-service")?.value) || 3;
  const ratingSauberkeit =
    parseInt(document.getElementById("lokal-rating-sauberkeit")?.value) || 3;
  const ratingPreis =
    parseInt(document.getElementById("lokal-rating-preis")?.value) || 3;
  const gesamtRating = (
    (ratingEssen + ratingService + ratingSauberkeit + ratingPreis) /
    4
  ).toFixed(1);

  window.showLoading(true, "Lokal wird gespeichert...");
  const docId = id || "lokal_" + Date.now();
  const lokalData = {
    id: docId,
    status,
    name,
    kategorie,
    ort,
    webLink,
    notizen,
    author,
    teilnehmer: { ...lokalParticipants },
    updatedAt: new Date().toISOString(),
  };

  if (status === "besucht") {
    lokalData.ratingEssen = ratingEssen;
    lokalData.ratingService = ratingService;
    lokalData.ratingSauberkeit = ratingSauberkeit;
    lokalData.ratingPreis = ratingPreis;
    lokalData.gesamtRating = parseFloat(gesamtRating);
    lokalData.rating = Math.round(parseFloat(gesamtRating)); // Backward-compatibility
  }

  if (!id) {
    lokalData.createdAt = new Date().toISOString();
  }

  try {
    await ensureAuth();
    await setDoc(doc(db, "data_einkehr", docId), lokalData, {
      merge: true,
    });
    window.closeLokalModal();
    window.showAppModal(
      "Erfolg",
      status === "geplant"
        ? id
          ? "Geplantes Lokal wurde aktualisiert!"
          : "Lokal wurde auf die Wunschliste gesetzt!"
        : id
          ? "Lokal & Bewertung wurden erfolgreich aktualisiert!"
          : "Neues Lokal wurde erfolgreich im Guide gespeichert!",
    );
  } catch (err) {
    console.error("Fehler beim Speichern des Lokals:", err);
    window.showAppModal(
      "Fehler",
      "Konnte Lokal nicht speichern: " + err.message,
    );
  } finally {
    window.showLoading(false);
  }
};

window.deleteLokal = function (id) {
  const item = allLokale.find((e) => e.id === id);
  const name = item ? item.name : "dieses Lokal";
  const confirmBtn = document.getElementById("btn-confirm-action");
  document.getElementById("confirm-modal-title").textContent = "Lokal löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du "${name}" wirklich aus dem Guide entfernen?`;
  confirmBtn.textContent = "Löschen";
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Lokal wird gelöscht...");
    try {
      await deleteDoc(doc(db, "data_einkehr", id));
    } catch (e) {
      console.error("Fehler beim Löschen:", e);
      window.showAppModal("Fehler", "Konnte Lokal nicht löschen: " + e.message);
    } finally {
      window.showLoading(false);
    }
  };
  document.getElementById("confirm-modal-container").style.display = "flex";
};

// Aliase für Abwärtskompatibilität
window.openEinkehrModal = window.openLokalModal;
window.closeEinkehrModal = window.closeLokalModal;
window.saveEinkehrEntry = window.saveLokalEntry;
window.deleteEinkehr = window.deleteLokal;
window.renderEinkehrView = window.renderLokaleView;
window.filterEinkehr = window.filterLokale;
window.filterAndRenderEinkehr = window.filterAndRenderLokale;
window.initEinkehrListener = initLokaleListener;


return { initLokaleListener, renderLokaleView };
}
