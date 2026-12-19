import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  enableIndexedDbPersistence,
  getFirestore,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ==========================================
// 1. Firebase Konfiguration & Initialisierung
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDjaAvZvKpmJkA1Psb6Ajh8CcIFBxQpM1w",
  authDomain: "klapsencal.firebaseapp.com",
  projectId: "klapsencal",
  storageBucket: "klapsencal.firebasestorage.app",
  messagingSenderId: "709770125091",
  appId: "1:709770125091:web:8ec4a1294b59622d9ff696",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

function uiIcon(name) {
  const paths = {
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    delete: '<path d="M3 6h18M8 6V4h8v2m-11 0 1 14h12l1-14M10 11v5M14 11v5"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    bellOff: '<path d="M18 8a6 6 0 0 0-10.9-3.4M6 8c0 7-3 7-3 9h18c0-1.1-.9-1.8-1.8-3M10 21h4M3 3l18 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    food: '<path d="M3 3v7a3 3 0 0 0 6 0V3M6 3v18M15 3v8a3 3 0 0 0 6 0V3M18 3v18"/>',
    music: '<path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3c1.66 0 3 1.34 3 3ZM21 16a3 3 0 1 1-3-3c1.66 0 3 1.34 3 3Z"/>',
    tent: '<path d="m3 20 9-16 9 16M7 20l5-9 5 9M3 20h18"/>',
    party: '<path d="m4 20 12-12M8 22l12-12M4 20l4 2m8-14 4 2M7 17l4 2m1-5 4 2"/><path d="M12 5V2m4 4 2-2m1 6h3m-6-7 1-2"/>',
    swords: '<path d="m4 4 16 16M20 4 4 20M3 3l4 1-3 3-1-4ZM21 3l-4 1 3 3 1-4ZM3 21l4-1-3-3-1 4ZM21 21l-4-1 3-3 1 4Z"/>',
    cake: '<path d="M4 13h16v8H4zM4 13a3 3 0 0 1 6 0 3 3 0 0 1 6 0 3 3 0 0 1 4-2.83M8 8V5M12 8V3M16 8V5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    dart: '<circle cx="15" cy="9" r="6"/><circle cx="15" cy="9" r="2"/><path d="m4 20 11-11M4 20l1-6 5 5-6 1Z"/>',
    circle: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    wallet: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M15.5 14h.01M7 5V4a1 1 0 0 1 1-1h9"/>',
    cart: '<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6M10 21h.01M18 21h.01"/>',
    package: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9"/>',
    flame: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-3-11-2 2-3 4-3 6-2-1-3-3-3-5-3 3-5 6-5 10a7 7 0 0 0 7 7Z"/>',
    bolt: '<path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z"/>',
    sparkle: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
    beef: '<path d="M7 5c2-2 8-2 10 1l2 3c2 3 0 8-3 10-3 2-8 1-10-2l-2-3c-2-3 0-7 3-9Z"/><path d="M9 8c2-1 5 0 6 2s0 5-2 6-5 0-6-2 0-5 2-6Z"/>',
    burger: '<path d="M4 9a8 8 0 0 1 16 0H4ZM3 12h18v3H3zM4 18h16M7 21h10"/>',
    bowl: '<path d="M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8ZM7 7h.01M12 5h.01M17 7h.01"/>',
    leaf: '<path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-7 8-16Z"/><path d="M4 21c3-5 7-8 12-11"/>',
    bread: '<path d="M4 10a8 8 0 0 1 16 0v10H4V10ZM8 10v3M12 9v4M16 10v3"/>',
    fish: '<path d="M3 12s4-6 10-6c4 0 7 3 8 6-1 3-4 6-8 6-6 0-10-6-10-6Z"/><path d="m3 12-2-4v8l2-4ZM14 10h.01"/>',
    coffee: '<path d="M4 8h13v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8ZM17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    beer: '<path d="M5 7h12v14H5zM17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    cocktail: '<path d="m4 4 8 9 8-9H4ZM12 13v8M8 21h8M12 7l4 4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',
    gift: '<path d="M20 12v10H4V12M2 7h20v5H2zM12 7v15M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5V7ZM12 7h4.5A2.5 2.5 0 1 0 14 4.5V7Z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    snowflake: '<path d="M12 2v20M4 7l16 10M4 17 20 7M8 3l4 3 4-3M8 21l4-3 4 3M3 9l1-5 5 1M15 19l5 1-1-5M3 15l1 5 5-1M15 5l5-1-1 5"/>',
  };
  const aliases = {
    "🔎": "search", "🔍": "search", "📅": "calendar", "🗓️": "calendar",
    "📍": "pin", "📌": "pin", "👥": "users", "👤": "users", "🧒": "users",
    "🍽️": "food", "🍕": "food", "🥢": "food", "🥘": "bowl", "🌐": "globe",
    "🎸": "music", "🎪": "tent", "⚔️": "swords", "🎂": "cake", "🎯": "target",
    "🎱": "circle", "🏖️": "sun", "☀️": "sun", "💰": "wallet", "💶": "wallet",
    "🛒": "cart", "📦": "package", "📥": "package", "📤": "package", "🔥": "flame",
    "⚡": "bolt", "✨": "sparkle", "🍖": "beef", "🥩": "beef", "🍔": "burger",
    "🍲": "bowl", "🥗": "leaf", "🥖": "bread", "🐟": "fish", "☕": "coffee",
    "🍺": "beer", "🍹": "cocktail", "🔗": "link", "⏱️": "clock", "💬": "chat",
    "😊": "smile", "📋": "clipboard", "🍳": "food", "🍰": "cake", "🧁": "cake",
    "🍦": "cake", "🥨": "bread", "🥫": "package", "🌮": "bowl", "🥔": "bowl",
    "🍢": "food", "🍻": "beer", "📝": "clipboard", "🎒": "package", "➕": "plus", "➖": "minus",
    "🔁": "repeat", "♾️": "repeat", "📄": "file", "📖": "file", "🎁": "gift",
    "📈": "chart", "🧹": "close", "🎉": "sparkle", "🌟": "sparkle", "⏰": "clock",
  };
  const icon = paths[aliases[name] || name];
  return icon
    ? `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icon}</svg>`
    : "";
}

function hydrateStaticUiIcons() {
  document.querySelectorAll("[data-ui-icon]").forEach((placeholder) => {
    const classes = placeholder.className ? ` ${placeholder.className}` : "";
    const markup = uiIcon(placeholder.dataset.uiIcon).replace(
      'class="ui-icon"',
      `class="ui-icon${classes}"`,
    );
    if (markup) placeholder.outerHTML = markup;
  });
}

hydrateStaticUiIcons();

// Helper: Sicherstellen, dass stets eine gültige Firebase Auth Session aktiv ist
let anonymousAuthPromise = null;
let firebaseAuthError = null;
let firebaseListenersStarted = false;

async function ensureAuth() {
  if (auth.currentUser) return auth.currentUser;
  if (!anonymousAuthPromise) {
    anonymousAuthPromise = signInAnonymously(auth)
      .then(({ user }) => {
        firebaseAuthError = null;
        return user;
      })
      .catch((error) => {
        firebaseAuthError = error;
        console.warn("Firebase-Anmeldung fehlgeschlagen:", error.code || error.name);
        return null;
      })
      .finally(() => { anonymousAuthPromise = null; });
  }
  return anonymousAuthPromise;
}
window.ensureAuth = ensureAuth;

// Sofort beim Start anmelden
ensureAuth();

// Automatische Re-Synchronisation beim Aufwachen der App (Handy entsperrt / Tab gewechselt)
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState === "visible") {
    console.log(
      "App wieder im Vordergrund – prüfe Verbindung & synchronisiere Termine...",
    );
    await startFirebaseListeners();
    filterAndRender();
    renderCalendarWidget();
    updateTasksBadge();
  }
});

// Automatische Re-Synchronisation bei Rückkehr der Internetverbindung
window.addEventListener("online", async () => {
  console.log("Internetverbindung wiederhergestellt – synchronisiere...");
  await startFirebaseListeners();
  filterAndRender();
  renderCalendarWidget();
});

// Offline-Persistence aktivieren
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === "failed-precondition") {
      console.warn("Persistence: Multiple tabs open");
    } else if (err.code === "unimplemented") {
      console.warn("Persistence not supported by browser");
    }
  });
} catch (e) {
  console.warn("Persistence Init Error:", e);
}

// ==========================================
// 2. Globale Variablen & State
// ==========================================
const DEFAULT_AUTHORS = [
  "Daniel",
  "Dani",
  "Peter",
  "Mone",
  "Tanja",
  "Thorsten",
  "Nic",
  "Tristan",
  "Simon",
  "Emily",
  "Alexander",
];
function getAuthorAvatarPath(name) {
  const avatarName = name === "Dani" ? "Daniela" : name === "Mone" ? "Simone" : name;
  return `avatars/${avatarName}.webp`;
}
const DEFAULT_CATEGORIES = [
  "Essen",
  "Konzert",
  "Veranstaltung",
  "Mittelalter",
  "Geburtstag",
  "Dart",
  "Billard",
  "Urlaub / Abwesend",
  "Sonstiges",
];

const CATEGORY_COLORS = {
  Essen: {
    color: "#f97316",
    bg: "rgba(249, 115, 22, 0.18)",
    border: "rgba(249, 115, 22, 0.45)",
    icon: "food",
  },
  Konzert: {
    color: "#a855f7",
    bg: "rgba(168, 85, 247, 0.18)",
    border: "rgba(168, 85, 247, 0.45)",
    icon: "music",
  },
  Veranstaltung: {
    color: "#0ea5e9",
    bg: "rgba(14, 165, 233, 0.18)",
    border: "rgba(14, 165, 233, 0.45)",
    icon: "party",
  },
  Mittelalter: {
    color: "#d97706",
    bg: "rgba(217, 119, 6, 0.20)",
    border: "rgba(217, 119, 6, 0.50)",
    icon: "swords",
  },
  Geburtstag: {
    color: "#ec4899",
    bg: "rgba(236, 72, 153, 0.18)",
    border: "rgba(236, 72, 153, 0.45)",
    icon: "cake",
  },
  Dart: {
    color: "#eab308",
    bg: "rgba(234, 179, 8, 0.18)",
    border: "rgba(234, 179, 8, 0.45)",
    icon: "dart",
  },
  Billard: {
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.18)",
    border: "rgba(16, 185, 129, 0.45)",
    icon: "circle",
  },
  "Urlaub / Abwesend": {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.22)",
    border: "rgba(239, 68, 68, 0.65)",
    icon: "sun",
  },
  Sonstiges: {
    color: "#94a3b8",
    bg: "rgba(148, 163, 184, 0.18)",
    border: "rgba(148, 163, 184, 0.45)",
    icon: "pin",
  },
};

function getCategoryColor(cat) {
  return (
    CATEGORY_COLORS[cat] || {
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.18)",
      border: "rgba(16, 185, 129, 0.45)",
      icon: "pin",
    }
  );
}

const CHILDREN_NAMES = ["Nic", "Tristan", "Simon", "Emily", "Alexander"];
const ADULT_NAMES = [
  "Daniel",
  "Dani",
  "Peter",
  "Mone",
  "Tanja",
  "Thorsten",
];

function isChild(name) {
  return CHILDREN_NAMES.includes(name);
}

let allAuthors = [...DEFAULT_AUTHORS];
let allCategories = [...DEFAULT_CATEGORIES];
let allEvents = [];
let selectedCategory = "Alle";
let selectedTimeframe = "30d";
let selectedType = "Essen";
let formParticipants = {};
let editingEventId = null;
let currentDetailData = null;

let calCurrentYear = new Date().getFullYear();
let calCurrentMonth = new Date().getMonth();
let selectedCalendarDate = null;

const MONTH_NAMES_SHORT = [
  "JAN",
  "FEB",
  "MÄR",
  "APR",
  "MAI",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OKT",
  "NOV",
  "DEZ",
];
const WEEKDAY_NAMES_SHORT = ["SO", "MO", "DI", "MI", "DO", "FR", "SA"];
const MONTH_NAMES_LONG = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];
const WEEKDAY_NAMES_LONG = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
];

// ==========================================
// 3. Echte Web-Push-Benachrichtigungen (APNs & FCM via Cloud Functions)
// ==========================================
const VAPID_PUBLIC_KEY =
  "BBoShmX0jnhjLknD_zoYn5qdmjfzChdDWGaiKnPM3avttbI7WcZRe6N-dT5JxpoQLk0dCwOtXNGKrnIEVnTwNO8";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

let pushRegistrationAuthor = "";
let pushSyncState = "idle";
let pushSyncErrorStage = "";
let pushStatusCheckId = 0;
let pushServiceWorkerRegistration = null;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.ready.then((registration) => {
    pushServiceWorkerRegistration = registration;
    void refreshPushStatus();
  }).catch(() => {});
}
const pushCategories = ["events", "reminders", "stauder", "kasse", "purchases", "expenses", "locales"];

function getPushErrorCode(error) {
  return (typeof error?.code === "string" && error.code) || error?.name || "unbekannt";
}

function getPushPreferences() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("klapsen_push_preferences") || "{}"); } catch (error) {}
  return Object.fromEntries(pushCategories.map((key) => [key, saved?.[key] !== false]));
}

function getPushDeviceAuthor() {
  const saved = localStorage.getItem("selected_author") || "";
  const name = saved === "Daniela" ? "Dani" : (saved === "Simone" || saved === "MamaMone") ? "Mone" : saved;
  return allAuthors.includes(name) ? name : "";
}

async function refreshPushStatus() {
  const panel = document.getElementById("push-status");
  const title = document.getElementById("push-status-title");
  const detail = document.getElementById("push-status-detail");
  const authorEl = document.getElementById("push-status-author");
  if (!panel || !title || !detail || !authorEl) return;

  const checkId = ++pushStatusCheckId;
  const author = getPushDeviceAuthor();
  authorEl.textContent = author || "Noch nicht ausgewählt";
  const show = (state, heading, message) => {
    if (checkId !== pushStatusCheckId) return;
    panel.dataset.state = state;
    title.textContent = heading;
    detail.textContent = message;
  };

  if (!("Notification" in window) || !("PushManager" in window) || !("serviceWorker" in navigator)) {
    show("attention", "Nicht verfügbar", "Dieser Browser unterstützt hier keine Push-Mitteilungen. Auf dem iPhone öffne die App vom Home-Bildschirm.");
    return;
  }
  if (localStorage.getItem("klapsen_push_disabled") === "true") {
    show("attention", "Ausgeschaltet", "Mitteilungen sind auf diesem Gerät ausgeschaltet.");
    return;
  }
  if (!author) {
    show("attention", "Nutzer auswählen", "Wähle deinen Namen und speichere die Einstellungen.");
    return;
  }
  if (Notification.permission === "denied") {
    show("error", "Berechtigung blockiert", "Erlaube Mitteilungen in den Geräte- oder Browser-Einstellungen.");
    return;
  }
  if (Notification.permission !== "granted") {
    show("attention", "Noch nicht aktiviert", "Speichere die Einstellungen und erlaube Mitteilungen auf diesem Gerät.");
    return;
  }
  if (navigator.onLine === false) {
    show("attention", "Keine Internetverbindung", "Der Anmeldestatus kann gerade nicht bestätigt werden.");
    return;
  }
  if (pushSyncState === "error") {
    const message = pushSyncErrorStage === "firebase" || pushSyncErrorStage === "auth"
      ? "Die Anmeldung bei Firebase konnte nicht bestätigt werden. Bitte versuche es erneut."
      : "Die Push-Anmeldung konnte nicht eingerichtet werden. Bitte versuche es erneut.";
    show("error", "Einrichtung fehlgeschlagen", message);
    return;
  }
  if (!pushServiceWorkerRegistration || pushSyncState === "syncing") {
    show("checking", "Status wird geprüft …", "Die Anmeldung für dieses Gerät wird vorbereitet.");
    return;
  }

  show("checking", "Status wird geprüft …", "Das Push-Abo auf diesem Gerät wird geprüft.");
  let timeout;
  try {
    const subscription = await Promise.race([
      pushServiceWorkerRegistration.pushManager.getSubscription(),
      new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("timeout")), 5000); }),
    ]);
    if (!subscription) {
      show("attention", "Noch nicht aktiviert", "Speichere die Einstellungen, um Mitteilungen einzurichten.");
    } else if (pushRegistrationAuthor === author) {
      const enabledCount = Object.values(getPushPreferences()).filter(Boolean).length;
      if (enabledCount === 0) {
        show("attention", "Keine Mitteilungsarten aktiv", "Das Push-Abo ist eingerichtet; alle Mitteilungsarten sind ausgeschaltet.");
      } else {
        show("active", "Mitteilungen eingerichtet", `Anmeldung bei Firebase bestätigt · ${enabledCount} von ${pushCategories.length} Arten aktiv.`);
      }
    } else {
      show("checking", "Anmeldung noch nicht bestätigt", "Die Anmeldung wird geprüft. Falls dieser Hinweis bleibt, speichere die Einstellungen erneut.");
    }
  } catch (error) {
    show("attention", "Status nicht verfügbar", "Das Push-Abo konnte gerade nicht geprüft werden. Bitte versuche es erneut.");
  } finally {
    clearTimeout(timeout);
  }
}

function openPushDeviceModal() {
  const select = document.getElementById("push-device-author");
  select.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Bitte Namen wählen…";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);
  allAuthors.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
  const saved = getPushDeviceAuthor();
  if (saved) select.value = saved;
  const preferences = getPushPreferences();
  document.querySelectorAll("[data-push-category]").forEach((input) => {
    input.checked = preferences[input.dataset.pushCategory];
  });
  document.getElementById("push-enabled").checked =
    localStorage.getItem("klapsen_push_disabled") !== "true";
  document.getElementById("push-device-modal").style.display = "flex";
  document.getElementById("push-device-title").focus({ preventScroll: true });
  void refreshPushStatus();
}

window.closePushDeviceModal = function () {
  document.getElementById("push-device-modal").style.display = "none";
};

window.savePushDeviceAuthor = async function (event) {
  event.preventDefault();
  const name = document.getElementById("push-device-author").value;
  if (!allAuthors.includes(name)) return;
  try {
    localStorage.setItem("selected_author", name);
    const preferences = {};
    document.querySelectorAll("[data-push-category]").forEach((input) => {
      preferences[input.dataset.pushCategory] = input.checked;
    });
    localStorage.setItem("klapsen_push_preferences", JSON.stringify(preferences));
  } catch (error) {
    window.showAppModal("Speichern fehlgeschlagen", "Der Browser erlaubt das Speichern auf diesem Gerät nicht. Bitte prüfe die Browser-Einstellungen.");
    return;
  }
  renderAuthorSelects();
  const enabled = document.getElementById("push-enabled").checked;
  window.closePushDeviceModal();
  if (!enabled) {
    localStorage.setItem("klapsen_push_disabled", "true");
    pushRegistrationAuthor = "";
    pushSyncState = "idle";
    await unsubscribeUserFromPush();
    await updateNotificationButton();
    window.showAppModal("Gespeichert", "Der Gerätenutzer und die Einstellungen wurden gespeichert. Mitteilungen sind auf diesem Gerät ausgeschaltet.");
    return;
  }
  return enablePushNotificationsForDevice();
};

// Registrierung beim Web-Push-Dienst und Speichern in Firestore "push_subscriptions"
async function subscribeUserToPush(subscriptionPromise = null) {
  pushRegistrationAuthor = "";
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    throw Object.assign(new Error("Push nicht unterstützt"), { code: "push/not-supported" });
  }
  const author = getPushDeviceAuthor();
  if (!author) return null;
  pushSyncState = "syncing";
  pushSyncErrorStage = "";
  void refreshPushStatus();
  let stage = "browser";
  try {
    const reg = pushServiceWorkerRegistration || await navigator.serviceWorker.ready;
    // Beim automatischen Start nur ein vorhandenes Abo synchronisieren.
    // Ein neues Abo wird direkt beim Antippen von „Speichern“ angefragt.
    const subscription = subscriptionPromise
      ? await subscriptionPromise
      : await reg.pushManager.getSubscription();
    if (!subscription) return null;
    stage = "auth";
    if (!(await ensureAuth())) {
      throw firebaseAuthError || Object.assign(new Error("Keine gültige Firebase-Sitzung"), { code: "push/auth-failed" });
    }
    stage = "firebase";
    if (subscription) {
      const subJson = subscription.toJSON();
      const subDocId = btoa(subscription.endpoint)
        .slice(-40)
        .replace(/[/+=]/g, "_");

      await setDoc(
        doc(db, "push_subscriptions", subDocId),
        {
          endpoint: subscription.endpoint,
          keys: subJson.keys || {},
          author: author,
          preferences: getPushPreferences(),
          userAgent: navigator.userAgent,
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        },
        { merge: true },
      );

      pushRegistrationAuthor = author;
      pushSyncState = "synced";
      console.log("✅ Web-Push-Abonnement aktiv in Firestore:", subDocId);
      return subscription;
    }
  } catch (err) {
    const code = getPushErrorCode(err);
    pushSyncState = "error";
    pushSyncErrorStage = stage;
    console.error("Fehler bei Web-Push-Registrierung:", stage, code);
    throw Object.assign(new Error("Push-Registrierung fehlgeschlagen"), { code, stage });
  } finally {
    if (pushSyncState === "syncing") pushSyncState = "idle";
    void refreshPushStatus();
  }
  return null;
}

async function unsubscribeUserFromPush() {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.getSubscription();
    if (subscription) {
      const subDocId = btoa(subscription.endpoint)
        .slice(-40)
        .replace(/[/+=]/g, "_");
      await deleteDoc(doc(db, "push_subscriptions", subDocId)).catch(() => {});
      await subscription.unsubscribe();
      console.log("Web-Push-Abonnement abgemeldet.");
    }
  } catch (e) {
    console.warn("Fehler beim Abmelden von Push:", e);
  }
}

let pushActivationPending = false;

window.requestNotificationPermission = async function () {
  if (pushActivationPending) return;
  openPushDeviceModal();
};

async function enablePushNotificationsForDevice() {
  if (pushActivationPending) return;
  pushActivationPending = true;
  localStorage.removeItem("klapsen_push_disabled");

  try {
    if (!("Notification" in window) || !("PushManager" in window) || !("serviceWorker" in navigator)) {
      throw Object.assign(new Error("Push nicht unterstützt"), { code: "push/not-supported" });
    }
    if (!pushServiceWorkerRegistration) {
      throw Object.assign(new Error("App wird noch vorbereitet"), { code: "push/not-ready" });
    }
    // Safari verlangt diesen Aufruf unmittelbar in der Benutzeraktion.
    const subscriptionPromise = pushServiceWorkerRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    const sub = await subscribeUserToPush(subscriptionPromise);
    await updateNotificationButton();
    if (!sub) {
      throw Object.assign(new Error("Push-Abo wurde nicht gespeichert"), { code: "push/not-registered" });
    }
    window.showAppModal("Gespeichert", "Deine Einstellungen und der Gerätenutzer wurden gespeichert.");
  } catch (e) {
    const code = getPushErrorCode(e);
    pushSyncState = "error";
    pushSyncErrorStage = e.stage || "browser";
    console.error("Fehler bei Push-Aktivierung:", e.stage || "browser", code);
    await updateNotificationButton();
    const reason = code === "permission-denied"
      ? "Firebase hat das Speichern der Push-Zuordnung abgelehnt. Bitte lade die App neu."
      : code === "push/not-supported"
        ? "Dieser Browser unterstützt hier keine Hintergrund-Mitteilungen. Auf dem iPhone muss die App vom Home-Bildschirm gestartet werden."
        : code === "push/not-ready"
          ? "Die App wird noch vorbereitet. Bitte versuche es gleich erneut."
        : code === "NotAllowedError"
          ? "Die Berechtigung für Mitteilungen wurde nicht erteilt. Bitte prüfe die Mitteilungs-Einstellungen des Geräts."
          : code === "AbortError" && e.stage === "browser"
            ? "Der Browser hat die Anmeldung für Mitteilungen abgebrochen. Prüfe die Internetverbindung und versuche es erneut."
          : code === "AbortError"
            ? "Die Einrichtung wurde abgebrochen. Bitte versuche es erneut."
          : ["auth/network-request-failed", "unavailable"].includes(code)
            ? "Die Verbindung zu Firebase ist fehlgeschlagen. Bitte prüfe deine Internetverbindung."
            : `Die Push-Mitteilungen konnten nicht eingerichtet werden (Fehler: ${code}).`;
    window.showAppModal(
      "Name gespeichert",
      `Dein Name bleibt auf diesem Gerät gespeichert. ${reason}`,
    );
  } finally {
    pushActivationPending = false;
  }
}

async function updateNotificationButton() {
  void refreshPushStatus();
  const btn = document.getElementById("btn-toggle-notifications");
  if (!btn) return;

  const isMuted = localStorage.getItem("klapsen_push_disabled") === "true";

  if (
    isMuted ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    btn.innerHTML = uiIcon("bellOff");
    btn.title = "Mitteilungen und Gerät einstellen";
    btn.style.opacity = "0.55";
    return;
  }

  let hasSub = false;
  if ("serviceWorker" in navigator && "PushManager" in window) {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      hasSub = !!sub;
    } catch (e) {
      hasSub = false;
    }
  }

  if (hasSub && getPushDeviceAuthor() && pushRegistrationAuthor === getPushDeviceAuthor()) {
    btn.innerHTML = uiIcon("bell");
    btn.title = "Mitteilungen und Gerät einstellen";
    btn.style.opacity = "1";
  } else {
    btn.innerHTML = uiIcon("bellOff");
    btn.title = "Mitteilungen und Gerät einstellen";
    btn.style.opacity = "0.55";
  }
}

window.addEventListener("online", refreshPushStatus);
window.addEventListener("offline", refreshPushStatus);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void refreshPushStatus();
});

// ==========================================
// 4. Autoren & Kategorien (Echtzeit aus Firebase)
// ==========================================
function renderAuthorSelects() {
  const select = document.getElementById("event-author");
  const currentVal = allAuthors.includes(select.value)
    ? select.value
    : !editingEventId ? getPushDeviceAuthor() : "";
  select.innerHTML = '<option value="" disabled selected>Wähle Ersteller...</option>';
  allAuthors.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
  if (allAuthors.includes(currentVal)) select.value = currentVal;
  const avatar = document.getElementById("author-avatar");
  if (avatar) avatar.src = select.value ? getAuthorAvatarPath(select.value) : "logo.png";

  const lokalSelect = document.getElementById("lokal-author") ||
    document.getElementById("einkehr-author");
  if (lokalSelect) {
    const currentLokal = lokalSelect.value;
    lokalSelect.innerHTML = '<option value="" disabled selected>Wähle Ersteller...</option>';
    allAuthors.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      lokalSelect.appendChild(option);
    });
    if (allAuthors.includes(currentLokal)) lokalSelect.value = currentLokal;
  }
  renderFormParticipants();
  renderLokalParticipants();
}

function initAuthorsListener() {
  const docRef = doc(db, "data_termine", "Ersteller");

  // Einmalig die neuen Personen in Firebase sicherstellen
  setDoc(docRef, { names: DEFAULT_AUTHORS }).catch((e) => {
    console.warn("Konnte Ersteller in Firebase nicht schreiben:", e);
  });

  onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists() && Array.isArray(docSnap.data().names) && docSnap.data().names.length) {
        allAuthors = docSnap.data().names;
      } else {
        allAuthors = [...DEFAULT_AUTHORS];
      }

      renderAuthorSelects();
    },
    (e) => {
      console.warn("Ersteller Listener Fehler:", e);
    },
  );
}

function renderFormParticipants() {
  const container = document.getElementById("form-participants-container");
  if (!container) return;
  container.innerHTML = "";

  allAuthors.forEach((name) => {
    const isSelected = formParticipants[name] === "yes";
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `form-participant-chip ${isSelected ? "selected" : ""}`;
    chip.innerHTML = `
            <img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" class="form-participant-avatar" alt="${name}">
            <span class="form-participant-name">${name}</span>
            ${isSelected ? '<span class="form-participant-check">✓</span>' : ""}
        `;
    chip.onclick = () => {
      if (formParticipants[name] === "yes") {
        delete formParticipants[name];
      } else {
        formParticipants[name] = "yes";
      }
      renderFormParticipants();
    };
    container.appendChild(chip);
  });
}
window.renderFormParticipants = renderFormParticipants;

window.selectAllParticipants = function (selectAll = true) {
  if (selectAll) {
    allAuthors.forEach((n) => {
      formParticipants[n] = "yes";
    });
  } else {
    formParticipants = {};
    const currentAuthor = document.getElementById("event-author")?.value;
    if (currentAuthor) formParticipants[currentAuthor] = "yes";
  }
  renderFormParticipants();
};

window.selectAdultsParticipants = function () {
  formParticipants = {};
  allAuthors
    .filter((n) => !isChild(n))
    .forEach((n) => {
      formParticipants[n] = "yes";
    });
  const currentAuthor = document.getElementById("event-author")?.value;
  if (currentAuthor) formParticipants[currentAuthor] = "yes";
  renderFormParticipants();
};

let formGuests = { adults: 0, children: 0 };

window.changeFormGuests = function (type, delta) {
  if (!formGuests[type]) formGuests[type] = 0;
  formGuests[type] = Math.max(0, formGuests[type] + delta);
  renderFormGuests();
};

function renderFormGuests() {
  const adultsEl = document.getElementById("form-guest-adults-count");
  const childrenEl = document.getElementById("form-guest-children-count");
  if (adultsEl) adultsEl.textContent = formGuests.adults || 0;
  if (childrenEl) childrenEl.textContent = formGuests.children || 0;
}
window.renderFormGuests = renderFormGuests;

function initCategoriesListener() {
  const docRef = doc(db, "data_termine", "Art");

  // Einmalig die neuen Kategorien in Firebase sicherstellen
  setDoc(docRef, { typ: DEFAULT_CATEGORIES }).catch((e) => {
    console.warn("Konnte Kategorien in Firebase nicht schreiben:", e);
  });

  onSnapshot(
    docRef,
    (docSnap) => {
      const filterCont = document.getElementById("filter-container");
      const formChipsCont = document.getElementById("event-type-chips");

      if (docSnap.exists() && Array.isArray(docSnap.data().typ)) {
        allCategories = docSnap.data().typ;
      } else {
        allCategories = [...DEFAULT_CATEGORIES];
      }

      // Filter Chips in der Hauptansicht
      filterCont.innerHTML = `<div class="filter-chip ${selectedCategory === "Alle" ? "active" : ""}" onclick="window.selectCategory('Alle', this)">${uiIcon("globe")} Alle</div>`;
      formChipsCont.innerHTML = "";

      allCategories.forEach((cat, idx) => {
        const cStyle = getCategoryColor(cat);
        const icon = cStyle.icon || "pin";

        // Filter Chip
        const fChip = document.createElement("div");
        fChip.className = `filter-chip ${selectedCategory === cat ? "active" : ""}`;
        fChip.innerHTML = `${uiIcon(icon)}${escapeLokalHtml(cat)}`;
        fChip.onclick = (e) => window.selectCategory(cat, e.currentTarget);
        filterCont.appendChild(fChip);

        // Formular Chip
        const sChip = document.createElement("div");
        sChip.className = `selectable-chip ${selectedType === cat ? "selected" : idx === 0 && !selectedType ? "selected" : ""}`;
        sChip.innerHTML = `${uiIcon(icon)}${escapeLokalHtml(cat)}`;
        sChip.dataset.name = cat;
        sChip.onclick = () => {
          selectedType = cat;
          document
            .querySelectorAll("#event-type-chips .selectable-chip")
            .forEach((c) => c.classList.remove("selected"));
          sChip.classList.add("selected");
          updateCategoryDependentFields();
          if (cat === "Geburtstag" && !editingEventId) {
            const allDayCheckbox = document.getElementById("event-all-day");
            if (allDayCheckbox && !allDayCheckbox.checked) {
              allDayCheckbox.checked = true;
              allDayCheckbox.dispatchEvent(new Event("change"));
            }
            const recSelect = document.getElementById("event-recurrence");
            if (recSelect && recSelect.value === "none") {
              recSelect.value = "yearly";
              recSelect.dispatchEvent(new Event("change"));
            }
          }
        };
        formChipsCont.appendChild(sChip);
      });

      if (!allCategories.includes(selectedType)) {
        selectedType = allCategories[0] || "Essen";
      }
      updateCategoryDependentFields();

      filterAndRender();
    },
    (e) => {
      console.warn("Kategorien Listener Fehler:", e);
    },
  );
}

function applyFormChipColors() {
  document
    .querySelectorAll("#event-type-chips .selectable-chip")
    .forEach((c) => {
      const catName = c.dataset.name;
      const catStyle = getCategoryColor(catName);
      const isSel = c.classList.contains("selected");
      if (isSel) {
        c.style.background = catStyle.color;
        c.style.borderColor = catStyle.color;
        c.style.boxShadow = `0 3px 12px ${catStyle.color}90`;
        c.style.color = "#ffffff";
      } else {
        c.style.background = "";
        c.style.borderColor = "";
        c.style.boxShadow = "";
        c.style.color = "";
      }
    });
}
window.applyFormChipColors = applyFormChipColors;

function updateUndatedEventFields() {
  const isDateOpen = document.getElementById("event-date-open")?.checked || false;
  const dateInput = document.getElementById("event-date");
  const dateTimeRow = document.getElementById("date-time-row");
  const allDayToggleGroup = document.getElementById("all-day-toggle-group");
  const openRangeGroup = document.getElementById("event-open-range");
  const recurrenceGroup = document.getElementById("recurrence-group");
  const attendanceGroup = document.getElementById("event-attendance-section");
  const guestsGroup = document.getElementById("form-guests-section");
  const recurrenceSelect = document.getElementById("event-recurrence");
  const recurrenceDuration = document.getElementById("event-recurrence-duration");
  const warningBox = document.getElementById("event-conflict-warning");

  if (dateInput) dateInput.required = !isDateOpen;
  if (dateTimeRow) dateTimeRow.style.display = isDateOpen ? "none" : "grid";
  if (openRangeGroup) openRangeGroup.style.display = isDateOpen ? "flex" : "none";
  if (recurrenceGroup) recurrenceGroup.style.display = isDateOpen ? "none" : "flex";
  if (isDateOpen && allDayToggleGroup) allDayToggleGroup.style.display = "none";
  if (attendanceGroup) attendanceGroup.style.display = isDateOpen ? "none" : "";
  if (guestsGroup) guestsGroup.style.display = isDateOpen ? "none" : "";

  if (isDateOpen) {
    if (recurrenceSelect) recurrenceSelect.value = "none";
    if (recurrenceDuration) recurrenceDuration.style.display = "none";
    if (warningBox) warningBox.style.display = "none";
  } else {
    checkAbsenceConflicts();
  }
}

function updateCategoryDependentFields() {
  const birthYearGroup = document.getElementById("birth-year-group");
  const endDateGroup = document.getElementById("end-date-group");
  const timeGroup = document.getElementById("time-group");
  const allDayToggleGroup = document.getElementById("all-day-toggle-group");
  const locationGroup = document.getElementById("location-group");
  const linkGroup = document.getElementById("link-group");
  const dateLabel = document.getElementById("event-date-label");
  const participantsLabel = document.getElementById("form-participants-label");
  const titleInput = document.getElementById("event-title");
  const authorSelect = document.getElementById("event-author");

  if (birthYearGroup) {
    if (selectedType === "Geburtstag") {
      birthYearGroup.style.display = "flex";
    } else {
      birthYearGroup.style.display = "none";
      const birthYearInput = document.getElementById("event-birth-year");
      if (birthYearInput && !editingEventId) birthYearInput.value = "";
    }
  }

  if (selectedType === "Urlaub / Abwesend") {
    // 1. Bis-Datum einblenden & Label anpassen
    if (endDateGroup) endDateGroup.style.display = "flex";
    if (dateLabel) dateLabel.textContent = "Startdatum";
    if (participantsLabel)
      participantsLabel.textContent = "Wer ist abwesend? (Personen)";

    // 2. Nicht benötigte Felder (Uhrzeit, Ganztägig, Ort, Link) ausblenden
    if (timeGroup) timeGroup.style.display = "none";
    if (allDayToggleGroup) allDayToggleGroup.style.display = "none";
    if (locationGroup) locationGroup.style.display = "none";
    if (linkGroup) linkGroup.style.display = "none";

    // Automatisch ganztägig markieren
    const allDayCheckbox = document.getElementById("event-all-day");
    if (allDayCheckbox && !allDayCheckbox.checked) {
      allDayCheckbox.checked = true;
    }
    const timeInput = document.getElementById("event-time");
    if (timeInput && !editingEventId) timeInput.value = "";

    // Titel-Vorschlag, falls noch leer
    if (
      titleInput &&
      (!titleInput.value || titleInput.value.startsWith("Urlaub"))
    ) {
      const author = authorSelect?.value || "";
      titleInput.placeholder = "z.B. Sommerurlaub, Städtetrip, Nicht da...";
      if (!editingEventId && author && !titleInput.value) {
        titleInput.value = `Urlaub - ${author}`;
      }
    }
  } else {
    // Standard-Felder wieder einblenden
    if (endDateGroup) endDateGroup.style.display = "none";
    if (timeGroup) timeGroup.style.display = "flex";
    if (allDayToggleGroup) allDayToggleGroup.style.display = "flex";
    if (locationGroup) locationGroup.style.display = "flex";
    if (linkGroup) linkGroup.style.display = "flex";

    if (dateLabel) dateLabel.textContent = "Datum";
    if (participantsLabel)
      participantsLabel.textContent = "Wer ist dabei? (Teilnehmer)";
    if (titleInput)
      titleInput.placeholder = "z.B. Sommerfest & Grillen, Wanderung...";
    const endDateInput = document.getElementById("event-end-date");
    if (endDateInput && !editingEventId) endDateInput.value = "";
  }

  applyFormChipColors();
  updateUndatedEventFields();
}
window.updateCategoryDependentFields = updateCategoryDependentFields;

function checkAbsenceConflicts() {
  const warningBox = document.getElementById("event-conflict-warning");
  const warningText = document.getElementById("event-conflict-warning-text");
  if (!warningBox || !warningText) return;

  // Wenn man selbst gerade einen Urlaub anlegt, keinen Konflikt-Warner anzeigen
  if (selectedType === "Urlaub / Abwesend") {
    warningBox.style.display = "none";
    return;
  }

  const dateInput = document.getElementById("event-date");
  const chosenDate = dateInput?.value;
  if (!chosenDate) {
    warningBox.style.display = "none";
    return;
  }

  const absentNames = new Set();

  rawEvents.forEach((ev) => {
    if (ev.Kategorie !== "Urlaub / Abwesend" || ev.DatumFlexibel) return;
    if (
      editingEventId &&
      (ev.id === editingEventId || ev.baseId === editingEventId)
    )
      return;

    const start = ev.Datum;
    const end = ev.Enddatum && ev.Enddatum >= ev.Datum ? ev.Enddatum : ev.Datum;

    if (chosenDate >= start && chosenDate <= end) {
      const rsvp = ev.Teilnehmer || {};
      const members = Object.keys(rsvp).filter((name) => rsvp[name] === "yes");
      if (members.length > 0) {
        members.forEach((n) => absentNames.add(n));
      } else if (ev.Ersteller) {
        absentNames.add(ev.Ersteller);
      }
    }
  });

  if (absentNames.size > 0) {
    const listStr = Array.from(absentNames).join(", ");
    const verb = absentNames.size === 1 ? "ist" : "sind";
    warningText.innerHTML = `<strong>Achtung:</strong> ${listStr} ${verb} an diesem Tag im Urlaub / abwesend!`;
    warningBox.style.display = "flex";
  } else {
    warningBox.style.display = "none";
  }
}
window.checkAbsenceConflicts = checkAbsenceConflicts;

// ==========================================
// 5. Firestore Realtime Listener & Serientermine
// ==========================================
let rawEvents = [];

function isFixedDateEvent(event) {
  return !!event?.Datum && !event.DatumFlexibel;
}

function expandEventInstances(rawEventsList) {
  const expanded = [];
  rawEventsList.forEach((rawDoc) => {
    // Offene Termine und mögliche Zeiträume bleiben außerhalb des Kalenders.
    if (!rawDoc.Datum || rawDoc.DatumFlexibel) {
      expanded.push({
        ...rawDoc,
        Wiederholung: "none",
        Enddatum: rawDoc.DatumFlexibel ? rawDoc.Enddatum || "" : "",
        baseId: rawDoc.id,
      });
      return;
    }

    // 1. Zeitraum-Termin (z. B. Urlaub über mehrere Tage)
    if (rawDoc.Enddatum && rawDoc.Enddatum > rawDoc.Datum) {
      const rangeDates = [];
      const [sy, sm, sd] = rawDoc.Datum.split("-").map(Number);
      const [ey, em, ed] = rawDoc.Enddatum.split("-").map(Number);
      const cur = new Date(sy, sm - 1, sd, 12, 0, 0);
      const end = new Date(ey, em - 1, ed, 12, 0, 0);

      let safety = 0;
      while (cur <= end && safety < 90) {
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, "0");
        const d = String(cur.getDate()).padStart(2, "0");
        rangeDates.push(`${y}-${m}-${d}`);
        cur.setDate(cur.getDate() + 1);
        safety++;
      }

      rangeDates.forEach((rDate, idx) => {
        expanded.push({
          ...rawDoc,
          id: idx === 0 ? rawDoc.id : `${rawDoc.id}_range_${idx}`,
          baseId: rawDoc.id,
          Datum: rDate,
          rangeStart: rawDoc.Datum,
          rangeIndex: idx,
          isRangeOccurrence: idx > 0,
          rangeTotalDays: rangeDates.length,
        });
      });
      return;
    }

    // 2. Einmaliger Termin ohne Wiederholung
    if (!rawDoc.Wiederholung || rawDoc.Wiederholung === "none") {
      expanded.push({
        ...rawDoc,
        baseId: rawDoc.id,
      });
      return;
    }

    // 3. Serientermin
    const recurrence = rawDoc.Wiederholung;
    const duration = rawDoc.WiederholungDauer || "forever";
    const recurringDates = calculateRecurrenceDates(
      rawDoc.Datum,
      recurrence,
      duration,
    );

    recurringDates.forEach((recDate, idx) => {
      expanded.push({
        ...rawDoc,
        id: idx === 0 ? rawDoc.id : `${rawDoc.id}_occ_${idx}`,
        baseId: rawDoc.id,
        Datum: recDate,
        occurrenceIndex: idx,
        isRecurringOccurrence: idx > 0,
      });
    });
  });
  return expanded;
}

function initEventsListener() {
  const colRef = collection(db, "data_termine");
  onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        if (docSnap.id === "Ersteller" || docSnap.id === "Art") return;
        const data = docSnap.data();
        const title = data.Titel || data.titel;
        if (!title) return;

        let datum = (data.Datum || data.datum || "").trim();
        if (datum.includes("-")) {
          const p = datum.split("-");
          if (p.length === 3) {
            datum = `${p[0]}-${String(p[1]).padStart(2, "0")}-${String(p[2]).padStart(2, "0")}`;
          }
        }

        list.push({
          id: docSnap.id,
          baseId: docSnap.id,
          ...data,
          Titel: title,
          Datum: datum,
          Kategorie: data.Kategorie || data.Art || "Sonstiges",
          Ersteller: data.Ersteller || data.ersteller || "Unbekannt",
        });
      });

      rawEvents = list;
      allEvents = expandEventInstances(rawEvents);

      renderCalendarWidget();
      filterAndRender();
      updateTasksBadge();

      if (currentDetailData) {
        const refreshed = allEvents.find((e) => e.id === currentDetailData.id) ||
          allEvents.find((e) => e.baseId === currentDetailData.baseId);
        if (refreshed) {
          currentDetailData = refreshed;
          showEventDetails(refreshed);
        }
      }

      window.firebaseDataReceived = true;
      if (typeof window.attemptHideSplash === "function")
        window.attemptHideSplash();
    },
    (error) => {
      console.error("Fehler beim Laden der Termine:", error);
      window.firebaseDataReceived = true;
      if (typeof window.attemptHideSplash === "function")
        window.attemptHideSplash();
    },
  );
}

// ==========================================
// 6. Datums- & Countdown-Helfer
// ==========================================
function getCountdownInfo(dateStr) {
  if (!dateStr) return { badgeText: "", badgeClass: "past", daysDiff: -999 };

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const parts = dateStr.split("-");
  if (parts.length !== 3)
    return { badgeText: "", badgeClass: "past", daysDiff: -999 };

  const eventDate = new Date(
    parseInt(parts[0]),
    parseInt(parts[1]) - 1,
    parseInt(parts[2]),
  );
  eventDate.setHours(0, 0, 0, 0);

  const diffTime = eventDate.getTime() - now.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return { badgeText: "HEUTE", badgeClass: "today", daysDiff: 0 };
  } else if (diffDays === 1) {
    return { badgeText: "MORGEN", badgeClass: "tomorrow", daysDiff: 1 };
  } else if (diffDays > 1 && diffDays <= 7) {
    return {
      badgeText: `In ${diffDays} Tagen`,
      badgeClass: "upcoming",
      daysDiff: diffDays,
    };
  } else if (diffDays > 7 && diffDays <= 30) {
    const weeks = Math.round(diffDays / 7);
    return {
      badgeText: `In ${weeks} Woche${weeks > 1 ? "n" : ""}`,
      badgeClass: "upcoming",
      daysDiff: diffDays,
    };
  } else if (diffDays > 30) {
    return {
      badgeText: `In ${diffDays} Tagen`,
      badgeClass: "upcoming",
      daysDiff: diffDays,
    };
  } else {
    return { badgeText: "Vergangen", badgeClass: "past", daysDiff: diffDays };
  }
}

function formatDateObj(dateStr) {
  if (!dateStr || typeof dateStr !== "string" || !dateStr.includes("-")) {
    return {
      day: "--",
      monthShort: "---",
      weekdayShort: "---",
      formattedLong: "--",
    };
  }
  const parts = dateStr.split("-");
  const year = parseInt(parts[0]) || 2026;
  const month = (parseInt(parts[1]) || 1) - 1;
  const day = parseInt(parts[2]) || 1;
  const dateObj = new Date(year, month, day);

  return {
    day: String(day).padStart(2, "0"),
    monthShort: MONTH_NAMES_SHORT[dateObj.getMonth()] || "",
    weekdayShort: WEEKDAY_NAMES_SHORT[dateObj.getDay()] || "",
    formattedLong: `${WEEKDAY_NAMES_LONG[dateObj.getDay()] || ""}, ${day}. ${MONTH_NAMES_LONG[dateObj.getMonth()] || ""} ${year}`,
  };
}

// ==========================================
// 7. Termine Rendern & Filtern
// ==========================================
function renderEmptyState(container, options) {
  const {
    icon,
    title,
    description,
    actionLabel,
    onAction,
    isSearch = false,
  } = options;
  const state = document.createElement("section");
  state.className = `empty-state${isSearch ? " is-search" : ""}`;
  state.setAttribute("role", "status");

  const iconEl = document.createElement("div");
  iconEl.className = "empty-state-icon";
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.innerHTML = uiIcon(icon) || escapeLokalHtml(icon);

  const titleEl = document.createElement("h3");
  titleEl.className = "empty-state-title";
  titleEl.textContent = title;

  const descriptionEl = document.createElement("p");
  descriptionEl.className = "empty-state-description";
  descriptionEl.textContent = description;

  state.append(iconEl, titleEl, descriptionEl);

  if (actionLabel && typeof onAction === "function") {
    const action = document.createElement("button");
    action.type = "button";
    action.className = "empty-state-action";
    action.textContent = actionLabel;
    action.addEventListener("click", onAction);
    state.appendChild(action);
  }

  container.replaceChildren(state);
}

function renderUndatedEvents(events) {
  const container = document.getElementById("undated-event-list-container");
  if (!container) return;

  const countEl = document.getElementById("undated-events-count");
  if (countEl) countEl.textContent = String(events.length);
  container.innerHTML = "";

  if (events.length === 0) {
    const search = document.getElementById("undated-event-search")?.value.trim() || "";
    renderEmptyState(container, {
      icon: search ? "🔎" : "📝",
      title: search
        ? "Keine passenden Vormerkungen"
        : "Noch keine Vormerkungen",
      description: search
        ? `Für „${search}“ wurde keine Vormerkung gefunden.`
        : "Lege hier Vorhaben ab, deren Datum noch nicht feststeht.",
      actionLabel: search ? "Suche zurücksetzen" : "Vormerkung anlegen",
      isSearch: !!search,
      onAction: () => {
        if (search) {
          const searchInput = document.getElementById("undated-event-search");
          if (searchInput) searchInput.value = "";
          filterAndRenderUndated();
        } else {
          window.openNewUndatedEventModal();
        }
      },
    });
    return;
  }

  const section = document.createElement("section");
  section.className = "event-undated-section";

  events.forEach((item) => {
    const card = document.createElement("article");
    const catStyle = getCategoryColor(item.Kategorie);
    card.className = "event-card event-card-undated";
    card.style.setProperty("--evt-color", catStyle.color);
    card.style.setProperty("--evt-bg", catStyle.bg);
    card.style.setProperty("--evt-border", catStyle.border);
    card.onclick = () => showEventDetails(item);

    const categoryPill = `<span class="event-pill event-pill-cat">${uiIcon(catStyle.icon)}${escapeLokalHtml(item.Kategorie || "Sonstiges")}</span>`;
    const locationPill = item.Ort
      ? `<span class="event-pill event-pill-meta">${uiIcon("pin")}${escapeLokalHtml(item.Ort)}</span>`
      : "";
    const windowStart = item.Datum ? formatDateObj(item.Datum) : null;
    const windowEnd = item.Enddatum ? formatDateObj(item.Enddatum) : null;
    const windowPill =
      item.DatumFlexibel && windowStart && windowEnd
        ? `<span class="event-pill event-pill-meta">${uiIcon("calendar")} ${windowStart.day}.${windowStart.monthShort} – ${windowEnd.day}.${windowEnd.monthShort}</span>`
        : "";
    const undatedStatus = item.DatumFlexibel ? "Zeitraum offen" : "Datum offen";
    const dateBoxLabel = item.DatumFlexibel ? "VON–BIS" : "OFFEN";

    card.innerHTML = `
      <div class="event-undated-date-box" aria-label="${undatedStatus}">
        <span>${uiIcon("calendar")}</span>
        <small>${dateBoxLabel}</small>
      </div>
      <div class="event-info">
        <div class="event-title-row">
          <h3 class="event-title">${escapeLokalHtml(item.Titel || "Termin")}</h3>
        </div>
        <div class="event-meta">
          ${categoryPill}
          ${windowPill}
          ${locationPill}
          <span class="event-pill event-pill-meta">${uiIcon("users")} ${escapeLokalHtml(item.Ersteller || "Unbekannt")}</span>
        </div>
      </div>
      <button type="button" class="event-set-date-button">Datum festlegen</button>
    `;

    card.querySelector(".event-set-date-button").addEventListener("click", (event) => {
      event.stopPropagation();
      window.editEventById(item.baseId || item.id, false, true);
    });
    section.appendChild(card);
  });

  container.appendChild(section);
}

function filterAndRenderUndated() {
  const query =
    document.getElementById("undated-event-search")?.value.toLowerCase().trim() || "";
  const undatedEvents = allEvents
    .filter((event) => !isFixedDateEvent(event))
    .filter(
      (event) =>
        !query ||
        [event.Titel, event.Ort, event.Ersteller, event.Beschreibung].some(
          (value) =>
            typeof value === "string" && value.toLowerCase().includes(query),
        ),
    )
    .sort((a, b) => {
      const dateA = a.Datum || "";
      const dateB = b.Datum || "";
      if (dateA && dateB && dateA !== dateB) return dateA < dateB ? -1 : 1;
      if (dateA !== dateB) return dateA ? -1 : 1;
      const timeA = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });

  renderUndatedEvents(undatedEvents);
}
window.filterAndRenderUndated = filterAndRenderUndated;

function renderEvents(events) {
  const container = document.getElementById("event-list-container");
  container.innerHTML = "";

  if (events.length === 0) {
    const query =
      document.getElementById("event-search")?.value.trim() || "";
    const hasSearchFilters =
      allEvents.length > 0 && (!!query || selectedCategory !== "Alle");

    if (hasSearchFilters) {
      renderEmptyState(container, {
        icon: "🔎",
        title: "Keine passenden Termine",
        description: query
          ? `Für „${query}“ gibt es mit den aktuellen Filtern keine Treffer.`
          : "Für die ausgewählte Kategorie gibt es in diesem Zeitraum keine Termine.",
        actionLabel: "Alle Termine anzeigen",
        isSearch: true,
        onAction: () => {
          const searchInput = document.getElementById("event-search");
          const sortSelect = document.getElementById("event-sort");
          if (searchInput) searchInput.value = "";
          if (sortSelect) sortSelect.value = "upcoming";
          selectedCategory = "Alle";
          selectedTimeframe = "all";
          selectedCalendarDate = null;
          document
            .querySelectorAll("#filter-container .filter-chip")
            .forEach((chip, index) => chip.classList.toggle("active", index === 0));
          document
            .querySelectorAll("#timeframe-container .timeframe-chip")
            .forEach((chip) => chip.classList.remove("active"));
          document
            .querySelector("#timeframe-container .timeframe-chip:last-child")
            ?.classList.add("active");
          renderCalendarWidget();
          filterAndRender();
        },
      });
      return;
    }

    if (selectedCalendarDate) {
      const formatted = formatDateObj(selectedCalendarDate).formattedLong;
      renderEmptyState(container, {
        icon: "🗓️",
        title: "An diesem Tag ist noch nichts geplant",
        description: formatted,
        actionLabel: "Termin für diesen Tag planen",
        onAction: () => window.openNewEventModal(selectedCalendarDate),
      });
    } else {
      renderEmptyState(container, {
        icon: allEvents.length === 0 ? "📅" : "🗓️",
        title:
          allEvents.length === 0
            ? "Noch keine Termine geplant"
            : "In diesem Zeitraum ist noch nichts geplant",
        description:
          allEvents.length === 0
            ? "Der erste gemeinsame Termin kann hier angelegt werden."
            : "Wähle einen anderen Zeitraum oder plane einen neuen Termin.",
        actionLabel: "Neuen Termin planen",
        onAction: () => window.openNewEventModal(),
      });
    }
    return;
  }

  let heroRendered = false;

  events.forEach((item) => {
    const card = document.createElement("div");
    const countdown = getCountdownInfo(item.Datum);
    const isPast = countdown.daysDiff < 0;

    const dateParts = formatDateObj(item.rangeStart || item.Datum);
    const rangeEnd = item.rangeStart && item.Enddatum > item.rangeStart
      ? formatDateObj(item.Enddatum)
      : null;
    const rangeDateLabel = (date) => {
      const [, month, day] = date.split("-");
      return `${day}.${month}.`;
    };
    const rangeDateHtml = rangeEnd
      ? `<span class="event-date-range">${rangeDateLabel(item.rangeStart)}<span class="event-date-range-separator">bis</span>${rangeDateLabel(item.Enddatum)}</span>`
      : "";
    const isAllDay = item.isAllDay || !item.Uhrzeit;
    const timeStr = isAllDay
      ? ` • ${uiIcon("sun")} Ganztägig`
      : item.Uhrzeit
        ? ` • ⏰ ${item.Uhrzeit} Uhr`
        : "";
    const locationStr = item.Ort
      ? `<span class="event-location">${uiIcon("pin")}${item.Ort}</span>`
      : "";

    const rsvp = item.Teilnehmer || {};
    const yesMembers = Object.keys(rsvp).filter((name) => rsvp[name] === "yes");
    const guests = item.Gäste || { adults: 0, children: 0 };
    const gAdults = parseInt(guests.adults) || 0;
    const gChildren = parseInt(guests.children) || 0;

    const adultYesCount =
      yesMembers.filter((n) => !isChild(n)).length + gAdults;
    const childYesCount =
      yesMembers.filter((n) => isChild(n)).length + gChildren;
    const totalParticipants = adultYesCount + childYesCount;

    // ── VIP Event-Ticket / Boarding-Pass (Hero-Event ganz oben) ──
    if (!selectedCalendarDate && !heroRendered && !isPast) {
      heroRendered = true;
      const ticket = document.createElement("div");
      ticket.className = "ticket-card";
      ticket.onclick = () => showEventDetails(item);

      const catStyle = getCategoryColor(item.Kategorie);
      const catIcon = catStyle.icon ? uiIcon(catStyle.icon) : "";

      let countdownText = `${uiIcon("clock")} In ${countdown.daysDiff} Tagen`;
      if (countdown.daysDiff === 0) countdownText = `${uiIcon("flame")} Heute!`;
      else if (countdown.daysDiff === 1) countdownText = `${uiIcon("bolt")} Morgen!`;

      let rsvpStackHtml = "";
      if (totalParticipants > 0) {
        const avatars = yesMembers
          .slice(0, 3)
          .map(
            (name) =>
              `<img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" alt="${name}" title="${name}" style="width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid #13241b; margin-left: -6px;">`,
          )
          .join("");
        rsvpStackHtml = `
          <div style="display: flex; align-items: center; justify-content: center; margin-top: 6px;">
            <div style="display: flex; margin-left: 6px;">${avatars}</div>
            <span style="font-size: 0.70rem; color: #a7f3d0; font-weight: 700; margin-left: 4px;">${totalParticipants}</span>
          </div>
        `;
      }

      ticket.innerHTML = `
        <div class="ticket-header" style="background: linear-gradient(135deg, ${catStyle.color}dd, ${catStyle.color}aa);">
          <span class="ticket-category">${catIcon}Nächstes Event: ${escapeLokalHtml(item.Kategorie || "Termin")}</span>
          <span class="ticket-countdown">${countdownText}</span>
        </div>
        <div class="ticket-body">
          <div class="ticket-main">
            <div class="ticket-title">${escapeLokalHtml(item.Titel || "Termin")}</div>
            <div class="ticket-meta-row">
              <span class="ticket-meta-item">${timeStr.replace(" • ", "")}</span>
              ${rangeEnd ? `<span class="ticket-meta-item">Bis ${rangeEnd.formattedLong}</span>` : ""}
              ${locationStr ? `<span class="ticket-meta-item">${locationStr}</span>` : ""}
            </div>
          </div>
          <div class="ticket-rip-separator"></div>
          <div class="ticket-side">
            ${rangeEnd ? rangeDateHtml : `
              <span class="ticket-day-huge" style="color: ${catStyle.color};">${dateParts.day}</span>
              <span class="ticket-month-sub">${dateParts.monthShort}</span>
              <span style="font-size: 0.68rem; color: #64748b; font-weight: 700;">${dateParts.weekdayShort}</span>
            `}
            ${rsvpStackHtml}
          </div>
        </div>
      `;
      container.appendChild(ticket);
      return;
    }

    card.className = `event-card ${isPast ? "past-event" : ""}`;
    card.onclick = () => showEventDetails(item);

    let participantStackHtml = "";
    if (totalParticipants > 0) {
      const maxPreview = 3;
      const avatarsHtml = yesMembers
        .slice(0, maxPreview)
        .map(
          (name) => `
                <img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" class="participant-mini" alt="${name}">
            `,
        )
        .join("");

      let countLabel = `${totalParticipants} dabei`;
      if (item.Kategorie === "Urlaub / Abwesend") {
        countLabel = `${totalParticipants} abwesend`;
      } else if (adultYesCount > 0 && childYesCount > 0) {
        countLabel = `${totalParticipants} dabei (${adultYesCount}E • ${childYesCount}K)`;
      } else if (adultYesCount > 0) {
        countLabel = `${totalParticipants} Erw.`;
      } else if (childYesCount > 0) {
        countLabel = `${totalParticipants} Kinder`;
      }

      participantStackHtml = `
                <div class="participant-stack">
                    ${avatarsHtml}
                    <span class="participant-count-badge">${countLabel}</span>
                </div>
            `;
    }

    let birthdayBadgeHtml = "";
    if (item.Kategorie === "Geburtstag" && item.Geburtsjahr) {
      const evYear = parseInt(
        item.Datum ? item.Datum.split("-")[0] : new Date().getFullYear(),
      );
      const bYear = parseInt(item.Geburtsjahr);
      if (evYear && bYear && evYear >= bYear) {
        const age = evYear - bYear;
        const isRound =
          age % 10 === 0 ||
          age === 18 ||
          age === 25 ||
          age === 75 ||
          age === 85 ||
          age === 95;
        birthdayBadgeHtml = `<span class="birthday-age-pill ${isRound ? "round-jubilee" : ""}" title="${age}. Geburtstag (Geb. ${bYear})">${uiIcon("cake")} ${age}. Geb.</span>`;
      }
    }

    const catStyle = getCategoryColor(item.Kategorie);
    const catIcon = catStyle.icon ? uiIcon(catStyle.icon) : "";
    const dateRangeBadgeHtml =
      item.Kategorie === "Urlaub / Abwesend" &&
      item.Enddatum &&
      item.Enddatum > item.Datum
        ? `<span class="event-tag" style="color: ${catStyle.color}; background: ${catStyle.bg}; border: 1px solid ${catStyle.border}; font-weight: 700;">${uiIcon("sun")} Bis ${formatDateObj(item.Enddatum).day}.${formatDateObj(item.Enddatum).monthShort}</span>`
        : "";

    // CSS-Variablen für Kategorie-Farben direkt am Element setzen
    card.style.setProperty("--evt-color", catStyle.color);
    card.style.setProperty("--evt-bg", catStyle.bg);
    card.style.setProperty("--evt-border", catStyle.border);
    card.style.setProperty(
      "--evt-gradient",
      `linear-gradient(145deg, ${catStyle.color}cc, ${catStyle.color}88)`,
    );
    card.style.setProperty("--evt-shadow", `${catStyle.color}44`);

    // Kategorie-Pill
    const catPillHtml = `<span class="event-pill event-pill-cat">${uiIcon(catStyle.icon)}${escapeLokalHtml(item.Kategorie || "Sonstiges")}</span>`;

    // Zeit-Pill
    const timePillHtml = isAllDay
      ? `<span class="event-pill event-pill-meta">${uiIcon("sun")} Ganztägig</span>`
      : item.Uhrzeit
        ? `<span class="event-pill event-pill-meta">⏰ ${item.Uhrzeit} Uhr</span>`
        : "";

    // Ort-Pill
    const ortPillHtml = item.Ort
      ? `<span class="event-pill event-pill-meta">${uiIcon("pin")}${escapeLokalHtml(item.Ort)}</span>`
      : "";

    // Urlaub-Zeitraum-Badge
    const dateRangePillHtml =
      rangeEnd
        ? `<span class="event-pill event-pill-meta">${uiIcon("sun")} Bis ${rangeEnd.formattedLong}</span>`
        : "";

    // Avatar-Stack (Teilnehmer)
    let avatarStackHtml = "";
    if (totalParticipants > 0) {
      const avatars = yesMembers
        .slice(0, 4)
        .map(
          (name) =>
            `<img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null;this.src='logo.png';" class="event-avatar-item" alt="${name}" title="${name}">`,
        )
        .join("");
      const extraCount =
        totalParticipants > 4 ? ` +${totalParticipants - 4}` : "";
      let dabeiLabel = `${totalParticipants} dabei`;
      if (item.Kategorie === "Urlaub / Abwesend")
        dabeiLabel = `${totalParticipants} abwesend`;
      else if (adultYesCount > 0 && childYesCount > 0)
        dabeiLabel = `${totalParticipants} dabei (${adultYesCount}E · ${childYesCount}K)`;

      avatarStackHtml = `
        <div class="event-bottom-row">
          <div class="event-avatar-stack">${avatars}</div>
          <span class="event-dabei-label">${dabeiLabel}${extraCount}</span>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="event-date-box">
        ${rangeEnd ? rangeDateHtml : `
          <span class="event-date-weekday">${dateParts.weekdayShort}</span>
          <span class="event-date-day">${dateParts.day}</span>
          <span class="event-date-month">${dateParts.monthShort}</span>
        `}
      </div>
      <div class="event-info">
        <div class="event-title-row">
          <h3 class="event-title">${item.Titel}</h3>
          ${countdown.badgeText ? `<span class="countdown-badge ${countdown.badgeClass}">${countdown.badgeText}</span>` : ""}
        </div>
        <div class="event-meta">
          ${catPillHtml}
          ${timePillHtml}
          ${ortPillHtml}
          ${dateRangePillHtml}
          ${birthdayBadgeHtml}
        ${item.Wiederholung && item.Wiederholung !== "none" ? `<span class="event-pill event-pill-meta">${uiIcon("repeat")} Serie</span>` : ""}
        </div>
        ${avatarStackHtml}
      </div>
    `;
    container.appendChild(card);
  });

  if (selectedCalendarDate) {
    const formatted = formatDateObj(selectedCalendarDate).formattedLong;
    const addMoreBtn = document.createElement("button");
    addMoreBtn.type = "button";
    addMoreBtn.className = "btn-day-add-event";
    addMoreBtn.innerHTML = `${uiIcon("plus")} <span>Weiteren Termin am ${formatted} anlegen</span>`;
    addMoreBtn.onclick = () => window.openNewEventModal(selectedCalendarDate);
    container.appendChild(addMoreBtn);
  }
}

function getISOWeekNumber(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
}

// Schichtdaten werden getrennt pro Tag gespeichert, damit Änderungen sich nicht überschreiben.
let shiftPattern = null;
let shiftEntries = {};
let shiftViewDate = new Date();

function shiftDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function shiftMonday(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}
function peterShift(dateStr) {
  const override = shiftEntries[`peter_${dateStr}`];
  if (override) return { type: override.type, changed: true };
  if (!shiftPattern?.anchor || dateStr < shiftMonday(shiftPattern.anchor)) return null;
  const weekday = new Date(`${dateStr}T12:00:00`).getDay();
  if (weekday === 0 || weekday === 6) return null;
  const weeks = Math.round((Date.parse(`${shiftMonday(dateStr)}T00:00:00Z`) - Date.parse(`${shiftMonday(shiftPattern.anchor)}T00:00:00Z`)) / 604800000);
  const type = weeks % 2 === 0 ? shiftPattern.type : (shiftPattern.type === "early" ? "late" : "early");
  return { type, changed: false };
}
// Gesetzliche Feiertage in NRW; bewegliche Tage richten sich nach Ostern.
function getNrwHolidays(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  const holidays = {
    [`${year}-01-01`]: "Neujahr", [`${year}-05-01`]: "Tag der Arbeit",
    [`${year}-10-03`]: "Tag der Deutschen Einheit", [`${year}-11-01`]: "Allerheiligen",
    [`${year}-12-25`]: "1. Weihnachtstag", [`${year}-12-26`]: "2. Weihnachtstag",
  };
  for (const [offset, name] of [[-2, "Karfreitag"], [1, "Ostermontag"], [39, "Christi Himmelfahrt"], [50, "Pfingstmontag"], [60, "Fronleichnam"]]) {
    const date = new Date(year, month - 1, day + offset, 12);
    holidays[shiftDateString(date)] = name;
  }
  return holidays;
}
function nrwHoliday(dateStr) {
  return getNrwHolidays(Number(dateStr.slice(0, 4)))[dateStr];
}
function shiftDescription(dateStr) {
  const labels = [];
  const shift = peterShift(dateStr);
  if (shift?.type === "late") {
    const typeLabel = { early: "Frühschicht", late: "Spätschicht", off: "Frei" }[shift.type];
    labels.push(`Peter: ${typeLabel}${shift.changed ? " (geändert)" : ""}`);
  }
  if (shiftEntries[`dani_${dateStr}`]) labels.push("Dani: Arbeit");
  return labels;
}
function renderShiftDay() {
  const el = document.getElementById("shift-day-summary");
  if (!el) return;
  const labels = selectedCalendarDate ? shiftDescription(selectedCalendarDate) : [];
  const holiday = selectedCalendarDate && nrwHoliday(selectedCalendarDate);
  el.replaceChildren();
  if (holiday) {
    const badge = document.createElement("span");
    badge.className = "holiday-day-label";
    badge.textContent = `Feiertag: ${holiday}`;
    el.appendChild(badge);
  }
  if (labels.length) {
    const shifts = document.createElement("span");
    shifts.textContent = labels.join(" · ");
    el.appendChild(shifts);
  }
  el.hidden = !holiday && !labels.length;
}
window.renderShiftDay = renderShiftDay;
function initShiftsListener() {
  onSnapshot(collection(db, "data_schichten"), (snapshot) => {
    const entries = {};
    let pattern = null;
    snapshot.forEach((item) => {
      if (item.id === "peter_rhythm") pattern = item.data();
      else entries[item.id] = item.data();
    });
    shiftPattern = pattern;
    shiftEntries = entries;
    renderCalendarWidget();
    renderShiftDay();
    if (document.getElementById("shift-modal").style.display === "flex") renderShiftWeekends();
  }, (error) => {
    console.warn("Schichten konnten nicht geladen werden:", error.code || error.name);
    document.getElementById("shift-status").textContent = "Schichten konnten nicht geladen werden. Bitte Verbindung und Berechtigungen prüfen.";
  });
}
function renderShiftWeekends() {
  document.getElementById("shift-month-title").textContent = `${MONTH_NAMES_LONG[shiftViewDate.getMonth()]} ${shiftViewDate.getFullYear()}`;
  const container = document.getElementById("shift-weekends");
  container.innerHTML = "";
  const year = shiftViewDate.getFullYear(), month = shiftViewDate.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= days; day++) {
    const date = new Date(year, month, day, 12);
    if (date.getDay() !== 0 && date.getDay() !== 6) continue;
    const dateStr = shiftDateString(date);
    const active = !!shiftEntries[`dani_${dateStr}`];
    const button = document.createElement("button");
    button.type = "button";
    button.className = `shift-weekend-button${active ? " active" : ""}`;
    button.textContent = `${date.getDay() === 6 ? "Sa" : "So"} ${day}.${String(month + 1).padStart(2, "0")}. ${active ? "· Arbeit" : "· Frei"}`;
    button.setAttribute("aria-pressed", String(active));
    button.onclick = async () => {
      button.disabled = true;
      try {
        if (!(await ensureAuth())) throw new Error("Anmeldung fehlgeschlagen");
        const ref = doc(db, "data_schichten", `dani_${dateStr}`);
        if (active) await deleteDoc(ref); else await setDoc(ref, { person: "dani", date: dateStr, type: "work" });
        document.getElementById("shift-status").textContent = "Gespeichert.";
      } catch (error) { document.getElementById("shift-status").textContent = `Speichern fehlgeschlagen: ${error.message}`; }
      finally { button.disabled = false; }
    };
    container.appendChild(button);
  }
}
window.shiftMonth = (offset) => { shiftViewDate = new Date(shiftViewDate.getFullYear(), shiftViewDate.getMonth() + offset, 1); renderShiftWeekends(); };
window.openShiftModal = () => {
  shiftViewDate = new Date(calCurrentYear, calCurrentMonth, 1);
  document.getElementById("shift-anchor").value = shiftPattern?.anchor || "";
  document.getElementById("shift-anchor-type").value = shiftPattern?.type || "early";
  document.getElementById("shift-exception-date").value = selectedCalendarDate || shiftDateString(new Date());
  document.getElementById("shift-status").textContent = "";
  renderShiftWeekends();
  document.getElementById("shift-modal").style.display = "flex";
};
window.closeShiftModal = () => { document.getElementById("shift-modal").style.display = "none"; };
document.getElementById("shift-pattern-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Anmeldung fehlgeschlagen");
    const pattern = { anchor: document.getElementById("shift-anchor").value, type: document.getElementById("shift-anchor-type").value };
    await setDoc(doc(db, "data_schichten", "peter_rhythm"), pattern, { merge: true });
    document.getElementById("shift-status").textContent = "Wochenrhythmus gespeichert.";
  } catch (error) { document.getElementById("shift-status").textContent = `Speichern fehlgeschlagen: ${error.message}`; }
  finally { button.disabled = false; }
});
document.getElementById("shift-exception-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Anmeldung fehlgeschlagen");
    const selected = document.getElementById("shift-exception-date").value;
    const wholeWeek = document.getElementById("shift-exception-scope").value === "week";
    const type = document.getElementById("shift-exception-type").value;
    const start = wholeWeek ? shiftMonday(selected) : selected;
    const dates = Array.from({ length: wholeWeek ? 7 : 1 }, (_, index) => {
      const date = new Date(`${start}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + index);
      return date.toISOString().slice(0, 10);
    });
    await Promise.all(dates.map((date) => {
      const ref = doc(db, "data_schichten", `peter_${date}`);
      return type === "reset" ? deleteDoc(ref) : setDoc(ref, { person: "peter", date, type });
    }));
    document.getElementById("shift-status").textContent = "Abweichung gespeichert.";
  } catch (error) { document.getElementById("shift-status").textContent = `Speichern fehlgeschlagen: ${error.message}`; }
  finally { button.disabled = false; }
});

function renderCalendarWidget() {
  const titleEl = document.getElementById("calendar-month-year");
  const gridEl = document.getElementById("calendar-days-grid");
  if (!titleEl || !gridEl) return;

  titleEl.textContent = `${MONTH_NAMES_LONG[calCurrentMonth] || ""} ${calCurrentYear}`;

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  gridEl.innerHTML = "";

  // Alle Tage der Monatsansicht vorbereiten
  const firstDay = new Date(calCurrentYear, calCurrentMonth, 1);
  const startDayOfWeek = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(
    calCurrentYear,
    calCurrentMonth + 1,
    0,
  ).getDate();
  const daysInPrevMonth = new Date(
    calCurrentYear,
    calCurrentMonth,
    0,
  ).getDate();

  const allGridDays = [];

  // Tage des vorherigen Monats
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    allGridDays.push({
      dateObj: new Date(calCurrentYear, calCurrentMonth - 1, d),
      dayNum: d,
      isCurrentMonth: false,
    });
  }

  // Tage des aktuellen Monats
  for (let d = 1; d <= daysInMonth; d++) {
    allGridDays.push({
      dateObj: new Date(calCurrentYear, calCurrentMonth, d),
      dayNum: d,
      isCurrentMonth: true,
    });
  }

  // Tage des nächsten Monats
  const nextPadding =
    allGridDays.length % 7 === 0 ? 0 : 7 - (allGridDays.length % 7);
  for (let d = 1; d <= nextPadding; d++) {
    allGridDays.push({
      dateObj: new Date(calCurrentYear, calCurrentMonth + 1, d),
      dayNum: d,
      isCurrentMonth: false,
    });
  }

  // Wochenweise rendern (KW-Spalte links + 7 Wochentage)
  for (let w = 0; w < allGridDays.length; w += 7) {
    const mondayDay = allGridDays[w];
    const kwNum = getISOWeekNumber(mondayDay.dateObj);

    // KW-Zelle
    const kwCell = document.createElement("div");
    kwCell.className = "calendar-kw-cell";
    kwCell.title = `Kalenderwoche ${kwNum}`;
    kwCell.textContent = kwNum;
    const lateDays = allGridDays.slice(w, w + 7).filter((day) =>
      peterShift(shiftDateString(day.dateObj))?.type === "late",
    );
    if (lateDays.length) {
      const marker = document.createElement("span");
      marker.className = "shift-marker peter shift-week-marker";
      marker.setAttribute("aria-hidden", "true");
      kwCell.appendChild(marker);
      kwCell.title = `Kalenderwoche ${kwNum} · Peter: Spätschicht (${lateDays.map((day) => formatDateObj(shiftDateString(day.dateObj)).formattedLong).join(", ")})`;
      kwCell.setAttribute("aria-label", kwCell.title);
    }
    gridEl.appendChild(kwCell);

    // 7 Wochentags-Zellen
    for (let dIdx = 0; dIdx < 7; dIdx++) {
      const dayInfo = allGridDays[w + dIdx];
      const dateStr = `${dayInfo.dateObj.getFullYear()}-${String(dayInfo.dateObj.getMonth() + 1).padStart(2, "0")}-${String(dayInfo.dayNum).padStart(2, "0")}`;

      const cell = document.createElement("div");
      const holiday = nrwHoliday(dateStr);
      const weekend = dIdx >= 5;

      if (!dayInfo.isCurrentMonth) {
        cell.className = "calendar-day-cell other-month";
        cell.innerHTML = `<span>${dayInfo.dayNum}</span>`;
      } else {
        const isToday = dateStr === todayStr;
        const isSelected = dateStr === selectedCalendarDate;
        const eventsOnDay = allEvents.filter(
          (ev) => isFixedDateEvent(ev) && ev.Datum === dateStr,
        );
        const hasEvents = eventsOnDay.length > 0;

        let classes = ["calendar-day-cell"];
        if (isToday) classes.push("today");
        if (isSelected) classes.push("selected");
        if (hasEvents) classes.push("has-events");
        if (weekend) classes.push("weekend");
        if (holiday) classes.push("holiday");

        cell.className = classes.join(" ");
        cell.innerHTML = `<span class="cal-day-num">${dayInfo.dayNum}</span>`;
        cell.onclick = () => { window.selectCalendarDay(dateStr); renderShiftDay(); };
        const shifts = shiftDescription(dateStr);
        cell.title = [holiday, ...shifts].filter(Boolean).join(" · ");
        if (shiftEntries[`dani_${dateStr}`]) {
          const marker = document.createElement("span");
          marker.className = "shift-marker dani shift-day-marker";
          marker.setAttribute("aria-label", "Dani: Arbeit");
          cell.querySelector(".cal-day-num").appendChild(marker);
        }

        if (hasEvents) {
          const dayCats = [
            ...new Set(eventsOnDay.map((ev) => ev.Kategorie || "Sonstiges")),
          ];
          const primaryCatColor = getCategoryColor(dayCats[0]);

          if (!isSelected) {
            if (dayCats.length === 1) {
              cell.style.background = primaryCatColor.bg;
            } else {
              const step = 100 / dayCats.length;
              const gradientStops = dayCats
                .map((cat, idx) => {
                  const bg = getCategoryColor(cat).bg;
                  const start =
                    idx === 0 ? "0%" : `${(idx * step + 1).toFixed(1)}%`;
                  const end =
                    idx === dayCats.length - 1
                      ? "100%"
                      : `${((idx + 1) * step - 1).toFixed(1)}%`;
                  return `${bg} ${start}, ${bg} ${end}`;
                })
                .join(", ");
              cell.style.background = `linear-gradient(135deg, ${gradientStops})`;
            }
          }

          const iconsRow = document.createElement("div");
          iconsRow.className = "calendar-day-icons";

          const uniqueIcons = [];
          eventsOnDay.forEach((ev) => {
            const catStyle = getCategoryColor(ev.Kategorie);
            const icon = catStyle.icon || "pin";
            if (!uniqueIcons.includes(icon)) uniqueIcons.push(icon);
          });

          uniqueIcons.slice(0, 2).forEach((icon) => {
            const iconSpan = document.createElement("span");
            iconSpan.className = "cal-day-icon";
            iconSpan.innerHTML = uiIcon(icon) || escapeLokalHtml(icon);
            iconsRow.appendChild(iconSpan);
          });

          if (uniqueIcons.length > 2) {
            const moreSpan = document.createElement("span");
            moreSpan.className = "cal-day-more";
            moreSpan.textContent = `+${uniqueIcons.length - 2}`;
            iconsRow.appendChild(moreSpan);
          }

          cell.appendChild(iconsRow);
        }
      }

      gridEl.appendChild(cell);
    }
  }

  renderShiftDay();
  initCalendarSwipeGestures();
}
window.renderCalendarWidget = renderCalendarWidget;

function initCalendarSwipeGestures() {
  const calWidget = document.getElementById("calendar-widget");
  if (!calWidget || calWidget.dataset.swipeInit) return;
  calWidget.dataset.swipeInit = "true";

  // --- 1. Touchscreen Gesten (iPhone / iPad / Android) ---
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  calWidget.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    },
    { passive: true },
  );

  calWidget.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;
      const duration = Date.now() - touchStartTime;

      if (
        Math.abs(deltaX) >= 40 &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.5 &&
        duration <= 600
      ) {
        if (deltaX < 0) {
          window.navCalendarMonth(1);
          if (navigator.vibrate) navigator.vibrate(10);
        } else {
          window.navCalendarMonth(-1);
          if (navigator.vibrate) navigator.vibrate(10);
        }
      }
    },
    { passive: true },
  );

  // --- 2. MacBook Trackpad Zwei-Finger-Wischen (wheel Event) ---
  let wheelCooldown = false;
  calWidget.addEventListener(
    "wheel",
    (e) => {
      if (wheelCooldown) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      if (absX >= 30 && absX > absY * 1.2) {
        wheelCooldown = true;
        if (e.deltaX > 0) {
          // Trackpad-Wisch nach links -> Nächster Monat
          window.navCalendarMonth(1);
        } else {
          // Trackpad-Wisch nach rechts -> Vorheriger Monat
          window.navCalendarMonth(-1);
        }
        setTimeout(() => {
          wheelCooldown = false;
        }, 450);
      }
    },
    { passive: true },
  );

  // --- 3. Maus / Trackpad Klick & Ziehen (Pointer Drag) ---
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerStartTime = 0;
  let isPointerDown = false;

  calWidget.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return; // Touch läuft separat über touchstart/touchend
    if (e.button !== 0) return; // Nur linke Maustaste
    isPointerDown = true;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    pointerStartTime = Date.now();
  });

  calWidget.addEventListener("pointerup", (e) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    const deltaX = e.clientX - pointerStartX;
    const deltaY = e.clientY - pointerStartY;
    const duration = Date.now() - pointerStartTime;

    if (
      Math.abs(deltaX) >= 40 &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.5 &&
      duration <= 700
    ) {
      if (deltaX < 0) {
        window.navCalendarMonth(1);
      } else {
        window.navCalendarMonth(-1);
      }
    }
  });

  calWidget.addEventListener("pointercancel", () => {
    isPointerDown = false;
  });
}

window.navCalendarMonth = function (delta) {
  calCurrentMonth += delta;
  if (calCurrentMonth > 11) {
    calCurrentMonth = 0;
    calCurrentYear += 1;
  } else if (calCurrentMonth < 0) {
    calCurrentMonth = 11;
    calCurrentYear -= 1;
  }
  renderCalendarWidget();

  // Sanfte Slide-Animation auslösen
  const daysGrid = document.getElementById("calendar-days-grid");
  if (daysGrid) {
    const animClass = delta > 0 ? "cal-slide-next" : "cal-slide-prev";
    daysGrid.classList.remove("cal-slide-next", "cal-slide-prev");
    void daysGrid.offsetWidth; // Reflow erzwingen
    daysGrid.classList.add(animClass);
  }
};

window.navCalendarToday = function () {
  const today = new Date();
  calCurrentYear = today.getFullYear();
  calCurrentMonth = today.getMonth();
  selectedCalendarDate = null;
  renderCalendarWidget();
  filterAndRender();
};

window.clearDateFilter = function () {
  selectedCalendarDate = null;
  renderCalendarWidget();
  filterAndRender();
};

window.selectCalendarDay = function (dateStr) {
  if (selectedCalendarDate === dateStr) {
    selectedCalendarDate = null;
  } else {
    selectedCalendarDate = dateStr;
  }
  renderCalendarWidget();
  filterAndRender();
};

window.setTimeframeFilter = function (timeframeKey, el) {
  selectedTimeframe = timeframeKey;
  document
    .querySelectorAll("#timeframe-container .timeframe-chip")
    .forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");
  selectedCalendarDate = null;
  renderCalendarWidget();
  filterAndRender();
};

function filterAndRender() {
  const searchEl = document.getElementById("event-search");
  const sortEl = document.getElementById("event-sort");
  const sectionTitleEl = document.getElementById("events-section-title");
  const sectionCountEl = document.getElementById("events-section-count");
  const clearBtn = document.getElementById("btn-clear-date-filter");
  const eventsTabEl = document.getElementById("termine");

  if (eventsTabEl) {
    eventsTabEl.classList.toggle(
      "has-selected-calendar-day",
      Boolean(selectedCalendarDate),
    );
  }

  const query = (searchEl ? searchEl.value : "").toLowerCase().trim();
  const sortType = sortEl ? sortEl.value : "upcoming";
  const filterCount = Number(selectedTimeframe !== "30d") + Number(selectedCategory !== "Alle") + Number(sortType !== "upcoming");
  const filterCountEl = document.getElementById("event-filter-count");
  if (filterCountEl) {
    filterCountEl.textContent = filterCount;
    filterCountEl.hidden = filterCount === 0;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const nowStr = `${currentYear}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  // Bounds Berechnungen für Zeiträume
  const future30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const future30Str = `${future30.getFullYear()}-${String(future30.getMonth() + 1).padStart(2, "0")}-${String(future30.getDate()).padStart(2, "0")}`;

  const future60 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const future60Str = `${future60.getFullYear()}-${String(future60.getMonth() + 1).padStart(2, "0")}-${String(future60.getDate()).padStart(2, "0")}`;

  const endOfYearStr = `${currentYear}-12-31`;
  const nextYear = currentYear + 1;
  const startNextYearStr = `${nextYear}-01-01`;
  const endNextYearStr = `${nextYear}-12-31`;

  let filtered = [];

  if (selectedCalendarDate) {
    // Bestimmter Tag im Kalender ausgewählt
    filtered = allEvents.filter(
      (ev) => isFixedDateEvent(ev) && ev.Datum === selectedCalendarDate,
    );
    const formatted = formatDateObj(selectedCalendarDate).formattedLong;
    if (sectionTitleEl) sectionTitleEl.textContent = formatted;
    if (clearBtn) {
      clearBtn.style.display = "inline-block";
      clearBtn.innerHTML = `${uiIcon("close")} Filter zurücksetzen`;
    }
  } else {
    // Zeitraum-Filterung (oder Vollsuche bei Query/Sortierung)
    filtered = allEvents.filter((ev) => {
      if (!isFixedDateEvent(ev)) return false;
      if (query || (sortType !== "upcoming" && selectedTimeframe === "all"))
        return true;

      if (selectedTimeframe === "30d") {
        return ev.Datum >= nowStr && ev.Datum <= future30Str;
      } else if (selectedTimeframe === "60d") {
        return ev.Datum >= nowStr && ev.Datum <= future60Str;
      } else if (selectedTimeframe === "this_year") {
        return ev.Datum >= nowStr && ev.Datum <= endOfYearStr;
      } else if (selectedTimeframe === "next_year") {
        return ev.Datum >= startNextYearStr && ev.Datum <= endNextYearStr;
      } else {
        // 'all'
        return ev.Datum >= nowStr;
      }
    });

    if (sectionTitleEl) {
      const timeframeLabels = {
        "30d": "nächste 30 Tage",
        "60d": "nächste 60 Tage",
        this_year: `dieses Jahr ${currentYear}`,
        next_year: `nächstes Jahr ${nextYear}`,
        all: "alle anstehenden",
      };
      const tfText = timeframeLabels[selectedTimeframe] || "anstehend";
      sectionTitleEl.textContent = query
        ? `Suchergebnisse (${filtered.length})`
        : `Anstehend (${tfText} • ${filtered.length})`;
    }
    if (clearBtn) clearBtn.style.display = "none";
  }

  // Filter nach Kategorie & Query
  const matchesActiveFilters = (ev) => {
    if (!ev) return false;
    const matchesCategory =
      selectedCategory === "Alle" || ev.Kategorie === selectedCategory;
    const matchesQuery =
      !query ||
      (ev.Titel && ev.Titel.toLowerCase().includes(query)) ||
      (ev.Ort && ev.Ort.toLowerCase().includes(query)) ||
      (ev.Ersteller && ev.Ersteller.toLowerCase().includes(query)) ||
      (ev.Beschreibung && ev.Beschreibung.toLowerCase().includes(query));
    return matchesCategory && matchesQuery;
  };
  filtered = filtered.filter(matchesActiveFilters);

  // Zeiträume erscheinen in der Liste nur einmal; Serientermine bleiben einzeln.
  const seenRanges = new Set();
  filtered = filtered.filter((ev) => {
    if (!ev.rangeStart) return true;
    if (seenRanges.has(ev.baseId)) return false;
    seenRanges.add(ev.baseId);
    return true;
  });

  // Sortierung
  filtered.sort((a, b) => {
    const dateA = a.Datum || "9999-99-99";
    const dateB = b.Datum || "9999-99-99";
    const timeA = a.Uhrzeit || "00:00";
    const timeB = b.Uhrzeit || "00:00";
    const fullA = `${dateA}T${timeA}`;
    const fullB = `${dateB}T${timeB}`;

    if (selectedCalendarDate || sortType === "upcoming") {
      return fullA.localeCompare(fullB);
    } else if (sortType === "newest") {
      const tA =
        a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
      const tB =
        b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
      return tB - tA;
    } else if (sortType === "alpha") {
      return (a.Titel || "").localeCompare(b.Titel || "", "de");
    }
    return 0;
  });

  if (sectionCountEl) {
    if (selectedCalendarDate) {
      sectionCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "Termin" : "Termine"}`;
      sectionCountEl.style.display = "inline-flex";
    } else {
      sectionCountEl.textContent = "";
      sectionCountEl.style.display = "none";
    }
  }

  if (!selectedCalendarDate && sectionTitleEl) {
    sectionTitleEl.textContent = sectionTitleEl.textContent.replace(/\d+\)$/, `${filtered.length})`);
  }

  renderEvents(filtered);
  filterAndRenderUndated();
}
window.filterAndRender = filterAndRender;

window.toggleEventFilters = function () {
  const panel = document.getElementById("event-filters-panel");
  const toggle = document.getElementById("event-filters-toggle");
  panel.hidden = !panel.hidden;
  toggle.setAttribute("aria-expanded", String(!panel.hidden));
};

window.resetEventFilters = function () {
  selectedTimeframe = "30d";
  selectedCategory = "Alle";
  const sort = document.getElementById("event-sort");
  if (sort) sort.value = "upcoming";
  document.querySelectorAll("#timeframe-container .timeframe-chip").forEach((chip, index) => chip.classList.toggle("active", index === 0));
  document.querySelectorAll("#filter-container .filter-chip").forEach((chip, index) => chip.classList.toggle("active", index === 0));
  filterAndRender();
};

window.selectCategory = function (name, el) {
  selectedCategory = name;
  document
    .querySelectorAll("#filter-container .filter-chip")
    .forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");
  filterAndRender();
};

// ==========================================
// 8. Event Detail Modal & RSVP
// ==========================================
function showEventDetails(data) {
  currentDetailData = data;
  const overlay = document.getElementById("event-detail-overlay");
  const countdown = getCountdownInfo(data.Datum);
  const rsvpSection = document.getElementById("detail-rsvp-section");
  if (rsvpSection) {
    rsvpSection.style.display = isFixedDateEvent(data) ? "" : "none";
  }

  document.getElementById("detail-title").textContent = data.Titel;

  const catTag = document.getElementById("detail-category-tag");
  const catColor = getCategoryColor(data.Kategorie);
  catTag.innerHTML = `${catColor.icon ? uiIcon(catColor.icon) : ""}${escapeLokalHtml(data.Kategorie || "Sonstiges")}`;
  catTag.style.display = "inline-flex";
  catTag.style.alignItems = "center";
  catTag.style.gap = "4px";
  catTag.style.color = catColor.color;
  catTag.style.background = catColor.bg;
  catTag.style.borderColor = catColor.border;
  catTag.style.fontWeight = "700";

  const ageTag = document.getElementById("detail-age-tag");
  if (ageTag) {
    if (data.Kategorie === "Geburtstag" && data.Geburtsjahr && !data.DatumFlexibel) {
      const evYear = parseInt(
        data.Datum ? data.Datum.split("-")[0] : new Date().getFullYear(),
      );
      const bYear = parseInt(data.Geburtsjahr);
      if (evYear && bYear && evYear >= bYear) {
        const age = evYear - bYear;
        const isRound =
          age % 10 === 0 ||
          age === 18 ||
          age === 25 ||
          age === 75 ||
          age === 85 ||
          age === 95;
        ageTag.innerHTML = isRound
          ? `${uiIcon("sparkle")} ${age}. Geburtstag (Runder Jubeltag!)`
          : `${uiIcon("cake")} ${age}. Geburtstag (Geb. ${bYear})`;
        ageTag.className = `age-badge ${isRound ? "round-jubilee" : ""}`;
        ageTag.style.display = "inline-flex";
      } else {
        ageTag.style.display = "none";
      }
    } else {
      ageTag.style.display = "none";
    }
  }

  const recTag = document.getElementById("detail-recurrence-tag");
  if (recTag) {
    const recLabels = {
      weekly: "Wöchentlich",
      biweekly: "Alle 2 Wochen",
      monthly: "Monatlich",
      every2months: "Alle 2 Monate",
      every3months: "Alle 3 Monate",
      yearly: "Jährlich",
    };
    if (!data.DatumFlexibel && data.Wiederholung && recLabels[data.Wiederholung]) {
      recTag.innerHTML = `${uiIcon("repeat")} ${recLabels[data.Wiederholung]}`;
      recTag.style.display = "inline-flex";
    } else {
      recTag.style.display = "none";
    }
  }

  const dateRangeTag = document.getElementById("detail-daterange-tag");
  if (dateRangeTag) {
    if (
      data.Kategorie === "Urlaub / Abwesend" &&
      !data.DatumFlexibel &&
      data.Enddatum &&
      data.Enddatum > data.Datum
    ) {
      dateRangeTag.innerHTML = `${uiIcon("sun")} Bis ${formatDateObj(data.Enddatum).day}.${formatDateObj(data.Enddatum).monthShort}`;
      dateRangeTag.style.display = "inline-flex";
      dateRangeTag.style.color = catColor.color;
      dateRangeTag.style.background = catColor.bg;
      dateRangeTag.style.borderColor = catColor.border;
    } else {
      dateRangeTag.style.display = "none";
    }
  }

  const cdContainer = document.getElementById("detail-countdown");
  if (!data.DatumFlexibel && countdown.badgeText) {
    cdContainer.innerHTML = `<span class="countdown-badge ${countdown.badgeClass}" style="font-size: 0.75rem; padding: 4px 10px;">${countdown.badgeText}</span>`;
    cdContainer.style.display = "block";
  } else {
    cdContainer.style.display = "none";
  }

  let dateDisplayStr = data.DatumFlexibel && data.Enddatum
    ? `Möglicher Zeitraum: ${formatDateObj(data.Datum).formattedLong} – ${formatDateObj(data.Enddatum).formattedLong}`
    : data.DatumFlexibel
      ? "Möglicher Zeitraum noch offen"
      : data.Datum
        ? formatDateObj(data.Datum).formattedLong
        : "Noch kein Datum festgelegt";
  if (
    !data.DatumFlexibel &&
    data.Enddatum &&
    data.Enddatum > (data.rangeStart || data.Datum)
  ) {
    dateDisplayStr = `${formatDateObj(data.rangeStart || data.Datum).formattedLong} – ${formatDateObj(data.Enddatum).formattedLong}`;
  }

  const isAllDay = data.isAllDay || !data.Uhrzeit;
  document.getElementById("detail-date-str").textContent = dateDisplayStr;
  document.getElementById("detail-time-str").textContent =
    !data.Datum || data.DatumFlexibel
      ? "Uhrzeit noch offen"
      : isAllDay
        ? "Ganztägig"
        : `${data.Uhrzeit} Uhr`;
  document.getElementById("detail-location-str").textContent =
    data.Ort || "Wird noch bekanntgegeben";
  document.getElementById("detail-author-str").textContent =
    data.Ersteller || "Unbekannt";

  const authorAvatarImg = document.getElementById("detail-author-avatar");
  if (authorAvatarImg) {
    if (data.Ersteller) {
      authorAvatarImg.onerror = () => {
        authorAvatarImg.src = "logo.png";
      };
      authorAvatarImg.src = getAuthorAvatarPath(data.Ersteller);
    } else {
      authorAvatarImg.src = "logo.png";
    }
  }

  const linkBtn = document.getElementById("btn-open-link");
  const calendarBtn = document.getElementById("btn-export-calendar");
  const actionsCont = document.getElementById("detail-actions-container");
  const targetLink = data.OrtLink || data.Link;

  let hasAction = false;
  if (targetLink && linkBtn) {
    linkBtn.href = targetLink;
    linkBtn.style.display = "flex";
    hasAction = true;
  } else if (linkBtn) {
    linkBtn.style.display = "none";
  }
  if (calendarBtn) {
    calendarBtn.style.display = isFixedDateEvent(data) ? "flex" : "none";
    if (isFixedDateEvent(data)) hasAction = true;
  }

  if (actionsCont) {
    actionsCont.style.display = hasAction ? "flex" : "none";
  }

  renderDetailRSVP(data);
  renderDetailChecklist(data);

  const notesSection = document.getElementById("detail-notes-section");
  const notesEl = document.getElementById("detail-notes");
  if (data.Beschreibung && data.Beschreibung.trim() !== "") {
    notesEl.textContent = data.Beschreibung;
    notesSection.style.display = "block";
  } else {
    notesSection.style.display = "none";
  }

  overlay.style.display = "flex";
}
window.showEventDetails = showEventDetails;

// Eine einzelne ausgewählte Instanz als Kalenderdatei übernehmen.
window.exportEventToCalendar = async function () {
  const event = currentDetailData;
  if (!event || !isFixedDateEvent(event)) return;
  const escapeIcs = (value) => String(value || "").replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const compactDate = (value) => value.replace(/-/g, "");
  const nextDay = (value) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  };
  const allDay = !!event.isAllDay || !event.Uhrzeit;
  const base = rawEvents.find((item) => item.id === (event.baseId || event.id));
  const isRange = base?.Enddatum && base.Enddatum > base.Datum;
  const start = isRange ? base.Datum : event.Datum;
  const end = isRange ? base.Enddatum : start;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Klapsentouren//Kalender//DE", "BEGIN:VEVENT",
    `UID:${escapeIcs(`${event.baseId || event.id}-${start}@klapsencal.app`)}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `SUMMARY:${escapeIcs(event.Titel)}`];
  if (allDay) {
    lines.push(`DTSTART;VALUE=DATE:${compactDate(start)}`, `DTEND;VALUE=DATE:${compactDate(nextDay(end))}`);
  } else {
    const [year, month, day] = start.split("-").map(Number);
    const [hour, minute] = event.Uhrzeit.split(":").map(Number);
    const wallTime = Date.UTC(year, month - 1, day, hour, minute);
    const offset = (timestamp) => {
      const zone = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", timeZoneName: "longOffset" })
        .formatToParts(new Date(timestamp)).find((part) => part.type === "timeZoneName").value;
      const match = zone.match(/^GMT([+-])(\d{2}):(\d{2})$/);
      if (!match) throw new Error("Zeitzone nicht verfügbar");
      return (match[1] === "+" ? 1 : -1) * (Number(match[2]) * 60 + Number(match[3])) * 60000;
    };
    const utc = new Date(wallTime - offset(wallTime - offset(wallTime)));
    const formatUtc = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    lines.push(`DTSTART:${formatUtc(utc)}`, `DTEND:${formatUtc(new Date(utc.getTime() + 3600000))}`);
  }
  if (event.Ort) lines.push(`LOCATION:${escapeIcs(event.Ort)}`);
  const description = [event.Beschreibung, !allDay ? "Die Dauer wurde mit einer Stunde eingetragen." : ""].filter(Boolean).join("\n");
  if (description) lines.push(`DESCRIPTION:${escapeIcs(description)}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  // Kalenderdateien begrenzen jede Zeile auf 75 Bytes, einschließlich UTF-8-Zeichen.
  const encoder = new TextEncoder();
  const folded = lines.map((line) => {
    let result = "", length = 0;
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (length + size > 75) { result += "\r\n "; length = 1; }
      result += character; length += size;
    }
    return result;
  }).join("\r\n") + "\r\n";
  const file = new File([folded], "termin.ics", { type: "text/calendar;charset=utf-8" });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: event.Titel });
    } else {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url; link.download = "termin.ics"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  } catch (error) {
    if (error.name !== "AbortError") window.showAppModal("Kalenderdatei", "Der Termin konnte nicht geöffnet werden. Bitte versuche es erneut.");
  }
};

window.rateCurrentEventLocation = function () {
  if (!currentDetailData) return;
  const ev = currentDetailData;
  window.closeEventDetails();
  const lokalTabBtn =
    document.querySelector(".tab-item[onclick*='lokale']") ||
    document.querySelector(".tab-item[onclick*='einkehr']");
  if (lokalTabBtn && typeof window.switchTab === "function") {
    window.switchTab("lokale", lokalTabBtn);
  }
  window.openLokalModal(null, {
    name: ev.Ort || ev.Titel || "",
    ort: ev.Ort || "",
    datum: ev.Datum || "",
    link: ev.OrtLink || ev.Link || "",
    author: ev.Ersteller || "",
    teilnehmer: ev.Teilnehmer || {},
  });
};

let currentGuestsData = { adults: 0, children: 0 };

window.openGuestsModal = function () {
  if (!currentDetailData) return;
  const g = currentDetailData.Gäste || { adults: 0, children: 0 };
  currentGuestsData = {
    adults: parseInt(g.adults) || 0,
    children: parseInt(g.children) || 0,
  };

  document.getElementById("guest-adults-count").textContent =
    currentGuestsData.adults;
  document.getElementById("guest-children-count").textContent =
    currentGuestsData.children;
  document.getElementById("guests-modal-container").style.display = "flex";
};

window.closeGuestsModal = function () {
  document.getElementById("guests-modal-container").style.display = "none";
};

window.changeGuestCount = function (type, delta) {
  if (type === "adults") {
    currentGuestsData.adults = Math.max(0, currentGuestsData.adults + delta);
    document.getElementById("guest-adults-count").textContent =
      currentGuestsData.adults;
  } else if (type === "children") {
    currentGuestsData.children = Math.max(
      0,
      currentGuestsData.children + delta,
    );
    document.getElementById("guest-children-count").textContent =
      currentGuestsData.children;
  }
};

window.saveGuestsModal = async function () {
  if (!currentDetailData) return;
  window.closeGuestsModal();
  window.showLoading(true, "Gäste werden gespeichert...");

  const targetDocId = currentDetailData.baseId || currentDetailData.id;
  try {
    await ensureAuth();
    await updateDoc(doc(db, "data_termine", targetDocId), {
      Gäste: { ...currentGuestsData },
      lastAction: "update",
    });
  } catch (err) {
    console.error("Fehler beim Speichern der Gäste:", err);
    window.showAppModal(
      "Fehler",
      "Konnte Gäste nicht speichern: " + err.message,
    );
  } finally {
    window.showLoading(false);
  }
};

function renderDetailRSVP(data) {
  const container = document.getElementById("rsvp-members-container");
  container.innerHTML = "";
  const rsvp = data.Teilnehmer || {};

  const rsvpTitle = document.getElementById("detail-rsvp-title");
  if (rsvpTitle) {
      rsvpTitle.innerHTML =
      data.Kategorie === "Urlaub / Abwesend"
        ? `${uiIcon("sun")} Wer ist abwesend?`
        : `${uiIcon("users")} Wer ist dabei?`;
  }

  const guests = data.Gäste || { adults: 0, children: 0 };
  const gAdults = parseInt(guests.adults) || 0;
  const gChildren = parseInt(guests.children) || 0;

  const yesMembers = Object.keys(rsvp).filter((name) => rsvp[name] === "yes");
  const adultYesCount = yesMembers.filter((n) => !isChild(n)).length + gAdults;
  const childYesCount = yesMembers.filter((n) => isChild(n)).length + gChildren;
  const totalYesCount = adultYesCount + childYesCount;

  const totalEl = document.getElementById("rsvp-total-count");
  const adultsEl = document.getElementById("rsvp-adults-count");
  const childrenEl = document.getElementById("rsvp-children-count");

  if (totalEl) totalEl.textContent = totalYesCount;
  if (adultsEl) adultsEl.textContent = adultYesCount;
  if (childrenEl) childrenEl.textContent = childYesCount;

  // Nur tatsächlich teilnehmende Gruppenmitglieder auflisten (Read-Only)
  if (yesMembers.length === 0 && gAdults + gChildren === 0) {
    container.innerHTML = `
            <div style="grid-column: 1 / -1; color: #94a3b8; font-size: 0.82rem; font-style: italic; padding: 4px 0;">
                Noch keine Teilnehmer ausgewählt. Zum Anpassen bitte „Bearbeiten“ öffnen.
            </div>
        `;
    return;
  }

  yesMembers.forEach((name) => {
    const card = document.createElement("div");
    card.className = "rsvp-card status-yes rsvp-card-readonly";

    const child = isChild(name);
    const roleBadge = child
      ? '<span class="rsvp-role-badge child">Kind</span>'
      : '<span class="rsvp-role-badge adult">Erw.</span>';

    card.innerHTML = `
            <img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" class="rsvp-card-avatar" alt="${name}">
            <div class="rsvp-info">
                <span class="rsvp-name">${name}</span>
                ${roleBadge}
            </div>
            <span class="rsvp-badge-icon">✓</span>
        `;
    container.appendChild(card);
  });

  // Gast-Karte für zusätzliche Gäste (Read-Only)
  const totalGuests = gAdults + gChildren;
  if (totalGuests > 0) {
    const guestCard = document.createElement("div");
    guestCard.className = "rsvp-card rsvp-card-guest rsvp-card-readonly";
    guestCard.innerHTML = `
            <div class="rsvp-empty-icon">${uiIcon("sparkle")}</div>
            <div class="rsvp-info">
                <span class="rsvp-name" style="color: #34d399;">Gäste (${totalGuests})</span>
                <span style="font-size: 0.68rem; color: #cbd5e1;">${gAdults} Erw. • ${gChildren} Ki.</span>
            </div>
            <span class="rsvp-badge-icon">✓</span>
        `;
    container.appendChild(guestCard);
  }
}

function renderDetailChecklist(data) {
  const section = document.getElementById("detail-checklist-section");
  const container = document.getElementById("detail-checklist-items");
  const items = data.Mitbringliste || [];

  if (items.length === 0) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";
  container.innerHTML = items
    .map(
      (item, idx) => `
        <div class="checklist-item-row ${item.checked ? "checked" : ""}" onclick="window.toggleEventTask(${idx})">
            <div class="checklist-checkbox">✓</div>
            <span class="checklist-name">${item.name || item}</span>
            <span class="checklist-status-label">${item.checked ? "Erledigt" : "Fehlt noch"}</span>
        </div>
    `,
    )
    .join("");
}

window.toggleEventTask = async function (idx) {
  if (!currentDetailData) return;
  const items = (currentDetailData.Mitbringliste || []).map((item) =>
    typeof item === "string" ? { name: item, checked: false } : { ...item },
  );
  if (!items[idx]) return;

  items[idx].checked = !items[idx].checked;
  const targetDocId = currentDetailData.baseId || currentDetailData.id;
  try {
    await ensureAuth();
    await updateDoc(doc(db, "data_termine", targetDocId), {
      Mitbringliste: items,
      lastAction: "update",
    });
  } catch (err) {
    console.error("Fehler beim Abhaken der Aufgabe:", err);
  }
};

window.closeEventDetails = function () {
  document.getElementById("event-detail-overlay").style.display = "none";
  currentDetailData = null;
};

// ==========================================
// 9. Aufgaben & Anschaffungen ("Was fehlt?") Tab
// ==========================================
let currentAufgabenSubTab = "anschaffungen";
window.currentAufgabenSubTab = currentAufgabenSubTab;

function switchAufgabenSubTab(subTab) {
  if (!["anschaffungen", "stauder"].includes(subTab)) subTab = "anschaffungen";
  currentAufgabenSubTab = subTab;
  window.currentAufgabenSubTab = subTab;

  const contentEl = document.getElementById("content");
  if (contentEl) {
    contentEl.scrollTop = 0;
  }
  window.scrollTo(0, 0);

  const btnPurchases = document.getElementById("seg-btn-purchases");
  const btnStauder = document.getElementById("seg-btn-stauder");
  const viewPurchases = document.getElementById("subview-purchases");
  const viewStauder = document.getElementById("subview-stauder");
  const subTitle = document.getElementById("header-sub-title");

  // Deaktivieren aller Buttons und Ausblenden aller Subviews
  if (btnPurchases) btnPurchases.classList.remove("active");
  if (btnStauder) btnStauder.classList.remove("active");
  if (viewPurchases) viewPurchases.style.display = "none";
  if (viewStauder) viewStauder.style.display = "none";

  if (subTab === "anschaffungen") {
    if (btnPurchases) btnPurchases.classList.add("active");
    if (viewPurchases) {
      viewPurchases.style.display = "block";
      if (typeof window.renderPurchasesView === "function") {
        window.renderPurchasesView();
      }
    }
    if (subTitle) subTitle.textContent = "Offene Anschaffungen & Budget";
  } else if (subTab === "stauder") {
    if (btnStauder) btnStauder.classList.add("active");
    if (viewStauder) {
      viewStauder.style.display = "block";
      if (typeof window.renderStauderView === "function") {
        window.renderStauderView();
      }
      if (typeof window.renderStauderKistenView === "function") {
        window.renderStauderKistenView();
      }
    }
    if (subTitle) subTitle.textContent = "Stauder Kronkorken & Kisten";
  }
}
window.switchAufgabenSubTab = switchAufgabenSubTab;

window.currentKasseSubTab = "kasse";
window.switchKasseSubTab = function (subTab) {
  const selected = subTab === "ausgaben" ? "ausgaben" : "kasse";
  window.currentKasseSubTab = selected;
  for (const [name, buttonId, viewId] of [
    ["kasse", "seg-btn-kasse", "subview-kasse"],
    ["ausgaben", "seg-btn-expenses", "subview-expenses"],
  ]) {
    const active = name === selected;
    const button = document.getElementById(buttonId);
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(viewId).style.display = active ? "block" : "none";
  }
  document.getElementById("header-sub-title").textContent = selected === "ausgaben" ? "Ausgaben" : "Gemeinschaftskasse";
  const content = document.getElementById("content");
  if (content) content.scrollTop = 0;
  window.scrollTo(0, 0);
  if (selected === "kasse" && typeof window.renderKasseView === "function") window.renderKasseView();
};

// Ausgaben und Zahlungen werden in Cent gespeichert, damit die Summe exakt bleibt.
const expenseFamilies = {
  Zalewski: ["Mone", "Peter", "Alexander"],
  Schwabschmi: ["Nic", "Tristan", "Daniel", "Dani"],
  Tornau: ["Simon", "Emily", "Tanja", "Thorsten"],
};
let expenseEntries = [];
let expenseSaving = false;
const expandedPaidExpenses = new Set();

function expenseEscape(value) {
  const el = document.createElement("span");
  el.textContent = String(value ?? "");
  return el.innerHTML;
}

function initExpensesListener() {
  onSnapshot(collection(db, "data_ausgaben"), (snapshot) => {
    expenseEntries = snapshot.docs.map((item) => {
      const data = item.data();
      return { ...data, id: item.id, ...(Array.isArray(data.people) ? { people: [...new Set(data.people.map((person) => person === "Nick" ? "Nic" : person))] } : {}) };
    });
    document.getElementById("expenses-status").textContent = "";
    renderExpenses();
  }, (error) => {
    console.error("Fehler beim Laden der Ausgaben:", error);
    document.getElementById("expenses-status").textContent = "Ausgaben konnten nicht geladen werden. Bitte Verbindung und Berechtigungen prüfen.";
  });
}

function expenseShares(entry) {
  const people = Object.entries(expenseFamilies).flatMap(([family, members]) => members.map((person) => ({ family, person })));
  const selected = people.filter(({ person }) => (entry.people || []).includes(person));
  const shares = {};
  if (!selected.length) return shares;
  const base = Math.floor(entry.cents / selected.length);
  const remainder = entry.cents % selected.length;
  selected.forEach(({ family }, index) => { shares[family] = (shares[family] || 0) + base + (index < remainder ? 1 : 0); });
  return shares;
}

function expenseAvatars(people) {
  return people.length ? `<div class="expenses-avatars" aria-label="Beteiligte: ${people.map(expenseEscape).join(", ")}">${people.map((person) => `<span class="expenses-avatar" title="${expenseEscape(person)}" aria-label="${expenseEscape(person)}">${expenseEscape(person.charAt(0))}<img src="${expenseEscape(getAuthorAvatarPath(person))}" alt="" onerror="this.style.display='none'"></span>`).join("")}</div>` : "";
}

function formatExpenseFamilyAmount(cents) {
  return `${Math.ceil(cents / 100).toLocaleString("de-DE")} €`;
}

function renderExpenses() {
  const names = Object.keys(expenseFamilies);
  const balances = Object.fromEntries(names.map((name) => [name, 0]));
  const debts = Object.fromEntries(names.map((name) => [name, Object.fromEntries(names.map((other) => [other, 0]))]));
  const entries = expenseEntries.slice().sort((a, b) => (b.createdMs || 0) - (a.createdMs || 0));
  for (const entry of entries) {
    if (!Number.isSafeInteger(entry.cents) || entry.cents <= 0) continue;
    if (entry.type === "expense" && names.includes(entry.payer) && Array.isArray(entry.people)) {
      const shares = expenseShares(entry);
      for (const [family, amount] of Object.entries(shares)) {
        if (family === entry.payer || entry.paidBy?.[family]) continue;
        balances[entry.payer] += amount;
        balances[family] -= amount;
        debts[family][entry.payer] += amount;
      }
    } else if (entry.type === "payment" && names.includes(entry.from) && names.includes(entry.to) && entry.from !== entry.to) {
      balances[entry.from] += entry.cents;
      balances[entry.to] -= entry.cents;
      debts[entry.to][entry.from] += entry.cents;
    }
  }
  const transfers = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const difference = debts[names[i]][names[j]] - debts[names[j]][names[i]];
      if (!difference) continue;
      const from = difference > 0 ? names[i] : names[j];
      const to = difference > 0 ? names[j] : names[i];
      transfers.push(`<div class="expenses-transfer-row"><span>${expenseEscape(from)}</span><span>${expenseEscape(to)}</span><strong class="expenses-transfer-amount">${formatExpenseFamilyAmount(Math.abs(difference))}</strong></div>`);
    }
  }
  const familyCards = names.map((name) => {
    return `<div class="expenses-family-card"><span>${expenseEscape(name)}</span>${expenseAvatars(expenseFamilies[name])}<strong>${formatExpenseFamilyAmount(Math.abs(balances[name]))}</strong><small>${balances[name] > 0 ? "bekommt zurück" : balances[name] < 0 ? "noch offen" : "ausgeglichen"}</small></div>`;
  }).join("");
  document.getElementById("expenses-summary").innerHTML = `<div class="expenses-family-grid">${familyCards}</div><div class="expenses-transfers"><h3>Wer zahlt an wen?</h3>${transfers.length ? `<div class="expenses-transfer-table"><div class="expenses-transfer-header"><span>Von</span><span>An</span><span>Betrag</span></div>${transfers.join("")}</div>` : "<p>Alle Familien sind ausgeglichen ✓</p>"}</div><p class="expenses-intro">Gegenseitige Anteile zwischen zwei Familien werden verrechnet.<br>Offene Beträge werden auf den nächsten vollen Euro aufgerundet (z. B. 2,14 € → 3 €).</p>`;
  const list = document.getElementById("expenses-list");
  list.innerHTML = entries.length ? entries.map((entry) => {
    const isPayment = entry.type === "payment";
    const title = isPayment ? "Zahlung" : expenseEscape(entry.description);
    const details = isPayment ? `${expenseEscape(entry.from)} → ${expenseEscape(entry.to)}` : `Bezahlt von ${expenseEscape(entry.payer)}`;
    const participants = !isPayment && Array.isArray(entry.people) ? `<div class="expenses-participants"><span class="expenses-participants-label">Für diese Personen</span><div class="expenses-participant-list">${entry.people.map((person) => `<span class="expenses-participant">${expenseAvatars([person])}<span>${expenseEscape(person)}</span></span>`).join("")}</div></div>` : "";
    const familyShares = !isPayment && Number.isSafeInteger(entry.cents) && Array.isArray(entry.people) ? Object.entries(expenseShares(entry)) : [];
    const complete = familyShares.length > 0 && familyShares.every(([family, amount]) => family === entry.payer || amount === 0 || entry.paidBy?.[family]);
    if (!complete) expandedPaidExpenses.delete(entry.id);
    const shares = familyShares.map(([family, amount]) => `<div class="expenses-share-row${family !== entry.payer && entry.paidBy?.[family] ? " is-paid" : ""}"><span class="expenses-share-family">${expenseAvatars(expenseFamilies[family].filter((person) => entry.people.includes(person)))}<span>${expenseEscape(family)}</span></span><strong>${formatExpenseFamilyAmount(amount)}</strong><span class="expenses-share-status">${family === entry.payer ? '<span class="expenses-own-paid" title="Selbst bezahlt" aria-label="Selbst bezahlt">✓</span>' : `<input type="checkbox" data-expense-paid="${expenseEscape(entry.id)}" data-family="${expenseEscape(family)}" aria-label="Anteil von ${expenseEscape(family)} als bezahlt markieren" ${entry.paidBy?.[family] ? "checked" : ""}>`}</span></div>`).join("");
    const shareTable = shares ? `<div class="expenses-share-table"><div class="expenses-share-header"><span>Familie</span><span>Anteil</span><span>Bezahlt</span></div>${shares}</div>` : "";
    const header = `<div class="expenses-entry"><strong>${title}</strong><strong>${formatEuro((Number(entry.cents) || 0) / 100)}</strong></div>`;
    const contents = `<p>${details}</p>${participants}${shareTable}`;
    if (complete) return `<div class="expenses-card expenses-timeline-entry is-paid"><details data-paid-expense="${expenseEscape(entry.id)}" ${expandedPaidExpenses.has(entry.id) ? "open" : ""}><summary>${header}<span class="expenses-paid-status">Vollständig bezahlt</span></summary>${contents}</details><button type="button" class="btn-header-action expenses-delete" data-expense-delete="${expenseEscape(entry.id)}">${uiIcon("delete")} Löschen</button></div>`;
    return `<div class="expenses-card expenses-timeline-entry">${header}${contents}</div>`;
  }).join("") : '<p class="expenses-intro">Noch keine Ausgaben eingetragen.</p>';
}

document.getElementById("expenses-list").addEventListener("toggle", (event) => {
  const details = event.target;
  if (!details.matches("details[data-paid-expense]")) return;
  if (details.open) expandedPaidExpenses.add(details.dataset.paidExpense);
  else expandedPaidExpenses.delete(details.dataset.paidExpense);
}, true);

function prepareExpenseForm() {
  const form = document.getElementById("expense-form");
  form.reset();
  const options = Object.keys(expenseFamilies).map((name) => `<option value="${name}">${name}</option>`).join("");
  const payer = document.getElementById("expense-payer");
  payer.innerHTML = '<option value="" selected>Bitte Familie auswählen</option>' + options;
  payer.classList.remove("is-invalid");
  payer.removeAttribute("aria-invalid");
  const amount = document.getElementById("expense-amount");
  amount.classList.remove("is-invalid");
  amount.removeAttribute("aria-invalid");
  document.getElementById("expense-people").innerHTML = Object.entries(expenseFamilies).map(([family, members]) => `<div class="expenses-family"><strong>${family}</strong><div>${members.map((name) => `<label><input type="checkbox" name="expense-person" value="${name}"> ${name}</label>`).join("")}</div></div>`).join("");
  document.getElementById("expense-modal").style.display = "flex";
}
window.openExpenseForm = prepareExpenseForm;
window.closeExpenseForm = () => { document.getElementById("expense-modal").style.display = "none"; };

const expensePayer = document.getElementById("expense-payer");
expensePayer.addEventListener("invalid", () => {
  expensePayer.classList.add("is-invalid");
  expensePayer.setAttribute("aria-invalid", "true");
});
expensePayer.addEventListener("change", () => {
  if (expensePayer.value) {
    expensePayer.classList.remove("is-invalid");
    expensePayer.removeAttribute("aria-invalid");
  }
});

const expenseAmount = document.getElementById("expense-amount");
expenseAmount.addEventListener("invalid", () => {
  expenseAmount.classList.add("is-invalid");
  expenseAmount.setAttribute("aria-invalid", "true");
});
expenseAmount.addEventListener("input", () => {
  if (expenseAmount.validity.valid) {
    expenseAmount.classList.remove("is-invalid");
    expenseAmount.removeAttribute("aria-invalid");
  }
});

document.getElementById("expense-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (expenseSaving) return;
  const amount = Number(document.getElementById("expense-amount").value);
  const cents = Math.round(amount * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0 || Math.abs(amount * 100 - cents) > 0.00001) {
    window.showAppModal("Ungültiger Betrag", "Bitte gib einen Betrag größer als 0 mit höchstens zwei Nachkommastellen ein.");
    return;
  }
  let entry;
    const description = document.getElementById("expense-description").value.trim();
    const selected = [...document.querySelectorAll('input[name="expense-person"]:checked')].map((input) => input.value);
    if (!description || !selected.length) {
      window.showAppModal("Angaben fehlen", "Bitte gib einen Zweck ein und wähle mindestens eine Person aus.");
      return;
    }
    entry = { type: "expense", description, payer: document.getElementById("expense-payer").value, people: selected, cents };
  expenseSaving = true;
  const submit = event.currentTarget.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Keine gültige Firebase-Sitzung");
    await addDoc(collection(db, "data_ausgaben"), { ...entry, createdMs: Date.now(), createdAt: serverTimestamp() });
    window.closeExpenseForm();
  } catch (error) {
    console.error("Fehler beim Speichern:", error);
    window.showAppModal("Fehler", "Der Eintrag konnte nicht gespeichert werden: " + error.message);
  } finally {
    expenseSaving = false;
    submit.disabled = false;
  }
});

document.getElementById("expenses-list").addEventListener("change", async (event) => {
  const checkbox = event.target.closest("[data-expense-paid]");
  if (!checkbox || !Object.hasOwn(expenseFamilies, checkbox.dataset.family)) return;
  if (!checkbox.checked && !window.confirm(`Soll der Anteil von ${checkbox.dataset.family} wieder als offen markiert werden?`)) {
    checkbox.checked = true;
    return;
  }
  checkbox.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Keine gültige Firebase-Sitzung");
    await updateDoc(doc(db, "data_ausgaben", checkbox.dataset.expensePaid), { [`paidBy.${checkbox.dataset.family}`]: checkbox.checked });
  } catch (error) {
    checkbox.checked = !checkbox.checked;
    window.showAppModal("Fehler", "Der Zahlungsstatus konnte nicht gespeichert werden: " + error.message);
  } finally {
    checkbox.disabled = false;
  }
});

document.getElementById("expenses-list").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-expense-delete]");
  if (!button) return;
  const entry = expenseEntries.find((item) => item.id === button.dataset.expenseDelete);
  if (!entry || entry.type !== "expense" || !Number.isSafeInteger(entry.cents) || !Array.isArray(entry.people)) return;
  const shares = Object.entries(expenseShares(entry));
  if (!shares.length || !shares.every(([family, amount]) => family === entry.payer || amount === 0 || entry.paidBy?.[family])) {
    window.showAppModal("Ausgabe noch offen", "Nur vollständig bezahlte Ausgaben können gelöscht werden.");
    return;
  }
  if (!window.confirm("Diese vollständig bezahlte Ausgabe wirklich löschen?")) return;
  button.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Keine gültige Firebase-Sitzung");
    await runTransaction(db, async (transaction) => {
      const ref = doc(db, "data_ausgaben", entry.id);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error("Die Ausgabe wurde bereits gelöscht.");
      const current = snapshot.data();
      if (current.type !== "expense" || !Number.isSafeInteger(current.cents) || !Array.isArray(current.people)) throw new Error("Die Ausgabe ist ungültig.");
      const normalized = { ...current, people: current.people.map((person) => person === "Nick" ? "Nic" : person) };
      const currentShares = Object.entries(expenseShares(normalized));
      if (!currentShares.length || !currentShares.every(([family, amount]) => family === current.payer || amount === 0 || current.paidBy?.[family])) throw new Error("Die Ausgabe ist nicht mehr vollständig bezahlt.");
      transaction.delete(ref);
    });
    expandedPaidExpenses.delete(entry.id);
  } catch (error) {
    button.disabled = false;
    window.showAppModal("Fehler", "Die Ausgabe konnte nicht gelöscht werden: " + error.message);
  }
});

function renderAllTasks() {
  const container = document.getElementById("all-tasks-container");
  if (!container) return;
  container.innerHTML = "";

  const now = new Date();
  const nowStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const seenBaseIds = new Set();
  const upcomingEvents = [];
  allEvents
    .filter(
      (e) =>
        isFixedDateEvent(e) &&
        e.Datum >= nowStr &&
        e.Mitbringliste &&
        e.Mitbringliste.length > 0,
    )
    .sort((a, b) => a.Datum.localeCompare(b.Datum))
    .forEach((ev) => {
      const bId = ev.baseId || ev.id;
      if (!seenBaseIds.has(bId)) {
        seenBaseIds.add(bId);
        upcomingEvents.push(ev);
      }
    });

  if (upcomingEvents.length === 0) {
    const nextEventWithoutList = allEvents
      .filter((event) => isFixedDateEvent(event) && event.Datum >= nowStr)
      .sort((a, b) => a.Datum.localeCompare(b.Datum))[0];

    renderEmptyState(container, {
      icon: nextEventWithoutList ? "🎒" : "📅",
      title: nextEventWithoutList
        ? "Noch keine Packliste hinterlegt"
        : "Keine anstehenden Termine",
      description: nextEventWithoutList
        ? "Ergänze fehlende Dinge direkt bei einem kommenden Termin."
        : "Sobald ein Termin mit Packliste ansteht, erscheinen die Aufgaben hier.",
      actionLabel: nextEventWithoutList
        ? "Packliste ergänzen"
        : "Termin planen",
      onAction: () =>
        nextEventWithoutList
          ? window.editEventById(
              nextEventWithoutList.baseId || nextEventWithoutList.id,
              true,
            )
          : window.openNewEventModal(),
    });
    return;
  }

  upcomingEvents.forEach((ev) => {
    const card = document.createElement("div");
    card.className = "event-card";
    card.style.flexDirection = "column";
    card.style.alignItems = "stretch";
    card.style.cursor = "default";

    const itemsHtml = ev.Mitbringliste.map(
      (item, idx) => `
            <div class="checklist-item-row ${item.checked ? "checked" : ""}" onclick="window.toggleGlobalTask('${ev.baseId || ev.id}', ${idx})">
                <div class="checklist-checkbox">✓</div>
                <span class="checklist-name">${item.name || item}</span>
                <span class="checklist-status-label">${item.checked ? "Erledigt" : "Fehlt noch"}</span>
            </div>
        `,
    ).join("");

    card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px; margin-bottom: 8px;">
                <h4 style="margin: 0; color: var(--accent-color); font-size: 1rem; font-weight: 800;">${ev.Titel}</h4>
                <span style="font-size: 0.75rem; color: #94a3b8;">${uiIcon("calendar")} ${formatDateObj(ev.Datum).formattedLong}</span>
            </div>
            <div>${itemsHtml}</div>
            <button type="button" class="btn-add-item" onclick="window.editEventById('${ev.baseId || ev.id}', true)" style="margin-top: 8px; padding: 8px 12px; font-size: 0.82rem; width: 100%; justify-content: center;">
                ${uiIcon("plus")} Weiteren Punkt hinzufügen
            </button>
        `;
    container.appendChild(card);
  });
}
window.renderAllTasks = renderAllTasks;

window.editEventById = function (
  eventId,
  autoAddNewItem = false,
  assignDateNow = false,
) {
  const data = allEvents.find((e) => e.id === eventId || e.baseId === eventId);
  if (!data) return;
  editingEventId = data.baseId || data.id;

  const overlay = document.getElementById("event-form-overlay");
  if (overlay) overlay.style.display = "flex";
  const titleEl = document.getElementById("event-modal-title");
  if (titleEl) titleEl.innerHTML = `${uiIcon("edit")} Termin bearbeiten`;

  document.getElementById("event-author").value = data.Ersteller || "";
  document.getElementById("event-author").dispatchEvent(new Event("change"));
  document.getElementById("event-title").value = data.Titel || "";
  const today = new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("event-date");
  if (dateInput) {
    dateInput.value = data.DatumFlexibel
      ? assignDateNow
        ? data.Datum || today
        : ""
      : data.Datum || (assignDateNow ? today : "");
  }
  const dateOpenToggle = document.getElementById("event-date-open");
  if (dateOpenToggle) {
    dateOpenToggle.checked = !isFixedDateEvent(data) && !assignDateNow;
  }
  const openRangeStart = document.getElementById("event-open-from");
  const openRangeEnd = document.getElementById("event-open-until");
  if (openRangeStart) {
    openRangeStart.value = data.DatumFlexibel ? data.Datum || "" : "";
  }
  if (openRangeEnd) {
    openRangeEnd.value = data.DatumFlexibel ? data.Enddatum || "" : "";
  }
  const endDateInput = document.getElementById("event-end-date");
  if (endDateInput) {
    endDateInput.value = data.DatumFlexibel ? "" : data.Enddatum || "";
  }
  document.getElementById("event-time").value = data.Uhrzeit || "";

  const isAllDay = !!data.isAllDay || !data.Uhrzeit;
  const allDayCheckbox = document.getElementById("event-all-day");
  if (allDayCheckbox) allDayCheckbox.checked = isAllDay;
  const timeGroup = document.getElementById("time-group");
  if (timeGroup) {
    timeGroup.style.opacity = isAllDay ? "0.35" : "1";
    timeGroup.style.pointerEvents = isAllDay ? "none" : "auto";
  }

  document.getElementById("event-location").value = data.Ort || "";
  document.getElementById("event-link").value = data.OrtLink || data.Link || "";
  document.getElementById("event-description").value = data.Beschreibung || "";

  selectedType = data.Kategorie || allCategories[0];
  document
    .querySelectorAll("#event-type-chips .selectable-chip")
    .forEach((c) => {
      c.classList.toggle("selected", c.dataset.name === selectedType);
    });

  const birthYearInput = document.getElementById("event-birth-year");
  if (birthYearInput) birthYearInput.value = data.Geburtsjahr || "";
  updateCategoryDependentFields();

  formParticipants = { ...(data.Teilnehmer || {}) };
  if (assignDateNow && data.Ersteller && !formParticipants[data.Ersteller]) {
    formParticipants[data.Ersteller] = "yes";
  }
  renderFormParticipants();

  formGuests = {
    adults: data.Gäste?.adults || 0,
    children: data.Gäste?.children || 0,
  };
  renderFormGuests();

  const recSelect = document.getElementById("event-recurrence");
  if (recSelect) {
    recSelect.value = data.Wiederholung || "none";
    const recDuration = document.getElementById("event-recurrence-duration");
    if (recDuration) {
      recDuration.value = data.WiederholungDauer || "forever";
      recDuration.style.display = recSelect.value !== "none" ? "block" : "none";
    }
  }
  updateUndatedEventFields();

  const builder = document.getElementById("items-builder-container");
  builder.innerHTML = "";
  if (data.Mitbringliste && data.Mitbringliste.length > 0) {
    data.Mitbringliste.forEach((item) =>
      addItemBuilderRow(item.name || item, !!item.checked),
    );
  }
  if (autoAddNewItem) {
    addItemBuilderRow("");
    setTimeout(() => {
      const inputs = document.querySelectorAll(
        "#items-builder-container .item-name-input",
      );
      const lastInput = inputs[inputs.length - 1];
      if (lastInput) {
        lastInput.scrollIntoView({ behavior: "smooth", block: "center" });
        lastInput.focus();
      }
    }, 150);
  }

  document.getElementById("submit-event-btn").textContent =
    "Änderungen speichern";
  document.getElementById("cancel-edit-btn").style.display = "block";
  document.getElementById("header-sub-title").textContent = "Termin bearbeiten";

  window.closeEventDetails();
};

window.toggleGlobalTask = async function (eventId, itemIdx) {
  const ev = allEvents.find((e) => e.id === eventId || e.baseId === eventId);
  if (!ev || !ev.Mitbringliste || !ev.Mitbringliste[itemIdx]) return;

  const items = ev.Mitbringliste.map((item) =>
    typeof item === "string" ? { name: item, checked: false } : { ...item },
  );
  items[itemIdx].checked = !items[itemIdx].checked;

  const targetDocId = ev.baseId || ev.id;
  try {
    await ensureAuth();
    await updateDoc(doc(db, "data_termine", targetDocId), {
      Mitbringliste: items,
      lastAction: "update",
    });
    renderAllTasks();
    updateTasksBadge();
  } catch (e) {
    console.error("Fehler beim Aktualisieren:", e);
  }
};

let cachedUnfinishedTasksCount = 0;
let cachedOpenPurchasesCount = 0;

function updateCombinedBadges() {
  // Altes purchases-badge (falls irgendwo noch vorhanden)
  const oldPurchasesBadge = document.getElementById("purchases-badge");
  if (oldPurchasesBadge) {
    oldPurchasesBadge.textContent = cachedOpenPurchasesCount;
    if (cachedOpenPurchasesCount > 0)
      oldPurchasesBadge.classList.add("visible");
    else oldPurchasesBadge.classList.remove("visible");
  }

  // Sub-Badges im Segmented Switcher
  const segPurchases = document.getElementById("seg-badge-purchases");
  if (segPurchases) {
    segPurchases.textContent = cachedOpenPurchasesCount;
    segPurchases.style.display =
      cachedOpenPurchasesCount > 0 ? "inline-flex" : "none";
  }
}
window.updateCombinedBadges = updateCombinedBadges;

function updateTasksBadge() {
  const nowStr = new Date().toISOString().split("T")[0];
  let unfinishedCount = 0;
  const seenBaseIds = new Set();
  allEvents
    .filter((e) => isFixedDateEvent(e) && e.Datum >= nowStr && e.Mitbringliste)
    .forEach((ev) => {
      const bId = ev.baseId || ev.id;
      if (!seenBaseIds.has(bId)) {
        seenBaseIds.add(bId);
        (ev.Mitbringliste || []).forEach((item) => {
          if (!item.checked) unfinishedCount++;
        });
      }
    });

  cachedUnfinishedTasksCount = unfinishedCount;
  updateCombinedBadges();
}

// ==========================================
// 11. Formular Logik (Neu / Bearbeiten)
// ==========================================
function calculateRecurrenceDates(startDateStr, recurrenceType, durationType) {
  if (!recurrenceType || recurrenceType === "none") {
    return [startDateStr];
  }

  const [startYear, startMonth, startDay] = startDateStr.split("-").map(Number);
  const startDate = new Date(startYear, startMonth - 1, startDay, 12, 0, 0);

  let maxMonths = 36;
  if (durationType === "3m") maxMonths = 3;
  else if (durationType === "6m") maxMonths = 6;
  else if (durationType === "1y") maxMonths = 12;
  else if (durationType === "2y") maxMonths = 24;
  else if (durationType === "forever") {
    const today = new Date();
    maxMonths = Math.max(60, (today.getFullYear() - startYear) * 12 + today.getMonth() - (startMonth - 1) + 24);
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + maxMonths);

  const dates = [];
  let cur = new Date(startDate);

  if (recurrenceType === "weekly") {
    while (cur <= endDate) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      cur.setDate(cur.getDate() + 7);
    }
  } else if (recurrenceType === "biweekly") {
    while (cur <= endDate) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      cur.setDate(cur.getDate() + 14);
    }
  } else if (recurrenceType === "monthly") {
    let step = 0;
    while (step <= maxMonths) {
      const targetMonthIndex = startMonth - 1 + step;
      const tempDate = new Date(startYear, targetMonthIndex, 1, 12, 0, 0);
      const daysInMonth = new Date(
        tempDate.getFullYear(),
        tempDate.getMonth() + 1,
        0,
      ).getDate();
      const targetDate = new Date(
        tempDate.getFullYear(),
        tempDate.getMonth(),
        Math.min(startDay, daysInMonth),
        12,
        0,
        0,
      );
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      step++;
    }
  } else if (
    recurrenceType === "every2months" ||
    recurrenceType === "every3months"
  ) {
    const stepSize = recurrenceType === "every2months" ? 2 : 3;
    const targetWeekday = startDate.getDay(); // 0 = So, 1 = Mo, ..., 5 = Fr, 6 = Sa
    const nth = Math.floor((startDay - 1) / 7) + 1; // 1., 2., 3., 4. oder 5. Wochentag im Monat

    let step = 0;
    while (step <= maxMonths) {
      const targetMonthIndex = startMonth - 1 + step;
      const firstDay = new Date(startYear, targetMonthIndex, 1, 12, 0, 0);
      const tempYear = firstDay.getFullYear();
      const tempMonth = firstDay.getMonth();
      const firstWeekday = firstDay.getDay();
      const dayOffset = (targetWeekday - firstWeekday + 7) % 7;
      let day = 1 + dayOffset + (nth - 1) * 7;

      const daysInTargetMonth = new Date(tempYear, tempMonth + 1, 0).getDate();
      // Falls ein Monat ausnahmsweise keinen 5. Wochentag hat, auf den letzten (4.) fallen
      if (day > daysInTargetMonth) {
        day -= 7;
      }

      const targetDate = new Date(tempYear, tempMonth, day, 12, 0, 0);
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);

      step += stepSize;
    }
  } else if (recurrenceType === "yearly") {
    const yearsCount = Math.max(1, Math.round(maxMonths / 12));
    for (let step = 0; step <= yearsCount; step++) {
      const targetDate = new Date(
        startYear + step,
        startMonth - 1,
        startDay,
        12,
        0,
        0,
      );
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
    }
  }

  return dates.length > 0 ? dates : [startDateStr];
}

window.addItemBuilderRow = function (name = "", checked = false) {
  const container = document.getElementById("items-builder-container");
  const row = document.createElement("div");
  row.className = "item-builder-row";
  row.dataset.checked = String(checked);

  row.innerHTML = `
        <input type="text" class="form-control item-name-input" placeholder="z.B. Grillkohle, Salat, Kasten Bier, Zelt..." style="flex: 1;" required>
        <button type="button" class="btn-remove-item" onclick="this.closest('.item-builder-row').remove()" title="Entfernen" aria-label="Punkt entfernen">${uiIcon("close")}</button>
    `;
  row.querySelector(".item-name-input").value = name;
  container.appendChild(row);
};

function resetForm() {
  editingEventId = null;
  document.getElementById("event-form").reset();
  const savedAuthor = getPushDeviceAuthor();
  document.getElementById("event-author").value = savedAuthor;
  document.getElementById("submit-event-btn").textContent = "Termin speichern";
  document.getElementById("cancel-edit-btn").style.display = "none";
  document.getElementById("author-avatar").src = savedAuthor ? getAuthorAvatarPath(savedAuthor) : "logo.png";
  document.getElementById("items-builder-container").innerHTML = "";

  const allDayCheckbox = document.getElementById("event-all-day");
  if (allDayCheckbox) allDayCheckbox.checked = false;
  const timeGroup = document.getElementById("time-group");
  if (timeGroup) {
    timeGroup.style.opacity = "1";
    timeGroup.style.pointerEvents = "auto";
  }

  const recSelect = document.getElementById("event-recurrence");
  if (recSelect) recSelect.value = "none";
  const recDuration = document.getElementById("event-recurrence-duration");
  if (recDuration) recDuration.style.display = "none";

  const birthYearInput = document.getElementById("event-birth-year");
  if (birthYearInput) birthYearInput.value = "";

  const endDateInput = document.getElementById("event-end-date");
  if (endDateInput) endDateInput.value = "";

  const conflictWarning = document.getElementById("event-conflict-warning");
  if (conflictWarning) conflictWarning.style.display = "none";

  formParticipants = {};
  const currentAuthor = document.getElementById("event-author")?.value;
  if (currentAuthor) formParticipants[currentAuthor] = "yes";
  renderFormParticipants();

  formGuests = { adults: 0, children: 0 };
  renderFormGuests();

  selectedType = allCategories[0] || "Essen";
  document
    .querySelectorAll("#event-type-chips .selectable-chip")
    .forEach((c, idx) => {
      c.classList.toggle("selected", idx === 0);
    });
  updateCategoryDependentFields();

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("event-date").value = today;
}
window.resetForm = resetForm;

window.editEventFromDetail = function () {
  if (!currentDetailData) return;
  window.editEventById(currentDetailData.baseId || currentDetailData.id);
};

window.openNewEventModal = function (prefilledDate = null, startAsUndated = false) {
  resetForm();
  const dateToUse =
    prefilledDate ||
    selectedCalendarDate ||
    new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("event-date");
  if (dateInput) {
    dateInput.value = dateToUse;
    dateInput.dispatchEvent(new Event("change"));
  }
  const dateOpenToggle = document.getElementById("event-date-open");
  if (dateOpenToggle) {
    dateOpenToggle.checked = startAsUndated;
    dateOpenToggle.dispatchEvent(new Event("change"));
  }
  const titleEl = document.getElementById("event-modal-title");
  if (titleEl) titleEl.innerHTML = `${uiIcon("plus")} Neuer Termin`;
  const submitBtn = document.getElementById("submit-event-btn");
  if (submitBtn) submitBtn.textContent = "Termin speichern";
  const cancelBtn = document.getElementById("cancel-edit-btn");
  if (cancelBtn) cancelBtn.style.display = "block";

  editingEventId = null;
  const overlay = document.getElementById("event-form-overlay");
  if (overlay) overlay.style.display = "flex";
};

window.openNewUndatedEventModal = function () {
  window.openNewEventModal(null, true);
};

window.closeEventModal = function () {
  const overlay = document.getElementById("event-form-overlay");
  if (overlay) overlay.style.display = "none";
  resetForm();
  editingEventId = null;
};

window.cancelEdit = function () {
  window.closeEventModal();
};

window.deleteCurrentEvent = function () {
  if (!currentDetailData) return;
  const ev = currentDetailData;
  const targetDocId = ev.baseId || ev.id;

  document.getElementById("confirm-modal-title").textContent =
    "Termin löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du '${ev.Titel}' wirklich unwiderruflich löschen?`;

  const confirmBtn = document.getElementById("btn-confirm-action");
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Termin wird gelöscht...");
    try {
      await deleteDoc(doc(db, "data_termine", targetDocId));
      window.closeEventDetails();
      window.showAppModal("Gelöscht", "Der Termin wurde erfolgreich entfernt.");
    } catch (err) {
      console.error("Fehler beim Löschen:", err);
      window.showAppModal(
        "Fehler",
        "Konnte nicht gelöscht werden: " + err.message,
      );
    } finally {
      window.showLoading(false);
    }
  };

  document.getElementById("confirm-modal-container").style.display = "flex";
};

document.getElementById("event-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const author = document.getElementById("event-author").value;
  const title = document.getElementById("event-title").value.trim();
  const isDateOpen = document.getElementById("event-date-open")?.checked || false;
  const date = isDateOpen ? "" : document.getElementById("event-date").value;
  const openRangeStart = document.getElementById("event-open-from")?.value || "";
  const openRangeEnd = document.getElementById("event-open-until")?.value || "";
  const hasOpenRange = isDateOpen && !!openRangeStart && !!openRangeEnd;
  const endDate = document.getElementById("event-end-date")?.value || "";
  const time = document.getElementById("event-time").value;
  const location = document.getElementById("event-location").value.trim();
  const link = document.getElementById("event-link").value.trim();
  const description = document.getElementById("event-description").value.trim();
  const recurrence =
    document.getElementById("event-recurrence")?.value || "none";
  const recurrenceDuration =
    document.getElementById("event-recurrence-duration")?.value || "forever";
  const birthYearVal = document.getElementById("event-birth-year")?.value;
  const birthYear = birthYearVal ? parseInt(birthYearVal) : null;

  if (!author || !title || (!isDateOpen && !date)) {
    window.showAppModal(
      "Angaben fehlen",
      "Bitte fülle Ersteller, Titel und Datum aus oder markiere „Datum noch offen“.",
    );
    return;
  }

  if (isDateOpen && (!!openRangeStart !== !!openRangeEnd)) {
    window.showAppModal(
      "Zeitraum unvollständig",
      "Bitte fülle Von und Bis aus oder lasse beide Felder leer.",
    );
    return;
  }

  if (hasOpenRange && openRangeEnd < openRangeStart) {
    window.showAppModal(
      "Zeitraum prüfen",
      "Das Bis-Datum darf nicht vor dem Von-Datum liegen.",
    );
    return;
  }

  if (
    selectedType === "Urlaub / Abwesend" && !isDateOpen &&
    !Object.values(formParticipants).includes("yes")
  ) {
    window.showAppModal("Angabe fehlt", "Bitte wähle mindestens eine abwesende Person aus.");
    return;
  }

  const itemRows = document.querySelectorAll(
    "#items-builder-container .item-builder-row",
  );
  const items = Array.from(itemRows)
    .map((row) => ({
      name: row.querySelector(".item-name-input").value.trim(),
      checked: row.dataset.checked === "true",
    }))
    .filter((i) => i.name !== "");

  window.showLoading(true, "Termin wird gespeichert...");

  let existingRsvp = isDateOpen ? {} : { ...formParticipants };
  if (
    !isDateOpen && selectedType !== "Urlaub / Abwesend" &&
    author && !existingRsvp[author]
  ) {
    existingRsvp[author] = "yes";
  }

  const isAllDay =
    !isDateOpen &&
    (document.getElementById("event-all-day").checked || !time);

  const baseEventData = {
    Ersteller: author,
    Titel: title,
    Uhrzeit: isAllDay || isDateOpen ? "" : time,
    isAllDay: isAllDay,
    Ort: location || "",
    OrtLink: link || "",
    Kategorie: selectedType || "Essen",
    Geburtsjahr: selectedType === "Geburtstag" && birthYear ? birthYear : null,
    Beschreibung: description || "",
    Mitbringliste: items,
    Wiederholung: isDateOpen ? "none" : recurrence,
    WiederholungDauer: recurrenceDuration,
    createdAt: serverTimestamp(),
    lastAction: editingEventId ? "update" : "new",
  };

  try {
    await ensureAuth();
    const dateForId = isDateOpen ? openRangeStart : date;
    const docId =
      editingEventId ||
      `${dateForId || "offen"}_${title.replace(/[^\w\s-]/gi, "").replace(/\s+/g, "-") || "Termin"}_${Date.now().toString().slice(-4)}`;

    await setDoc(doc(db, "data_termine", docId), {
      ...baseEventData,
      Datum: isDateOpen ? (hasOpenRange ? openRangeStart : "") : date,
      Enddatum: isDateOpen
        ? hasOpenRange
          ? openRangeEnd
          : ""
        : selectedType === "Urlaub / Abwesend" && endDate && endDate >= date
          ? endDate
          : "",
      DatumFlexibel: hasOpenRange,
      Teilnehmer: existingRsvp,
      Gäste: isDateOpen
        ? { adults: 0, children: 0 }
        : {
            adults: formGuests.adults || 0,
            children: formGuests.children || 0,
          },
    });

    const isVacation = selectedType === "Urlaub / Abwesend";
    const successMsg = editingEventId
      ? isVacation
        ? "Urlaub / Abwesenheit wurde erfolgreich aktualisiert!"
        : "Termin wurde erfolgreich aktualisiert!"
      : isDateOpen
        ? hasOpenRange
          ? "Vormerkung mit Zeitraum wurde gespeichert. Du kannst später ein konkretes Datum festlegen."
          : "Vormerkung wurde gespeichert. Du kannst später ein Datum festlegen."
        : isVacation
        ? "Urlaub / Abwesenheit wurde erfolgreich im Kalender gespeichert!"
        : "Termin wurde erfolgreich im Kalender gespeichert!";
    window.showAppModal("Erfolg", successMsg);

    if (typeof confetti === "function") {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10b981", "#34d399", "#ffffff", "#f59e0b"],
        disableForReducedMotion: true,
      });
    }

    window.closeEventModal();
    renderCalendarWidget();
    filterAndRender();
  } catch (err) {
    console.error("Fehler beim Speichern:", err);
    window.showAppModal(
      "Fehler",
      "Konnte nicht gespeichert werden: " + err.message,
    );
  } finally {
    window.showLoading(false);
  }
});

document
  .getElementById("event-date")
  ?.addEventListener("change", checkAbsenceConflicts);
document
  .getElementById("event-date")
  ?.addEventListener("input", checkAbsenceConflicts);
document
  .getElementById("event-date-open")
  ?.addEventListener("change", (event) => {
    if (!event.target.checked) {
      const currentAuthor = document.getElementById("event-author")?.value;
      if (currentAuthor && !formParticipants[currentAuthor]) {
        formParticipants[currentAuthor] = "yes";
        renderFormParticipants();
      }
    }
    updateCategoryDependentFields();
  });
document
  .getElementById("event-end-date")
  ?.addEventListener("change", checkAbsenceConflicts);
document
  .getElementById("event-end-date")
  ?.addEventListener("input", checkAbsenceConflicts);

const recSelectEl = document.getElementById("event-recurrence");
const recDurationEl = document.getElementById("event-recurrence-duration");
if (recSelectEl && recDurationEl) {
  recSelectEl.addEventListener("change", () => {
    if (recSelectEl.value !== "none") {
      recDurationEl.style.display = "block";
    } else {
      recDurationEl.style.display = "none";
    }
  });
}

document.getElementById("event-author").addEventListener("change", (e) => {
  const name = e.target.value;
  const img = document.getElementById("author-avatar");
  if (img) {
    img.onerror = () => {
      img.src = "logo.png";
    };
    img.src = name ? getAuthorAvatarPath(name) : "logo.png";
  }
  if (name) {
    formParticipants[name] = "yes";
    renderFormParticipants();
  }
});

const lokalAuthorEl =
  document.getElementById("lokal-author") ||
  document.getElementById("einkehr-author");
if (lokalAuthorEl) {
  lokalAuthorEl.addEventListener("change", (e) => {
    const name = e.target.value;
    const img =
      document.getElementById("lokal-author-avatar") ||
      document.getElementById("einkehr-author-avatar");
    if (img) {
      img.onerror = () => {
        img.src = "logo.png";
      };
      img.src = name ? getAuthorAvatarPath(name) : "logo.png";
    }
  });
}

const allDayCheckbox = document.getElementById("event-all-day");
const timeGroup = document.getElementById("time-group");
if (allDayCheckbox && timeGroup) {
  allDayCheckbox.addEventListener("change", () => {
    if (allDayCheckbox.checked) {
      timeGroup.style.opacity = "0.35";
      timeGroup.style.pointerEvents = "none";
      document.getElementById("event-time").value = "";
    } else {
      timeGroup.style.opacity = "1";
      timeGroup.style.pointerEvents = "auto";
    }
  });
}

// ==========================================
// 13. Kasse Logik (Gemeinschaftskasse)
// ==========================================
let allKasseBookings = [];
let allKasseMeetings = [];
let kasseMeetingsLoaded = false;
let selectedKasseFilter = "alle";
let editingKasseBookingId = null;
let currentKasseBookingType = "einnahme";
const kassePurposePresets = [
  "Familie Schwabschmi",
  "Familie Zalewski",
  "Familie Tornau",
];
const kasseFamilyMembers = {
  "Familie Schwabschmi": ["Daniel", "Dani"],
  "Familie Zalewski": ["Peter", "Mone"],
  "Familie Tornau": ["Tanja", "Thorsten"],
};
const kassePurposeAliases = new Map([
  ["Familie Schwaschmi", "Familie Schwabschmi"],
]);

function normalizeKassePurpose(purpose) {
  const value = (purpose || "").trim();
  return kassePurposeAliases.get(value) || value;
}

const kassePurposePresetEl = document.getElementById("kasse-purpose-preset");
const kassePurposeInputEl = document.getElementById("kasse-purpose");
if (kassePurposePresetEl && kassePurposeInputEl) {
  kassePurposePresetEl.addEventListener("change", () => {
    if (kassePurposePresetEl.value) {
      kassePurposeInputEl.value = kassePurposePresetEl.value;
    }
  });

  kassePurposeInputEl.addEventListener("input", () => {
    if (kassePurposePresetEl.value !== kassePurposeInputEl.value) {
      kassePurposePresetEl.value = "";
    }
  });
}

function initKasseListener() {
  const colRef = collection(db, "data_kasse");
  onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.betrag !== undefined) {
          list.push({ id: docSnap.id, ...data });
        }
      });
      allKasseBookings = list;
      renderKasseView();
      renderKasseMeetings();
    },
    (error) => {
      console.error("Fehler beim Laden der Kasse:", error);
    },
  );
}

function initKasseMeetingsListener() {
  onSnapshot(collection(db, "data_kasse_treffen"), (snapshot) => {
    allKasseMeetings = snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
    kasseMeetingsLoaded = true;
    renderKasseMeetings();
  }, (error) => {
    console.error("Fehler beim Laden der Treffen:", error);
    const container = document.getElementById("kasse-open-meetings");
    if (container) container.textContent = "Treffen konnten nicht geladen werden.";
  });
}

function kasseToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function updateKasseMeetingButton() {
  const button = document.getElementById("kasse-meeting-add");
  const hint = document.getElementById("kasse-meeting-add-hint");
  if (!button || !hint) return;
  const exists = allKasseMeetings.some((meeting) => meeting.datum === kasseToday());
  button.disabled = !kasseMeetingsLoaded || exists;
  hint.textContent = exists ? "Für heute ist bereits ein Treffen eingetragen." : "";
}

function renderKasseMeetings() {
  updateKasseMeetingButton();
  const container = document.getElementById("kasse-open-meetings");
  const completed = document.getElementById("kasse-completed-meetings");
  if (!container || !completed) return;
  const meetings = allKasseMeetings.map((meeting) => ({ ...meeting, paid: [0, 0, 0] }))
    .sort((a, b) => (a.datum || "").localeCompare(b.datum || "") || a.id.localeCompare(b.id));
  const payments = allKasseBookings.filter((booking) => booking.typ === "einnahme" && booking.beitragAbgleich === true && booking.createdAt?.toMillis)
    .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis() || a.id.localeCompare(b.id));
  payments.forEach((booking) => {
    const family = kassePurposePresets.indexOf(normalizeKassePurpose(booking.zweck));
    if (family < 0) return;
    let remaining = Math.max(0, Math.round((Number(booking.betrag) || 0) * 100));
    for (const meeting of meetings) {
      if (!meeting.createdAt?.toMillis || meeting.createdAt.toMillis() > booking.createdAt.toMillis()) continue;
      const amount = Math.min(remaining, 1000 - meeting.paid[family]);
      meeting.paid[family] += amount;
      remaining -= amount;
      if (!remaining) break;
    }
  });
  const card = (meeting) => {
    const paidCount = meeting.paid.filter((value) => value >= 1000).length;
    const families = meeting.paid.map((value, index) => {
      if (value >= 1000) return "";
      const name = kassePurposePresets[index];
      const person = kasseFamilyMembers[name][0];
      return `<div class="meeting-family"><img class="meeting-avatar" src="${escapeLokalHtml(getAuthorAvatarPath(person))}" alt=""><span class="meeting-family-name">${escapeLokalHtml(name)}</span><span class="meeting-status">${formatEuro((1000 - value) / 100)} · Offen</span></div>`;
    }).join("");
    return `<article class="meeting-card"><div class="meeting-top"><div><strong>${escapeLokalHtml(meeting.name || "Gemeinsames Treffen")}</strong><small>${escapeLokalHtml(formatDateObj(meeting.datum).formattedLong)}</small></div><span class="meeting-count ${paidCount === 3 ? "done" : ""}">${paidCount === 3 ? "✓ Alle bezahlt" : `${paidCount} von 3 bezahlt`}</span></div>${families ? `<div class="meeting-families">${families}</div>` : ""}</article>`;
  };
  const open = meetings.filter((meeting) => meeting.paid.some((value) => value < 1000)).reverse();
  const done = meetings.filter((meeting) => meeting.paid.every((value) => value >= 1000)).reverse();
  container.innerHTML = open.length ? open.map(card).join("") : '<p class="meeting-empty">Keine Beiträge offen.</p>';
  completed.innerHTML = done.length ? done.map(card).join("") : '<p class="meeting-empty">Noch keine abgeschlossenen Treffen.</p>';
  document.getElementById("kasse-completed-count").textContent = `(${done.length})`;
}

window.openKasseMeetingModal = function () {
  updateKasseMeetingButton();
  if (document.getElementById("kasse-meeting-add").disabled) return;
  const form = document.getElementById("kasse-meeting-form");
  form.reset();
  document.getElementById("kasse-meeting-date").value = kasseToday();
  document.getElementById("kasse-meeting-modal").style.display = "flex";
};
window.closeKasseMeetingModal = function () {
  document.getElementById("kasse-meeting-modal").style.display = "none";
};
document.getElementById("kasse-meeting-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!kasseMeetingsLoaded || allKasseMeetings.some((meeting) => meeting.datum === kasseToday())) {
    updateKasseMeetingButton();
    window.closeKasseMeetingModal();
    return;
  }
  const button = event.currentTarget.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    if (!(await ensureAuth())) throw new Error("Anmeldung fehlgeschlagen");
    await addDoc(collection(db, "data_kasse_treffen"), {
      datum: document.getElementById("kasse-meeting-date").value,
      name: document.getElementById("kasse-meeting-name").value.trim() || "Gemeinsames Treffen",
      createdAt: serverTimestamp(),
    });
    window.closeKasseMeetingModal();
  } catch (error) {
    console.error("Fehler beim Speichern des Treffens:", error);
    window.showAppModal("Fehler", "Das Treffen konnte nicht gespeichert werden: " + error.message);
  } finally {
    button.disabled = false;
  }
});
window.setInterval(updateKasseMeetingButton, 60000);

function formatEuro(amount) {
  const num = parseFloat(amount) || 0;
  return (
    num.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

function compareKasseBookingsNewestFirst(a, b) {
  const dateA = a.datum || "1970-01-01";
  const dateB = b.datum || "1970-01-01";
  if (dateA !== dateB) return dateB.localeCompare(dateA);
  const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
  const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
  return timeB - timeA;
}

function createKasseBookingCard(booking) {
  const card = document.createElement("div");
  card.className = "kasse-tx-card";
  const isIncome = booking.typ === "einnahme";

  card.style.setProperty("--tx-color", isIncome ? "#10b981" : "#ef4444");

  const formattedDate = formatDateObj(booking.datum).formattedLong;
  const authorHtml = booking.ersteller
    ? `<span class="kasse-tx-person"><img src="${escapeLokalHtml(getAuthorAvatarPath(booking.ersteller))}" onerror="this.onerror=null;this.src='logo.png';" class="kasse-tx-person-avatar" alt="${escapeLokalHtml(booking.ersteller)}" title="${escapeLokalHtml(booking.ersteller)}"><span>${escapeLokalHtml(booking.ersteller)}</span></span>`
    : "";
  const noteHtml = booking.notiz
    ? `<span class="kasse-tx-note">${uiIcon("file")} ${escapeLokalHtml(booking.notiz)}</span>`
    : "";

  card.innerHTML = `
    <div class="kasse-tx-icon ${isIncome ? "positive" : "negative"}">
      ${isIncome ? "↑" : "↓"}
    </div>
    <div class="kasse-tx-info">
      <div class="kasse-tx-title">${escapeLokalHtml(normalizeKassePurpose(booking.zweck) || "Buchung")}</div>
      <div class="kasse-tx-meta">
        <span class="kasse-tx-kind ${isIncome ? "positive" : "negative"}">
          ${isIncome ? "Einnahme" : "Ausgabe"}
        </span>
        <span class="kasse-tx-date">${formattedDate}</span>
        ${authorHtml}
        ${noteHtml}
      </div>
    </div>
    <div class="kasse-tx-right">
      <span class="kasse-tx-amount ${isIncome ? "positive" : "negative"}">
        ${isIncome ? "+" : "-"}${formatEuro(booking.betrag)}
      </span>
      <div class="kasse-tx-actions">
        <button class="btn-tx-action" onclick="window.openKasseModalById('${booking.id}')" title="Bearbeiten" aria-label="Buchung bearbeiten">${uiIcon("edit")}</button>
        <button class="btn-tx-action" style="color: #ef4444;" onclick="window.deleteKasseBooking('${booking.id}')" title="Löschen" aria-label="Buchung löschen">${uiIcon("delete")}</button>
      </div>
    </div>
  `;
  return card;
}

function createKasseFamilyGroup(familyName, bookings) {
  const group = document.createElement("details");
  group.className = "kasse-family-group";

  const latestBooking = bookings[0];
  const latestIsIncome = latestBooking.typ === "einnahme";
  const latestAmount = parseFloat(latestBooking.betrag) || 0;
  const familyTotal = bookings.reduce((total, booking) => {
    const amount = parseFloat(booking.betrag) || 0;
    return total + (booking.typ === "einnahme" ? amount : -amount);
  }, 0);
  const familyTotalSign = familyTotal > 0 ? "+" : familyTotal < 0 ? "−" : "";
  const familyTotalTone =
    familyTotal > 0 ? "positive" : familyTotal < 0 ? "negative" : "neutral";
  const latestAmountSign = latestIsIncome ? "+" : "−";
  const latestDateParts = formatDateObj(latestBooking.datum);
  const latestDate =
    latestDateParts.day === "--"
      ? "--"
      : `${latestDateParts.day}. ${latestDateParts.monthShort}`;
  const latestDateFull = latestDateParts.formattedLong;
  const bookingCountLabel = `${bookings.length} ${bookings.length === 1 ? "Buchung" : "Buchungen"}`;
  const familyInitial = familyName.replace(/^Familie\s+/i, "").charAt(0);
  const familyMembers = kasseFamilyMembers[familyName] || [];
  const familyAvatarHtml = familyMembers.length
    ? `<span class="kasse-family-avatars" role="img" aria-label="${escapeLokalHtml(familyMembers.join(" und "))}">${familyMembers
        .map(
          (name) =>
            `<img src="${escapeLokalHtml(getAuthorAvatarPath(name))}" onerror="this.onerror=null;this.src='logo.png';" class="kasse-family-avatar" alt="" aria-hidden="true" title="${escapeLokalHtml(name)}">`,
        )
        .join("")}</span>`
    : `<span class="kasse-family-monogram" aria-hidden="true">${escapeLokalHtml(familyInitial)}</span>`;

  group.innerHTML = `
    <summary class="kasse-family-summary">
      ${familyAvatarHtml}
      <span class="kasse-family-info">
        <strong class="kasse-family-name">${escapeLokalHtml(familyName)}</strong>
        <span class="kasse-family-latest">
          <span class="kasse-family-latest-label">Letzte Buchung</span>
          <time class="kasse-family-latest-date" datetime="${escapeLokalHtml(latestBooking.datum || "")}" title="${escapeLokalHtml(latestDateFull)}">${escapeLokalHtml(latestDate)}</time>
          <span class="kasse-family-latest-amount ${latestIsIncome ? "positive" : "negative"}">${latestAmountSign}${formatEuro(latestAmount)}</span>
        </span>
      </span>
      <span class="kasse-family-total-wrap">
        <strong class="kasse-family-total ${familyTotalTone}">${familyTotalSign}${formatEuro(Math.abs(familyTotal))}</strong>
        <small>Saldo · ${escapeLokalHtml(bookingCountLabel)}</small>
      </span>
      <span class="kasse-family-chevron" aria-hidden="true">⌄</span>
    </summary>
  `;

  const bookingList = document.createElement("div");
  bookingList.className = "kasse-family-bookings";
  let incomeCount = 0;
  bookings.forEach((booking) => {
    if (booking.typ === "einnahme" && ++incomeCount > 5) return;
    bookingList.appendChild(createKasseBookingCard(booking));
  });
  group.appendChild(bookingList);

  return group;
}

function renderKasseView() {
  const totalBalanceEl = document.getElementById("kasse-total-balance");
  const totalInEl = document.getElementById("kasse-total-in");
  const totalOutEl = document.getElementById("kasse-total-out");
  const bookingsCountEl = document.getElementById("kasse-bookings-count");
  const trendEl = document.getElementById("kasse-trend-badge");
  const container = document.getElementById("kasse-list-container");
  if (!totalBalanceEl || !container) return;

  let totalIn = 0;
  let totalOut = 0;
  let monthTrend = 0;
  const currentMonthKey = new Date().toISOString().slice(0, 7); // "YYYY-MM"

  allKasseBookings.forEach((b) => {
    const amount = parseFloat(b.betrag) || 0;
    if (b.typ === "einnahme") {
      totalIn += amount;
      if (b.datum && b.datum.startsWith(currentMonthKey)) {
        monthTrend += amount;
      }
    } else if (b.typ === "ausgabe") {
      totalOut += amount;
      if (b.datum && b.datum.startsWith(currentMonthKey)) {
        monthTrend -= amount;
      }
    }
  });

  const balance = totalIn - totalOut;
  totalBalanceEl.textContent = (balance >= 0 ? "+" : "") + formatEuro(balance);
  totalBalanceEl.className = `wallet-balance-val ${balance < 0 ? "negative" : ""}`;

  if (totalInEl) totalInEl.textContent = "+" + formatEuro(totalIn);
  if (totalOutEl) totalOutEl.textContent = "-" + formatEuro(totalOut);
  if (bookingsCountEl)
    bookingsCountEl.textContent = `${allKasseBookings.length} ${allKasseBookings.length === 1 ? "Buchung" : "Buchungen"}`;

  const incomeCount = allKasseBookings.filter(
    (booking) => booking.typ === "einnahme",
  ).length;
  const expenseCount = allKasseBookings.filter(
    (booking) => booking.typ === "ausgabe",
  ).length;
  const allCountEl = document.getElementById("kasse-filter-count-all");
  const incomeCountEl = document.getElementById("kasse-filter-count-in");
  const expenseCountEl = document.getElementById("kasse-filter-count-out");
  if (allCountEl) allCountEl.textContent = allKasseBookings.length;
  if (incomeCountEl) incomeCountEl.textContent = incomeCount;
  if (expenseCountEl) expenseCountEl.textContent = expenseCount;

  // Trend-Badge (dieser Monat)
  if (trendEl) {
    const sign = monthTrend >= 0 ? "▲ +" : "▼ -";
    trendEl.textContent = `${sign}${formatEuro(Math.abs(monthTrend))} diesen Monat`;
    trendEl.className = `wallet-trend-badge ${monthTrend < 0 ? "negative" : ""}`;
  }

  // Filtern
  let filtered = [...allKasseBookings];
  if (selectedKasseFilter === "einnahme") {
    filtered = filtered.filter((b) => b.typ === "einnahme");
  } else if (selectedKasseFilter === "ausgabe") {
    filtered = filtered.filter((b) => b.typ === "ausgabe");
  }

  // Sortieren: Neuestes Datum zuerst
  filtered.sort(compareKasseBookingsNewestFirst);

  container.innerHTML = "";

  if (filtered.length === 0) {
    const hasActiveFilter =
      allKasseBookings.length > 0 && selectedKasseFilter !== "alle";
    renderEmptyState(container, {
      icon: hasActiveFilter ? "🔎" : "💰",
      title: hasActiveFilter
        ? selectedKasseFilter === "einnahme"
          ? "Noch keine Einnahmen"
          : "Noch keine Ausgaben"
        : "Noch keine Buchungen",
      description: hasActiveFilter
        ? "In dieser Buchungsart gibt es aktuell keine Einträge."
        : "Die ersten Ein- und Ausgaben erscheinen hier.",
      actionLabel: hasActiveFilter
        ? "Alle Buchungen anzeigen"
        : "Erste Einzahlung eintragen",
      isSearch: hasActiveFilter,
      onAction: hasActiveFilter
        ? () =>
            window.filterKasse(
              "alle",
              document.querySelector("#kasse-filter-chips .kasse-history-filter"),
            )
        : () => window.openKasseModal("einnahme"),
    });
    return;
  }

  const familyGroups = new Map();
  const otherBookings = [];

  filtered.forEach((booking) => {
    const normalizedPurpose = normalizeKassePurpose(booking.zweck);
    const familyName = kassePurposePresets.find(
      (family) => normalizedPurpose === family,
    );
    if (!familyName) {
      otherBookings.push(booking);
      return;
    }

    if (!familyGroups.has(familyName)) familyGroups.set(familyName, []);
    familyGroups.get(familyName).push(booking);
  });

  const sortedFamilyGroups = Array.from(
    familyGroups,
    ([familyName, bookings]) => ({
      latest: bookings[0],
      familyName,
      bookings,
    }),
  ).sort((a, b) =>
    compareKasseBookingsNewestFirst(a.latest, b.latest),
  );

  sortedFamilyGroups.forEach((group) => {
    container.appendChild(
      createKasseFamilyGroup(group.familyName, group.bookings),
    );
  });

  if (sortedFamilyGroups.length > 0 && otherBookings.length > 0) {
    const divider = document.createElement("div");
    divider.className = "kasse-bookings-divider";
    divider.setAttribute("role", "separator");
    divider.innerHTML = "<span>Weitere Buchungen</span>";
    container.appendChild(divider);
  }

  otherBookings.forEach((booking) => {
    container.appendChild(createKasseBookingCard(booking));
  });

  if (typeof renderPurchasesView === "function") {
    renderPurchasesView();
  }
}
window.renderKasseView = renderKasseView;

window.filterKasse = function (filter, el) {
  selectedKasseFilter = filter;
  document
    .querySelectorAll("#kasse-filter-chips .kasse-history-filter")
    .forEach((button) => {
      const isActive = button === el || (!el && button.dataset.filter === filter);
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  renderKasseView();
};

window.setKasseBookingType = function (type) {
  currentKasseBookingType = type;
  const btnIn = document.getElementById("btn-typ-einnahme");
  const btnOut = document.getElementById("btn-typ-ausgabe");

  if (type === "einnahme") {
    if (btnIn) btnIn.classList.add("active");
    if (btnOut) btnOut.classList.remove("active");
  } else {
    if (btnOut) btnOut.classList.add("active");
    if (btnIn) btnIn.classList.remove("active");
  }
};

window.openKasseModal = function (bookingOrType = null) {
  const modal = document.getElementById("kasse-modal-container");
  if (!modal) return;

  if (bookingOrType && typeof bookingOrType === "object") {
    const booking = bookingOrType;
    editingKasseBookingId = booking.id;
    document.getElementById("kasse-modal-title").innerHTML =
      `${uiIcon("edit")} Buchung bearbeiten`;
    document.getElementById("kasse-amount").value =
      parseFloat(booking.betrag) || "";
    const purpose = normalizeKassePurpose(booking.zweck);
    document.getElementById("kasse-purpose").value = purpose;
    document.getElementById("kasse-purpose-preset").value =
      kassePurposePresets.includes(purpose) ? purpose : "";
    document.getElementById("kasse-date").value = booking.datum || "";
    document.getElementById("kasse-notes").value = booking.notiz || "";
    window.setKasseBookingType(booking.typ || "einnahme");
  } else {
    editingKasseBookingId = null;
    const defaultType =
      typeof bookingOrType === "string" &&
      (bookingOrType === "ausgabe" || bookingOrType === "einnahme")
        ? bookingOrType
        : "einnahme";
    document.getElementById("kasse-modal-title").innerHTML =
      defaultType === "ausgabe"
        ? `${uiIcon("minus")} Ausgabe erfassen`
        : `${uiIcon("plus")} Einzahlung erfassen`;
    document.getElementById("kasse-amount").value = "";
    document.getElementById("kasse-purpose").value = "";
    document.getElementById("kasse-purpose-preset").value = "";
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("kasse-date").value = today;
    document.getElementById("kasse-notes").value = "";
    window.setKasseBookingType(defaultType);
  }

  modal.style.display = "flex";
};

window.openKasseModalById = function (id) {
  const booking = allKasseBookings.find((b) => b.id === id);
  if (booking) window.openKasseModal(booking);
};

window.closeKasseModal = function () {
  const modal = document.getElementById("kasse-modal-container");
  if (modal) modal.style.display = "none";
};

window.saveKasseBooking = async function () {
  const amountVal = parseFloat(document.getElementById("kasse-amount").value);
  const purposeVal = document.getElementById("kasse-purpose").value.trim();
  const dateVal = document.getElementById("kasse-date").value;
  const notesVal = document.getElementById("kasse-notes").value.trim();

  if (isNaN(amountVal) || amountVal <= 0) {
    window.showAppModal(
      "Angabe fehlt",
      "Bitte gib einen gültigen Betrag größer als 0 € ein.",
    );
    return;
  }
  if (!purposeVal) {
    window.showAppModal(
      "Angabe fehlt",
      "Bitte gib einen Zweck für die Buchung an.",
    );
    return;
  }
  if (!dateVal) {
    window.showAppModal("Angabe fehlt", "Bitte gib ein Datum an.");
    return;
  }

  window.closeKasseModal();
  window.showLoading(true, "Buchung wird gespeichert...");

  const bookingData = {
    typ: currentKasseBookingType,
    betrag: Math.round(amountVal * 100) / 100,
    zweck: purposeVal,
    datum: dateVal,
    notiz: notesVal,
    createdAt: editingKasseBookingId ? (allKasseBookings.find((booking) => booking.id === editingKasseBookingId)?.createdAt || serverTimestamp()) : serverTimestamp(),
    beitragAbgleich: editingKasseBookingId ? allKasseBookings.find((booking) => booking.id === editingKasseBookingId)?.beitragAbgleich === true : true,
    lastAction: editingKasseBookingId ? "update" : "new",
  };

  try {
    await ensureAuth();
    const docId = editingKasseBookingId || `kasse_${dateVal}_${Date.now()}`;
    await setDoc(doc(db, "data_kasse", docId), bookingData);

    if (
      currentKasseBookingType === "einnahme" &&
      typeof confetti === "function"
    ) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#10b981", "#34d399", "#f59e0b"],
        zIndex: 30000,
      });
    }
  } catch (e) {
    console.error("Fehler beim Speichern der Buchung:", e);
    window.showAppModal(
      "Fehler",
      "Konnte Buchung nicht speichern: " + e.message,
    );
  } finally {
    window.showLoading(false);
  }
};

window.deleteKasseBooking = function (id) {
  const booking = allKasseBookings.find((b) => b.id === id);
  if (!booking) return;

  document.getElementById("confirm-modal-title").textContent =
    "Buchung löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du die Buchung '${booking.zweck}' (${formatEuro(booking.betrag)}) wirklich löschen?`;

  const confirmBtn = document.getElementById("btn-confirm-action");
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Buchung wird gelöscht...");
    try {
      await deleteDoc(doc(db, "data_kasse", id));
    } catch (e) {
      console.error("Fehler beim Löschen:", e);
      window.showAppModal(
        "Fehler",
        "Konnte Buchung nicht löschen: " + e.message,
      );
    } finally {
      window.showLoading(false);
    }
  };

  document.getElementById("confirm-modal-container").style.display = "flex";
};

// ==========================================
// 14. Offene Anschaffungen Logik
// ==========================================
let allPurchases = [];
let selectedPurchaseFilter = "alle";
let editingPurchaseId = null;
let currentPurchasePrio = "hoch";

function initPurchasesListener() {
  const colRef = collection(db, "data_anschaffungen");
  onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.titel) {
          list.push({ id: docSnap.id, ...data });
        }
      });
      allPurchases = list;
      renderPurchasesView();
      updatePurchasesBadge();
    },
    (error) => {
      console.error("Fehler beim Laden der Anschaffungen:", error);
    },
  );
}

function updatePurchasesBadge() {
  cachedOpenPurchasesCount = allPurchases.filter((p) => !p.erledigt).length;
  updateCombinedBadges();
}

function renderPurchasesView() {
  const container = document.getElementById("purchases-list-container");
  if (!container) return;

  // Kassenstand und Budget-Vergleich berechnen
  let totalIn = 0;
  let totalOut = 0;
  allKasseBookings.forEach((b) => {
    const amount = parseFloat(b.betrag) || 0;
    if (b.typ === "einnahme") totalIn += amount;
    else if (b.typ === "ausgabe") totalOut += amount;
  });
  const kassenstand = totalIn - totalOut;

  let totalNeeded = 0;
  allPurchases.forEach((p) => {
    if (!p.erledigt && p.preis) {
      totalNeeded += parseFloat(p.preis) || 0;
    }
  });

  const diff = kassenstand - totalNeeded;
  const diffEl = document.getElementById("purchases-budget-diff");
  const labelEl = document.getElementById("purchases-budget-status-label");
  const subEl = document.getElementById("purchases-budget-status-sub");
  const kasseValEl = document.getElementById("purchases-kassenstand-val");
  const neededValEl = document.getElementById("purchases-total-needed-val");

  if (diffEl) {
    if (kasseValEl)
      kasseValEl.textContent =
        (kassenstand >= 0 ? "+" : "") + formatEuro(kassenstand);
    if (neededValEl) neededValEl.textContent = formatEuro(totalNeeded);

    if (totalNeeded === 0) {
      labelEl.textContent = "Kassen-Deckung";
      diffEl.textContent = "0,00 €";
      diffEl.className = "purchases-budget-status-value covered";
      subEl.textContent = "Keine offenen Wünsche mit Preisangabe.";
    } else if (diff >= 0) {
      labelEl.textContent = "Kassen-Deckung";
      diffEl.textContent = "+" + formatEuro(diff);
      diffEl.className = "purchases-budget-status-value covered";
      subEl.textContent = `Kasse deckt alles ab (${formatEuro(diff)} Puffer übrig).`;
    } else {
      const missingAmount = Math.abs(diff);
      labelEl.textContent = "Fehlender Kassenbetrag";
      diffEl.textContent = "-" + formatEuro(missingAmount);
      diffEl.className = "purchases-budget-status-value missing";
      subEl.textContent = `Es fehlen noch ${formatEuro(missingAmount)} in der Kasse für alle offenen Anschaffungen.`;
    }
  }

  let filtered = [...allPurchases];
  if (selectedPurchaseFilter === "offen") {
    filtered = filtered.filter((p) => !p.erledigt);
  } else if (selectedPurchaseFilter === "erledigt") {
    filtered = filtered.filter((p) => p.erledigt);
  }

  // Sortierung: Unfertig vor Fertig, dann Prio (hoch > mittel > idee), dann Datum
  const prioOrder = { hoch: 1, mittel: 2, idee: 3 };
  filtered.sort((a, b) => {
    if (!!a.erledigt !== !!b.erledigt) {
      return a.erledigt ? 1 : -1;
    }
    const prioA = prioOrder[a.prio] || 2;
    const prioB = prioOrder[b.prio] || 2;
    if (prioA !== prioB) return prioA - prioB;
    const tA = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
    const tB = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
    return tB - tA;
  });

  container.innerHTML = "";

  if (filtered.length === 0) {
    const hasActiveFilter =
      allPurchases.length > 0 && selectedPurchaseFilter !== "alle";
    renderEmptyState(container, {
      icon: hasActiveFilter ? "🔎" : "🛒",
      title: hasActiveFilter
        ? selectedPurchaseFilter === "offen"
          ? "Keine offenen Anschaffungen"
          : "Noch nichts als angeschafft markiert"
        : "Noch keine Anschaffungen",
      description: hasActiveFilter
        ? "In dieser Ansicht gibt es aktuell keine Einträge."
        : "Sammle hier Wünsche und Ausrüstung für die Gruppe.",
      actionLabel: hasActiveFilter
        ? "Alle Anschaffungen anzeigen"
        : "Erste Anschaffung eintragen",
      isSearch: hasActiveFilter,
      onAction: hasActiveFilter
        ? () =>
            window.filterPurchases(
              "alle",
              document.querySelector("#purchase-filter-chips .filter-chip"),
            )
        : () => window.openPurchaseModal(),
    });
    return;
  }

  const prioLabels = {
    hoch: { label: "Dringend", icon: "flame" },
    mittel: { label: "Wichtig", icon: "bolt" },
    idee: { label: "Idee", icon: "sparkle" },
  };

  filtered.forEach((p) => {
    const card = document.createElement("div");
    const prioClass = p.prio || "hoch";
    const prio = prioLabels[prioClass] || prioLabels.mittel;
    card.className = `purchase-card prio-${prioClass} ${p.erledigt ? "checked" : ""}`;

    card.innerHTML = `
            <div class="purchase-checkbox" onclick="window.togglePurchaseStatus('${p.id}')" title="${p.erledigt ? "Als offen markieren" : "Als angeschafft markieren"}">
                ✓
            </div>
            <div class="purchase-info" onclick="window.togglePurchaseStatus('${p.id}')">
                <div class="purchase-title">${escapeLokalHtml(p.titel)}</div>
                <div class="purchase-meta">
                    <span class="prio-badge ${prioClass}">${uiIcon(prio.icon)} ${prio.label}</span>
                    ${p.preis ? `<span class="purchase-price-badge">~${formatEuro(p.preis)}</span>` : ""}
                    ${p.notiz ? `<span>• ${uiIcon("file")} ${escapeLokalHtml(p.notiz)}</span>` : ""}
                </div>
            </div>
            <div class="purchase-right">
                ${p.link ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="btn-purchase-link" title="Weblink öffnen" aria-label="Weblink öffnen">${uiIcon("link")}</a>` : ""}
                <button class="btn-tx-action" onclick="window.openPurchaseModalById('${p.id}')" title="Bearbeiten" aria-label="Anschaffung bearbeiten">${uiIcon("edit")}</button>
                <button class="btn-tx-action" style="color: #ef4444;" onclick="window.deletePurchase('${p.id}')" title="Löschen" aria-label="Anschaffung löschen">${uiIcon("delete")}</button>
            </div>
        `;
    container.appendChild(card);
  });
}
window.renderPurchasesView = renderPurchasesView;

window.filterPurchases = function (filter, el) {
  selectedPurchaseFilter = filter;
  document
    .querySelectorAll("#purchase-filter-chips .filter-chip")
    .forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");
  renderPurchasesView();
};

window.setPurchasePrio = function (prio) {
  currentPurchasePrio = prio;
  ["hoch", "mittel", "idee"].forEach((p) => {
    const btn = document.getElementById(`btn-prio-${p}`);
    if (btn) {
      btn.classList.toggle("active", p === prio);
      if (p === prio) {
        if (p === "hoch") btn.style.background = "rgba(239, 68, 68, 0.25)";
        else if (p === "mittel")
          btn.style.background = "rgba(245, 158, 11, 0.25)";
        else if (p === "idee")
          btn.style.background = "rgba(14, 165, 233, 0.25)";
      } else {
        btn.style.background = "transparent";
      }
    }
  });
};

window.openPurchaseModal = function (item = null) {
  const modal = document.getElementById("purchase-modal-container");
  if (!modal) return;

  if (item) {
    editingPurchaseId = item.id;
    document.getElementById("purchase-modal-title").innerHTML =
      `${uiIcon("edit")} Anschaffung bearbeiten`;
    document.getElementById("purchase-title").value = item.titel || "";
    document.getElementById("purchase-price").value = item.preis
      ? parseFloat(item.preis)
      : "";
    document.getElementById("purchase-link").value = item.link || "";
    document.getElementById("purchase-notes").value = item.notiz || "";
    window.setPurchasePrio(item.prio || "hoch");
  } else {
    editingPurchaseId = null;
    document.getElementById("purchase-modal-title").innerHTML =
      `${uiIcon("cart")} Neue Anschaffung`;
    document.getElementById("purchase-title").value = "";
    document.getElementById("purchase-price").value = "";
    document.getElementById("purchase-link").value = "";
    document.getElementById("purchase-notes").value = "";
    window.setPurchasePrio("hoch");
  }

  modal.style.display = "flex";
};

window.openPurchaseModalById = function (id) {
  const item = allPurchases.find((p) => p.id === id);
  if (item) window.openPurchaseModal(item);
};

window.closePurchaseModal = function () {
  const modal = document.getElementById("purchase-modal-container");
  if (modal) modal.style.display = "none";
};

window.savePurchase = async function () {
  const titleVal = document.getElementById("purchase-title").value.trim();
  const priceVal = parseFloat(document.getElementById("purchase-price").value);
  const linkVal = document.getElementById("purchase-link").value.trim();
  const notesVal = document.getElementById("purchase-notes").value.trim();

  if (!titleVal) {
    window.showAppModal(
      "Angabe fehlt",
      "Bitte gib einen Gegenstand / Titel an.",
    );
    return;
  }

  window.closePurchaseModal();
  window.showLoading(true, "Anschaffung wird gespeichert...");

  const purchaseData = {
    titel: titleVal,
    preis: isNaN(priceVal) ? null : Math.round(priceVal * 100) / 100,
    prio: currentPurchasePrio,
    link: linkVal,
    notiz: notesVal,
    erledigt: editingPurchaseId
      ? allPurchases.find((p) => p.id === editingPurchaseId)?.erledigt || false
      : false,
    createdAt: serverTimestamp(),
    lastAction: editingPurchaseId ? "update" : "new",
  };

  try {
    await ensureAuth();
    const docId = editingPurchaseId || `anschaffung_${Date.now()}`;
    await setDoc(doc(db, "data_anschaffungen", docId), purchaseData);

    if (!editingPurchaseId && typeof confetti === "function") {
      confetti({
        particleCount: 70,
        spread: 50,
        origin: { y: 0.6 },
        colors: ["#0ea5e9", "#10b981", "#f59e0b"],
        zIndex: 30000,
      });
    }
  } catch (e) {
    console.error("Fehler beim Speichern der Anschaffung:", e);
    window.showAppModal(
      "Fehler",
      "Konnte Anschaffung nicht speichern: " + e.message,
    );
  } finally {
    window.showLoading(false);
  }
};

window.togglePurchaseStatus = async function (id) {
  const item = allPurchases.find((p) => p.id === id);
  if (!item) return;

  try {
    await ensureAuth();
    await setDoc(doc(db, "data_anschaffungen", id), {
      ...item,
      erledigt: !item.erledigt,
      lastAction: "update",
    });
  } catch (e) {
    console.error("Fehler beim Umschalten des Status:", e);
  }
};

window.deletePurchase = function (id) {
  const item = allPurchases.find((p) => p.id === id);
  if (!item) return;

  document.getElementById("confirm-modal-title").textContent =
    "Anschaffung löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du '${item.titel}' wirklich löschen?`;

  const confirmBtn = document.getElementById("btn-confirm-action");
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Anschaffung wird gelöscht...");
    try {
      await deleteDoc(doc(db, "data_anschaffungen", id));
    } catch (e) {
      console.error("Fehler beim Löschen:", e);
      window.showAppModal(
        "Fehler",
        "Konnte Anschaffung nicht löschen: " + e.message,
      );
    } finally {
      window.showLoading(false);
    }
  };

  document.getElementById("confirm-modal-container").style.display = "flex";
};

// ==========================================
// 14b. Stauder Kronkorken-Tracker
// ==========================================
let kronkorkenCount = 0;

function initStauderListener() {
  const docRef = doc(db, "data_stauder", "kronkorken");
  onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        kronkorkenCount = parseInt(data.anzahl) || 0;
      } else {
        kronkorkenCount = 0;
      }
      renderStauderView();
    },
    (err) => {
      console.warn("Fehler beim Laden der Stauder-Kronkorken:", err);
    },
  );
}

function renderStauderView() {
  const countEl = document.getElementById("stauder-kronkorken-count");
  if (countEl) {
    countEl.textContent = kronkorkenCount;
  }

  // Kühlschrank Sparziel (770 Kronkorken)
  const GOAL_KUEHLSCHRANK = 770;
  const diff = Math.max(0, GOAL_KUEHLSCHRANK - kronkorkenCount);
  const percent = Math.min(
    100,
    Math.round((kronkorkenCount / GOAL_KUEHLSCHRANK) * 100),
  );

  const diffEl = document.getElementById("stauder-kuehlschrank-diff");
  if (diffEl) {
    if (diff === 0) {
      diffEl.textContent = "0 ✓ Erreicht!";
      diffEl.style.color = "#34d399";
    } else {
      diffEl.textContent = diff;
      diffEl.style.color = "#fca5a5";
    }
  }

  const badgeEl = document.getElementById("stauder-goal-badge");
  if (badgeEl) {
    badgeEl.textContent = `${percent}%`;
  }

  const fillEl = document.getElementById("stauder-goal-progress-fill");
  if (fillEl) {
    fillEl.style.width = `${percent}%`;
  }

  // Quoten und Prognosen im Kistenbereich synchron halten
  if (typeof renderStauderKistenView === "function") {
    renderStauderKistenView();
  }
}

window.renderStauderView = renderStauderView;

window.changeKronkorken = async function (delta) {
  let next = kronkorkenCount + delta;
  if (next < 0) next = 0;
  if (next === kronkorkenCount) return;

  kronkorkenCount = next;
  renderStauderView();

  try {
    await ensureAuth();
    await setDoc(
      doc(db, "data_stauder", "kronkorken"),
      {
        anzahl: kronkorkenCount,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    if (delta > 0 && typeof confetti === "function") {
      confetti({
        particleCount: delta >= 20 ? 60 : 30,
        spread: 45,
        origin: { y: 0.6 },
        colors: ["#10b981", "#34d399", "#fbbf24"],
        zIndex: 30000,
      });
    }
  } catch (err) {
    console.error("Fehler beim Aktualisieren der Kronkorken:", err);
  }
};

window.promptSetKronkorken = async function () {
  const val = prompt(
    "Aktuellen Kronkorken-Stand eingeben:",
    kronkorkenCount.toString(),
  );
  if (val === null) return;
  const num = parseInt(val);
  if (isNaN(num) || num < 0) {
    alert("Bitte eine gültige positive Zahl eingeben.");
    return;
  }
  kronkorkenCount = num;
  renderStauderView();

  try {
    await ensureAuth();
    await setDoc(
      doc(db, "data_stauder", "kronkorken"),
      {
        anzahl: kronkorkenCount,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (err) {
    console.error("Fehler beim Setzen der Kronkorken:", err);
  }
};

// ==========================================
// 14c. Stauder Kistenverfolgung
// ==========================================
let allStauderKisten = [];
let stauderKisteSelectedBuyer = "";
let stauderKisteCurrentCount = 1;
let editingStauderKisteId = null;

function initStauderKistenListener() {
  const colRef = collection(db, "data_stauder_kisten");
  onSnapshot(
    colRef,
    (snapshot) => {
      allStauderKisten = [];
      snapshot.forEach((docSnap) => {
        allStauderKisten.push({ id: docSnap.id, ...docSnap.data() });
      });

      // Sortieren nach Datum absteigend, dann createdAt absteigend
      allStauderKisten.sort((a, b) => {
        const dateDiff = (b.datum || "").localeCompare(a.datum || "");
        if (dateDiff !== 0) return dateDiff;
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });

      renderStauderKistenView();
    },
    (err) => {
      console.warn("Fehler beim Laden der Stauder-Kisten:", err);
    },
  );
}

function renderStauderKistenView() {
  const badgeEl = document.getElementById("stauder-kisten-stats-badge");
  const substatsEl = document.getElementById("stauder-kisten-substats");
  const listEl = document.getElementById("stauder-kisten-list");

  const totalKisten = allStauderKisten.reduce(
    (sum, k) => sum + (parseInt(k.anzahl) || 1),
    0,
  );

  if (badgeEl) {
    badgeEl.textContent = `${totalKisten} Kiste${totalKisten === 1 ? "" : "n"}`;
  }

  // KPI-Elemente für die Verbrauchsanalyse
  const totalKpiEl = document.getElementById("stauder-kpi-total");
  const monthKpiEl = document.getElementById("stauder-kpi-month");
  const monthNameKpiEl = document.getElementById("stauder-kpi-month-name");
  const paceKpiEl = document.getElementById("stauder-kpi-pace");
  const paceUnitKpiEl = document.getElementById("stauder-kpi-pace-unit");

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, "0");
  const currentYearMonth = `${currentYear}-${currentMonth}`;

  const monthNamesShort = [
    "Januar",
    "Februar",
    "März",
    "April",
    "Mai",
    "Juni",
    "Juli",
    "August",
    "September",
    "Oktober",
    "November",
    "Dezember",
  ];
  const currentMonthName = monthNamesShort[now.getMonth()];

  // 1. KPI: Gesamtanzahl
  if (totalKpiEl) {
    totalKpiEl.textContent = totalKisten;
  }

  // 2. KPI: Diesen Monat
  const monthKisten = allStauderKisten
    .filter((k) => (k.datum || "").startsWith(currentYearMonth))
    .reduce((sum, k) => sum + (parseInt(k.anzahl) || 1), 0);

  if (monthKpiEl) {
    monthKpiEl.textContent = monthKisten;
  }
  if (monthNameKpiEl) {
    monthNameKpiEl.textContent = `im ${currentMonthName}`;
  }

  // 3. KPI: Ø Rhythmus (Tage pro Kiste)
  if (paceKpiEl && paceUnitKpiEl) {
    if (allStauderKisten.length <= 1 || totalKisten <= 1) {
      paceKpiEl.textContent = totalKisten === 1 ? "1." : "--";
      paceUnitKpiEl.textContent =
        totalKisten === 1 ? "Kiste erfasst" : "Tage / Kiste";
    } else {
      const latestDateStr = allStauderKisten[0].datum;
      const oldestDateStr = allStauderKisten[allStauderKisten.length - 1].datum;

      const dLatest = new Date(latestDateStr + "T12:00:00");
      const dOldest = new Date(oldestDateStr + "T12:00:00");
      const diffDays = Math.round((dLatest - dOldest) / (1000 * 60 * 60 * 24));

      const additionalKisten =
        totalKisten -
        (parseInt(allStauderKisten[allStauderKisten.length - 1].anzahl) || 1);

      if (additionalKisten <= 0 || diffDays <= 0) {
        paceKpiEl.textContent = "< 1";
        paceUnitKpiEl.textContent = "Tag / Kiste";
      } else {
        const daysPerKiste = (diffDays / additionalKisten).toFixed(1);
        const formattedDays = daysPerKiste.endsWith(".0")
          ? parseInt(daysPerKiste)
          : daysPerKiste.replace(".", ",");
        paceKpiEl.textContent = `~${formattedDays}`;
        paceUnitKpiEl.textContent = "Tage / Kiste";
      }
    }
  }

  // Substats mit relativer Zeitangabe
  if (substatsEl) {
    if (allStauderKisten.length === 0) {
      substatsEl.textContent = "Noch keine Kisten eingetragen";
    } else {
      const latest = allStauderKisten[0];
      const parts = (latest.datum || "").split("-");
      let relativeText = "";
      if (parts.length === 3) {
        const dateLatest = new Date(parts[0], parts[1] - 1, parts[2]);
        const todayMidnight = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
        );
        const diffDays = Math.round(
          (todayMidnight - dateLatest) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 0) {
          relativeText = "Heute";
        } else if (diffDays === 1) {
          relativeText = "Gestern";
        } else if (diffDays > 1) {
          relativeText = `Vor ${diffDays} Tagen`;
        } else if (diffDays < 0) {
          relativeText = `Am ${parts[2]}.${parts[1]}.${parts[0]}`;
        }
      }
      const dateFormatted =
        parts.length === 3
          ? `${parts[2]}.${parts[1]}.${parts[0]}`
          : latest.datum;
      const timePrefix = relativeText
        ? `${relativeText} (${dateFormatted})`
        : dateFormatted;
      substatsEl.textContent = `Zuletzt: ${timePrefix} von ${latest.kaeufer || "Unbekannt"}`;
    }
  }

  // 4. Erweiterte Bier-Statistiken: Flaschen & Liter
  const bottlesEl = document.getElementById("stauder-stat-bottles");
  const litersEl = document.getElementById("stauder-stat-liters");
  const totalBottles = totalKisten * 20;
  const totalLiters = totalKisten * 10;

  if (bottlesEl) {
    bottlesEl.textContent = `${totalBottles} Flasche${totalBottles === 1 ? "" : "n"}`;
  }
  if (litersEl) {
    litersEl.textContent = `~${totalLiters} Liter Stauder (20x0,5l)`;
  }

  // 5. Monats-Balkendiagramm (Letzte 6 Monate)
  const chartContainer = document.getElementById("stauder-monthly-bars");
  if (chartContainer) {
    chartContainer.innerHTML = "";
    const last6Months = [];
    const monthShortLabels = [
      "Jan",
      "Feb",
      "Mär",
      "Apr",
      "Mai",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Okt",
      "Nov",
      "Dez",
    ];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, "0");
      const ym = `${yr}-${mo}`;
      const label = monthShortLabels[d.getMonth()];
      const isCurrent = i === 0;

      const count = allStauderKisten
        .filter((k) => (k.datum || "").startsWith(ym))
        .reduce((sum, k) => sum + (parseInt(k.anzahl) || 1), 0);

      last6Months.push({ ym, label, isCurrent, count });
    }

    const maxMonthCount = Math.max(1, ...last6Months.map((m) => m.count));

    last6Months.forEach((m) => {
      const col = document.createElement("div");
      col.className = "stauder-bar-col";

      const fillPercent =
        m.count > 0
          ? Math.max(8, Math.round((m.count / maxMonthCount) * 100))
          : 0;

      col.innerHTML = `
        <span class="stauder-bar-val" style="color: ${m.count > 0 ? (m.isCurrent ? "#6ee7b7" : "#f1f5f9") : "#64748b"};">
          ${m.count > 0 ? m.count : "-"}
        </span>
        <div class="stauder-bar-track">
          <div
            class="stauder-bar-fill ${m.isCurrent ? "current-month" : ""}"
            style="height: ${fillPercent > 0 ? fillPercent + "%" : "3px"}; opacity: ${m.count > 0 ? "1" : "0.25"};"
            title="${m.label}: ${m.count} Kiste${m.count === 1 ? "" : "n"}"
          ></div>
        </div>
        <span class="stauder-bar-label ${m.isCurrent ? "current-month" : ""}">
          ${m.label}
        </span>
      `;
      chartContainer.appendChild(col);
    });
  }

  if (!listEl) return;
  listEl.innerHTML = "";

  if (allStauderKisten.length === 0) {
    renderEmptyState(listEl, {
      icon: "📦",
      title: "Noch keine Kisten erfasst",
      description: "Trage eine Kiste ein, sobald eine neue geholt wurde.",
      actionLabel: "Kiste eintragen",
      onAction: () => window.openStauderKisteModal(),
    });
    return;
  }

  allStauderKisten.forEach((kiste) => {
    const itemEl = document.createElement("div");
    itemEl.className = "stauder-kisten-item";

    const parts = (kiste.datum || "").split("-");
    let displayDate = kiste.datum;
    if (parts.length === 3) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const wDays = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
      displayDate = `${wDays[d.getDay()]}, ${parts[2]}.${parts[1]}.${parts[0]}`;
    }

    const qty = parseInt(kiste.anzahl) || 1;
    const buyerName = kiste.kaeufer || "Jemand";

    itemEl.innerHTML = `
      <div class="stauder-kisten-item-left">
        <img
          src="${getAuthorAvatarPath(buyerName)}"
          onerror="this.onerror=null; this.src='logo.png';"
          class="stauder-kisten-avatar"
          alt="${buyerName}"
        />
        <div class="stauder-kisten-info">
          <span class="stauder-kisten-name">${buyerName}</span>
          <span class="stauder-kisten-date">${displayDate}</span>
        </div>
      </div>
      <div class="stauder-kisten-item-right">
        <span class="stauder-kisten-qty-badge">${qty} Kiste${qty === 1 ? "" : "n"}</span>
        <button
          type="button"
          class="btn-stauder-kiste-edit"
          onclick="window.openStauderKisteModal('${kiste.id}')"
          title="Eintrag bearbeiten"
          aria-label="Kisteneintrag bearbeiten"
        >
          ${uiIcon("edit")}
        </button>
        <button
          type="button"
          class="btn-stauder-kiste-delete"
          onclick="window.deleteStauderKiste('${kiste.id}')"
          title="Eintrag löschen"
          aria-label="Kisteneintrag löschen"
        >
          ${uiIcon("delete")}
        </button>
      </div>
    `;

    listEl.appendChild(itemEl);
  });
}

function openStauderKisteModal(id = null) {
  const modalTitle = document.getElementById("stauder-kiste-modal-title");
  const submitBtn = document.getElementById("btn-save-stauder-kiste");
  const countDisplay = document.getElementById("stauder-kiste-count-display");
  const countInput = document.getElementById("stauder-kiste-count");
  const dateInput = document.getElementById("stauder-kiste-date");
  const buyersContainer = document.getElementById(
    "stauder-kiste-buyers-container",
  );
  const buyerInput = document.getElementById("stauder-kiste-buyer");

  const adults = allAuthors.filter((n) => !isChild(n));

  if (id) {
    const existing = allStauderKisten.find((k) => k.id === id);
    if (!existing) return;
    editingStauderKisteId = id;
    if (modalTitle) modalTitle.innerHTML = `${uiIcon("edit")} Kiste bearbeiten`;
    if (submitBtn) submitBtn.textContent = "Änderungen speichern";

    stauderKisteCurrentCount = parseInt(existing.anzahl) || 1;
    if (countDisplay)
      countDisplay.textContent = String(stauderKisteCurrentCount);
    if (countInput) countInput.value = String(stauderKisteCurrentCount);
    if (dateInput)
      dateInput.value =
        existing.datum || new Date().toISOString().split("T")[0];
    stauderKisteSelectedBuyer = existing.kaeufer || adults[0] || "Thorsten";
  } else {
    editingStauderKisteId = null;
    if (modalTitle) modalTitle.innerHTML = `${uiIcon("package")} Kiste eintragen`;
    if (submitBtn) submitBtn.textContent = "Kiste speichern";

    stauderKisteCurrentCount = 1;
    if (countDisplay) countDisplay.textContent = "1";
    if (countInput) countInput.value = "1";
    if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];

    if (
      !stauderKisteSelectedBuyer ||
      !adults.includes(stauderKisteSelectedBuyer)
    ) {
      stauderKisteSelectedBuyer = adults[0] || "Thorsten";
    }
  }

  if (buyerInput) buyerInput.value = stauderKisteSelectedBuyer;

  if (buyersContainer) {
    buyersContainer.innerHTML = "";
    adults.forEach((name) => {
      const chip = document.createElement("div");
      chip.className = `stauder-kiste-buyer-chip ${name === stauderKisteSelectedBuyer ? "selected" : ""}`;
      chip.innerHTML = `
        <img src="${getAuthorAvatarPath(name)}" onerror="this.onerror=null; this.src='logo.png';" class="stauder-kiste-buyer-avatar" alt="${name}"/>
        <span>${name}</span>
      `;
      chip.onclick = () => {
        stauderKisteSelectedBuyer = name;
        if (buyerInput) buyerInput.value = name;
        buyersContainer
          .querySelectorAll(".stauder-kiste-buyer-chip")
          .forEach((c) => c.classList.remove("selected"));
        chip.classList.add("selected");
      };
      buyersContainer.appendChild(chip);
    });
  }

  const modal = document.getElementById("stauder-kiste-modal-container");
  if (modal) modal.style.display = "flex";
}

function closeStauderKisteModal() {
  editingStauderKisteId = null;
  const modal = document.getElementById("stauder-kiste-modal-container");
  if (modal) modal.style.display = "none";
}

function adjustStauderKisteCount(delta) {
  let next = stauderKisteCurrentCount + delta;
  if (next < 1) next = 1;
  if (next > 20) next = 20;
  stauderKisteCurrentCount = next;
  const countDisplay = document.getElementById("stauder-kiste-count-display");
  const countInput = document.getElementById("stauder-kiste-count");
  if (countDisplay) countDisplay.textContent = next;
  if (countInput) countInput.value = next;
}

async function saveStauderKiste() {
  const buyer =
    document.getElementById("stauder-kiste-buyer")?.value ||
    stauderKisteSelectedBuyer;
  const dateVal = document.getElementById("stauder-kiste-date")?.value;
  const qty =
    parseInt(document.getElementById("stauder-kiste-count")?.value) || 1;

  if (!buyer) {
    alert("Bitte wähle aus, wer die Kiste geholt hat.");
    return;
  }
  if (!dateVal) {
    alert("Bitte wähle ein Kaufdatum aus.");
    return;
  }

  try {
    await ensureAuth();
    if (editingStauderKisteId) {
      await setDoc(
        doc(db, "data_stauder_kisten", editingStauderKisteId),
        {
          kaeufer: buyer,
          datum: dateVal,
          anzahl: qty,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } else {
      await addDoc(collection(db, "data_stauder_kisten"), {
        kaeufer: buyer,
        datum: dateVal,
        anzahl: qty,
        createdAt: serverTimestamp(),
      });
      if (typeof confetti === "function") {
        confetti({
          particleCount: 40,
          spread: 45,
          origin: { y: 0.7 },
          colors: ["#10b981", "#34d399", "#6ee7b7"],
          zIndex: 30000,
        });
      }
    }

    closeStauderKisteModal();
  } catch (err) {
    console.error("Fehler beim Speichern der Kiste:", err);
    alert("Fehler beim Speichern. Bitte erneut versuchen: " + err.message);
  }
}

async function deleteStauderKiste(id) {
  if (!id) return;
  const kiste = allStauderKisten.find((k) => k.id === id);
  const desc = kiste
    ? `${kiste.anzahl || 1} Kiste(n) von ${kiste.kaeufer || "Unbekannt"}`
    : "diesen Kisteneintrag";
  const confirmBtn = document.getElementById("btn-confirm-action");
  document.getElementById("confirm-modal-title").textContent =
    "Kisteneintrag löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du ${desc} wirklich löschen?`;
  confirmBtn.textContent = "Löschen";
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Eintrag wird gelöscht...");
    try {
      await ensureAuth();
      await deleteDoc(doc(db, "data_stauder_kisten", id));
    } catch (err) {
      console.error("Fehler beim Löschen des Kisteneintrags:", err);
      window.showAppModal(
        "Fehler",
        "Konnte Kiste nicht löschen: " + err.message,
      );
    } finally {
      window.showLoading(false);
    }
  };
  document.getElementById("confirm-modal-container").style.display = "flex";
}

window.openStauderKisteModal = openStauderKisteModal;
window.closeStauderKisteModal = closeStauderKisteModal;
window.adjustStauderKisteCount = adjustStauderKisteCount;
window.saveStauderKiste = saveStauderKiste;
window.deleteStauderKiste = deleteStauderKiste;
window.renderStauderKistenView = renderStauderKistenView;

// ==========================================
// 15. Restaurant- & Lokal-Guide Logik („Wo wir waren“ & „Geplant“)
// ==========================================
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

function escapeLokalHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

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

  allAuthors.forEach((name) => {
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
    allAuthors.forEach((n) => {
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
    const attendedAuthors = allAuthors.filter((name) => tMap[name] === "yes");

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

// ==========================================
// 17. REZEPTE & KULINARIK (Look & Cook)
// ==========================================
let allRecipes = [];
let activeRecipeCategoryFilter = "alle";
let currentDetailRecipe = null;
let currentDetailPortions = 4;
let editingRecipeId = null;
let selectedTypesOrder = [];

const ALL_RECIPE_CATEGORIES = [
  "Fleisch",
  "Grillen",
  "Burger",
  "Steak",
  "Suppe",
  "Salat",
  "Vorspeise",
  "Beilagen",
  "Brot",
  "Dips",
  "Saucen",
  "Dutch",
  "Plancha",
  "Fisch",
  "Snack",
  "Dessert",
  "Backen",
  "Cocktails",
];

const STANDARD_UNITS = [
  "",
  "g",
  "kg",
  "ml",
  "l",
  "Stk",
  "EL",
  "TL",
  "Prise",
  "Bund",
  "Zehe",
  "Glas",
  "Flasche",
  "Würfel",
  "Pck",
  "Becher",
  "Scheiben",
  "Dose kl.",
  "Dose gr.",
];

function getRecipeImage(artArray) {
  const available = [
    "Backen",
    "Beilagen",
    "Brot",
    "Burger",
    "Cocktails",
    "Dessert",
    "Dips",
    "Dutch",
    "Fisch",
    "Fleisch",
    "Salat",
    "Saucen",
    "Snack",
    "Steak",
    "Suppe",
  ];
  const map = {
    Grillen: "Steak",
    Plancha: "Steak",
    Vorspeise: "Salat",
    Nudeln: "Beilagen",
    Pasta: "Beilagen",
  };
  if (!Array.isArray(artArray)) {
    artArray = artArray ? [artArray] : [];
  }
  for (const a of artArray) {
    if (available.includes(a)) return `images/rezepte/${a}.webp`;
    if (map[a]) return `images/rezepte/${map[a]}.webp`;
  }
  return "logo.png";
}

function initRezepteListener() {
  const colRef = collection(db, "data_rezepte");
  onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (docSnap.id === "Art" || docSnap.id === "Ersteller") return;
        if (!data.Titel) return;
        list.push({ id: docSnap.id, ...data });
      });
      allRecipes = list;

      // Gespeicherte Sortierung wiederherstellen
      const savedSort = localStorage.getItem("recipe_sort_order");
      const sortSelect = document.getElementById("recipe-sort");
      if (savedSort && sortSelect) {
        sortSelect.value = savedSort;
      }

      renderRezepteView();
      updateCartBadge();
    },
    (err) => {
      console.error("Fehler beim Laden der Rezepte:", err);
    },
  );
}

function renderRezepteView() {
  const totalEl = document.getElementById("rezepte-stat-total");
  const topCatEl = document.getElementById("rezepte-stat-top-cat");
  const topAuthorEl = document.getElementById("rezepte-stat-top-author");

  if (totalEl) totalEl.textContent = allRecipes.length;

  if (topCatEl || topAuthorEl) {
    const catCounts = {};
    const authorCounts = {};

    allRecipes.forEach((r) => {
      const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
      arts.forEach((cat) => {
        catCounts[cat] = (catCounts[cat] || 0) + 1;
      });
      if (r.Ersteller) {
        authorCounts[r.Ersteller] = (authorCounts[r.Ersteller] || 0) + 1;
      }
    });

    let topCat = "-";
    let maxCat = 0;
    for (const [c, cnt] of Object.entries(catCounts)) {
      if (cnt > maxCat) {
        maxCat = cnt;
        topCat = c;
      }
    }
    if (topCatEl) topCatEl.textContent = topCat;

    let topAuthor = "-";
    let maxAuthor = 0;
    for (const [a, cnt] of Object.entries(authorCounts)) {
      if (cnt > maxAuthor) {
        maxAuthor = cnt;
        topAuthor = a;
      }
    }
    if (topAuthorEl) topAuthorEl.textContent = topAuthor;
  }

  filterAndRenderRezepte();
}

function filterRezepte(category, el) {
  activeRecipeCategoryFilter = category;
  document
    .querySelectorAll("#recipe-filter-chips .filter-chip")
    .forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");
  filterAndRenderRezepte();
}

function onRecipeSortChange() {
  const sortSelect = document.getElementById("recipe-sort");
  if (sortSelect) {
    localStorage.setItem("recipe_sort_order", sortSelect.value);
  }
  filterAndRenderRezepte();
}

function filterAndRenderRezepte() {
  const container = document.getElementById("recipe-list-container");
  if (!container) return;

  const searchInput = document.getElementById("recipe-search");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  let filtered = allRecipes.slice();

  // 1. Filter nach Kategorie
  if (activeRecipeCategoryFilter && activeRecipeCategoryFilter !== "alle") {
    filtered = filtered.filter((r) => {
      const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
      return arts.some(
        (a) => a.toLowerCase() === activeRecipeCategoryFilter.toLowerCase(),
      );
    });
  }

  // 2. Filter nach Suche
  if (query) {
    filtered = filtered.filter((r) => {
      const title = (r.Titel || "").toLowerCase();
      const author = (r.Ersteller || "").toLowerCase();
      const notes = (
        r["Zusätzliche Hinweise"] ||
        r.Hinweise ||
        ""
      ).toLowerCase();
      const ingredients = Array.isArray(r.Zutaten)
        ? r.Zutaten.map((z) => (z.name || "").toLowerCase()).join(" ")
        : "";
      return (
        title.includes(query) ||
        author.includes(query) ||
        notes.includes(query) ||
        ingredients.includes(query)
      );
    });
  }

  // 3. Sortierung anwenden
  const sortOrder = document.getElementById("recipe-sort")?.value || "newest";
  filtered.sort((a, b) => {
    const getMillis = (date) =>
      date && date.toMillis
        ? date.toMillis()
        : date
          ? new Date(date).getTime()
          : 0;

    switch (sortOrder) {
      case "newest":
        return (
          getMillis(b.updatedAt || b.createdAt) -
          getMillis(a.updatedAt || a.createdAt)
        );
      case "oldest":
        return (
          getMillis(a.updatedAt || a.createdAt) -
          getMillis(b.updatedAt || b.createdAt)
        );
      case "alpha":
        return (a.Titel || "").localeCompare(b.Titel || "", "de");
      case "time-asc":
        return (parseInt(a.Zeit, 10) || 999) - (parseInt(b.Zeit, 10) || 999);
      case "servings-asc":
        return (
          (parseInt(a.Personenanzahl, 10) || 999) -
          (parseInt(b.Personenanzahl, 10) || 999)
        );
      default:
        return 0;
    }
  });

  if (filtered.length === 0) {
    const hasActiveFilters =
      allRecipes.length > 0 &&
      (!!query ||
        (activeRecipeCategoryFilter && activeRecipeCategoryFilter !== "alle"));
    renderEmptyState(container, {
      icon: hasActiveFilters ? "🔎" : "🍳",
      title: hasActiveFilters
        ? "Keine passenden Rezepte"
        : "Noch keine Rezepte gespeichert",
      description: hasActiveFilters
        ? "Passe den Suchbegriff oder die gewählte Kategorie an."
        : "Lege ein Rezept an, damit die Gruppe es hier wiederfindet.",
      actionLabel: hasActiveFilters
        ? "Suche & Filter zurücksetzen"
        : "Erstes Rezept eintragen",
      isSearch: hasActiveFilters,
      onAction: hasActiveFilters
        ? () => {
            if (searchInput) searchInput.value = "";
            window.filterRezepte(
              "alle",
              document.querySelector("#recipe-filter-chips .filter-chip"),
            );
          }
        : () => window.openRecipeModal(),
    });
    return;
  }

  let html = "";
  filtered.forEach((r) => {
    const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
    const imgSrc = getRecipeImage(arts);
    const authorName = r.Ersteller || "Gruppe";
    const authorAvatar = getAuthorAvatarPath(authorName);
    const portions = r.Personenanzahl || 4;
    const time = r.Zeit ? `${r.Zeit} Min.` : "30 Min.";
    const isLink = !!r.isLink;

    // Badge für NEU oder AKTUALISIERT (letzte 3 Tage)
    const getMillis = (date) =>
      date && date.toMillis
        ? date.toMillis()
        : date
          ? new Date(date).getTime()
          : 0;
    const dateMillis = getMillis(r.updatedAt || r.createdAt);
    let badgeHtml = "";
    if (dateMillis > 0) {
      const diffInDays = (Date.now() - dateMillis) / (1000 * 60 * 60 * 24);
      if (diffInDays >= 0 && diffInDays <= 3) {
        const isUpdate = r.lastAction === "update" || !!r.updatedAt;
        badgeHtml = `<span class="${isUpdate ? "rezept-badge-update" : "rezept-badge-new"}">${isUpdate ? "UPDATE" : "NEW"}</span>`;
      }
    }

    let tagsHtml = "";
    arts.slice(0, 3).forEach((tag) => {
      tagsHtml += `<span class="rezept-pill-tag">${escapeLokalHtml(tag)}</span>`;
    });
    if (isLink) {
      tagsHtml += `<span class="rezept-link-badge">Website</span>`;
    }

    const timeBadge = isLink
      ? `<span class="rezept-time-badge" style="border-color: rgba(14, 165, 233, 0.4); color: #38bdf8;">${uiIcon("globe")} Web-Link</span>`
      : `<span class="rezept-time-badge">${uiIcon("clock")} ${escapeLokalHtml(time)}</span>`;

    const portionBadge = isLink
      ? ""
      : `<span class="rezept-portion-badge">${uiIcon("users")} ${escapeLokalHtml(String(portions))} Port.</span>`;

    html += `
      <div class="rezept-card" onclick="window.openRecipeDetail('${r.id}')">
        <div class="rezept-card-hero">
          <img
            src="${imgSrc}"
            onerror="this.onerror=null; this.src='logo.png';"
            class="rezept-card-hero-img"
            alt="${escapeLokalHtml(r.Titel || "")}"
            loading="lazy"
          />
          <div class="rezept-card-hero-overlay"></div>
          <div class="rezept-card-hero-top">
            <div class="rezept-tags-group">
              ${badgeHtml}
              ${tagsHtml}
            </div>
            ${timeBadge}
          </div>
        </div>
        <div class="rezept-card-body">
          <h3 class="rezept-card-title">
            ${escapeLokalHtml(r.Titel || "")}${isLink ? `<span class="rezept-link-icon">${uiIcon("link")}</span>` : ""}
          </h3>
          <div class="rezept-card-meta">
            <div class="rezept-author-box">
              <img
                src="${authorAvatar}"
                onerror="this.onerror=null; this.src='logo.png';"
                class="rezept-author-avatar"
                alt="${escapeLokalHtml(authorName)}"
              />
              <span>Von <strong>${escapeLokalHtml(authorName)}</strong></span>
            </div>
            ${portionBadge}
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Detail Modal
function openRecipeDetail(recipeId) {
  const r = allRecipes.find((x) => x.id === recipeId);
  if (!r) return;

  currentDetailRecipe = r;
  currentDetailPortions = parseInt(r.Personenanzahl, 10) || 4;

  const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
  const imgSrc = getRecipeImage(arts);
  const heroEl = document.getElementById("recipe-detail-hero");
  if (heroEl) {
    heroEl.style.backgroundImage = `url('${imgSrc}')`;
  }

  document.getElementById("recipe-detail-title").textContent =
    r.Titel || "Rezept";

  const authorName = r.Ersteller || "Gruppe";
  document.getElementById("recipe-detail-author-name").textContent = authorName;
  const authorImg = document.getElementById("recipe-detail-author-img");
  if (authorImg) {
    authorImg.src = getAuthorAvatarPath(authorName);
    authorImg.onerror = () => {
      authorImg.src = "logo.png";
    };
  }

  const timeEl = document.getElementById("recipe-detail-time");
  const isLink = !!r.isLink;

  const tagsEl = document.getElementById("recipe-detail-tags");
  if (tagsEl) {
    let tagsHtml = arts
      .map(
        (tag) => `<span class="rezept-pill-tag">${escapeLokalHtml(tag)}</span>`,
      )
      .join("");
    if (isLink) {
      tagsHtml += `<span class="rezept-link-badge">Website</span>`;
    }
    tagsEl.innerHTML = tagsHtml;
  }

  const linkContainer = document.getElementById("recipe-detail-link-container");
  const linkBtn = document.getElementById("recipe-detail-link-btn");
  const classicContent = document.getElementById(
    "recipe-detail-classic-content",
  );
  const addCartBtn = document.getElementById("btn-recipe-add-cart");

  if (isLink) {
    if (linkContainer) linkContainer.style.display = "block";
    if (linkBtn) linkBtn.href = r.link || "#";
    if (classicContent) classicContent.style.display = "none";
    if (addCartBtn) addCartBtn.style.display = "none";
    if (timeEl) timeEl.innerHTML = `${uiIcon("link")} Web-Link`;
  } else {
    if (linkContainer) linkContainer.style.display = "none";
    if (classicContent) classicContent.style.display = "block";
    if (addCartBtn) addCartBtn.style.display = "flex";
    if (timeEl) timeEl.textContent = `⏱️ ${r.Zeit || 45} Min.`;

    document.getElementById("recipe-detail-portions").textContent =
      currentDetailPortions;
    renderDetailIngredients();

    const stepsEl = document.getElementById("recipe-detail-steps");
    const rawSteps = Array.isArray(r.Zubereitung)
      ? r.Zubereitung
      : (r.Zubereitung || "").split("\n").filter((s) => s.trim());

    if (stepsEl) {
      if (rawSteps.length === 0) {
        stepsEl.innerHTML = `<div style="color: #94a3b8; font-style: italic;">Keine Zubereitungsschritte hinterlegt.</div>`;
      } else {
        stepsEl.innerHTML = rawSteps
          .map(
            (step, idx) => `
            <div class="recipe-step-item">
              <div class="recipe-step-num">${idx + 1}</div>
              <div class="recipe-step-text">${escapeLokalHtml(step)}</div>
            </div>
          `,
          )
          .join("");
      }
    }
  }

  const notes = r["Zusätzliche Hinweise"] || r.Hinweise || "";
  const notesContainer = document.getElementById(
    "recipe-detail-notes-container",
  );
  const notesEl = document.getElementById("recipe-detail-notes");
  if (notesContainer && notesEl) {
    if (notes.trim()) {
      notesContainer.style.display = "block";
      notesEl.textContent = notes;
    } else {
      notesContainer.style.display = "none";
    }
  }

  const modal = document.getElementById("recipe-detail-modal");
  if (modal) modal.style.display = "flex";
}

function closeRecipeDetail() {
  const modal = document.getElementById("recipe-detail-modal");
  if (modal) modal.style.display = "none";
  currentDetailRecipe = null;
}

function updateRecipeDetailPortions(delta) {
  if (!currentDetailRecipe || currentDetailRecipe.isLink) return;
  const newPortions = Math.max(1, Math.min(50, currentDetailPortions + delta));
  if (newPortions === currentDetailPortions) return;
  currentDetailPortions = newPortions;
  document.getElementById("recipe-detail-portions").textContent =
    currentDetailPortions;
  renderDetailIngredients();
}

function parseIngredientAmount(str) {
  if (!str) return 0;
  const clean = String(str).replace(",", ".").trim();
  const val = parseFloat(clean);
  return isNaN(val) ? 0 : val;
}

function formatScaledAmount(val) {
  if (val === 0) return "";
  if (Math.abs(val - Math.round(val)) < 0.05) {
    return String(Math.round(val));
  }
  return val.toFixed(1).replace(".", ",");
}

function renderDetailIngredients() {
  const ingListEl = document.getElementById("recipe-detail-ingredients");
  if (!ingListEl || !currentDetailRecipe || currentDetailRecipe.isLink) return;

  const basePortions = parseInt(currentDetailRecipe.Personenanzahl, 10) || 4;
  const rawIngs = Array.isArray(currentDetailRecipe.Zutaten)
    ? currentDetailRecipe.Zutaten
    : [];

  if (rawIngs.length === 0) {
    ingListEl.innerHTML = `<div style="color: #94a3b8; font-style: italic;">Keine Zutaten angegeben.</div>`;
    return;
  }

  ingListEl.innerHTML = rawIngs
    .map((ing) => {
      const origAmountNum = parseIngredientAmount(ing.amount);
      let displayAmount = ing.amount || "";
      if (origAmountNum > 0 && basePortions > 0) {
        const scaled = (origAmountNum / basePortions) * currentDetailPortions;
        displayAmount = formatScaledAmount(scaled);
      }
      const unit = ing.unit || "";
      const name = ing.name || "";
      const amountStr = displayAmount
        ? `${displayAmount} ${unit}`.trim()
        : unit;

      return `
        <div class="recipe-ing-item" onclick="this.classList.toggle('checked')">
          <input type="checkbox" style="pointer-events: none; accent-color: #f43f5e;" />
          <span class="recipe-ing-amount">${escapeLokalHtml(amountStr)}</span>
          <span class="recipe-ing-name">${escapeLokalHtml(name)}</span>
        </div>
      `;
    })
    .join("");
}

function editRecipeFromDetail() {
  if (!currentDetailRecipe) return;
  const id = currentDetailRecipe.id;
  closeRecipeDetail();
  openRecipeModal(id);
}

function deleteRecipeFromDetail() {
  if (!currentDetailRecipe) return;
  const id = currentDetailRecipe.id;
  const title = currentDetailRecipe.Titel || "dieses Rezept";
  closeRecipeDetail();

  const confirmBtn = document.getElementById("btn-confirm-action");
  document.getElementById("confirm-modal-title").textContent =
    "Rezept löschen?";
  document.getElementById("confirm-modal-text").textContent =
    `Möchtest du "${title}" wirklich löschen?`;
  confirmBtn.textContent = "Löschen";
  confirmBtn.onclick = async () => {
    window.closeConfirmModal();
    window.showLoading(true, "Rezept wird gelöscht...");
    try {
      await deleteDoc(doc(db, "data_rezepte", id));
    } catch (e) {
      console.error("Fehler beim Löschen des Rezepts:", e);
      window.showAppModal(
        "Fehler",
        "Konnte Rezept nicht löschen: " + e.message,
      );
    } finally {
      window.showLoading(false);
    }
  };
  document.getElementById("confirm-modal-container").style.display = "flex";
}

// ==========================================
// Einkaufszettel (Shopping Cart) Logik
// ==========================================
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("recipe_cart") || "[]");
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("recipe_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const badge = document.getElementById("cart-badge");
  if (badge) {
    badge.textContent = cart.length;
    badge.style.display = cart.length > 0 ? "inline-flex" : "none";
  }
}

function openCartModal() {
  renderCart();
  const modal = document.getElementById("cart-modal");
  if (modal) modal.style.display = "flex";
}

function closeCartModal() {
  const modal = document.getElementById("cart-modal");
  if (modal) modal.style.display = "none";
}

function renderCart() {
  updateCartBadge();
  const container = document.getElementById("cart-list-container");
  if (!container) return;

  const cart = getCart();
  if (cart.length === 0) {
    renderEmptyState(container, {
      icon: "🛒",
      title: "Dein Einkaufszettel ist leer",
      description:
        "Füge Zutaten direkt aus einem Rezept zum Einkaufszettel hinzu.",
    });
    return;
  }

  container.innerHTML = cart
    .map((item, idx) => {
      const amountStr = item.amount ? String(item.amount) : "";
      const unitStr = item.unit ? String(item.unit) : "";
      const displayAmount = (amountStr + " " + unitStr).trim();
      const isChecked = !!item.checked;

      return `
      <div class="cart-item-row ${isChecked ? "checked" : ""}" onclick="window.toggleCartItem(${idx})">
        <div class="cart-item-left">
          <input type="checkbox" class="cart-item-checkbox" ${isChecked ? "checked" : ""}>
          ${displayAmount ? `<span class="cart-item-amount">${escapeLokalHtml(displayAmount)}</span>` : ""}
          <span class="cart-item-name">${escapeLokalHtml(item.name || "")}</span>
        </div>
        <button type="button" class="btn-remove-cart-item" onclick="event.stopPropagation(); window.removeFromCart(${idx});" title="Entfernen" aria-label="Zutat entfernen">${uiIcon("close")}</button>
      </div>
    `;
    })
    .join("");
}

function toggleCartItem(idx) {
  const cart = getCart();
  if (cart[idx]) {
    cart[idx].checked = !cart[idx].checked;
    saveCart(cart);
    renderCart();
  }
}

function removeFromCart(idx) {
  const cart = getCart();
  cart.splice(idx, 1);
  saveCart(cart);
  renderCart();
}

function clearCart() {
  const cart = getCart();
  if (cart.length === 0) return;

  const confirmBtn = document.getElementById("btn-confirm-action");
  document.getElementById("confirm-modal-title").textContent =
    "Einkaufszettel leeren?";
  document.getElementById("confirm-modal-text").textContent =
    "Möchtest du wirklich alle Zutaten vom Einkaufszettel entfernen?";
  confirmBtn.textContent = "Leeren";
  confirmBtn.onclick = () => {
    window.closeConfirmModal();
    saveCart([]);
    renderCart();
  };
  document.getElementById("confirm-modal-container").style.display = "flex";
}

function addToCartFromDetail() {
  if (!currentDetailRecipe || currentDetailRecipe.isLink) return;

  const basePortions = parseInt(currentDetailRecipe.Personenanzahl, 10) || 4;
  const rawIngs = Array.isArray(currentDetailRecipe.Zutaten)
    ? currentDetailRecipe.Zutaten
    : [];

  // Filter: Alles außer reines "Wasser" (wie in Look & Cook)
  const filtered = rawIngs.filter(
    (ing) => ing.name && !ing.name.toLowerCase().includes("wasser"),
  );

  if (filtered.length === 0) {
    window.showAppModal("Einkaufszettel", "Keine relevanten Zutaten gefunden.");
    return;
  }

  const cart = getCart();

  filtered.forEach((ing) => {
    const origAmountNum = parseIngredientAmount(ing.amount);
    let scaledAmountStr = ing.amount || "";
    if (origAmountNum > 0 && basePortions > 0) {
      const scaled = (origAmountNum / basePortions) * currentDetailPortions;
      scaledAmountStr = formatScaledAmount(scaled);
    }

    const nameNorm = (ing.name || "").toLowerCase().trim();
    const unitNorm = (ing.unit || "").toLowerCase().trim();

    const existingIdx = cart.findIndex(
      (item) =>
        !item.checked &&
        (item.name || "").toLowerCase().trim() === nameNorm &&
        (item.unit || "").toLowerCase().trim() === unitNorm,
    );

    if (existingIdx > -1) {
      const v1 = parseIngredientAmount(cart[existingIdx].amount);
      const v2 = parseIngredientAmount(scaledAmountStr);
      if (v1 > 0 && v2 > 0) {
        cart[existingIdx].amount = formatScaledAmount(v1 + v2);
      }
    } else {
      cart.push({
        name: ing.name.trim(),
        unit: ing.unit || "",
        amount: scaledAmountStr,
        checked: false,
      });
    }
  });

  saveCart(cart);
  if (typeof confetti === "function") {
    confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
  }
  window.showAppModal(
    "Einkaufszettel",
    `${filtered.length} Zutaten wurden zusammengefasst auf den Einkaufszettel gelegt!`,
  );
}

// ==========================================
// PDF Generierung & Speicherung (reines jsPDF)
// ==========================================
function getJsPdfConstructor() {
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
  if (typeof window.jsPDF === "function") return window.jsPDF;
  return null;
}

async function saveGeneratedPdf(doc, filename, title) {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  // 1. Mobile (iOS / Android): Web Share API mit "In Dateien sichern" / iCloud Drive / WhatsApp
  if (isMobile && navigator.canShare) {
    try {
      const pdfBlob = doc.output("blob");
      const file = new File([pdfBlob], filename, { type: "application/pdf" });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: title || filename,
        });
        return;
      }
    } catch (e) {
      if (e.name === "AbortError") return; // Nutzer hat Share-Sheet abgebrochen
      console.warn("Mobile Share fehlgeschlagen, nutze doc.save():", e);
    }
  }

  // 2. Desktop (Mac / Windows / Linux) / Fallback:
  // doc.save() lädt die Datei direkt in den Download-Ordner bzw. öffnet den Finder-Speicherdialog
  doc.save(filename);
}

async function exportRecipePdf() {
  if (!currentDetailRecipe) return;
  const r = currentDetailRecipe;

  if (r.isLink) {
    window.showCustomModal(
      "Hinweis",
      "Web-Link Rezepte können nicht als PDF exportiert werden.",
    );
    return;
  }

  const jsPDF = getJsPdfConstructor();
  if (!jsPDF) {
    window.showCustomModal(
      "PDF Fehler",
      "Die PDF-Bibliothek wird noch geladen oder konnte nicht erreicht werden. Bitte lade die Seite einmal neu.",
    );
    return;
  }

  window.showLoading(true, "PDF wird erstellt...");
  await new Promise((resolve) => setTimeout(resolve, 60));

  try {
    const title = r.Titel || "Rezept";
    const cleanTitle = title.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]/g, "_");
    const filename = `Rezept_${cleanTitle}.pdf`;

    const basePortions = parseInt(r.Personenanzahl, 10) || 4;
    const portions = currentDetailPortions || basePortions;
    const author = r.Ersteller || "Gruppe";
    const time = r.Zeit ? `${r.Zeit} Min.` : "45 Min.";
    const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
    const ingredients = Array.isArray(r.Zutaten) ? r.Zutaten : [];
    const rawSteps = Array.isArray(r.Zubereitung)
      ? r.Zubereitung
      : (r.Zubereitung || "").split("\n").filter((s) => s.trim());

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 16;
    const contentWidth = pageWidth - margin * 2; // 178 mm
    let y = margin;

    function checkPageBreak(neededHeight) {
      if (y + neededHeight > pageHeight - margin - 10) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    }

    const todayStr = new Date().toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    // --- 1. App Header Meta ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(225, 29, 72); // Accent Rose #e11d48
    doc.text("KLAPSENCAL  •  REZEPTBUCH", margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(todayStr, pageWidth - margin, y, { align: "right" });
    y += 7;

    // --- 2. Title ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42); // #0f172a
    const titleLines = doc.splitTextToSize(title, contentWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 7.5 + 2;

    // --- 3. Meta Infobox (Author, Time, Portions, Tags) ---
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 11, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    let metaItems = [
      `Koch: ${author}`,
      `Zeit: ${time}`,
      `Portionen: ${portions}`,
    ];
    if (arts.length > 0) metaItems.push(arts.join(", "));
    doc.text(metaItems.join("   |   "), margin + 4, y + 7);
    y += 18;

    // --- 4. Ingredients Section ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(225, 29, 72);
    doc.text("Zutaten", margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`(für ${portions} Portionen berechnet)`, margin + 22, y);
    y += 2.5;

    doc.setDrawColor(225, 29, 72);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + contentWidth, y);
    y += 5.5;

    if (ingredients.length === 0) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("Keine Zutaten angegeben.", margin, y);
      y += 8;
    } else {
      const formattedIngs = ingredients.map((ing) => {
        const origAmountNum = parseIngredientAmount(ing.amount);
        let displayAmount = ing.amount || "";
        if (origAmountNum > 0 && basePortions > 0) {
          const scaled = (origAmountNum / basePortions) * portions;
          displayAmount = formatScaledAmount(scaled);
        }
        const unit = ing.unit || "";
        const name = ing.name || "";
        const amountStr = displayAmount
          ? `${displayAmount} ${unit}`.trim()
          : unit;
        return { amount: amountStr, name: name };
      });

      // 2-Spalten-Layout
      const colW = (contentWidth - 8) / 2;
      for (let i = 0; i < formattedIngs.length; i += 2) {
        checkPageBreak(6.5);
        const item1 = formattedIngs[i];
        const item2 = formattedIngs[i + 1];

        // Spalte 1
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(190, 18, 60);
        doc.text(item1.amount, margin, y);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(30, 41, 59);
        const name1 = doc.splitTextToSize(item1.name, colW - 28);
        doc.text(name1, margin + 26, y);

        // Spalte 2
        if (item2) {
          const col2X = margin + colW + 8;
          doc.setFont("helvetica", "bold");
          doc.setTextColor(190, 18, 60);
          doc.text(item2.amount, col2X, y);

          doc.setFont("helvetica", "normal");
          doc.setTextColor(30, 41, 59);
          const name2 = doc.splitTextToSize(item2.name, col2X - 28);
          doc.text(name2, col2X + 26, y);
        }
        y += 6;
      }
      y += 8;
    }

    // --- 5. Preparation Steps ---
    checkPageBreak(16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(225, 29, 72);
    doc.text("Zubereitung", margin, y);
    y += 2.5;

    doc.setDrawColor(225, 29, 72);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + contentWidth, y);
    y += 7;

    if (rawSteps.length === 0) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("Keine Zubereitungsschritte angegeben.", margin, y);
      y += 8;
    } else {
      rawSteps.forEach((step, idx) => {
        const stepNum = `${idx + 1}.`;
        const stepLines = doc.splitTextToSize(step, contentWidth - 10);
        const stepH = stepLines.length * 4.8 + 4;
        checkPageBreak(stepH);

        // Nummer
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(225, 29, 72);
        doc.text(stepNum, margin, y);

        // Text
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.text(stepLines, margin + 8, y);

        y += stepH;
      });
    }

    // --- 6. Footer auf allen Seiten ---
    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 12, margin + contentWidth, pageHeight - 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text("KlapsenCal • Guten Appetit!", margin, pageHeight - 7);
      doc.text(
        `Seite ${p} von ${totalPages}`,
        pageWidth - margin,
        pageHeight - 7,
        {
          align: "right",
        },
      );
    }

    await saveGeneratedPdf(doc, filename, title);
  } catch (err) {
    console.error("PDF-Erstellung fehlgeschlagen:", err);
    window.showCustomModal(
      "Fehler",
      "PDF konnte nicht erstellt werden: " + err.message,
    );
  } finally {
    window.showLoading(false);
  }
}

async function exportCartPdf() {
  const cart = getCart();
  if (!cart || cart.length === 0) {
    window.showCustomModal("Einkaufszettel", "Dein Einkaufszettel ist leer.");
    return;
  }

  const jsPDF = getJsPdfConstructor();
  if (!jsPDF) {
    window.showCustomModal(
      "PDF Fehler",
      "Die PDF-Bibliothek wird noch geladen. Bitte lade die Seite kurz neu.",
    );
    return;
  }

  window.showLoading(true, "PDF wird erstellt...");
  await new Promise((resolve) => setTimeout(resolve, 60));

  try {
    const todayStr = new Date().toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const filename = `Einkaufszettel_${todayStr.replace(/\./g, "-")}.pdf`;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;

    function checkPageBreak(neededHeight) {
      if (y + neededHeight > pageHeight - margin - 10) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    }

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(225, 29, 72);
    doc.text("KLAPSENCAL  •  EINKAUFSZETTEL", margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(todayStr, pageWidth - margin, y, { align: "right" });
    y += 7;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text("Einkaufszettel", margin, y);
    y += 2.5;

    doc.setDrawColor(225, 29, 72);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + contentWidth, y);
    y += 7;

    // Items
    cart.forEach((item) => {
      checkPageBreak(7.5);
      const amountStr = item.amount ? String(item.amount) : "";
      const unitStr = item.unit ? String(item.unit) : "";
      const displayAmount = (amountStr + " " + unitStr).trim();

      // Checkbox
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin, y - 3.5, 4.5, 4.5, 1, 1, "S");

      // Amount
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(190, 18, 60);
      doc.text(displayAmount, margin + 8, y);

      // Name
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text(item.name || "", margin + 45, y);

      // Light separator
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 2.5, margin + contentWidth, y + 2.5);

      y += 7;
    });

    // Footers
    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 12, margin + contentWidth, pageHeight - 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(`KlapsenCal • ${cart.length} Einträge`, margin, pageHeight - 7);
      doc.text(
        `Seite ${p} von ${totalPages}`,
        pageWidth - margin,
        pageHeight - 7,
        {
          align: "right",
        },
      );
    }

    await saveGeneratedPdf(doc, filename, "Einkaufszettel " + todayStr);
  } catch (err) {
    console.error("PDF-Erstellung für Einkaufszettel fehlgeschlagen:", err);
    window.showCustomModal(
      "Fehler",
      "PDF konnte nicht erstellt werden: " + err.message,
    );
  } finally {
    window.showLoading(false);
  }
}

// ==========================================
// Rezept Formular Modal (Create / Edit)
// ==========================================
function toggleRecipeLinkMode(isLink) {
  const linkGroup = document.getElementById("recipe-link-group");
  const classicFields = document.getElementById("recipe-classic-fields");
  const linkInput = document.getElementById("recipe-input-link");

  if (linkGroup) linkGroup.style.display = isLink ? "block" : "none";
  if (classicFields) classicFields.style.display = isLink ? "none" : "block";
  if (linkInput && isLink) {
    linkInput.focus();
  }
}

function renderRecipeTypeChips(selected = []) {
  selectedTypesOrder = Array.isArray(selected)
    ? [...selected]
    : selected
      ? [selected]
      : [];
  const container = document.getElementById("recipe-type-chips-container");
  if (!container) return;

  container.innerHTML = ALL_RECIPE_CATEGORIES.map((cat) => {
    const idx = selectedTypesOrder.indexOf(cat);
    const isSel = idx > -1;
    const badgeHtml = isSel ? `<span class="chip-badge">${idx + 1}</span>` : "";
    return `
      <div class="recipe-tag-choice ${isSel ? "active" : ""}" data-cat="${cat}" onclick="window.toggleRecipeTypeChip('${cat}')">
        <span>${cat}</span>${badgeHtml}
      </div>
    `;
  }).join("");
}

function toggleRecipeTypeChip(cat) {
  const idx = selectedTypesOrder.indexOf(cat);
  if (idx > -1) {
    selectedTypesOrder.splice(idx, 1);
  } else {
    selectedTypesOrder.push(cat);
  }
  renderRecipeTypeChips(selectedTypesOrder);
}

function openRecipeModal(recipeId = null) {
  editingRecipeId = recipeId;
  const modal = document.getElementById("recipe-modal");
  const titleEl = document.getElementById("recipe-modal-title");
  const form = document.getElementById("recipe-form");
  if (!modal || !form) return;

  form.reset();
  document.getElementById("recipe-edit-id").value = recipeId || "";

  const authorSelect = document.getElementById("recipe-input-author");
  if (authorSelect) {
    authorSelect.innerHTML = allAuthors
      .map((a) => `<option value="${a}">${a}</option>`)
      .join("");
  }

  const ingContainer = document.getElementById(
    "recipe-ingredients-rows-container",
  );
  if (ingContainer) ingContainer.innerHTML = "";

  const isLinkCheckbox = document.getElementById("recipe-is-link");

  if (recipeId) {
    const r = allRecipes.find((x) => x.id === recipeId);
    if (r) {
      titleEl.innerHTML = `${uiIcon("edit")} Rezept bearbeiten`;
      document.getElementById("recipe-input-title").value = r.Titel || "";
      if (authorSelect && r.Ersteller) authorSelect.value = r.Ersteller;

      const isLink = !!r.isLink;
      if (isLinkCheckbox) isLinkCheckbox.checked = isLink;
      toggleRecipeLinkMode(isLink);

      if (isLink) {
        document.getElementById("recipe-input-link").value = r.link || "";
      } else {
        document.getElementById("recipe-input-time").value = r.Zeit || "45";
        document.getElementById("recipe-input-portions").value =
          r.Personenanzahl || "4";

        const ings = Array.isArray(r.Zutaten) ? r.Zutaten : [];
        if (ings.length > 0) {
          ings.forEach((ing) =>
            addIngredientRow(ing.amount, ing.unit, ing.name),
          );
        } else {
          addIngredientRow();
        }

        const rawSteps = Array.isArray(r.Zubereitung)
          ? r.Zubereitung.join("\n")
          : r.Zubereitung || "";
        document.getElementById("recipe-input-steps").value = rawSteps;
      }

      const arts = Array.isArray(r.Art) ? r.Art : r.Art ? [r.Art] : [];
      renderRecipeTypeChips(arts);

      document.getElementById("recipe-input-notes").value =
        r["Zusätzliche Hinweise"] || r.Hinweise || "";
    }
  } else {
    titleEl.innerHTML = `${uiIcon("file")} Neues Rezept anlegen`;
    if (isLinkCheckbox) isLinkCheckbox.checked = false;
    toggleRecipeLinkMode(false);

    document.getElementById("recipe-input-time").value = "45";
    document.getElementById("recipe-input-portions").value = "4";
    renderRecipeTypeChips(["Fleisch"]);
    addIngredientRow();
    addIngredientRow();
    addIngredientRow();
  }

  modal.style.display = "flex";
}

function closeRecipeModal() {
  const modal = document.getElementById("recipe-modal");
  if (modal) modal.style.display = "none";
  editingRecipeId = null;
  selectedTypesOrder = [];
}

function addIngredientRow(amount = "", unit = "", name = "") {
  const container = document.getElementById(
    "recipe-ingredients-rows-container",
  );
  if (!container) return;

  const unitOptions = STANDARD_UNITS.map(
    (u) =>
      `<option value="${u}" ${u.toLowerCase() === (unit || "").toLowerCase() ? "selected" : ""}>${u || "Einheit..."}</option>`,
  ).join("");

  const row = document.createElement("div");
  row.className = "ing-edit-row";
  row.innerHTML = `
    <input type="text" class="form-control ing-amount" placeholder="Menge" value="${escapeLokalHtml(String(amount || ""))}">
    <select class="form-control ing-unit" style="cursor: pointer;">
      ${unitOptions}
    </select>
    <input type="text" class="form-control ing-name" placeholder="Zutat (z. B. Zwiebeln)" value="${escapeLokalHtml(String(name || ""))}" required>
    <button type="button" class="btn-remove-ing-row" onclick="this.parentElement.remove()" title="Zeile löschen" aria-label="Zutat entfernen">${uiIcon("close")}</button>
  `;
  container.appendChild(row);
}

async function saveRecipe(event) {
  if (event) event.preventDefault();

  const titleInput = document.getElementById("recipe-input-title");
  const authorSelect = document.getElementById("recipe-input-author");
  const isLinkMode = !!document.getElementById("recipe-is-link")?.checked;
  const linkInput = document.getElementById("recipe-input-link");
  const timeInput = document.getElementById("recipe-input-time");
  const portionsInput = document.getElementById("recipe-input-portions");
  const stepsInput = document.getElementById("recipe-input-steps");
  const notesInput = document.getElementById("recipe-input-notes");

  const title = titleInput ? titleInput.value.trim() : "";
  if (!title) {
    window.showAppModal("Hinweis", "Bitte gib einen Rezept-Titel ein.");
    return;
  }

  if (isLinkMode) {
    const linkVal = linkInput ? linkInput.value.trim() : "";
    if (
      !linkVal ||
      (!linkVal.includes("http://") && !linkVal.includes("https://"))
    ) {
      window.showAppModal(
        "Hinweis",
        "Bitte gib einen gültigen Web-Link ein (beginnend mit https:// oder http://).",
      );
      return;
    }
  }

  const selectedArts =
    selectedTypesOrder.length > 0 ? [...selectedTypesOrder] : ["Fleisch"];

  const recipeData = {
    Titel: title,
    Ersteller: authorSelect ? authorSelect.value : "Gruppe",
    Art: selectedArts,
    isLink: isLinkMode,
    "Zusätzliche Hinweise": notesInput ? notesInput.value.trim() : "",
    lastAction: editingRecipeId ? "update" : "new",
    updatedAt: serverTimestamp(),
  };

  if (isLinkMode) {
    recipeData.link = linkInput.value.trim();
  } else {
    const zutaten = [];
    document.querySelectorAll(".ing-edit-row").forEach((row) => {
      const amount = row.querySelector(".ing-amount")?.value.trim() || "";
      const unit = row.querySelector(".ing-unit")?.value.trim() || "";
      const name = row.querySelector(".ing-name")?.value.trim() || "";
      if (name) {
        zutaten.push({ amount, unit, name });
      }
    });

    const rawStepsText = stepsInput ? stepsInput.value.trim() : "";
    const zubereitung = rawStepsText
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    recipeData.Zeit = timeInput ? String(timeInput.value || 45) : "45";
    recipeData.Personenanzahl = portionsInput
      ? String(portionsInput.value || 4)
      : "4";
    recipeData.Zutaten = zutaten;
    recipeData.Zubereitung = zubereitung;
  }

  const recipeRef = editingRecipeId
    ? doc(db, "data_rezepte", editingRecipeId)
    : doc(collection(db, "data_rezepte"));

  window.showLoading(true, "Rezept wird gespeichert...");
  try {
    await setDoc(recipeRef, recipeData, { merge: true });
    closeRecipeModal();
    if (typeof confetti === "function") {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    }
  } catch (e) {
    console.error("Fehler beim Speichern des Rezepts:", e);
    window.showAppModal(
      "Fehler",
      "Konnte Rezept nicht speichern: " + e.message,
    );
  } finally {
    window.showLoading(false);
  }
}

// Window Exports
window.openRecipeModal = openRecipeModal;
window.closeRecipeModal = closeRecipeModal;
window.addIngredientRow = addIngredientRow;
window.saveRecipe = saveRecipe;
window.openRecipeDetail = openRecipeDetail;
window.closeRecipeDetail = closeRecipeDetail;
window.updateRecipeDetailPortions = updateRecipeDetailPortions;
window.editRecipeFromDetail = editRecipeFromDetail;
window.deleteRecipeFromDetail = deleteRecipeFromDetail;
window.filterRezepte = filterRezepte;
window.filterAndRenderRezepte = filterAndRenderRezepte;
window.renderRezepteView = renderRezepteView;
window.onRecipeSortChange = onRecipeSortChange;
window.toggleRecipeTypeChip = toggleRecipeTypeChip;
window.toggleRecipeLinkMode = toggleRecipeLinkMode;
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.toggleCartItem = toggleCartItem;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.addToCartFromDetail = addToCartFromDetail;
window.printRecipe = exportRecipePdf;
window.exportRecipePdf = exportRecipePdf;
window.printCart = exportCartPdf;
window.exportCartPdf = exportCartPdf;

// ==========================================
// 12. Initialisierung beim Laden
// ==========================================
// Sofortiges Rendern der UI
renderCalendarWidget();
filterAndRender();
renderKasseView();
renderPurchasesView();
renderStauderView();
renderStauderKistenView();
renderLokaleView();
renderRezepteView();
updateNotificationButton();
if (
  localStorage.getItem("klapsen_push_disabled") !== "true" &&
  "Notification" in window &&
  Notification.permission === "granted"
) {
  setTimeout(() => {
    if (localStorage.getItem("klapsen_push_disabled") === "true") return;
    if (getPushDeviceAuthor()) {
      subscribeUserToPush().then(updateNotificationButton).catch(updateNotificationButton);
    } else {
      openPushDeviceModal();
    }
  }, 2500);
}
renderFormParticipants();
renderLokalParticipants();
renderFormGuests();

// Namensauswahl steht auch vor der Anmeldung oder bei Verbindungsproblemen bereit.
renderAuthorSelects();

async function startFirebaseListeners() {
  if (!(await ensureAuth()) || firebaseListenersStarted) return;
  firebaseListenersStarted = true;
  initAuthorsListener();
  initCategoriesListener();
  initEventsListener();
  initShiftsListener();
  initKasseListener();
  initKasseMeetingsListener();
  initExpensesListener();
  initPurchasesListener();
  initStauderListener();
  initStauderKistenListener();
  initLokaleListener();
  initRezepteListener();
}

startFirebaseListeners();

// ==========================================
// 16. Firebase Auth & Deep Linking
// ==========================================

// Deep-Linking Handler für Push-Benachrichtigungen & Aktions-Buttons
function handleDeepLinkHash() {
  const hash = window.location.hash;
  if (!hash) return;

  const [rawTarget, queryString] = hash.slice(1).split("?");
  const target = rawTarget.toLowerCase();
  const params = new URLSearchParams(queryString || "");

  if (target === "kasse") {
    if (typeof window.switchTab === "function") {
      window.switchTab("kasse");
      window.switchKasseSubTab("kasse");
    }
  } else if (target === "ausgaben") {
    if (typeof window.switchTab === "function") {
      window.switchTab("kasse");
      window.switchKasseSubTab("ausgaben");
    }
  } else if (target === "stauder") {
    if (typeof window.switchTab === "function") {
      window.switchTab("stauder");
    }
    if (params.get("prost") === "1") {
      setTimeout(() => {
        if (typeof confetti === "function") {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#10b981", "#fbbf24", "#f59e0b", "#34d399"],
            zIndex: 30000,
          });
        }
      }, 500);
    }
  } else if (target === "aufgaben" || target === "anschaffungen") {
    if (typeof window.switchTab === "function") {
      window.switchTab("aufgaben");
      if (typeof window.switchAufgabenSubTab === "function") {
        window.switchAufgabenSubTab("anschaffungen");
      }
    }
  } else if (
    target === "lokale" ||
    target === "rezepte" ||
    target === "termine"
  ) {
    if (typeof window.switchTab === "function") {
      window.switchTab(target);
    }
  }
}

window.addEventListener("hashchange", handleDeepLinkHash);
window.addEventListener("load", () => {
  setTimeout(handleDeepLinkHash, 500);
});
if (
  document.readyState === "complete" ||
  document.readyState === "interactive"
) {
  setTimeout(handleDeepLinkHash, 500);
}
