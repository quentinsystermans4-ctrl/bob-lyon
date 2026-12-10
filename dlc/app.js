/**
 * BOB • Suivi des DLC & Traçabilité Hygiène
 * Logique principale avec OCR d'étiquette, distinction DLC/DLUO et alertes multi-lots
 */

// =============================================================================
// 1. INITIALISATION & DONNÉES PAR DÉFAUT
// =============================================================================

const DEFAULT_PRODUCTS = [
  // Charcuterie
  { id: 'jambon_blanc', name: 'Jambon Blanc', category: 'charcuterie', icon: '🥓', batches: [], order: 1 },
  { id: 'jambon_sec', name: 'Jambon Sec', category: 'charcuterie', icon: '🥓', batches: [], order: 2 },
  { id: 'chorizo', name: 'Chorizo déjà tranché', category: 'charcuterie', icon: '🥓', batches: [], order: 3 },
  
  // Fromages
  { id: 'camembert', name: 'Camembert', category: 'fromage', icon: '🧀', batches: [], order: 4 },
  { id: 'saint_marcellin', name: 'Saint Marcelin', category: 'fromage', icon: '🧀', batches: [], order: 5 },
  { id: 'tome', name: 'Tome', category: 'fromage', icon: '🧀', batches: [], order: 6 },
  { id: 'comte', name: 'Comté', category: 'fromage', icon: '🧀', batches: [], order: 7 },
  { id: 'chevre', name: 'Chèvre', category: 'fromage', icon: '🧀', batches: [], order: 8 },
  { id: 'fromage_pizza', name: 'Fromage à pizza', category: 'fromage', icon: '🧀', batches: [], order: 9 },
  
  // Pâtes
  { id: 'pate_pizza', name: 'Pâte à pizza', category: 'pate', icon: '🍕', batches: [], order: 10 }
];

const DEFAULT_CHECKLIST_ITEMS = [
  // OUVERTURE DU BAR (☀️)
  { id: 'open_1', type: 'open', text: "Désactiver l'alarme", checked: false, order: 1, checkedAt: null },
  { id: 'open_2', type: 'open', text: "Allumer les lumières et vitrines", checked: false, order: 2, checkedAt: null },
  { id: 'open_3', type: 'open', text: "Mettre la musique d'ambiance", checked: false, order: 3, checkedAt: null },
  { id: 'open_4', type: 'open', text: "Faire les températures des frigos (Metro, Blanc, Petit Frigo, Congélo)", checked: false, order: 4, checkedAt: null },
  { id: 'open_5', type: 'open', text: "Allumer la machine à café et tirer un café de chauffe", checked: false, order: 5, checkedAt: null },
  { id: 'open_6', type: 'open', text: "Installer la terrasse (tables, chaises, ardoises, cendriers)", checked: false, order: 6, checkedAt: null },
  { id: 'open_7', type: 'open', text: "Allumer la caisse / TPE et vérifier le fond de caisse", checked: false, order: 7, checkedAt: null },
  { id: 'open_8', type: 'open', text: "Vérifier la pression des fûts de bière et rincer les becs", checked: false, order: 8, checkedAt: null },
  { id: 'open_9', type: 'open', text: "Vérifier le stock de verres propres et lancer le lave-verre", checked: false, order: 9, checkedAt: null },
  { id: 'open_10', type: 'open', text: "Préparer le poste planches apéro (planches bois, couteaux, sauces)", checked: false, order: 10, checkedAt: null },
  { id: 'open_11', type: 'open', text: "Contrôler la propreté de la salle, mezzanine et sanitaires", checked: false, order: 11, checkedAt: null },
  { id: 'open_12', type: 'open', text: "Consulter l'application BOB pour les DLC prioritaires du jour", checked: false, order: 12, checkedAt: null },

  // FERMETURE DU BAR (🌙)
  { id: 'close_1', type: 'close', text: "Encaisser les dernières tables et clôturer la caisse (Z de caisse)", checked: false, order: 1, checkedAt: null },
  { id: 'close_2', type: 'close', text: "Rentrer la terrasse, empiler et cadenasser le mobilier", checked: false, order: 2, checkedAt: null },
  { id: 'close_3', type: 'close', text: "Débarrasser et nettoyer toutes les tables, la mezzanine et le comptoir", checked: false, order: 3, checkedAt: null },
  { id: 'close_4', type: 'close', text: "Vider, nettoyer les filtres et éteindre le lave-verre", checked: false, order: 4, checkedAt: null },
  { id: 'close_5', type: 'close', text: "Ranger tous les aliments entamés aux frigos et vérifier les DLC du lendemain", checked: false, order: 5, checkedAt: null },
  { id: 'close_6', type: 'close', text: "Nettoyer et désinfecter le plan de travail (planches, trancheuse, couteaux)", checked: false, order: 6, checkedAt: null },
  { id: 'close_7', type: 'close', text: "Fermer les arrivées pression des bières et égouttoirs nettoyés", checked: false, order: 7, checkedAt: null },
  { id: 'close_8', type: 'close', text: "Nettoyer le groupe café (cycle backflush) et vider le bac à marc", checked: false, order: 8, checkedAt: null },
  { id: 'close_9', type: 'close', text: "Vider toutes les poubelles (bar, salle, terrasse, recyclage) et nouveaux sacs", checked: false, order: 9, checkedAt: null },
  { id: 'close_10', type: 'close', text: "Nettoyer et désinfecter les sanitaires, recharger papier et savon", checked: false, order: 10, checkedAt: null },
  { id: 'close_11', type: 'close', text: "Balayer et passer la serpillière dans tout le bar", checked: false, order: 11, checkedAt: null },
  { id: 'close_12', type: 'close', text: "Éteindre la musique, les écrans et toutes les lumières (Tout OFF)", checked: false, order: 12, checkedAt: null },
  { id: 'close_13', type: 'close', text: "Vérifier la fermeture des portes, fenêtres et enclencher l'alarme", checked: false, order: 13, checkedAt: null }
];

const DEFAULT_QUICK_SHOPPING_ITEMS = [
  'Citrons',
  'Menthe fraîche',
  'Lait',
  'Serviettes',
  'Essuie-tout',
  'Glaçons',
  'Sacs poubelle'
];

const STORAGE_KEYS = {
  PRODUCTS: 'bob_dlc_products_v1',
  PIN: 'bob_dlc_pin_v1',
  UNLOCKED: 'bob_dlc_unlocked_v1',
  REMEMBER: 'bob_dlc_remember_v1',
  ARCHIVES: 'bob_dlc_archives_v1',
  SHOPPING: 'bob_dlc_shopping_v1',
  QUICK_SHOPPING: 'bob_quick_shopping_v1',
  TEMPERATURE: 'bob_dlc_temperature_v1',
  CALENDAR: 'bob_dlc_calendar_v1',
  LIGHTS_URL: 'bob_lights_server_url_v1',
  CHECKLIST: 'bob_staff_checklists_v2',
  GEMINI_KEY: 'bob_gemini_api_key_v1'
};

// Utilitaires de dates locales (évite le décalage UTC entre 00h00 et 02h00 heure de Lyon)
function getLocalIsoDate(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDefaultChecklistTypeByHour() {
  const h = new Date().getHours();
  // De 20h à 04h59 : contexte fermeture du bar ; sinon ouverture
  return (h >= 20 || h < 5) ? 'close' : 'open';
}

// État global en mémoire
let products = [];
let archivedBatches = [];
let shoppingItems = [];
let quickShoppingItems = [];
let temperatureLogs = [];
let calendarItems = [];
let checklistItems = [];
let currentChecklistType = getDefaultChecklistTypeByHour(); // 'open' | 'close'
let selectedCalendarDate = getLocalIsoDate();
let currentCalendarMonth = new Date().getMonth();
let currentCalendarYear = new Date().getFullYear();
let currentCalendarType = 'event';
let calendarAgendaMode = 'day'; // 'day' | 'upcoming'
let editingCalendarItemId = null;
let currentActiveView = 'lights';
let pendingFinishBatch = null;
let currentFilterCategory = 'all';
let currentFilterStatus = 'all';
let activeEditingProductId = null;
let currentUploadedPhotoBase64 = null;
let currentBatchAction = 'replace';
let currentConservationType = 'DLC';
let enteredPin = '';
let db = null;
let isApplyingCloudSnapshot = false;
let ocrRunCounter = 0;
let lastDetectedAiProductName = null;
let tesseractLoadPromise = null;

// Configuration officielle Google Firebase Firestore (Projet BOB DLC)
const firebaseConfig = {
  apiKey: "AIzaSyCH-DwoGHPujHVxsZh3FhmUJoXcijWc8zs",
  authDomain: "bob-lyon-dlc.firebaseapp.com",
  projectId: "bob-lyon-dlc",
  storageBucket: "bob-lyon-dlc.firebasestorage.app",
  messagingSenderId: "332508055011",
  appId: "1:332508055011:web:af11466ed2fa54cf77ccd6"
};

// =============================================================================
// 2. CYCLE DE VIE DE L'APPLICATION
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initStorage();
  updateLiveDate();
  updateVersionDisplay();
  checkPinAuth();
  renderCategoryTabs();
  renderProducts();
  updateKpiCounts();
  renderCriticalDlcAlerts();
  renderMultiLotAlerts();
  updateArchiveBadge();
  renderShoppingList();
  renderQuickShoppingChips();
  updateShoppingBadge();
  renderTemperatureView();
  updateTemperatureBadge();
  setupTemperatureInputs();
  renderCalendarMonth();
  renderAgendaForSelectedDate();
  updateCalendarBadge();
  renderChecklistView();
  updateChecklistBadge();
  initFirebase();

  // Navigation initiale selon l'URL hash (#lumieres, #checklist, #temperatures, #dlc, #calendrier, #courses)
  applyHashNavigation(false);

  // Support du bouton Retour Android / navigateur
  window.addEventListener('hashchange', () => {
    applyHashNavigation(false);
  });

  // Fermeture des modales à la touche Échap (tablette / PC)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOpenModals();
    }
  });

  // Enregistrement Service Worker pour fonctionnement PWA hors-ligne
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js?v=2.3.0').then(reg => {
      reg.update();
    }).catch(err => {
      console.log('Service Worker non actif en local / dev:', err);
    });
  }
});

const APP_VERSION = 'v2.3.0';

function applyHashNavigation(updateHistory = false) {
  const h = window.location.hash;
  if (h === '#checklist' || h === '#checklists') {
    switchStaffView('checklist', updateHistory);
  } else if (h === '#courses') {
    switchStaffView('shopping', updateHistory);
  } else if (h === '#temperatures' || h === '#frigos') {
    switchStaffView('temperature', updateHistory);
  } else if (h === '#calendrier' || h === '#calendar' || h === '#agenda') {
    switchStaffView('calendar', updateHistory);
  } else if (h === '#dlc' || h === '#stock') {
    switchStaffView('dlc', updateHistory);
  } else {
    switchStaffView('lights', updateHistory);
  }
}

function closeOpenModals() {
  ['settings-modal', 'dlc-modal', 'lightbox-modal', 'add-product-modal', 'archives-modal', 'finish-modal', 'calendar-modal', 'checklist-edit-modal', 'quick-shopping-modal'].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('hidden')) {
      el.classList.add('hidden');
    }
  });
}

function updateVersionDisplay() {
  const hEl = document.getElementById('header-version-text');
  const fEl = document.getElementById('footer-version-text');
  const sEl = document.getElementById('settings-version-text');
  if (hEl) hEl.textContent = APP_VERSION;
  if (fEl) fEl.textContent = APP_VERSION;
  if (sEl) sEl.textContent = APP_VERSION;
}

async function forceAppUpdate() {
  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(key => caches.delete(key)));
    } catch (e) {}
  }
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (let reg of registrations) {
        await reg.unregister();
      }
    } catch (e) {}
  }
  // Rechargement complet en ignorant le cache
  window.location.href = window.location.origin + window.location.pathname + '?v=' + Date.now();
}

function initStorage() {
  // Initialisation du Code PIN si inexistant (défaut '1234')
  if (!localStorage.getItem(STORAGE_KEYS.PIN)) {
    localStorage.setItem(STORAGE_KEYS.PIN, '1234');
  }

  // Initialisation des produits locaux
  const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (stored) {
    try {
      products = JSON.parse(stored);
    } catch (e) {
      console.error('Erreur lecture stockage, restauration défauts', e);
      products = [...DEFAULT_PRODUCTS];
      saveProductsToStorage();
    }
  } else {
    products = [...DEFAULT_PRODUCTS];
    saveProductsToStorage();
  }

  // Initialisation du registre d'archives HACCP
  const storedArchives = localStorage.getItem(STORAGE_KEYS.ARCHIVES);
  if (storedArchives) {
    try {
      archivedBatches = JSON.parse(storedArchives);
    } catch (e) {
      archivedBatches = [];
    }
  } else {
    archivedBatches = [];
  }
  updateArchiveBadge();

  // Initialisation de la liste de courses
  const storedShopping = localStorage.getItem(STORAGE_KEYS.SHOPPING);
  if (storedShopping) {
    try {
      shoppingItems = JSON.parse(storedShopping);
    } catch (e) {
      shoppingItems = [];
    }
  } else {
    shoppingItems = [];
  }

  // Initialisation des articles rapides paramétrables (Courses)
  const storedQuickShopping = localStorage.getItem(STORAGE_KEYS.QUICK_SHOPPING);
  if (storedQuickShopping) {
    try {
      const parsed = JSON.parse(storedQuickShopping);
      quickShoppingItems = Array.isArray(parsed) ? parsed : [...DEFAULT_QUICK_SHOPPING_ITEMS];
    } catch (e) {
      quickShoppingItems = [...DEFAULT_QUICK_SHOPPING_ITEMS];
    }
  } else {
    quickShoppingItems = [...DEFAULT_QUICK_SHOPPING_ITEMS];
  }

  // Initialisation du suivi des températures frigos (HACCP v1.7.0)
  const storedTemps = localStorage.getItem(STORAGE_KEYS.TEMPERATURE);
  if (storedTemps) {
    try {
      temperatureLogs = JSON.parse(storedTemps);
    } catch (e) {
      temperatureLogs = [];
    }
  } else {
    temperatureLogs = [];
  }
  updateTemperatureBadge();

  // Initialisation du calendrier et des réservations (v1.8.0)
  const storedCalendar = localStorage.getItem(STORAGE_KEYS.CALENDAR);
  if (storedCalendar) {
    try {
      calendarItems = JSON.parse(storedCalendar);
    } catch (e) {
      calendarItems = [];
    }
  } else {
    calendarItems = [];
  }
  updateCalendarBadge();

  // Initialisation de la checklist bar Ouverture / Fermeture (v2.0.0)
  const storedChecklist = localStorage.getItem(STORAGE_KEYS.CHECKLIST);
  if (storedChecklist) {
    try {
      checklistItems = JSON.parse(storedChecklist);
    } catch (e) {
      checklistItems = JSON.parse(JSON.stringify(DEFAULT_CHECKLIST_ITEMS));
    }
  } else {
    checklistItems = JSON.parse(JSON.stringify(DEFAULT_CHECKLIST_ITEMS));
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
    } catch (e) {}
  }
  updateChecklistBadge();
  updateGeminiUiStatus();
}

function countTotalBatches(items = products) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((acc, p) => acc + (p.batches ? p.batches.length : 0), 0);
}

function updateCloudStatus(status, text) {
  const badge = document.getElementById('cloud-status-badge');
  const textEl = document.getElementById('cloud-status-text');
  if (!badge || !textEl) return;
  badge.className = 'cloud-status-badge ' + status;
  textEl.textContent = text;
}

// =============================================================================
// SYNCHRONISATION FIREBASE FIRESTORE TEMPS RÉEL (Collection 'products')
// =============================================================================

function initFirebase() {
  if (!window.firebase) {
    console.warn('SDK Firebase non disponible.');
    updateCloudStatus('offline', 'Local seul');
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();

    // Persistance hors-ligne pour travail en cave/réserve
    db.enablePersistence({ synchronizeTabs: true }).catch(err => {
      console.log('Persistance hors-ligne Firestore:', err.code);
    });

    listenToCloudInventory();
    listenToCloudArchives();
    listenToCloudShopping();
    listenToCloudTemperature();
    listenToCloudCalendar();
    listenToCloudLightsSettings();
    listenToCloudChecklist();
    listenToCloudAiSettings();
    listenToCloudSecuritySettings();
    listenToCloudQuickShopping();
  } catch (err) {
    console.error('Erreur init Firebase:', err);
    updateCloudStatus('error', 'Erreur Cloud');
  }
}

function listenToCloudShopping() {
  if (!db) return;
  db.collection('shopping_items').onSnapshot(snapshot => {
    if (!snapshot.empty) {
      const items = [];
      snapshot.forEach(doc => items.push(doc.data()));
      items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      shoppingItems = items;
      try {
        localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
      } catch (e) {}
      renderShoppingList();
      updateShoppingBadge();
    } else {
      shoppingItems = [];
      try {
        localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify([]));
      } catch (e) {}
      renderShoppingList();
      updateShoppingBadge();
    }
  }, err => console.warn('Erreur écoute courses Cloud:', err));
}

function listenToCloudTemperature() {
  if (!db) return;
  db.collection('temperature_logs').onSnapshot(snapshot => {
    if (!snapshot.empty) {
      const logs = [];
      snapshot.forEach(doc => logs.push(doc.data()));
      logs.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      temperatureLogs = logs;
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPERATURE, JSON.stringify(temperatureLogs));
      } catch (e) {}
      renderTemperatureView();
      updateTemperatureBadge();
    }
  }, err => console.warn('Erreur écoute températures Cloud:', err));
}

function listenToCloudCalendar() {
  if (!db) return;
  db.collection('calendar_items').onSnapshot(snapshot => {
    if (!snapshot.empty) {
      const items = [];
      snapshot.forEach(doc => items.push(doc.data()));
      items.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
      calendarItems = items;
      try {
        localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarItems));
      } catch (e) {}
      renderCalendarMonth();
      renderAgendaForSelectedDate();
      updateCalendarBadge();
    } else {
      calendarItems = [];
      try {
        localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify([]));
      } catch (e) {}
      renderCalendarMonth();
      renderAgendaForSelectedDate();
      updateCalendarBadge();
    }
  }, err => console.warn('Erreur écoute calendrier Cloud:', err));
}

function listenToCloudArchives() {
  if (!db) return;
  db.collection('archived_batches').onSnapshot(snapshot => {
    if (!snapshot.empty) {
      const cloudArchives = [];
      snapshot.forEach(doc => cloudArchives.push(doc.data()));
      cloudArchives.sort((a, b) => new Date(b.closedAt) - new Date(a.closedAt));
      archivedBatches = cloudArchives;
      localStorage.setItem(STORAGE_KEYS.ARCHIVES, JSON.stringify(archivedBatches));
      updateArchiveBadge();
      renderArchivesList();
    }
  }, err => console.warn('Erreur écoute archives Cloud:', err));
}

function listenToCloudInventory() {
  if (!db) return;
  updateCloudStatus('connecting', 'Connexion...');

  const colRef = db.collection('products');

  colRef.onSnapshot({ includeMetadataChanges: true }, (snapshot) => {
    if (!snapshot.empty) {
      const cloudProducts = [];
      snapshot.forEach(doc => {
        cloudProducts.push(doc.data());
      });

      // Tri par order
      cloudProducts.sort((a, b) => (a.order || 999) - (b.order || 999));

      const cloudBatches = countTotalBatches(cloudProducts);
      const localBatches = countTotalBatches(products);

      // Si le Cloud n'a aucun lot (0) et que CET appareil a de vrais lots enregistrés (ex: iPhone de Quentin),
      // on pousse immédiatement nos lots locaux vers Firestore !
      if (cloudBatches === 0 && localBatches > 0) {
        console.log(`Cloud sans lots. Envoi de nos ${localBatches} lots vers Firestore...`);
        pushAllLocalProductsToCloud(true);
        return;
      }

      // Synchronisation normale depuis le cloud
      isApplyingCloudSnapshot = true;
      products = cloudProducts;
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      renderCategoryTabs();
      renderProducts();
      updateKpiCounts();
      renderCriticalDlcAlerts();
      renderMultiLotAlerts();
      isApplyingCloudSnapshot = false;

      if (snapshot.metadata.hasPendingWrites) {
        updateCloudStatus('connecting', 'Synchronisation...');
      } else {
        updateCloudStatus('online', 'Équipe synchronisée');
      }
      return;
    }

    // Si la collection Firestore est complètement vide (0 document)
    const localBatches = countTotalBatches(products);
    if (localBatches > 0) {
      console.log(`Collection vide. Initialisation avec nos ${products.length} produits (${localBatches} lots)...`);
      pushAllLocalProductsToCloud(true);
    } else {
      updateCloudStatus('online', 'Cloud connecté');
    }
  }, (err) => {
    console.warn('Erreur écoute temps réel Cloud:', err);
    if (err.code === 'permission-denied') {
      updateCloudStatus('warning', 'Règles Firebase');
    } else {
      updateCloudStatus('offline', 'Hors-ligne');
    }
  });
}

function saveSingleProductToCloud(prod) {
  if (!db || !prod) return;
  db.collection('products').doc(prod.id).set(prod)
    .then(() => updateCloudStatus('online', 'Équipe synchronisée'))
    .catch(err => {
      console.warn('Erreur set product:', err);
      if (err.code === 'permission-denied') {
        updateCloudStatus('warning', 'Règles Firebase');
      } else {
        updateCloudStatus('offline', 'Hors-ligne');
      }
    });
}

function deleteProductFromCloud(productId) {
  if (!db || !productId) return;
  db.collection('products').doc(productId).delete()
    .catch(err => console.warn('Erreur delete product:', err));
}

function pushAllLocalProductsToCloud(silent = false) {
  if (!db) return;
  updateCloudStatus('connecting', 'Envoi au Cloud...');

  const promises = products.map((prod, idx) => {
    const toSave = { ...prod, order: prod.order !== undefined ? prod.order : idx + 1 };
    return db.collection('products').doc(prod.id).set(toSave);
  });

  Promise.all(promises).then(() => {
    updateCloudStatus('online', 'Équipe synchronisée');
    if (!silent) {
      alert(`✅ ${products.length} produits (${countTotalBatches(products)} lots) synchronisés sur le Cloud pour toute l'équipe !`);
      closeSettingsModal();
    }
  }).catch(err => {
    console.warn('Erreur push Cloud:', err);
    if (err.code === 'permission-denied') {
      updateCloudStatus('warning', 'Règles Firebase');
    } else {
      updateCloudStatus('offline', 'Hors-ligne');
    }
  });
}

function pushLocalToCloud() {
  if (!db) {
    alert('Firebase non initialisé sur cet appareil.');
    return;
  }
  const batches = countTotalBatches(products);
  if (confirm(`Envoyer tout le stock de cet appareil (${products.length} produits, ${batches} lots) sur le Cloud ?\n\nTous vos collègues recevront ces données instantanément.`)) {
    pushAllLocalProductsToCloud();
  }
}

function pullCloudToLocal() {
  if (!db) {
    alert('Firebase non initialisé sur cet appareil.');
    return;
  }
  db.collection('products').get().then((snapshot) => {
    if (!snapshot.empty) {
      const cloudProducts = [];
      snapshot.forEach(doc => cloudProducts.push(doc.data()));
      cloudProducts.sort((a, b) => (a.order || 999) - (b.order || 999));
      products = cloudProducts;
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      renderCategoryTabs();
      renderProducts();
      updateKpiCounts();
      renderCriticalDlcAlerts();
      renderMultiLotAlerts();
      alert(`✅ ${products.length} produits récupérés du Cloud !`);
      closeSettingsModal();
    } else {
      alert('Aucun produit trouvé sur le Cloud pour le moment.');
    }
  }).catch(err => {
    alert('Erreur lors de la récupération Cloud : ' + (err.message || err));
  });
}

function saveProductsToStorage(specificProduct = null) {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch (e) {
    console.warn('Quota localStorage dépassé ou restriction Safari:', e);
  }
  renderCategoryTabs();
  updateKpiCounts();
  renderCriticalDlcAlerts();
  renderMultiLotAlerts();
  if (!isApplyingCloudSnapshot && db) {
    if (specificProduct) {
      saveSingleProductToCloud(specificProduct);
    } else {
      pushAllLocalProductsToCloud(true);
    }
  }
}

function updateLiveDate() {
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const dateStr = new Date().toLocaleDateString('fr-FR', options);
  const capitalized = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
  const el = document.getElementById('live-date');
  if (el) el.textContent = capitalized;
}

// =============================================================================
// 3. SÉCURITÉ & CODE PIN (Défaut 1234)
// =============================================================================

function checkPinAuth() {
  const pinScreen = document.getElementById('pin-screen');
  const isRemembered = localStorage.getItem(STORAGE_KEYS.REMEMBER) === 'true';
  const isUnlockedSession = sessionStorage.getItem(STORAGE_KEYS.UNLOCKED) === 'true';

  if (isRemembered || isUnlockedSession) {
    pinScreen.classList.add('hidden');
  } else {
    pinScreen.classList.remove('hidden');
    clearPin();
  }
}

function pressPin(num) {
  if (enteredPin.length < 4) {
    enteredPin += num;
    updatePinDots();
  }

  if (enteredPin.length === 4) {
    validatePin();
  }
}

function deletePin() {
  if (enteredPin.length > 0) {
    enteredPin = enteredPin.slice(0, -1);
    updatePinDots();
    document.getElementById('pin-error').classList.add('hidden');
  }
}

function clearPin() {
  enteredPin = '';
  updatePinDots();
  document.getElementById('pin-error').classList.add('hidden');
}

function updatePinDots() {
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (i <= enteredPin.length) {
      dot.classList.add('filled');
    } else {
      dot.classList.remove('filled');
    }
  }
}

function validatePin() {
  const correctPin = localStorage.getItem(STORAGE_KEYS.PIN) || '1234';
  const rememberCheckbox = document.getElementById('remember-device');

  if (enteredPin === correctPin) {
    if (rememberCheckbox && rememberCheckbox.checked) {
      localStorage.setItem(STORAGE_KEYS.REMEMBER, 'true');
    }
    sessionStorage.setItem(STORAGE_KEYS.UNLOCKED, 'true');
    document.getElementById('pin-screen').classList.add('hidden');
    clearPin();
  } else {
    document.getElementById('pin-error').classList.remove('hidden');
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    setTimeout(() => {
      clearPin();
    }, 800);
  }
}

function lockApp() {
  localStorage.removeItem(STORAGE_KEYS.REMEMBER);
  sessionStorage.removeItem(STORAGE_KEYS.UNLOCKED);
  closeSettingsModal();
  document.getElementById('pin-screen').classList.remove('hidden');
  clearPin();
}

function listenToCloudSecuritySettings() {
  if (!db) return;
  db.collection('settings').doc('security').onSnapshot(doc => {
    if (doc && doc.exists) {
      const data = doc.data();
      if (data && typeof data.pin === 'string' && /^\d{4}$/.test(data.pin)) {
        try {
          localStorage.setItem(STORAGE_KEYS.PIN, data.pin);
        } catch (e) {}
      }
    }
  }, err => console.warn('Erreur écoute PIN Cloud:', err));
}

function updateBarPin() {
  const input = document.getElementById('settings-new-pin');
  const newPin = input.value.trim();
  if (newPin.length !== 4 || isNaN(newPin)) {
    showStaffToast('⚠️ Entrez un code PIN composé de 4 chiffres exactement.');
    return;
  }
  localStorage.setItem(STORAGE_KEYS.PIN, newPin);
  if (db) {
    db.collection('settings').doc('security').set({
      pin: newPin,
      updatedAt: new Date().toISOString()
    }, { merge: true }).catch(err => console.warn('Erreur sync PIN Cloud:', err));
  }
  showStaffToast(`🔒 Code PIN mis à jour et synchronisé avec l'équipe !`);
  input.value = '';
  closeSettingsModal();
}

// =============================================================================
// 4. CALCULS DES DLC, DLUO & CODES COULEURS
// =============================================================================

function getDaysRemaining(dlcDateStr) {
  if (!dlcDateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [y, m, d] = dlcDateStr.split('-').map(Number);
  const targetDate = new Date(y, m - 1, d);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate - today;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

function getBatchStatus(batch) {
  if (!batch || !batch.dlc) return 'none';
  const days = getDaysRemaining(batch.dlc);
  if (days === null) return 'none';
  const isDLC = (batch.type || 'DLC') === 'DLC';

  if (isDLC) {
    // DLC : Date Limite de Consommation impérative (Santé / Répression des fraudes)
    if (days <= 0) return 'red';           // Périmé sanitaire (interdiction de vente/consommation)
    if (days <= 3) return 'critical-dlc';  // Alerte critique J-3 (Point 1 - priorité service bar)
    if (days <= 7) return 'orange';        // À passer en priorité (≤ 7 jours)
    return 'green';                        // Conforme (> 7 jours)
  } else {
    // DLUO / DDM : Date de Durabilité Minimale (Qualité organoleptique uniquement, aucun danger sanitaire)
    if (days <= 0) return 'dluo-exceeded'; // DLUO dépassée (autorisée à la vente et consommation)
    if (days <= 7) return 'orange-dluo';   // DLUO proche (≤ 7 jours)
    return 'green';                        // Conforme (> 7 jours)
  }
}

function getProductStatus(product) {
  if (!product.batches || product.batches.length === 0) return 'none';
  let hasRed = false;
  let hasCriticalDlc = false;
  let hasOrange = false;
  let hasDluoExceeded = false;
  let hasOrangeDluo = false;
  let hasGreen = false;

  product.batches.forEach(b => {
    const s = getBatchStatus(b);
    if (s === 'red') hasRed = true;
    else if (s === 'critical-dlc') hasCriticalDlc = true;
    else if (s === 'orange') hasOrange = true;
    else if (s === 'dluo-exceeded') hasDluoExceeded = true;
    else if (s === 'orange-dluo') hasOrangeDluo = true;
    else if (s === 'green') hasGreen = true;
  });

  if (hasRed) return 'red';
  if (hasCriticalDlc) return 'critical-dlc';
  if (hasOrange) return 'orange';
  if (hasDluoExceeded) return 'dluo-exceeded';
  if (hasOrangeDluo) return 'orange-dluo';
  if (hasGreen) return 'green';
  return 'none';
}

// =============================================================================
// 5. RENDU DE L'INTERFACE & PRODUITS
// =============================================================================

function renderProducts() {
  const container = document.getElementById('products-list');
  if (!container) return;

  // Filtrage
  let filtered = products.filter(p => {
    if (currentFilterCategory !== 'all' && p.category !== currentFilterCategory) {
      return false;
    }
    if (currentFilterStatus !== 'all') {
      const status = getProductStatus(p);
      if (currentFilterStatus === 'red') {
        if (status !== 'red') return false;
      } else if (currentFilterStatus === 'orange') {
        if (status !== 'orange' && status !== 'critical-dlc' && status !== 'orange-dluo') return false;
      } else if (currentFilterStatus === 'green') {
        if (status !== 'green' && status !== 'dluo-exceeded') return false;
      }
    }
    return true;
  });

  // Tri automatique : Rouge sanitaire en premier, puis Critique J-3, puis Orange, puis DLUO dépassée, puis Vert, puis None
  const statusPriority = {
    'red': 0,
    'critical-dlc': 1,
    'orange': 2,
    'dluo-exceeded': 3,
    'orange-dluo': 4,
    'green': 5,
    'none': 6
  };

  filtered.sort((a, b) => {
    const statusA = getProductStatus(a);
    const statusB = getProductStatus(b);
    const pA = statusPriority[statusA] !== undefined ? statusPriority[statusA] : 9;
    const pB = statusPriority[statusB] !== undefined ? statusPriority[statusB] : 9;
    if (pA !== pB) {
      return pA - pB;
    }
    const minDaysA = a.batches && a.batches.length > 0 ? Math.min(...a.batches.map(b => getDaysRemaining(b.dlc))) : 9999;
    const minDaysB = b.batches && b.batches.length > 0 ? Math.min(...b.batches.map(b => getDaysRemaining(b.dlc))) : 9999;
    return minDaysA - minDaysB;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 10px; color: var(--text-muted);">
        <i class="fa-solid fa-box-open" style="font-size: 2.2rem; margin-bottom: 12px; color: var(--color-gold);"></i>
        <p>Aucun produit ne correspond à ce filtre.</p>
      </div>
    `;
    return;
  }

  let html = '';
  filtered.forEach(prod => {
    const productStatus = getProductStatus(prod);
    const hasBatches = prod.batches && prod.batches.length > 0;

    html += `
      <div class="product-card status-${productStatus}">
        <div class="product-card-header">
          <div class="product-info">
            <span class="product-category-tag">${getCategoryLabel(prod.category)}</span>
            <h3 class="product-title">${prod.name}</h3>
          </div>
          <div class="product-actions">
            <button class="btn-update-dlc" onclick="openDlcModal('${prod.id}')">
              <i class="fa-solid fa-pen-to-square"></i>
              <span>${hasBatches ? 'Modifier / Ajouter' : 'Définir DLC'}</span>
            </button>
          </div>
        </div>
    `;

    if (hasBatches) {
      html += `<div class="batches-list">`;
      prod.batches.forEach((batch, index) => {
        const batchStatus = getBatchStatus(batch);
        const badgeClass = `badge-${batchStatus}`;
        const formattedDate = formatDateFr(batch.dlc);
        const statusText = getStatusBadgeText(batch);
        const typeBadge = (batch.type || 'DLC') === 'DLC' 
          ? `<span class="badge-type-dlc">DLC</span>` 
          : `<span class="badge-type-dluo">DLUO</span>`;

        html += `
          <div class="batch-row">
            <div class="batch-left">
              <span class="batch-status-badge ${badgeClass}">${statusText}</span>
              <div class="batch-meta">
                <strong>${typeBadge} ${formattedDate}</strong>
                ${prod.batches.length > 1 ? `<span style="font-size:0.68rem; color:var(--color-gold); margin-left:4px;">(Lot ${index + 1})</span>` : ''}
                ${batch.note ? `<span class="batch-note"><i class="fa-regular fa-note-sticky"></i> ${escapeHtml(batch.note)}</span>` : ''}
              </div>
            </div>
            <div class="batch-right">
              ${batch.photo ? `
                <img src="${batch.photo}" class="batch-photo-thumb" alt="Étiquette" onclick="openLightbox('${batch.photo}', '${escapeHtml(prod.name)} - Lot ${index + 1}')" title="Agrandir l'étiquette">
              ` : ''}
              <button class="btn-batch-finish" onclick="finishBatch('${prod.id}', '${batch.id}')" title="Sortie de stock / Clôturer ce lot pour le registre HACCP">
                <i class="fa-solid fa-check"></i> Terminé
              </button>
            </div>
          </div>
        `;
      });
      html += `</div>`;
    } else {
      html += `
        <div class="no-batch-info">
          <i class="fa-regular fa-calendar-xmark"></i> Aucune DLC active renseignée
        </div>
      `;
    }

    html += `</div>`;
  });

  container.innerHTML = html;
}

function updateKpiCounts() {
  let red = 0;
  let critical = 0;
  let orange = 0;
  let green = 0;

  products.forEach(prod => {
    const status = getProductStatus(prod);
    // Distinction stricte : SEULES les DLC échues (risque sanitaire) comptent dans le rouge !
    if (status === 'red') red++;
    else if (status === 'critical-dlc') {
      critical++;
      orange++;
    } else if (status === 'orange' || status === 'orange-dluo') orange++;
    else if (status === 'green' || status === 'dluo-exceeded') green++;
  });

  const redEl = document.getElementById('count-red');
  const orangeEl = document.getElementById('count-orange');
  const greenEl = document.getElementById('count-green');
  const totalEl = document.getElementById('count-total');

  if (redEl) redEl.textContent = red;
  if (orangeEl) orangeEl.textContent = orange;
  if (greenEl) greenEl.textContent = green;
  if (totalEl) totalEl.textContent = products.length;

  const navBadgeDlc = document.getElementById('badge-nav-dlc');
  if (navBadgeDlc) {
    if (red > 0) {
      navBadgeDlc.textContent = red;
      navBadgeDlc.className = 'nav-badge danger';
      navBadgeDlc.classList.remove('hidden');
    } else if (critical > 0) {
      navBadgeDlc.textContent = critical;
      navBadgeDlc.className = 'nav-badge warning';
      navBadgeDlc.classList.remove('hidden');
    } else {
      navBadgeDlc.classList.add('hidden');
    }
  }
}

// =============================================================================
// 6. ALERTES CRITIQUES DLC ≤ 3J & CONFIRMATION MULTI-LOTS
// =============================================================================

function renderCriticalDlcAlerts() {
  const container = document.getElementById('critical-dlc-alerts');
  if (!container) return;

  const criticals = [];
  products.forEach(prod => {
    if (prod.batches && prod.batches.length > 0) {
      prod.batches.forEach((batch, idx) => {
        const isDLC = (batch.type || 'DLC') === 'DLC';
        // RÈGLE STRICTE : Exclusion des DLUO/DDM. Uniquement les denrées sous DLC impérative.
        if (!isDLC) return;

        const days = getDaysRemaining(batch.dlc);
        const snoozeUntil = localStorage.getItem('snooze_crit_' + batch.id);
        const isSnoozed = snoozeUntil && Date.now() < parseInt(snoozeUntil, 10);

        // Alerte critique si DLC arrive à échéance entre 0 et 3 jours (J-3, J-2, J-1, J-0)
        if (days !== null && days <= 3 && days >= 0 && !isSnoozed) {
          criticals.push({
            productId: prod.id,
            productName: prod.name,
            batchId: batch.id,
            lotNum: idx + 1,
            days: days,
            dateStr: formatDateFr(batch.dlc),
            multiple: prod.batches.length > 1
          });
        }
      });
    }
  });

  if (criticals.length === 0) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  // Trier par urgence croissante (J-0 en premier)
  criticals.sort((a, b) => a.days - b.days);

  let itemsHtml = '';
  criticals.forEach(item => {
    let urgencyText = '';
    if (item.days === 0) {
      urgencyText = `<strong style="color:var(--status-red);">Périme aujourd'hui</strong>`;
    } else if (item.days === 1) {
      urgencyText = `<strong style="color:#fbbf24;">Périme demain</strong>`;
    } else {
      urgencyText = `<strong style="color:#fbbf24;">Échéance dans ${item.days}j</strong>`;
    }

    const lotLabel = item.multiple ? ` (Lot ${item.lotNum})` : '';

    itemsHtml += `
      <div class="critical-dlc-item">
        <div class="critical-dlc-info">
          <span>🔥 <strong>${escapeHtml(item.productName)}</strong>${lotLabel} &bull; ${urgencyText}</span>
        </div>
        <div class="critical-dlc-actions">
          <button class="btn-critical-consumed" onclick="finishBatch('${item.productId}', '${item.batchId}')" title="Sortir du stock">
            <i class="fa-solid fa-check"></i> Sortir du stock
          </button>
          <button class="btn-batch-finish" style="padding:6px 10px;" onclick="snoozeCriticalAlert('${item.batchId}')" title="Masquer l'alerte pour ce shift (12h)">
            <i class="fa-regular fa-clock"></i>
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = `
    <div class="critical-dlc-banner">
      <div class="critical-dlc-header">
        <i class="fa-solid fa-fire-flame-curved"></i>
        <span>ALERTE DLC CRITIQUE &le; 3 JOURS (À CONSOMMER EN PRIORITÉ)</span>
      </div>
      <div class="critical-dlc-list">
        ${itemsHtml}
      </div>
    </div>
  `;
  container.classList.remove('hidden');
}

function snoozeCriticalAlert(batchId) {
  const expiry = Date.now() + 12 * 60 * 60 * 1000; // 12h de répit pour le shift
  localStorage.setItem('snooze_crit_' + batchId, expiry.toString());
  renderCriticalDlcAlerts();
}

function renderMultiLotAlerts() {
  const container = document.getElementById('multi-lot-alerts');
  if (!container) return;

  const alerts = [];
  products.forEach(prod => {
    if (prod.batches && prod.batches.length > 1) {
      // Produit avec stock multiple (ex: plusieurs paquets de pâtes à pizza)
      prod.batches.forEach((batch, idx) => {
        const days = getDaysRemaining(batch.dlc);
        const isDLC = (batch.type || 'DLC') === 'DLC';
        const critSnoozeUntil = localStorage.getItem('snooze_crit_' + batch.id);
        const isCritSnoozed = critSnoozeUntil && Date.now() < parseInt(critSnoozeUntil, 10);
        // Éviter le doublon si ce lot est déjà affiché dans la bannière d'alerte critique J-3
        if (isDLC && days !== null && days <= 3 && days >= 0 && !isCritSnoozed) {
          return;
        }
        const snoozeUntil = localStorage.getItem('snooze_lot_' + batch.id);
        const isSnoozed = snoozeUntil && Date.now() < parseInt(snoozeUntil, 10);
        // Alerte si le lot arrive à échéance (≤ 7 jours) et pas encore confirmé aujourd'hui
        if (days !== null && days <= 7 && !isSnoozed) {
          alerts.push({
            productId: prod.id,
            productName: prod.name,
            batchId: batch.id,
            lotNum: idx + 1,
            days: days,
            dateStr: formatDateFr(batch.dlc),
            type: batch.type || 'DLC'
          });
        }
      });
    }
  });

  if (alerts.length === 0) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  let html = '';
  alerts.forEach(item => {
    let timeText = '';
    if (item.days < 0) {
      timeText = `<strong style="color:var(--status-red);">${Math.abs(item.days)}j de retard</strong>`;
    } else if (item.days === 0) {
      timeText = `<strong style="color:var(--status-red);">aujourd'hui</strong>`;
    } else if (item.days === 1) {
      timeText = `<strong style="color:#fbbf24;">demain</strong>`;
    } else {
      timeText = `dans <strong>${item.days}j</strong>`;
    }

    html += `
      <div class="multi-lot-alert-card">
        <div class="alert-card-header">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <span>Vérification Stock Multi-Lots</span>
        </div>
        <div class="alert-card-question">
          Attention, <strong>${escapeHtml(item.productName)}</strong> (Lot ${item.lotNum}) arrive à échéance ${timeText}. Ce lot est-il terminé ?
        </div>
        <div class="alert-card-actions">
          <button type="button" class="btn-confirm-consumed" onclick="confirmBatchConsumed('${item.productId}', '${item.batchId}')">
            <i class="fa-solid fa-check"></i> Oui, lot terminé
          </button>
          <button type="button" class="btn-keep-stock" onclick="snoozeBatchAlert('${item.batchId}')">
            Non, encore en stock
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  container.classList.remove('hidden');
}

function confirmBatchConsumed(productId, batchId) {
  try {
    const prod = products.find(p => String(p.id) === String(productId));
    if (!prod || !prod.batches) return;
    const batch = prod.batches.find(b => String(b.id) === String(batchId));
    if (batch) {
      archiveBatchRecord(prod, batch, 'consumed');
    }
    prod.batches = prod.batches.filter(b => String(b.id) !== String(batchId));
    saveProductsToStorage(prod);
    renderProducts();
    renderCriticalDlcAlerts();
    renderMultiLotAlerts();
    if (navigator.vibrate) {
      try { navigator.vibrate(35); } catch (_) {}
    }

    showStaffToast(`🍽️ Lot "${prod.name}" clôturé et archivé !`);
  } catch (err) {
    console.error('Erreur confirmBatchConsumed:', err);
    showStaffToast(`⚠️ Erreur lors de la confirmation`);
  }
}

function snoozeBatchAlert(batchId) {
  const expiry = Date.now() + 12 * 60 * 60 * 1000; // 12h de répit pour le shift
  localStorage.setItem('snooze_lot_' + batchId, expiry.toString());
  renderMultiLotAlerts();
}

function getAllCategories() {
  const baseCategories = [
    { id: 'charcuterie', label: '🥓 Charcuterie' },
    { id: 'fromage', label: '🧀 Fromages' },
    { id: 'pate', label: '🍕 Pâtes & Pain' }
  ];

  const found = new Map();
  baseCategories.forEach(c => found.set(c.id, c.label));

  // Scanner toutes les catégories existantes dans la liste des produits actifs
  products.forEach(p => {
    if (p.category && !found.has(p.category)) {
      found.set(p.category, getCategoryLabel(p.category));
    }
  });

  return Array.from(found.entries()).map(([id, label]) => ({ id, label }));
}

function renderCategoryTabs() {
  const nav = document.getElementById('category-tabs-nav') || document.querySelector('.category-tabs');
  if (!nav) return;

  const categories = getAllCategories();

  // Si la catégorie actuellement filtrée n'existe plus dans le stock, retour sur 'all'
  if (currentFilterCategory !== 'all' && !categories.some(c => c.id === currentFilterCategory)) {
    currentFilterCategory = 'all';
  }

  let html = `<button class="tab-btn ${currentFilterCategory === 'all' ? 'active' : ''}" id="tab-all" onclick="switchCategory('all')">Tous</button>`;

  categories.forEach(cat => {
    const isActive = currentFilterCategory === cat.id ? 'active' : '';
    html += `<button class="tab-btn ${isActive}" id="tab-${cat.id}" onclick="switchCategory('${cat.id}')">${escapeHtml(cat.label)}</button>`;
  });

  nav.innerHTML = html;
}

function switchCategory(cat) {
  currentFilterCategory = cat;
  renderCategoryTabs();
  renderProducts();
}

function filterByStatus(status) {
  currentFilterStatus = status;
  ['red', 'orange', 'green', 'all'].forEach(key => {
    const card = document.getElementById(`kpi-card-${key}`);
    if (card) card.classList.toggle('active', key === status);
  });

  const filterBar = document.getElementById('dlc-active-filter-bar');
  const filterLabel = document.getElementById('dlc-active-filter-label');
  if (filterBar && filterLabel) {
    if (status === 'all') {
      filterBar.classList.add('hidden');
    } else {
      const labels = {
        red: 'Filtre actif : DLC périmées',
        orange: 'Filtre actif : Échéance ≤ 7 jours',
        green: 'Filtre actif : Stock conforme (> 7 jours)'
      };
      filterLabel.innerHTML = `<i class="fa-solid fa-filter text-gold"></i> ${labels[status] || 'Filtre actif'}`;
      filterBar.classList.remove('hidden');
    }
  }

  renderProducts();
}

function getCategoryLabel(cat) {
  if (!cat) return '🥫 Autre';
  switch (cat) {
    case 'charcuterie': return '🥓 Charcuterie';
    case 'fromage': return '🧀 Fromage';
    case 'pate': return '🍕 Pâte & Pain';
    case 'autre': return '🥫 Autre';
    default: {
      const clean = cat.replace(/_/g, ' ');
      const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);
      return `🏷️ ${capitalized}`;
    }
  }
}

function getStatusBadgeText(batchOrDays) {
  let days, type;
  if (typeof batchOrDays === 'object' && batchOrDays !== null) {
    days = getDaysRemaining(batchOrDays.dlc);
    type = batchOrDays.type || 'DLC';
  } else {
    days = batchOrDays;
    type = 'DLC';
  }

  if (type === 'DLC') {
    if (days < 0) return `Périmé (${Math.abs(days)}j)`;
    if (days === 0) return `Périme AUJOURD'HUI`;
    if (days === 1) return `Demain (J-1)`;
    if (days === 2) return `J-2 (Urgent)`;
    if (days === 3) return `J-3 (Priorité)`;
    return `Dans ${days} jours`;
  } else {
    // DLUO / DDM
    if (days < 0) return `DLUO passée (+${Math.abs(days)}j)`;
    if (days === 0) return `DLUO ce jour`;
    if (days <= 7) return `DLUO dans ${days}j`;
    return `DLUO : ${days}j`;
  }
}

function formatDateFr(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

function formatDateTimeFr(isoDateStr) {
  if (!isoDateStr) return '';
  try {
    const d = new Date(isoDateStr);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return isoDateStr;
  }
}

// =============================================================================
// 7. MODALE SAISIE DLC & CONSERVATION (DLC vs DLUO)
// =============================================================================

function openDlcModal(productId) {
  activeEditingProductId = productId;
  const prod = products.find(p => p.id === productId);
  if (!prod) return;

  document.getElementById('modal-product-name').textContent = prod.name;
  document.getElementById('modal-category').textContent = getCategoryLabel(prod.category);
  
  // Date par défaut : aujourd'hui + 7 jours (heure locale)
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 7);
  const dateInput = document.getElementById('input-dlc-date');
  if (dateInput) {
    dateInput.value = getLocalIsoDate(defaultDate);
    dateInput.dataset.userEdited = '';
  }
  
  // Type par défaut : DLC
  selectConservationType('DLC');

  // Reset champs & OCR
  const noteInput = document.getElementById('input-lot-note');
  if (noteInput) {
    noteInput.value = '';
    noteInput.dataset.userEdited = '';
  }
  ocrRunCounter++;
  resetOcrStatus();
  removePhoto();
  updateGeminiUiStatus();

  // Gestion du choix Remplacement vs 2e Lot
  const choiceContainer = document.getElementById('batch-choice-container');
  if (prod.batches && prod.batches.length > 0) {
    choiceContainer.classList.remove('hidden');
    selectBatchAction('replace');
  } else {
    choiceContainer.classList.add('hidden');
    selectBatchAction('replace');
  }

  document.getElementById('dlc-modal').classList.remove('hidden');
}

function closeDlcModal() {
  document.getElementById('dlc-modal').classList.add('hidden');
  activeEditingProductId = null;
  removePhoto();
  resetOcrStatus();
}

function selectBatchAction(action) {
  currentBatchAction = action;
  const radio = document.querySelector(`input[name="batchAction"][value="${action}"]`);
  if (radio) radio.checked = true;

  const labelReplace = document.getElementById('label-replace');
  const labelAdd = document.getElementById('label-add');
  if (labelReplace) labelReplace.classList.toggle('active', action === 'replace');
  if (labelAdd) labelAdd.classList.toggle('active', action === 'add');

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }
}

// Alias pour rétro-compatibilité
function toggleBatchAction(action) {
  selectBatchAction(action);
}

function selectConservationType(type) {
  currentConservationType = type;
  const radio = document.querySelector(`input[name="conservationType"][value="${type}"]`);
  if (radio) radio.checked = true;

  const labelDlc = document.getElementById('label-type-dlc');
  const labelDluo = document.getElementById('label-type-dluo');
  if (labelDlc) labelDlc.classList.toggle('active', type === 'DLC');
  if (labelDluo) labelDluo.classList.toggle('active', type === 'DLUO');

  const titleEl = document.getElementById('label-date-title');
  if (titleEl) {
    titleEl.textContent = type === 'DLC' 
      ? "Date Limite de Consommation (DLC - impératif)" 
      : "Date de Durabilité Minimale (DLUO - de préférence)";
  }

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }
}

// Alias pour rétro-compatibilité
function toggleConservationType(type) {
  selectConservationType(type);
}

function addDaysToDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const dateInput = document.getElementById('input-dlc-date');
  if (dateInput) {
    dateInput.value = getLocalIsoDate(date);
    dateInput.dataset.userEdited = 'true';
  }
  if (navigator.vibrate) {
    try { navigator.vibrate(15); } catch (e) {}
  }
}

function deleteActiveModalProduct() {
  if (!activeEditingProductId) return;
  const targetId = activeEditingProductId;
  const prod = products.find(p => p.id === targetId);
  if (!prod) return;
  const confirmMsg = `Retirer "${prod.name}" de la liste des DLC ?\n\n(Pratique si vous n'en servez plus en ce moment. Vous pourrez le réajouter à tout moment via "+ Ajouter un produit")`;
  if (confirm(confirmMsg)) {
    closeDlcModal();
    products = products.filter(p => p.id !== targetId);
    deleteProductFromCloud(targetId);
    saveProductsToStorage();
    renderCategoryTabs();
    renderProducts();
    showStaffToast(`🗑️ "${prod.name}" retiré de la liste DLC`);
  }
}

function saveDlc() {
  const prod = products.find(p => p.id === activeEditingProductId);
  if (!prod) return;

  const dlcDate = document.getElementById('input-dlc-date').value;
  if (!dlcDate) {
    alert('Veuillez sélectionner une date de péremption.');
    return;
  }

  const typeRadio = document.querySelector('input[name="conservationType"]:checked');
  const conservationType = currentConservationType || (typeRadio ? typeRadio.value : 'DLC');
  const note = document.getElementById('input-lot-note').value.trim();
  const actionRadio = document.querySelector('input[name="batchAction"]:checked');
  const batchAction = currentBatchAction || (actionRadio ? actionRadio.value : 'replace');

  const newBatch = {
    id: 'batch_' + Date.now(),
    dlc: dlcDate,
    type: conservationType,
    photo: currentUploadedPhotoBase64,
    note: note,
    updatedAt: new Date().toISOString()
  };

  if (!prod.batches) prod.batches = [];

  if (batchAction === 'replace' || prod.batches.length === 0) {
    // Remplacement direct (écrase les lots en cours)
    prod.batches = [newBatch];
  } else {
    // Ajout d'un lot supplémentaire
    prod.batches.push(newBatch);
  }

  // Trier les lots par date croissante (comparaison de chaînes ISO 'YYYY-MM-DD' sûre et robuste sur tous navigateurs)
  prod.batches.sort((a, b) => (a.dlc || '').localeCompare(b.dlc || ''));

  saveProductsToStorage(prod);
  renderProducts();
  closeDlcModal();
}

function archiveBatchRecord(prod, batch, reason = 'consumed') {
  const archiveItem = {
    archiveId: 'arch_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    productId: prod.id,
    productName: prod.name,
    category: prod.category,
    batchId: batch.id,
    dlc: batch.dlc,
    type: batch.type || 'DLC',
    note: batch.note || '',
    photo: batch.photo || null,
    reason: reason, // 'consumed' | 'discarded'
    closedAt: new Date().toISOString()
  };

  archivedBatches.unshift(archiveItem);
  try {
    localStorage.setItem(STORAGE_KEYS.ARCHIVES, JSON.stringify(archivedBatches));
  } catch (e) {
    console.warn('Quota localStorage dépassé pour archives, épuration des photos...', e);
    // Purger les photos base64 volumineuses des archives antérieures pour libérer la mémoire Safari iOS
    archivedBatches.forEach((a, idx) => {
      if (idx > 3) a.photo = null;
    });
    if (archivedBatches.length > 50) {
      archivedBatches = archivedBatches.slice(0, 50);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.ARCHIVES, JSON.stringify(archivedBatches));
    } catch (e2) {
      console.warn('Impossible de sauvegarder archives localement:', e2);
    }
  }
  updateArchiveBadge();

  if (db) {
    db.collection('archived_batches').doc(archiveItem.archiveId).set(archiveItem)
      .catch(err => console.warn('Erreur archivage Cloud:', err));
  }
}

function finishBatch(productId, batchId) {
  const prod = products.find(p => String(p.id) === String(productId));
  if (!prod || !prod.batches) return;
  const batch = prod.batches.find(b => String(b.id) === String(batchId));
  if (!batch) return;

  pendingFinishBatch = { productId, batchId, prod, batch };

  const nameEl = document.getElementById('finish-modal-product-name');
  const descEl = document.getElementById('finish-modal-desc');
  if (nameEl) {
    nameEl.textContent = `${prod.name} (${batch.type || 'DLC'} ${formatDateFr(batch.dlc)})`;
  }
  if (descEl) {
    descEl.textContent = `Sortie de stock sanitaire. Choisissez le motif pour le registre officiel HACCP :`;
  }

  const addCheckbox = document.getElementById('checkbox-add-to-shopping');
  if (addCheckbox) addCheckbox.checked = false;

  const modal = document.getElementById('finish-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeFinishModal() {
  const modal = document.getElementById('finish-modal');
  if (modal) modal.classList.add('hidden');
  pendingFinishBatch = null;
}

function confirmFinishWithReason(reason) {
  if (!pendingFinishBatch) return;
  const { productId, batchId, prod, batch } = pendingFinishBatch;

  archiveBatchRecord(prod, batch, reason);

  prod.batches = prod.batches.filter(b => String(b.id) !== String(batchId));
  saveProductsToStorage(prod);
  closeFinishModal();
  renderProducts();
  updateKpiCounts();
  renderCriticalDlcAlerts();
  renderMultiLotAlerts();
  if (navigator.vibrate) {
    try { navigator.vibrate(40); } catch (_) {}
  }

  // Passerelle optionnelle vers la liste de courses (décochée par défaut)
  const addCheckbox = document.getElementById('checkbox-add-to-shopping');
  const shouldAddToShopping = addCheckbox ? addCheckbox.checked : false;
  if (shouldAddToShopping) {
    addShoppingItem(prod.name, 'dlc');
    showStaffToast(`🍽️ Lot clôturé • "${prod.name}" ajouté aux courses !`);
  } else {
    const label = reason === 'discarded' ? '🗑️ Lot mis au rebut et archivé !' : '🍽️ Lot clôturé et archivé !';
    showStaffToast(label);
  }
}

function updateArchiveBadge() {
  const el = document.getElementById('archive-count-badge');
  if (el) el.textContent = archivedBatches.length;
  const inlineEl = document.getElementById('dlc-archive-count-inline');
  if (inlineEl) inlineEl.textContent = archivedBatches.length;
}

function openArchivesModal() {
  renderArchivesList();
  const modal = document.getElementById('archives-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeArchivesModal() {
  const modal = document.getElementById('archives-modal');
  if (modal) modal.classList.add('hidden');
}

function renderArchivesList() {
  const container = document.getElementById('archives-list');
  if (!container) return;

  if (!archivedBatches || archivedBatches.length === 0) {
    container.innerHTML = `
      <div class="archive-empty-msg">
        <i class="fa-solid fa-box-archive" style="font-size: 2.2rem; color: var(--color-gold); margin-bottom: 12px;"></i>
        <p>Aucun lot archivé dans le registre sanitaire pour l'instant.</p>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:6px;">Dès qu'un lot actif est marqué "Terminé" ou mis au rebut, il est archivé ici pour les contrôles d'hygiène DDPP.</p>
      </div>
    `;
    return;
  }

  let html = '';
  archivedBatches.forEach((item) => {
    const isConsumed = item.reason === 'consumed';
    const tagHtml = isConsumed
      ? `<span class="archive-tag consumed"><i class="fa-solid fa-utensils"></i> Consommé au bar</span>`
      : `<span class="archive-tag discarded"><i class="fa-solid fa-trash-can"></i> Mis au rebut</span>`;

    const closedDateFormatted = formatDateTimeFr(item.closedAt);
    const dlcFormatted = formatDateFr(item.dlc);
    const typeBadge = (item.type || 'DLC') === 'DLC'
      ? `<span class="badge-type-dlc">DLC</span>`
      : `<span class="badge-type-dluo">DLUO</span>`;

    html += `
      <div class="archive-card">
        <div class="archive-card-left">
          <div class="archive-card-title">${escapeHtml(item.productName)}</div>
          <div class="archive-card-meta">
            ${tagHtml}
            <span>${typeBadge} : <strong>${dlcFormatted}</strong></span>
            ${item.note ? ` &bull; <span>Lot : ${escapeHtml(item.note)}</span>` : ''}
            <div style="margin-top:4px; color:var(--text-muted); font-size:0.7rem;">
              <i class="fa-regular fa-calendar-check"></i> Clôturé le ${closedDateFormatted}
            </div>
          </div>
        </div>
        ${item.photo ? `
          <div class="archive-card-right">
            <img src="${item.photo}" class="batch-photo-thumb" alt="Étiquette" onclick="openLightbox('${item.photo}', 'Archive : ${escapeHtml(item.productName)}')" title="Voir l'étiquette">
          </div>
        ` : ''}
      </div>
    `;
  });

  container.innerHTML = html;
}

function deleteProduct(productId) {
  const prod = products.find(p => p.id === productId);
  if (!prod) return;

  const confirmMsg = `Retirer "${prod.name}" de la liste des DLC ?\n\n(Pratique si vous n'en servez plus en ce moment. Vous pourrez le réajouter à tout moment via "+ Ajouter un produit")`;
  if (confirm(confirmMsg)) {
    products = products.filter(p => p.id !== productId);
    deleteProductFromCloud(productId);
    saveProductsToStorage();
    renderCategoryTabs();
    renderProducts();
  }
}

function restoreDefaultCatalogue() {
  if (confirm('Restaurer tous les 10 produits de base de la carte Food ?\n(Vos DLC déjà saisies pour ces produits seront conservées)')) {
    DEFAULT_PRODUCTS.forEach(defProd => {
      const existing = products.find(p => p.id === defProd.id);
      if (!existing) {
        products.push({ ...defProd, batches: [] });
      }
    });
    saveProductsToStorage();
    renderCategoryTabs();
    renderProducts();
    closeSettingsModal();
    alert('Catalogue restauré avec succès !');
  }
}

// =============================================================================
// 8. OCR INTELLIGENT D'ÉTIQUETTE (Date, Lot, DLC vs DLUO)
// =============================================================================

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      // 1. Version compressée standard (max 900px, JPEG 0.72) pour affichage et Firestore
      const canvas = document.getElementById('compress-canvas');
      const ctx = canvas.getContext('2d');

      const MAX_DIM = 900;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_DIM) {
          height = Math.round((height * MAX_DIM) / width);
          width = MAX_DIM;
        }
      } else {
        if (height > MAX_DIM) {
          width = Math.round((width * MAX_DIM) / height);
          height = MAX_DIM;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      // Compression JPEG 0.72 (~80-120Ko) pour affichage et stockage Firestore
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
      currentUploadedPhotoBase64 = compressedDataUrl;

      // Affichage aperçu
      document.getElementById('img-preview').src = compressedDataUrl;
      document.getElementById('photo-preview-box').classList.remove('hidden');
      document.getElementById('btn-camera-label').classList.add('hidden');

      // 2. Version haute-résolution (max 1600px, JPEG 0.85) spécifiquement pour l'IA Gemini Vision
      const AI_MAX_DIM = 1600;
      let aiWidth = img.width;
      let aiHeight = img.height;
      if (aiWidth > aiHeight) {
        if (aiWidth > AI_MAX_DIM) {
          aiHeight = Math.round((aiHeight * AI_MAX_DIM) / aiWidth);
          aiWidth = AI_MAX_DIM;
        }
      } else {
        if (aiHeight > AI_MAX_DIM) {
          aiWidth = Math.round((aiWidth * AI_MAX_DIM) / aiHeight);
          aiHeight = AI_MAX_DIM;
        }
      }
      const aiCanvas = document.createElement('canvas');
      aiCanvas.width = aiWidth;
      aiCanvas.height = aiHeight;
      const aiCtx = aiCanvas.getContext('2d');
      aiCtx.drawImage(img, 0, 0, aiWidth, aiHeight);
      const highResDataUrl = aiCanvas.toDataURL('image/jpeg', 0.85);

      // Pré-traitement spécifique OCR pour le repli local Tesseract
      const ocrOptimizedDataUrl = preprocessImageForOcr(canvas);

      // Lancement de l'analyse (IA Gemini en priorité si clé présente, Tesseract en repli)
      triggerOcrAnalysis(ocrOptimizedDataUrl, highResDataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function preprocessImageForOcr(canvas) {
  const ocrCanvas = document.createElement('canvas');
  ocrCanvas.width = canvas.width;
  ocrCanvas.height = canvas.height;
  const ocrCtx = ocrCanvas.getContext('2d');
  ocrCtx.drawImage(canvas, 0, 0);

  try {
    const imgData = ocrCtx.getImageData(0, 0, ocrCanvas.width, ocrCanvas.height);
    const data = imgData.data;
    const contrast = 1.4; // 40% de contraste en plus
    const factor = (259 * (contrast * 100 + 255)) / (255 * (259 - contrast * 100));

    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const adjusted = Math.min(255, Math.max(0, factor * (gray - 128) + 128));
      data[i] = adjusted;
      data[i + 1] = adjusted;
      data[i + 2] = adjusted;
    }
    ocrCtx.putImageData(imgData, 0, 0);
    return ocrCanvas.toDataURL('image/jpeg', 0.85);
  } catch (e) {
    return canvas.toDataURL('image/jpeg', 0.75);
  }
}

function cancelOcrAnalysis() {
  ocrRunCounter++;
  const loadingEl = document.getElementById('ocr-loading');
  const warningEl = document.getElementById('ocr-warning');
  const warningText = document.getElementById('ocr-warning-text');
  if (loadingEl) loadingEl.classList.add('hidden');
  if (warningEl && warningText) {
    warningText.textContent = 'Analyse annulée. Vous pouvez saisir la date directement ci-dessous.';
    warningEl.classList.remove('hidden');
  }
}

function ensureTesseractLoaded() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (tesseractLoadPromise) return tesseractLoadPromise;
  tesseractLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.onload = () => resolve(window.Tesseract);
    script.onerror = (err) => {
      tesseractLoadPromise = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return tesseractLoadPromise;
}

async function triggerOcrAnalysis(ocrOptimizedDataUrl, highResDataUrl) {
  const runId = ++ocrRunCounter;
  const statusBox = document.getElementById('ocr-status-box');
  const loadingEl = document.getElementById('ocr-loading');
  const loadingText = document.getElementById('ocr-loading-text');
  const successEl = document.getElementById('ocr-success');
  const successText = document.getElementById('ocr-success-text');
  const warningEl = document.getElementById('ocr-warning');
  const warningText = document.getElementById('ocr-warning-text');

  if (statusBox) statusBox.classList.remove('hidden');
  if (loadingEl) loadingEl.classList.remove('hidden');
  if (successEl) successEl.classList.add('hidden');
  if (warningEl) warningEl.classList.add('hidden');

  const geminiKey = getGeminiApiKey();

  // 1. PRIORITÉ : Analyse chirurgicale par Google Gemini Vision AI si configurée
  if (geminiKey) {
    try {
      if (loadingText) loadingText.textContent = 'Analyse par IA Gemini Vision en cours...';

      const aiResult = await callGeminiVision(geminiKey, highResDataUrl || ocrOptimizedDataUrl);
      if (runId !== ocrRunCounter) return; // Annulé ou nouvelle photo prise entre-temps
      console.log('Résultat IA Gemini Vision:', aiResult);

      const detected = [];
      const dateInput = document.getElementById('input-dlc-date');
      const noteInput = document.getElementById('input-lot-note');

      if (aiResult.date && dateInput && !dateInput.dataset.userEdited) {
        dateInput.value = aiResult.date;
        detected.push(`Date : ${formatDateFr(aiResult.date)}`);
      }

      if (aiResult.type) {
        toggleConservationType(aiResult.type);
        detected.push(`Type : ${aiResult.type}`);
      }

      if (aiResult.lot && noteInput && !noteInput.dataset.userEdited) {
        noteInput.value = aiResult.lot;
        detected.push(`Lot : ${aiResult.lot}`);
      }

      if (aiResult.productName) {
        lastDetectedAiProductName = aiResult.productName;
      }

      if (loadingEl) loadingEl.classList.add('hidden');
      if (detected.length > 0) {
        const prodInfo = aiResult.productName ? ` • ${escapeHtml(aiResult.productName)}` : '';
        if (successText) successText.innerHTML = `✨ <strong>IA Gemini Vision</strong> : ${detected.join(' | ')}${prodInfo}`;
        if (successEl) successEl.classList.remove('hidden');
        if (navigator.vibrate) navigator.vibrate(35);
      } else {
        if (warningText) warningText.textContent = `Photo enregistrée. Date non détectée par l'IA — saisissez la date manuellement ci-dessous.`;
        if (warningEl) warningEl.classList.remove('hidden');
      }
      return;
    } catch (aiErr) {
      if (runId !== ocrRunCounter) return;
      console.warn("Échec IA Gemini, bascule sur scanner local :", aiErr);
      if (loadingText) loadingText.textContent = 'IA indisponible, chargement scanner local...';
    }
  }

  // 2. REPLI : Scanner Tesseract local (chargé à la demande uniquement)
  runTesseractOcr(ocrOptimizedDataUrl, runId);
}

async function runTesseractOcr(imageDataUrl, runId) {
  const loadingEl = document.getElementById('ocr-loading');
  const loadingText = document.getElementById('ocr-loading-text');
  const successEl = document.getElementById('ocr-success');
  const successText = document.getElementById('ocr-success-text');
  const warningEl = document.getElementById('ocr-warning');
  const warningText = document.getElementById('ocr-warning-text');

  try {
    if (loadingText) loadingText.textContent = 'Chargement du scanner local...';
    await ensureTesseractLoaded();
  } catch (loadErr) {
    if (runId !== ocrRunCounter) return;
    if (loadingEl) loadingEl.classList.add('hidden');
    if (warningText) warningText.textContent = 'Scanner local indisponible hors-ligne. Photo enregistrée, saisissez la date ci-dessous.';
    if (warningEl) warningEl.classList.remove('hidden');
    return;
  }

  if (runId !== ocrRunCounter) return;
  if (!window.Tesseract) {
    if (loadingEl) loadingEl.classList.add('hidden');
    return;
  }

  Tesseract.recognize(imageDataUrl, 'fra+eng', {
    logger: m => {
      if (runId !== ocrRunCounter) return;
      if (m.status === 'loading tesseract core' || m.status === 'loading language traineddata') {
        const pct = Math.round((m.progress || 0) * 100);
        if (loadingText) loadingText.textContent = `Chargement scanner local (${pct}%)...`;
      } else if (m.status === 'recognizing text') {
        const pct = Math.round((m.progress || 0) * 100);
        if (loadingText) loadingText.textContent = `Lecture locale (${pct}%)...`;
      }
    }
  }).then(result => {
    if (runId !== ocrRunCounter) return;
    const rawText = result && result.data ? result.data.text : '';
    console.log('Texte OCR brut (Tesseract):', rawText);

    const parsed = parseOcrLabelText(rawText);
    const detected = [];
    const dateInput = document.getElementById('input-dlc-date');
    const noteInput = document.getElementById('input-lot-note');

    if (parsed.date && dateInput && !dateInput.dataset.userEdited) {
      dateInput.value = parsed.date;
      detected.push(`Date : ${formatDateFr(parsed.date)}`);
    }

    if (parsed.type) {
      toggleConservationType(parsed.type);
      detected.push(`Type : ${parsed.type}`);
    }

    if (parsed.lot && noteInput && !noteInput.dataset.userEdited) {
      noteInput.value = parsed.lot;
      detected.push(`Lot : ${parsed.lot}`);
    }

    if (loadingEl) loadingEl.classList.add('hidden');
    if (detected.length > 0) {
      if (successText) successText.textContent = `⚡ Scanner local : ${detected.join(' | ')}`;
      if (successEl) successEl.classList.remove('hidden');
      if (navigator.vibrate) navigator.vibrate(35);
    } else {
      const hintKey = !getGeminiApiKey() ? " (Activez l'IA Gemini dans Technique pour 99% de réussite)" : "";
      if (warningText) warningText.textContent = `Photo enregistrée. Date non lue automatiquement — vérifiez ci-dessous${hintKey}.`;
      if (warningEl) warningEl.classList.remove('hidden');
    }
  }).catch(err => {
    if (runId !== ocrRunCounter) return;
    console.warn('Erreur analyse OCR Tesseract:', err);
    if (loadingEl) loadingEl.classList.add('hidden');
    if (warningText) warningText.textContent = `Photo enregistrée. Saisissez la date manuellement ci-dessous.`;
    if (warningEl) warningEl.classList.remove('hidden');
  });
}

function parseOcrLabelText(rawText) {
  let text = rawText.replace(/\r?\n/g, ' ');
  
  // Correction tolérante des confusions OCR fréquentes sur chiffres et séparateurs :
  // Ex: "15/l0/2026", "24.O9.26", "1S - 11 - 2026"
  text = text.replace(/(\b[0-3]?[0-9OlISsBZb])\s*[\/\.\-]\s*([0-1]?[0-9OlISsBZb])\s*[\/\.\-]\s*(20\d\d|\d{2}\b)/g, (m, dPart, mPart, yPart) => {
    const fix = (s) => s.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1').replace(/[Zz]/g, '2').replace(/[Ss]/g, '5').replace(/[Bb]/g, '8');
    return `${fix(dPart)}/${fix(mPart)}/${yPart}`;
  });

  const lower = text.toLowerCase();

  // 1. Extraction de toutes les dates candidates
  const foundDates = [];
  
  // Format numérique : DD/MM/YYYY, DD.MM.YY, DD-MM-YYYY, etc.
  const numericDateRegex = /\b(0?[1-9]|[12][0-9]|3[01])[\/\.\-](0?[1-9]|1[012])[\/\.\-](20\d\d|\d{2})\b/g;
  let match;
  while ((match = numericDateRegex.exec(text)) !== null) {
    let day = match[1].padStart(2, '0');
    let month = match[2].padStart(2, '0');
    let year = match[3];
    if (year.length === 2) year = '20' + year;
    foundDates.push({
      iso: `${year}-${month}-${day}`,
      start: match.index,
      end: match.index + match[0].length,
      raw: match[0]
    });
  }

  // Format texte en français : "15 SEPT 2026", "24 OCTOBRE 26"
  const frenchMonths = {
    'jan': '01', 'fev': '02', 'mar': '03', 'avr': '04', 'mai': '05', 'jui': '06',
    'jul': '07', 'aou': '08', 'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
  };
  const textDateRegex = /\b(0?[1-9]|[12][0-9]|3[01])\s+([a-zA-Zàâéèêîïôûç]{3,9})\.?\s+(20\d\d|\d{2})\b/gi;
  while ((match = textDateRegex.exec(text)) !== null) {
    const day = match[1].padStart(2, '0');
    let mWord = match[2].toLowerCase().substring(0, 3)
      .replace('é', 'e').replace('û', 'u').replace('ô', 'o');
    let year = match[3];
    if (year.length === 2) year = '20' + year;
    if (frenchMonths[mWord]) {
      foundDates.push({
        iso: `${year}-${frenchMonths[mWord]}-${day}`,
        start: match.index,
        end: match.index + match[0].length,
        raw: match[0]
      });
    }
  }

  // 2. Zones de Date d'Emballage (À EXCLURE ABSOLUMENT)
  // "Emballé le", "Emb le", "Emb.", "Fabriqué le", "Fab le", "Date fabrication", "Conditionné le"
  const packagingRegex = /(?:emball[eé]\s*le|emb\.?\s*le|emb\.?\s*:|date\s*d['’]emballage|fabriqu[eé]\s*le|fab\.?\s*le|fab\.?\s*:|date\s*fabrication|conditionn[eé]\s*le|date\s*conditionnement|\bpck\b|\bpack\b)/gi;
  const packagingPositions = [];
  while ((match = packagingRegex.exec(lower)) !== null) {
    packagingPositions.push({ start: match.index, end: match.index + match[0].length });
  }

  // 3. Zones de Consommation DLC vs DLUO
  // DLC : "A consommer jusqu'au", "Consommer jusqu'a", "Jusqu'au", "DLC"
  const dlcRegex = /(?:a\s*consommer\s*jusqu['’]?(?:au|a)|consommer\s*jusqu['’]?(?:au|a)|jusqu['’]?(?:au|a)|\bdlc\b|au\s*plus\s*tard\s*le)/gi;
  const dlcPositions = [];
  while ((match = dlcRegex.exec(lower)) !== null) {
    dlcPositions.push({ start: match.index, end: match.index + match[0].length });
  }

  // DLUO : "A consommer de preference avant", "De preference avant", "A consommer avant", "DLUO", "DDM"
  const dluoRegex = /(?:a\s*consommer\s*de\s*pr[eé]f[eé]rence\s*avant\s*(?:le)?|de\s*pr[eé]f[eé]rence\s*avant\s*(?:le)?|a\s*consommer\s*avant\s*(?:le)?|\bdluo\b|\bddm\b|durabilit[eé]\s*minimale)/gi;
  const dluoPositions = [];
  while ((match = dluoRegex.exec(lower)) !== null) {
    dluoPositions.push({ start: match.index, end: match.index + match[0].length });
  }

  // 4. Scoring de proximité pour éliminer la date d'emballage et élire la vraie DLC/DLUO
  const scoredDates = [];
  foundDates.forEach(d => {
    let score = 0;
    const datePos = d.start;
    let detectedType = 'DLC';

    // Pénalité massive si la date suit une mention d'emballage (< 45 caractères)
    let isPackagingDate = false;
    packagingPositions.forEach(p => {
      const dist = datePos - p.end;
      if (dist >= 0 && dist <= 45) {
        isPackagingDate = true;
      }
    });
    if (isPackagingDate) {
      score -= 1000;
    }

    // Bonus proximité DLC
    dlcPositions.forEach(p => {
      const dist = datePos - p.end;
      if (dist >= 0 && dist <= 50) {
        score += 1500;
        detectedType = 'DLC';
      } else if (Math.abs(dist) <= 15) {
        score += 800;
        detectedType = 'DLC';
      }
    });

    // Bonus proximité DLUO
    dluoPositions.forEach(p => {
      const dist = datePos - p.end;
      if (dist >= 0 && dist <= 50) {
        score += 1500;
        detectedType = 'DLUO';
      } else if (Math.abs(dist) <= 15) {
        score += 800;
        detectedType = 'DLUO';
      }
    });

    // Bonus si la date est future (une DLC est par définition postérieure à l'emballage)
    try {
      const [y, m, dayNum] = d.iso.split('-').map(Number);
      const targetDate = new Date(y, m - 1, dayNum);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (targetDate >= now) {
        score += 200;
      }
    } catch (e) {}

    scoredDates.push({
      iso: d.iso,
      score: score,
      type: detectedType,
      raw: d.raw
    });
  });

  scoredDates.sort((a, b) => b.score - a.score);

  let bestDate = scoredDates.length > 0 ? scoredDates[0].iso : null;
  let bestType = scoredDates.length > 0 ? scoredDates[0].type : 'DLC';

  // Si score faible mais mots-clés présents globalement
  if (scoredDates.length > 0 && scoredDates[0].score < 500) {
    if (dluoPositions.length > 0 && dlcPositions.length === 0) {
      bestType = 'DLUO';
    } else if (dlcPositions.length > 0 && dluoPositions.length === 0) {
      bestType = 'DLC';
    }
  }

  // 5. Extraction Calibrée du Numéro de Lot (suite de 5 à 10 chiffres en priorité)
  let bestLot = null;

  // Priorité 1 : Mot-clé Lot / L / N° suivi de 5 à 10 chiffres
  const lotKwDigitMatch = lower.match(/(?:lot|n[°o]|l[\.:\s])\s*[:.\s]?\s*(\d{5,10})\b/i);
  if (lotKwDigitMatch) {
    bestLot = lotKwDigitMatch[1];
  } else {
    // Priorité 2 : Mot-clé Lot / L / N° suivi de 4 à 10 caractères alphanumériques
    const lotKwAlphanumMatch = lower.match(/(?:lot|n[°o]|l[\.:\s])\s*[:.\s]?\s*([a-z0-9\-_]{4,10})\b/i);
    if (lotKwAlphanumMatch) {
      bestLot = lotKwAlphanumMatch[1].toUpperCase();
    } else {
      // Priorité 3 : Suite isolée de 5 à 10 chiffres (non contenue dans les dates)
      const digitMatches = text.match(/\b\d{5,10}\b/g);
      if (digitMatches) {
        for (let num of digitMatches) {
          if (!foundDates.some(fd => fd.raw.includes(num))) {
            bestLot = num;
            break;
          }
        }
      }
    }
  }

  return { date: bestDate, type: bestType, lot: bestLot };
}

function resetOcrStatus() {
  const box = document.getElementById('ocr-status-box');
  const loading = document.getElementById('ocr-loading');
  const loadingText = document.getElementById('ocr-loading-text');
  const success = document.getElementById('ocr-success');
  const warning = document.getElementById('ocr-warning');
  if (box) box.classList.add('hidden');
  if (loading) loading.classList.add('hidden');
  if (loadingText) loadingText.textContent = 'Lecture intelligente de la date et du lot...';
  if (success) success.classList.add('hidden');
  if (warning) warning.classList.add('hidden');
}

function removePhoto() {
  ocrRunCounter++;
  currentUploadedPhotoBase64 = null;
  const previewBox = document.getElementById('photo-preview-box');
  const cameraLabel = document.getElementById('btn-camera-label');
  const cameraInput = document.getElementById('camera-input');
  const galleryInput = document.getElementById('gallery-input');

  if (previewBox) previewBox.classList.add('hidden');
  if (cameraLabel) cameraLabel.classList.remove('hidden');
  if (cameraInput) cameraInput.value = '';
  if (galleryInput) galleryInput.value = '';
  resetOcrStatus();
}

function openLightbox(photoSrc, caption) {
  document.getElementById('lightbox-img').src = photoSrc;
  document.getElementById('lightbox-caption').textContent = caption || 'Étiquette traçabilité';
  document.getElementById('lightbox-modal').classList.remove('hidden');
}

function closeLightbox() {
  document.getElementById('lightbox-modal').classList.add('hidden');
}

// =============================================================================
// 9. ENVOI SUR LE GROUPE WHATSAPP
// =============================================================================

function shareToWhatsAppGroup() {
  const todayOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const dateStr = new Date().toLocaleDateString('fr-FR', todayOptions);
  const capitalizedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

  const expiredDlcList = [];
  const expiredDluoList = [];
  const criticalDlcList = []; // J-3, J-2, J-1, J-0 STRICTEMENT DLC
  const urgentDlcList = [];   // J-4 à J-7 DLC
  const approachingDluoList = []; // DLUO ≤ 7j
  const multiLotCheckList = [];
  const okList = [];
  const emptyList = [];

  products.forEach(prod => {
    if (!prod.batches || prod.batches.length === 0) {
      emptyList.push(prod.name);
      return;
    }

    // Détection multi-lots à confirmer
    if (prod.batches.length > 1) {
      const olderBatch = prod.batches[0];
      const olderDays = getDaysRemaining(olderBatch.dlc);
      if (olderDays !== null && olderDays <= 7) {
        multiLotCheckList.push(`• *${prod.name}* : Le Lot 1 (${olderBatch.type || 'DLC'} ${formatDateFr(olderBatch.dlc)}) est-il consommé pour entamer le Lot 2 ?`);
      }
    }

    prod.batches.forEach((batch, idx) => {
      const days = getDaysRemaining(batch.dlc);
      if (days === null) return;
      const batchLabel = prod.batches.length > 1 ? `${prod.name} (Lot ${idx + 1})` : prod.name;
      const formattedDate = formatDateFr(batch.dlc);
      const isDLC = (batch.type || 'DLC') === 'DLC';

      if (isDLC) {
        if (days <= 0) {
          expiredDlcList.push(`• 🔴 *${batchLabel}* : Échu le ${formattedDate} (${days === 0 ? "AUJOURD'HUI" : Math.abs(days) + 'j de retard'}) ⚠️ RETIRER DU SERVICE`);
        } else if (days <= 3) {
          criticalDlcList.push(`• 🔥 *${batchLabel}* : dans *${days} jour(s)* (${formattedDate})`);
        } else if (days <= 7) {
          urgentDlcList.push(`• 🟠 *${batchLabel}* : dans *${days} jour(s)* (${formattedDate})`);
        } else {
          okList.push(`${prod.name} (${formattedDate})`);
        }
      } else {
        // DLUO / DDM (Sécurité sanitaire garantie, qualité à apprécier)
        if (days <= 0) {
          expiredDluoList.push(`• 🔵 *${batchLabel}* [DLUO] : Passée le ${formattedDate} (Vente autorisée - Vérifier aspect/goût)`);
        } else if (days <= 7) {
          approachingDluoList.push(`• 🔵 *${batchLabel}* [DLUO] : dans *${days} jour(s)* (${formattedDate})`);
        } else {
          okList.push(`${prod.name} [DLUO] (${formattedDate})`);
        }
      }
    });
  });

  // Construction du message WhatsApp
  let msg = `🍺 *BOB • POINT DLC & HYGIÈNE* 🍺\n`;
  msg += `📅 _${capitalizedDate}_\n\n`;

  if (multiLotCheckList.length > 0) {
    msg += `⚠️ *À VÉRIFIER AU BAR (Multi-lots) :*\n`;
    msg += multiLotCheckList.join('\n') + `\n\n`;
  }

  if (criticalDlcList.length > 0) {
    msg += `🔥 *ALERTES DLC CRITIQUES (≤ 3 JOURS) :*\n`;
    msg += criticalDlcList.join('\n') + `\n\n`;
  }

  if (expiredDlcList.length > 0) {
    msg += `🔴 *DLC PÉRIMÉES (DANGER SANITAIRE - RETRAIT IMMÉDIAT) :*\n`;
    msg += expiredDlcList.join('\n') + `\n\n`;
  } else {
    msg += `🔴 *DLC Périmées :* Aucune ✅\n\n`;
  }

  if (urgentDlcList.length > 0) {
    msg += `🟠 *DLC À PASSER EN PRIORITÉ (≤ 7 jours) :*\n`;
    msg += urgentDlcList.join('\n') + `\n\n`;
  }

  if (expiredDluoList.length > 0) {
    msg += `ℹ️ *DLUO/DDM DÉPASSÉES (Vente autorisée) :*\n`;
    msg += expiredDluoList.join('\n') + `\n\n`;
  }

  if (approachingDluoList.length > 0) {
    msg += `🔵 *DLUO sous 7 jours :*\n`;
    msg += approachingDluoList.join('\n') + `\n\n`;
  }

  if (okList.length > 0) {
    msg += `🟢 *Stock Conforme (> 7 jours) :*\n`;
    msg += `_${okList.slice(0, 5).join(', ')}${okList.length > 5 ? ' et ' + (okList.length - 5) + ' autres...' : ''}_\n\n`;
  }

  if (emptyList.length > 0) {
    msg += `⚪ *Sans DLC :* ${emptyList.join(', ')}\n\n`;
  }

  msg += `📲 *Mettre à jour l'outil :* https://www.boblyon.fr/dlc/`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// =============================================================================
// 10. AJOUT DE PRODUIT HORS-CARTE & EXPORT
// =============================================================================

function openAddProductModal() {
  const nameInput = document.getElementById('new-product-name');
  if (nameInput) nameInput.value = '';

  const catSelect = document.getElementById('new-product-category');
  if (catSelect) {
    const categories = getAllCategories();
    let opts = '';
    categories.forEach(cat => {
      opts += `<option value="${cat.id}">${escapeHtml(cat.label)}</option>`;
    });
    opts += `<option value="__custom__">➕ + Créer une nouvelle catégorie...</option>`;
    catSelect.innerHTML = opts;
    catSelect.value = categories[0] ? categories[0].id : 'charcuterie';
  }

  const customGroup = document.getElementById('custom-category-group');
  const customInput = document.getElementById('new-custom-category-name');
  if (customGroup) customGroup.classList.add('hidden');
  if (customInput) customInput.value = '';

  document.getElementById('add-product-modal').classList.remove('hidden');
}

function handleCategorySelectChange() {
  const catSelect = document.getElementById('new-product-category');
  const customGroup = document.getElementById('custom-category-group');
  const customInput = document.getElementById('new-custom-category-name');
  if (!catSelect || !customGroup) return;

  if (catSelect.value === '__custom__') {
    customGroup.classList.remove('hidden');
    if (customInput) customInput.focus();
  } else {
    customGroup.classList.add('hidden');
  }
}

function closeAddProductModal() {
  document.getElementById('add-product-modal').classList.add('hidden');
}

function confirmAddProduct() {
  const nameInput = document.getElementById('new-product-name');
  const name = nameInput.value.trim();
  if (!name) {
    alert('Veuillez entrer un nom de produit.');
    return;
  }

  const catSelect = document.getElementById('new-product-category');
  let category = catSelect ? catSelect.value : 'autre';

  if (category === '__custom__') {
    const customInput = document.getElementById('new-custom-category-name');
    const customName = customInput ? customInput.value.trim() : '';
    if (!customName) {
      alert('Veuillez renseigner le nom de la nouvelle catégorie.');
      return;
    }
    // Génération d'un identifiant propre pour la catégorie
    category = customName.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!category) category = 'cat_' + Date.now();
  }

  let icon = '🏷️';
  if (category === 'fromage') icon = '🧀';
  else if (category === 'charcuterie') icon = '🥓';
  else if (category === 'pate') icon = '🍕';

  const newProd = {
    id: 'prod_' + Date.now(),
    name: name,
    category: category,
    icon: icon,
    batches: []
  };

  products.push(newProd);
  saveProductsToStorage();
  renderCategoryTabs();
  renderProducts();
  closeAddProductModal();
  openDlcModal(newProd.id);
}

function switchSettingsTab(tabName = 'general') {
  const tabs = ['general', 'hygiene', 'tech'];
  const active = tabs.includes(tabName) ? tabName : 'general';
  tabs.forEach(t => {
    const btn = document.getElementById(`settings-tab-${t}`);
    const panel = document.getElementById(`settings-panel-${t}`);
    if (btn) btn.classList.toggle('active', t === active);
    if (panel) panel.classList.toggle('hidden', t !== active);
  });
}

function openSettingsModal(defaultTab = 'general') {
  document.getElementById('settings-new-pin').value = '';
  const lightsInput = document.getElementById('settings-lights-url');
  if (lightsInput) lightsInput.value = getLightsServerUrl();
  const geminiInput = document.getElementById('settings-gemini-key');
  if (geminiInput) geminiInput.value = getGeminiApiKey();
  const geminiStatus = document.getElementById('gemini-key-status');
  if (geminiStatus) {
    geminiStatus.className = 'hidden';
    geminiStatus.innerHTML = '';
  }
  switchSettingsTab(defaultTab);
  document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettingsModal() {
  document.getElementById('settings-modal').classList.add('hidden');
}

function exportDlcReport() {
  const todayIso = getLocalIsoDate();
  const nowFr = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let csv = '\uFEFF';
  csv += '# =============================================================================\n';
  csv += '# REGISTRE OFFICIEL DE TRAÇABILITÉ SANITAIRE & PLAN DE MAÎTRISE SANITAIRE (PMS)\n';
  csv += '# Établissement : BOB • Blonde ou Brune (SARL BOB LYON)\n';
  csv += '# Adresse : 12 rue Imbert Colomès, 69001 Lyon\n';
  csv += `# Date et heure du relevé : ${nowFr}\n`;
  csv += '# Règlements CE 178/2002 (Art. 18) & CE 852/2004 - Contrôle officiel DDPP\n';
  csv += '# =============================================================================\n\n';

  csv += '### 1. STOCK ACTIF DE DENRÉES ALIMENTAIRES\n';
  csv += 'Catégorie;Produit;Numéro Lot Interne;Type (DLC/DLUO);Date Limite;Jours Restants;Statut Sanitaire;N° Lot Fabricant / Note;Photo Présente;Dernière Mise à Jour\n';

  products.forEach(prod => {
    if (!prod.batches || prod.batches.length === 0) {
      csv += `"${prod.category}";"${prod.name}";"Aucun";"N/A";"N/A";"N/A";"Non renseigné";"";"Non";"N/A"\n`;
    } else {
      prod.batches.forEach((b, idx) => {
        const days = getDaysRemaining(b.dlc);
        const status = getBatchStatus(b);
        const isDLC = (b.type || 'DLC') === 'DLC';
        let statusLabel = '';
        if (isDLC) {
          if (status === 'red') statusLabel = 'PÉRIMÉ (DANGER SANITAIRE)';
          else if (status === 'critical-dlc') statusLabel = 'CRITIQUE (≤ 3 jours)';
          else if (status === 'orange') statusLabel = 'À consommer (≤ 7 jours)';
          else statusLabel = 'Conforme (> 7 jours)';
        } else {
          if (status === 'dluo-exceeded') statusLabel = 'DLUO dépassée (autorisé à la vente)';
          else if (status === 'orange-dluo') statusLabel = 'DLUO proche (≤ 7 jours)';
          else statusLabel = 'Conforme (> 7 jours)';
        }
        csv += `"${prod.category}";"${prod.name}";"Lot ${idx + 1}";"${b.type || 'DLC'}";"${b.dlc}";"${days}";"${statusLabel}";"${b.note || ''}";"${b.photo ? 'Oui' : 'Non'}";"${b.updatedAt || ''}"\n`;
      });
    }
  });

  csv += '\n### 2. REGISTRE D\'ARCHIVES DES SORTIES DE STOCK (Conservation légale 6 mois - Art. 18 CE 178/2002)\n';
  csv += 'Date et Heure de Sortie;Motif de Sortie;Produit;Catégorie;Type (DLC/DLUO);Date Limite;N° Lot Fabricant;Photo Étiquette Archivée\n';

  if (!archivedBatches || archivedBatches.length === 0) {
    csv += '"Aucune archive pour le moment";"";"";"";"";"";"";""\n';
  } else {
    archivedBatches.forEach(item => {
      const reasonLabel = item.reason === 'consumed' ? 'Consommé au bar' : 'Mis au rebut (périmé ou altéré)';
      csv += `"${formatDateTimeFr(item.closedAt)}";"${reasonLabel}";"${item.productName}";"${item.category}";"${item.type || 'DLC'}";"${item.dlc}";"${item.note || ''}";"${item.photo ? 'Oui' : 'Non'}"\n`;
    });
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `RAPPORT_HACCP_BOB_${todayIso}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// =============================================================================
// SAUVEGARDE ET RESTAURATION LOCALE JSON
// =============================================================================

function exportBackupData() {
  const data = {
    app: 'BOB DLC',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    batchesCount: countTotalBatches(products),
    archivesCount: archivedBatches.length,
    temperaturesCount: temperatureLogs.length,
    calendarCount: calendarItems.length,
    checklistsCount: checklistItems.length,
    products: products,
    archivedBatches: archivedBatches,
    temperatureLogs: temperatureLogs,
    calendarItems: calendarItems,
    checklistItems: checklistItems
  };
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const todayIso = getLocalIsoDate();
  a.href = url;
  a.download = `BOB_DLC_SAUVEGARDE_${todayIso}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function importBackupData(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data && Array.isArray(data.products)) {
        const count = countTotalBatches(data.products);
        const archCount = Array.isArray(data.archivedBatches) ? data.archivedBatches.length : 0;
        const tempCount = Array.isArray(data.temperatureLogs) ? data.temperatureLogs.length : 0;
        const calCount = Array.isArray(data.calendarItems) ? data.calendarItems.length : 0;
        const chkCount = Array.isArray(data.checklistItems) ? data.checklistItems.length : 0;
        if (confirm(`Restaurer cette sauvegarde contenant ${data.products.length} produits (${count} lots actifs, ${archCount} archives, ${tempCount} relevés T°, ${calCount} planning, ${chkCount} checklists) ?\n\nCela mettra également à jour le Cloud pour vos collègues.`)) {
          products = data.products;
          if (Array.isArray(data.archivedBatches)) {
            archivedBatches = data.archivedBatches;
            localStorage.setItem(STORAGE_KEYS.ARCHIVES, JSON.stringify(archivedBatches));
            updateArchiveBadge();
            // Pousser les archives vers le Cloud
            if (db) {
              archivedBatches.forEach(arch => {
                db.collection('archived_batches').doc(arch.archiveId).set(arch).catch(err => console.warn(err));
              });
            }
          }
          if (Array.isArray(data.temperatureLogs)) {
            temperatureLogs = data.temperatureLogs;
            localStorage.setItem(STORAGE_KEYS.TEMPERATURE, JSON.stringify(temperatureLogs));
            updateTemperatureBadge();
            renderTemperatureView();
            if (db) {
              temperatureLogs.forEach(tLog => {
                db.collection('temperature_logs').doc(tLog.id).set(tLog).catch(err => console.warn(err));
              });
            }
          }
          if (Array.isArray(data.calendarItems)) {
            calendarItems = data.calendarItems;
            localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarItems));
            renderCalendarMonth();
            renderAgendaForSelectedDate();
            updateCalendarBadge();
            if (db) {
              calendarItems.forEach(cItem => {
                db.collection('calendar_items').doc(cItem.id).set(cItem).catch(err => console.warn(err));
              });
            }
          }
          if (Array.isArray(data.checklistItems)) {
            checklistItems = data.checklistItems;
            localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
            updateChecklistBadge();
            renderChecklistView();
            if (db) {
              checklistItems.forEach(cTask => {
                db.collection('checklist_items').doc(cTask.id).set(cTask).catch(err => console.warn(err));
              });
            }
          }
          saveProductsToStorage();
          renderCategoryTabs();
          renderProducts();
          updateKpiCounts();
          renderCriticalDlcAlerts();
          renderMultiLotAlerts();
          alert('✅ Sauvegarde restaurée avec succès ! Les données sont enregistrées et envoyées au Cloud.');
          closeSettingsModal();
        }
      } else {
        alert('Fichier JSON invalide (format BOB DLC non reconnu).');
      }
    } catch (err) {
      alert('Erreur lors de la lecture du fichier JSON : ' + err.message);
    }
  };
  reader.readAsText(file);
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// =============================================================================
// 12. STAFF HUB • NAVIGATION & NOTIFICATIONS
// =============================================================================

function switchStaffView(viewName, updateHash = true) {
  currentActiveView = viewName;
  const dlcView = document.getElementById('view-dlc');
  const shoppingView = document.getElementById('view-shopping');
  const tempView = document.getElementById('view-temperature');
  const calendarView = document.getElementById('view-calendar');
  const lightsView = document.getElementById('view-lights');
  const checklistView = document.getElementById('view-checklist');

  const dlcTab = document.getElementById('tab-nav-dlc');
  const shoppingTab = document.getElementById('tab-nav-shopping');
  const tempTab = document.getElementById('tab-nav-temp');
  const calendarTab = document.getElementById('tab-nav-calendar');
  const lightsTab = document.getElementById('tab-nav-lights');
  const checklistTab = document.getElementById('tab-nav-checklist');

  // Masquer toutes les vues d'abord
  if (dlcView) dlcView.classList.add('hidden');
  if (shoppingView) shoppingView.classList.add('hidden');
  if (tempView) tempView.classList.add('hidden');
  if (calendarView) calendarView.classList.add('hidden');
  if (lightsView) lightsView.classList.add('hidden');
  if (checklistView) checklistView.classList.add('hidden');

  const allTabs = [dlcTab, shoppingTab, tempTab, calendarTab, lightsTab, checklistTab];
  allTabs.forEach(t => {
    if (t) {
      t.classList.remove('active');
      t.removeAttribute('aria-current');
    }
  });

  // Arrêter le polling d'éclairage si on quitte l'onglet
  if (viewName !== 'lights') {
    stopLightsPolling();
  }

  const pushHash = (hash) => {
    if (updateHash && window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }
  };

  if (viewName === 'checklist') {
    if (checklistView) checklistView.classList.remove('hidden');
    if (checklistTab) { checklistTab.classList.add('active'); checklistTab.setAttribute('aria-current', 'page'); }
    pushHash('#checklist');
    renderChecklistView();
  } else if (viewName === 'shopping') {
    if (shoppingView) shoppingView.classList.remove('hidden');
    if (shoppingTab) { shoppingTab.classList.add('active'); shoppingTab.setAttribute('aria-current', 'page'); }
    pushHash('#courses');
    renderShoppingList();
  } else if (viewName === 'temperature') {
    if (tempView) tempView.classList.remove('hidden');
    if (tempTab) { tempTab.classList.add('active'); tempTab.setAttribute('aria-current', 'page'); }
    pushHash('#temperatures');
    renderTemperatureView();
  } else if (viewName === 'calendar') {
    if (calendarView) calendarView.classList.remove('hidden');
    if (calendarTab) { calendarTab.classList.add('active'); calendarTab.setAttribute('aria-current', 'page'); }
    pushHash('#calendrier');
    renderCalendarMonth();
    renderAgendaForSelectedDate();
  } else if (viewName === 'dlc') {
    if (dlcView) dlcView.classList.remove('hidden');
    if (dlcTab) { dlcTab.classList.add('active'); dlcTab.setAttribute('aria-current', 'page'); }
    pushHash('#dlc');
  } else {
    // Vue par défaut : lumières (ou si viewName === 'lights')
    if (lightsView) lightsView.classList.remove('hidden');
    if (lightsTab) { lightsTab.classList.add('active'); lightsTab.setAttribute('aria-current', 'page'); }
    pushHash('#lumieres');
    startLightsPolling();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (navigator.vibrate) {
    try { navigator.vibrate(15); } catch (e) {}
  }
}

let staffToastTimeout = null;
function showStaffToast(message, options = {}) {
  const toast = document.getElementById('staff-toast');
  const text = document.getElementById('staff-toast-text');
  const actionBtn = document.getElementById('staff-toast-action');
  if (!toast || !text) return;

  text.textContent = message;

  if (actionBtn) {
    if (options && typeof options.onAction === 'function') {
      actionBtn.textContent = options.actionLabel || 'Annuler';
      actionBtn.classList.remove('hidden');
      toast.classList.add('has-action');
      actionBtn.onclick = () => {
        if (staffToastTimeout) clearTimeout(staffToastTimeout);
        toast.classList.remove('show', 'has-action');
        actionBtn.classList.add('hidden');
        options.onAction();
      };
    } else {
      actionBtn.classList.add('hidden');
      actionBtn.onclick = null;
      toast.classList.remove('has-action');
    }
  }

  toast.classList.add('show');

  const duration = (options && options.duration) ? options.duration : (options && options.onAction ? 5000 : 2800);
  if (staffToastTimeout) clearTimeout(staffToastTimeout);
  staffToastTimeout = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (actionBtn) actionBtn.classList.add('hidden');
  }, duration);
}

// =============================================================================
// 13. MODULE LISTE DE COURSES & RÉAPPROVISIONNEMENT (TEMPS RÉEL FIRESTORE)
// =============================================================================

function handleShoppingSubmit(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('input-shopping-item');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  addShoppingItem(val, 'manual');
  input.value = '';
  input.focus();
}

function addShoppingItem(name, source = 'manual') {
  const cleanName = (name || '').trim();
  if (!cleanName) return;

  // Éviter les doublons stricts non-cochés
  const existing = shoppingItems.find(i => !i.checked && i.name.toLowerCase() === cleanName.toLowerCase());
  if (existing) {
    showStaffToast(`"${cleanName}" est déjà dans la liste !`);
    return;
  }

  const newItem = {
    id: 'shop_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: cleanName,
    checked: false,
    createdAt: new Date().toISOString(),
    source: source
  };

  shoppingItems.unshift(newItem);
  try {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
  } catch (e) {
    console.warn('Erreur stockage local shopping:', e);
  }

  renderShoppingList();
  renderQuickShoppingChips();
  updateShoppingBadge();

  if (db) {
    db.collection('shopping_items').doc(newItem.id).set(newItem)
      .catch(err => console.warn('Erreur set shopping cloud:', err));
  }

  if (navigator.vibrate) {
    try { navigator.vibrate(25); } catch (e) {}
  }

  if (source === 'manual') {
    showStaffToast(`🛒 "${cleanName}" ajouté !`);
  }
}

function toggleShoppingItem(itemId) {
  const item = shoppingItems.find(i => i.id === itemId);
  if (!item) return;

  item.checked = !item.checked;

  try {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
  } catch (e) {
    console.warn(e);
  }

  renderShoppingList();
  renderQuickShoppingChips();
  updateShoppingBadge();

  if (db) {
    db.collection('shopping_items').doc(itemId).update({ checked: item.checked })
      .catch(err => console.warn('Erreur update shopping cloud:', err));
  }

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }
}

function deleteShoppingItem(itemId) {
  const idx = shoppingItems.findIndex(i => i.id === itemId);
  if (idx === -1) return;
  const deletedItem = { ...shoppingItems[idx] };
  const itemName = deletedItem.name || 'Article';

  shoppingItems = shoppingItems.filter(i => i.id !== itemId);

  try {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
  } catch (e) {
    console.warn(e);
  }

  renderShoppingList();
  renderQuickShoppingChips();
  updateShoppingBadge();

  if (db) {
    db.collection('shopping_items').doc(itemId).delete()
      .catch(err => console.warn('Erreur delete shopping cloud:', err));
  }

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }

  showStaffToast(`🗑️ "${itemName}" supprimé`, {
    actionLabel: 'Annuler',
    duration: 5000,
    onAction: () => {
      shoppingItems.splice(Math.min(idx, shoppingItems.length), 0, deletedItem);
      try {
        localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
      } catch (e) {}
      if (db) {
        db.collection('shopping_items').doc(deletedItem.id).set(deletedItem)
          .catch(err => console.warn('Erreur restore shopping cloud:', err));
      }
      renderShoppingList();
      updateShoppingBadge();
      showStaffToast(`↩️ "${itemName}" restauré !`);
    }
  });
}

function clearCheckedShoppingItems() {
  const boughtItems = shoppingItems.filter(i => i.checked);
  if (boughtItems.length === 0) {
    return;
  }

  if (!confirm(`Supprimer définitivement les ${boughtItems.length} article(s) déjà achetés ?`)) {
    return;
  }

  shoppingItems = shoppingItems.filter(i => !i.checked);

  try {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingItems));
  } catch (e) {
    console.warn(e);
  }

  renderShoppingList();
  renderQuickShoppingChips();
  updateShoppingBadge();

  if (db) {
    boughtItems.forEach(item => {
      db.collection('shopping_items').doc(item.id).delete()
        .catch(err => console.warn('Erreur delete shopping cloud:', err));
    });
  }

  showStaffToast(`🧹 ${boughtItems.length} article(s) nettoyés !`);
}

function shareShoppingToWhatsApp() {
  const toBuy = shoppingItems.filter(i => !i.checked);
  if (toBuy.length === 0) {
    alert("Aucun article à acheter pour le moment ! La liste est vide.");
    return;
  }

  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  const dateStr = new Date().toLocaleDateString('fr-FR', options);
  const capitalized = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

  let msg = `🛒 *BOB • LISTE DE COURSES*\n`;
  msg += `📅 _${capitalized}_\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
  msg += `*Articles à prendre (${toBuy.length}) :*\n`;
  toBuy.forEach(item => {
    msg += `• ${item.name}\n`;
  });
  msg += `\n_Envoyé depuis l'application Staff BOB_\n`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

function renderShoppingList() {
  const container = document.getElementById('shopping-list-content');
  if (!container) return;

  const toBuy = shoppingItems.filter(item => !item.checked);
  const bought = shoppingItems.filter(item => item.checked);

  // Mettre à jour le compteur d'en-tête et le bouton Nettoyer
  const countEl = document.getElementById('shopping-header-count');
  if (countEl) {
    countEl.textContent = `${toBuy.length} à acheter`;
  }
  const clearBtn = document.getElementById('btn-shopping-clear');
  const clearLabel = document.getElementById('btn-shopping-clear-label');
  if (clearBtn) {
    clearBtn.disabled = bought.length === 0;
  }
  if (clearLabel) {
    clearLabel.textContent = `Nettoyer (${bought.length})`;
  }

  if (shoppingItems.length === 0) {
    container.innerHTML = `
      <div class="shopping-empty-state">
        <i class="fa-solid fa-basket-shopping"></i>
        <h3 style="font-family:var(--font-heading); color:var(--text-primary); margin-bottom:6px; font-size:1.05rem;">Tout est approvisionné ! 🎉</h3>
        <p style="font-size:0.82rem; margin:0;">Aucun article dans la liste de courses. Tapez un produit ci-dessus ou clôturez un lot DLC pour l'ajouter.</p>
      </div>
    `;
    return;
  }

  let html = '';

  // 1. Articles À ACHETER
  if (toBuy.length > 0) {
    html += `
      <div class="shopping-section-title">
        <span>À acheter (${toBuy.length})</span>
      </div>
      <div class="shopping-items-group">
    `;
    toBuy.forEach(item => {
      const sourceTag = item.source === 'dlc'
        ? '<span class="shopping-item-meta from-dlc"><i class="fa-solid fa-rotate-left"></i> Suite lot clôturé</span>'
        : '';
      html += `
        <div class="shopping-item-card" id="shop-item-${item.id}">
          <button type="button" class="shopping-check-trigger" onclick="toggleShoppingItem('${item.id}')" title="Cocher comme acheté">
            <i class="fa-solid fa-check"></i>
          </button>
          <div class="shopping-item-content" onclick="toggleShoppingItem('${item.id}')">
            <span class="shopping-item-name">${escapeHtml(item.name)}</span>
            ${sourceTag}
          </div>
          <button type="button" class="btn-shopping-delete" onclick="deleteShoppingItem('${item.id}')" title="Supprimer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;
    });
    html += `</div>`;
  }

  // 2. Articles DÉJÀ ACHETÉS
  if (bought.length > 0) {
    html += `
      <div class="shopping-section-title" style="margin-top:16px;">
        <span>Déjà pris / Achetés (${bought.length})</span>
      </div>
      <div class="shopping-items-group">
    `;
    bought.forEach(item => {
      html += `
        <div class="shopping-item-card is-checked" id="shop-item-${item.id}">
          <button type="button" class="shopping-check-trigger" onclick="toggleShoppingItem('${item.id}')" title="Remettre à acheter">
            <i class="fa-solid fa-check"></i>
          </button>
          <div class="shopping-item-content" onclick="toggleShoppingItem('${item.id}')">
            <span class="shopping-item-name">${escapeHtml(item.name)}</span>
          </div>
          <button type="button" class="btn-shopping-delete" onclick="deleteShoppingItem('${item.id}')" title="Supprimer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;
    });
    html += `</div>`;
  }

  container.innerHTML = html;
}

function updateShoppingBadge() {
  const toBuyCount = shoppingItems.filter(i => !i.checked).length;
  const badge = document.getElementById('badge-nav-shopping');
  if (!badge) return;

  if (toBuyCount > 0) {
    badge.textContent = toBuyCount > 99 ? '99+' : toBuyCount;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// =============================================================================
// 13b. ARTICLES RAPIDES PARAMÉTRABLES (COURSES) + SYNCHRO FIRESTORE
// =============================================================================

function saveQuickShoppingItems() {
  try {
    localStorage.setItem(STORAGE_KEYS.QUICK_SHOPPING, JSON.stringify(quickShoppingItems));
  } catch (e) {
    console.warn('Erreur stockage local quick shopping:', e);
  }
  if (db) {
    db.collection('settings').doc('shopping_quick_items').set({
      items: quickShoppingItems,
      updatedAt: new Date().toISOString()
    }, { merge: true }).catch(err => console.warn('Erreur sync quick shopping Cloud:', err));
  }
}

function listenToCloudQuickShopping() {
  if (!db) return;
  db.collection('settings').doc('shopping_quick_items').onSnapshot(doc => {
    if (doc && doc.exists) {
      const data = doc.data();
      if (data && Array.isArray(data.items)) {
        quickShoppingItems = data.items;
        try {
          localStorage.setItem(STORAGE_KEYS.QUICK_SHOPPING, JSON.stringify(quickShoppingItems));
        } catch (e) {}
        renderQuickShoppingChips();
        const modal = document.getElementById('quick-shopping-modal');
        if (modal && !modal.classList.contains('hidden')) {
          renderQuickShoppingEditList();
        }
      }
    }
  }, err => console.warn('Erreur écoute quick shopping Cloud:', err));
}

function renderQuickShoppingChips() {
  const container = document.getElementById('shopping-quick-chips');
  if (!container) return;

  let html = '';
  quickShoppingItems.forEach((label, idx) => {
    html += `<button type="button" class="quick-shop-chip" onclick="addQuickShoppingItemByIndex(${idx})">${escapeHtml(label)}</button>`;
  });
  html += `<button type="button" class="quick-shop-chip quick-shop-chip-edit" onclick="openQuickShoppingModal()" title="Personnaliser vos articles rapides"><i class="fa-solid fa-sliders"></i> Paramétrer</button>`;
  container.innerHTML = html;
}

function addQuickShoppingItemByIndex(idx) {
  const label = quickShoppingItems[idx];
  if (!label) return;
  addShoppingItem(label, 'manual');
}

function openQuickShoppingModal() {
  renderQuickShoppingEditList();
  const modal = document.getElementById('quick-shopping-modal');
  if (modal) modal.classList.remove('hidden');
  const input = document.getElementById('input-quick-shopping-new');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 150);
  }
}

function closeQuickShoppingModal() {
  const modal = document.getElementById('quick-shopping-modal');
  if (modal) modal.classList.add('hidden');
  renderQuickShoppingChips();
}

function renderQuickShoppingEditList() {
  const container = document.getElementById('quick-shopping-edit-list');
  if (!container) return;

  if (!quickShoppingItems.length) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);font-size:0.85rem;padding:16px 0;">Aucun article rapide. Ajoutez-en un ci-dessus !</p>';
    return;
  }

  let html = '';
  quickShoppingItems.forEach((label, idx) => {
    html += `
      <div class="checklist-edit-row">
        <span class="checklist-edit-row-num">${idx + 1}</span>
        <input type="text" class="checklist-edit-row-input" value="${escapeHtml(label)}"
          placeholder="Nom de l'article"
          onchange="saveQuickShoppingItemText(${idx}, this.value)"
          onkeydown="if(event.key==='Enter'){this.blur();}">
        <div class="checklist-edit-row-actions">
          <button type="button" class="btn-edit-action" onclick="moveQuickShoppingItem(${idx}, -1)" title="Monter" ${idx === 0 ? 'disabled style="opacity:0.3;pointer-events:none;"' : ''}>
            <i class="fa-solid fa-arrow-up"></i>
          </button>
          <button type="button" class="btn-edit-action" onclick="moveQuickShoppingItem(${idx}, 1)" title="Descendre" ${idx === quickShoppingItems.length - 1 ? 'disabled style="opacity:0.3;pointer-events:none;"' : ''}>
            <i class="fa-solid fa-arrow-down"></i>
          </button>
          <button type="button" class="btn-edit-action btn-delete" onclick="deleteQuickShoppingItem(${idx})" title="Supprimer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

function handleQuickShoppingAdd(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('input-quick-shopping-new');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  if (quickShoppingItems.some(i => i.toLowerCase() === val.toLowerCase())) {
    showStaffToast(`"${val}" est déjà dans vos articles rapides.`);
    return;
  }
  quickShoppingItems.push(val);
  saveQuickShoppingItems();
  input.value = '';
  input.focus();
  renderQuickShoppingEditList();
  renderQuickShoppingChips();
  showStaffToast(`⚡ "${val}" ajouté aux articles rapides`);
}

function saveQuickShoppingItemText(idx, newVal) {
  const clean = (newVal || '').trim();
  if (!clean) {
    renderQuickShoppingEditList();
    return;
  }
  quickShoppingItems[idx] = clean;
  saveQuickShoppingItems();
  renderQuickShoppingChips();
  showStaffToast('✏️ Article rapide mis à jour');
}

function moveQuickShoppingItem(idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= quickShoppingItems.length) return;
  const tmp = quickShoppingItems[idx];
  quickShoppingItems[idx] = quickShoppingItems[target];
  quickShoppingItems[target] = tmp;
  saveQuickShoppingItems();
  renderQuickShoppingEditList();
  renderQuickShoppingChips();
}

function deleteQuickShoppingItem(idx) {
  const label = quickShoppingItems[idx];
  if (!label) return;
  quickShoppingItems.splice(idx, 1);
  saveQuickShoppingItems();
  renderQuickShoppingEditList();
  renderQuickShoppingChips();
  showStaffToast(`🗑️ "${label}" retiré des articles rapides`);
}

function restoreDefaultQuickShopping() {
  if (!confirm('Rétablir la liste d\'articles rapides par défaut ?')) return;
  quickShoppingItems = [...DEFAULT_QUICK_SHOPPING_ITEMS];
  saveQuickShoppingItems();
  renderQuickShoppingEditList();
  renderQuickShoppingChips();
  showStaffToast('🔄 Articles rapides rétablis par défaut');
}

// =============================================================================
// 14. MODULE RELEVÉ DES TEMPÉRATURES FRIGOS & FROID (HACCP v1.7.0 / v1.8.0)
// =============================================================================

// Initialisation et écouteurs ergonomiques pour la saisie des températures (clavier décimal iOS & Android + préfixe '-' fixe Congélateur)
function setupTemperatureInputs() {
  const congelInput = document.getElementById('input-temp-congelateur');
  if (congelInput && !congelInput.dataset.listenersAttached) {
    congelInput.dataset.listenersAttached = 'true';
    congelInput.addEventListener('input', () => {
      // Le signe '-' étant affiché en préfixe fixe, on nettoie un éventuel '-' saisi en double
      const cleaned = congelInput.value.replace(/[-−–—]/g, '');
      if (cleaned !== congelInput.value) {
        congelInput.value = cleaned;
      }
    });
  }
}

// Pré-remplissage rapide 1-tap depuis le dernier relevé (ou valeurs nominales)
function prefillLastTemperatures() {
  const inputBlanc = document.getElementById('input-temp-frigo-blanc');
  const inputMetro = document.getElementById('input-temp-frigo-metro');
  const inputPetit = document.getElementById('input-temp-petit-frigo');
  const inputCongel = document.getElementById('input-temp-congelateur');
  if (!inputBlanc || !inputMetro || !inputPetit || !inputCongel) return;

  if (temperatureLogs.length > 0) {
    const last = temperatureLogs[0];
    inputBlanc.value = Number(last.frigoBlanc).toFixed(1);
    inputMetro.value = Number(last.frigoMetro).toFixed(1);
    inputPetit.value = hasNumericTemp(last.petitFrigo) ? Number(last.petitFrigo).toFixed(1) : '3.0';
    inputCongel.value = Math.abs(Number(last.congelateur)).toFixed(1);
    showStaffToast('⚡ Dernières valeurs pré-remplies — ajustez si besoin');
  } else {
    inputBlanc.value = '3.0';
    inputMetro.value = '3.0';
    inputPetit.value = '3.0';
    inputCongel.value = '19.0';
    showStaffToast('⚡ Valeurs nominales pré-remplies — ajustez si besoin');
  }
  if (navigator.vibrate) {
    try { navigator.vibrate(15); } catch (e) {}
  }
}

function hasNumericTemp(val) {
  return typeof val === 'number' && !isNaN(val);
}

function isFridgeTempOk(val) {
  return val >= 0.0 && val <= 4.0;
}

function handleTemperatureSubmit(e) {
  if (e) e.preventDefault();
  const inputBlanc = document.getElementById('input-temp-frigo-blanc');
  const inputMetro = document.getElementById('input-temp-frigo-metro');
  const inputPetit = document.getElementById('input-temp-petit-frigo');
  const inputCongel = document.getElementById('input-temp-congelateur');
  const inputNote = document.getElementById('input-temp-note');

  if (!inputBlanc || !inputMetro || !inputPetit || !inputCongel) return;

  const parseTemp = (val) => {
    if (val === null || val === undefined) return NaN;
    const str = String(val).trim().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(',', '.');
    if (!str) return NaN;
    return parseFloat(str);
  };

  const valBlanc = parseTemp(inputBlanc.value);
  const valMetro = parseTemp(inputMetro.value);
  const valPetit = parseTemp(inputPetit.value);
  let valCongel = parseTemp(inputCongel.value);
  const note = (inputNote && inputNote.value) ? inputNote.value.trim() : '';

  if (isNaN(valBlanc) || isNaN(valMetro) || isNaN(valPetit) || isNaN(valCongel)) {
    showStaffToast('⚠️ Veuillez saisir les 4 températures (ex: 3.2, 3.5, 3.2, 19.0).');
    return;
  }

  // Le congélateur est toujours sous zéro (préfixe '-' fixe affiché dans le champ)
  if (valCongel > 0) {
    valCongel = -valCongel;
  }

  // Normes HACCP officielles restauration :
  // Frigo Blanc, Frigo Metro & Petit Frigo : 0°C à +4°C (anomalie si < 0°C ou > 4.0°C)
  // Congélateur : ≤ -18.0°C (tolérance -18 à -15°C, alerte > -15.0°C)
  const isBlancOk = isFridgeTempOk(valBlanc);
  const isMetroOk = isFridgeTempOk(valMetro);
  const isPetitOk = isFridgeTempOk(valPetit);
  const isGlobalCompliant = isBlancOk && isMetroOk && isPetitOk && (valCongel <= -18.0);

  const now = new Date();
  const todayIso = getLocalIsoDate(now);

  const newLog = {
    id: 'temp_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    createdAt: now.toISOString(),
    date: todayIso,
    frigoBlanc: Math.round(valBlanc * 10) / 10,
    frigoMetro: Math.round(valMetro * 10) / 10,
    petitFrigo: Math.round(valPetit * 10) / 10,
    congelateur: Math.round(valCongel * 10) / 10,
    note: note,
    isCompliant: isGlobalCompliant
  };

  temperatureLogs.unshift(newLog);

  try {
    localStorage.setItem(STORAGE_KEYS.TEMPERATURE, JSON.stringify(temperatureLogs));
  } catch (err) {
    console.warn('Erreur stockage local temperature:', err);
  }

  if (db) {
    db.collection('temperature_logs').doc(newLog.id).set(newLog)
      .catch(err => console.warn('Erreur set temperature cloud:', err));
  }

  // Réinitialiser les champs de saisie
  inputBlanc.value = '';
  inputMetro.value = '';
  inputPetit.value = '';
  inputCongel.value = '';
  if (inputNote) inputNote.value = '';

  renderTemperatureView();
  updateTemperatureBadge();

  if (navigator.vibrate) {
    try { navigator.vibrate(30); } catch (e) {}
  }

  if (!isGlobalCompliant) {
    showStaffToast('⚠️ Température anormale enregistrée ! Vérifiez la fermeture des portes.');
  } else {
    showStaffToast('❄️ Relevé quotidien de températures enregistré !');
  }
}

function renderTemperatureView() {
  setupTemperatureInputs();
  const badgeLatestStatus = document.getElementById('temp-latest-status-badge');
  const latestMetaEl = document.getElementById('temp-latest-time');
  const boxBlanc = document.getElementById('gauge-box-frigo-blanc');
  const boxMetro = document.getElementById('gauge-box-frigo-metro');
  const boxPetit = document.getElementById('gauge-box-petit-frigo');
  const boxCongel = document.getElementById('gauge-box-congelateur');
  const valBlancEl = document.getElementById('gauge-frigo-blanc');
  const valMetroEl = document.getElementById('gauge-frigo-metro');
  const valPetitEl = document.getElementById('gauge-petit-frigo');
  const valCongelEl = document.getElementById('gauge-congelateur');
  const historyList = document.getElementById('temperature-history-list');

  if (temperatureLogs.length === 0) {
    if (badgeLatestStatus) {
      badgeLatestStatus.className = 'temp-status-badge';
      badgeLatestStatus.textContent = 'Aucun relevé';
    }
    if (latestMetaEl) latestMetaEl.textContent = 'Aucun';
    if (valBlancEl) valBlancEl.textContent = '--';
    if (valMetroEl) valMetroEl.textContent = '--';
    if (valPetitEl) valPetitEl.textContent = '--';
    if (valCongelEl) valCongelEl.textContent = '--';
    if (boxBlanc) boxBlanc.className = 'temp-appliance-box';
    if (boxMetro) boxMetro.className = 'temp-appliance-box';
    if (boxPetit) boxPetit.className = 'temp-appliance-box';
    if (boxCongel) boxCongel.className = 'temp-appliance-box';

    if (historyList) {
      historyList.innerHTML = `
        <div class="temp-empty-state">
          <i class="fa-solid fa-temperature-snowflake"></i>
          <p><strong>Aucun relevé sanitaire enregistré</strong></p>
          <span style="font-size:0.75rem; color:var(--text-muted);">Saisissez votre relevé de températures du jour ci-dessus pour assurer la traçabilité HACCP.</span>
        </div>
      `;
    }
    return;
  }

  const latest = temperatureLogs[0];
  const dateStr = formatDateTimeFr(latest.createdAt);

  if (latestMetaEl) {
    latestMetaEl.textContent = dateStr;
  }

  // Évaluation des 4 températures du dernier relevé
  const blancOk = isFridgeTempOk(latest.frigoBlanc);
  const metroOk = isFridgeTempOk(latest.frigoMetro);
  const hasLatestPetit = hasNumericTemp(latest.petitFrigo);
  const petitOk = hasLatestPetit ? isFridgeTempOk(latest.petitFrigo) : true;
  const congelOk = latest.congelateur <= -18.0;
  const congelWarning = latest.congelateur > -18.0 && latest.congelateur <= -15.0;

  if (valBlancEl) valBlancEl.textContent = (latest.frigoBlanc > 0 ? '+' : '') + latest.frigoBlanc.toFixed(1) + '°C';
  if (valMetroEl) valMetroEl.textContent = (latest.frigoMetro > 0 ? '+' : '') + latest.frigoMetro.toFixed(1) + '°C';
  if (valPetitEl) valPetitEl.textContent = hasLatestPetit ? ((latest.petitFrigo > 0 ? '+' : '') + latest.petitFrigo.toFixed(1) + '°C') : '--';
  if (valCongelEl) valCongelEl.textContent = latest.congelateur.toFixed(1) + '°C';

  if (boxBlanc) {
    boxBlanc.className = 'temp-appliance-box ' + (blancOk ? 'status-ok' : 'status-alert');
  }
  if (boxMetro) {
    boxMetro.className = 'temp-appliance-box ' + (metroOk ? 'status-ok' : 'status-alert');
  }
  if (boxPetit) {
    boxPetit.className = 'temp-appliance-box' + (hasLatestPetit ? (petitOk ? ' status-ok' : ' status-alert') : '');
  }
  if (boxCongel) {
    boxCongel.className = 'temp-appliance-box ' + (congelOk ? 'status-ok' : (congelWarning ? 'status-warning' : 'status-alert'));
  }

  const allCompliant = blancOk && metroOk && petitOk && congelOk;
  if (badgeLatestStatus) {
    if (allCompliant) {
      badgeLatestStatus.className = 'temp-status-badge ok';
      badgeLatestStatus.textContent = '✅ Conforme';
    } else {
      badgeLatestStatus.className = 'temp-status-badge danger';
      badgeLatestStatus.textContent = '⚠️ Anomalie T°';
    }
  }

  // Rendu de l'historique complet (données passées)
  if (historyList) {
    let listHtml = '';
    temperatureLogs.forEach(log => {
      const bOk = isFridgeTempOk(log.frigoBlanc);
      const mOk = isFridgeTempOk(log.frigoMetro);
      const hasP = hasNumericTemp(log.petitFrigo);
      const pOk = hasP ? isFridgeTempOk(log.petitFrigo) : true;
      const cOk = log.congelateur <= -18.0;
      const isAlert = !bOk || !mOk || !pOk || !cOk;

      listHtml += `
        <div class="temp-log-item ${isAlert ? 'alert' : ''}" id="temp-log-${log.id}">
          <div class="temp-log-top">
            <div class="temp-log-date">
              <i class="fa-regular fa-calendar-check text-gold"></i>
              <span>${formatDateTimeFr(log.createdAt)}</span>
            </div>
            <span class="temp-status-badge ${isAlert ? 'danger' : 'ok'}">${isAlert ? '⚠️ Anomalie' : '✅ Conforme'}</span>
          </div>

          <div class="temp-log-values">
            <div class="temp-val-pill ${bOk ? 'ok' : 'alert'}">
              <span class="temp-val-label">Frigo Blanc</span>
              <span>${log.frigoBlanc > 0 ? '+' : ''}${log.frigoBlanc.toFixed(1)}°C</span>
            </div>
            <div class="temp-val-pill ${mOk ? 'ok' : 'alert'}">
              <span class="temp-val-label">Frigo Metro</span>
              <span>${log.frigoMetro > 0 ? '+' : ''}${log.frigoMetro.toFixed(1)}°C</span>
            </div>
            <div class="temp-val-pill ${hasP ? (pOk ? 'ok' : 'alert') : 'na'}">
              <span class="temp-val-label">Petit Frigo</span>
              <span>${hasP ? ((log.petitFrigo > 0 ? '+' : '') + log.petitFrigo.toFixed(1) + '°C') : '--'}</span>
            </div>
            <div class="temp-val-pill ${cOk ? 'ok' : 'alert'}">
              <span class="temp-val-label">Congélateur</span>
              <span>${log.congelateur.toFixed(1)}°C</span>
            </div>
          </div>

          <div class="temp-log-footer">
            <span class="temp-log-note">${log.note ? '📝 ' + escapeHtml(log.note) : 'RAS'}</span>
            <button type="button" class="btn-delete-temp-log" onclick="deleteTemperatureLog('${log.id}')" title="Supprimer ce relevé">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      `;
    });
    historyList.innerHTML = listHtml;
  }
}

function deleteTemperatureLog(logId) {
  const log = temperatureLogs.find(l => l.id === logId);
  if (!log) return;

  if (confirm(`Supprimer ce relevé de température du ${formatDateTimeFr(log.createdAt)} ?`)) {
    temperatureLogs = temperatureLogs.filter(l => l.id !== logId);
    try {
      localStorage.setItem(STORAGE_KEYS.TEMPERATURE, JSON.stringify(temperatureLogs));
    } catch (e) {}

    if (db) {
      db.collection('temperature_logs').doc(logId).delete()
        .catch(err => console.warn('Erreur delete temperature cloud:', err));
    }

    renderTemperatureView();
    updateTemperatureBadge();
    showStaffToast('🗑️ Relevé supprimé');
  }
}

function updateTemperatureBadge() {
  const badge = document.getElementById('badge-nav-temp');
  if (!badge) return;

  const todayIso = getLocalIsoDate();
  const logsToday = temperatureLogs.filter(l => {
    if (l.date === todayIso) return true;
    if (l.createdAt) {
      return getLocalIsoDate(new Date(l.createdAt)) === todayIso;
    }
    return false;
  });

  if (logsToday.length === 0) {
    // Aucun relevé fait aujourd'hui : rappel orange pour l'équipe
    badge.textContent = '!';
    badge.className = 'nav-badge warning';
    badge.classList.remove('hidden');
  } else {
    // Seuils alignés avec la vue et le CSV : frigos 0 à +4°C, congélateur ≤ -18°C
    const hasAlertToday = logsToday.some(l =>
      !isFridgeTempOk(l.frigoBlanc) ||
      !isFridgeTempOk(l.frigoMetro) ||
      (hasNumericTemp(l.petitFrigo) && !isFridgeTempOk(l.petitFrigo)) ||
      l.congelateur > -18.0
    );
    if (hasAlertToday) {
      badge.textContent = '!';
      badge.className = 'nav-badge danger';
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function exportTemperatureReport() {
  const todayIso = getLocalIsoDate();
  const nowFr = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let csv = '\uFEFF';
  csv += '# =============================================================================\n';
  csv += '# REGISTRE OFFICIEL DE CONTRÔLE DES TEMPÉRATURES DU FROID (PMS - HACCP)\n';
  csv += '# Établissement : BOB • Blonde ou Brune (SARL BOB LYON)\n';
  csv += '# Adresse : 12 rue Imbert Colomès, 69001 Lyon\n';
  csv += `# Date d'export du registre : ${nowFr}\n`;
  csv += '# Règlements CE 852/2004 & Arrêté ministériel du 21/12/2009 - Contrôle officiel DDPP\n';
  csv += '# Enceintes contrôlées : Frigo Blanc (0°C à +4°C), Frigo Metro (0°C à +4°C), Petit Frigo (0°C à +4°C), Congélateur (≤ -18°C)\n';
  csv += '# Fréquence : 1 relevé sanitaire quotidien\n';
  csv += '# =============================================================================\n\n';

  csv += 'Date;Heure;Frigo Blanc (°C);Statut Frigo Blanc;Frigo Metro (°C);Statut Frigo Metro;Petit Frigo (°C);Statut Petit Frigo;Congélateur (°C);Statut Congélateur;Conformité Sanitaire;Remarques / Actions Correctives\n';

  if (temperatureLogs.length === 0) {
    csv += '"Aucun relevé enregistré";"";"";"";"";"";"";"";"";"";"";""\n';
  } else {
    temperatureLogs.forEach(log => {
      const dt = new Date(log.createdAt || Date.now());
      const dateOnly = dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeOnly = dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

      const bOk = isFridgeTempOk(log.frigoBlanc);
      const mOk = isFridgeTempOk(log.frigoMetro);
      const hasP = hasNumericTemp(log.petitFrigo);
      const pOk = hasP ? isFridgeTempOk(log.petitFrigo) : true;
      const cOk = log.congelateur <= -18.0;
      const isGlobal = bOk && mOk && pOk && cOk;

      const statutBlanc = bOk ? 'Conforme (0 à +4°C)' : (log.frigoBlanc < 0 ? 'NON CONFORME (< 0°C)' : 'NON CONFORME (> +4°C)');
      const statutMetro = mOk ? 'Conforme (0 à +4°C)' : (log.frigoMetro < 0 ? 'NON CONFORME (< 0°C)' : 'NON CONFORME (> +4°C)');
      const valPetitCsv = hasP ? log.petitFrigo : '';
      const statutPetit = !hasP ? 'Non relevé' : (pOk ? 'Conforme (0 à +4°C)' : (log.petitFrigo < 0 ? 'NON CONFORME (< 0°C)' : 'NON CONFORME (> +4°C)'));
      const statutCongel = cOk ? 'Conforme (≤ -18°C)' : (log.congelateur <= -15.0 ? 'Tolérance (-15°C à -18°C)' : 'NON CONFORME (> -15°C)');
      const statutGlobal = isGlobal ? 'CONFORME' : 'ANOMALIE';

      const noteClean = (log.note || '').replace(/"/g, '""');

      csv += `"${dateOnly}";"${timeOnly}";"${log.frigoBlanc}";"${statutBlanc}";"${log.frigoMetro}";"${statutMetro}";"${valPetitCsv}";"${statutPetit}";"${log.congelateur}";"${statutCongel}";"${statutGlobal}";"${noteClean}"\n`;
    });
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `REGISTRE_TEMPERATURES_HACCP_BOB_${todayIso}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// =============================================================================
// 15. MODULE CALENDRIER, PLANNING & RÉSERVATIONS (v1.8.0)
// =============================================================================

function changeCalendarMonth(offset) {
  currentCalendarMonth += offset;
  if (currentCalendarMonth < 0) {
    currentCalendarMonth = 11;
    currentCalendarYear -= 1;
  } else if (currentCalendarMonth > 11) {
    currentCalendarMonth = 0;
    currentCalendarYear += 1;
  }
  renderCalendarMonth();
}

function goToTodayCalendar() {
  const now = new Date();
  currentCalendarMonth = now.getMonth();
  currentCalendarYear = now.getFullYear();
  selectedCalendarDate = getLocalIsoDate(now);
  calendarAgendaMode = 'day';
  renderCalendarMonth();
  renderAgendaForSelectedDate();
}

function selectCalendarDate(dateStr) {
  selectedCalendarDate = dateStr;
  calendarAgendaMode = 'day';
  renderCalendarMonth();
  renderAgendaForSelectedDate();
}

function switchCalendarAgendaMode(mode) {
  calendarAgendaMode = (mode === 'upcoming') ? 'upcoming' : 'day';
  renderAgendaForSelectedDate();
}

function renderCalendarMonth() {
  const monthLabel = document.getElementById('calendar-month-label');
  const grid = document.getElementById('calendar-days-grid');
  if (!grid) return;

  const dateObj = new Date(currentCalendarYear, currentCalendarMonth, 1);
  const monthName = dateObj.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  if (monthLabel) {
    monthLabel.textContent = monthName;
  }

  // Calcul du premier jour du mois (lundi = 0, dimanche = 6)
  let firstDayIndex = dateObj.getDay() - 1;
  if (firstDayIndex === -1) firstDayIndex = 6;

  const daysInMonth = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentCalendarYear, currentCalendarMonth, 0).getDate();

  const todayIso = getLocalIsoDate();

  let html = '';

  // 1. Jours du mois précédent (padding grisé)
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dNum = prevMonthDays - i;
    html += `
      <div class="calendar-day-cell other-month">
        <span class="day-num">${dNum}</span>
      </div>
    `;
  }

  // 2. Jours du mois courant
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(currentCalendarMonth + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const cellDateIso = `${currentCalendarYear}-${mStr}-${dStr}`;

    const isToday = cellDateIso === todayIso;
    const isSelected = cellDateIso === selectedCalendarDate;

    // Badges / indicateurs d'événements et réservations + couverts
    const itemsOnDay = calendarItems.filter(item => item.date === cellDateIso);
    const hasEvent = itemsOnDay.some(item => item.type === 'event');
    const bookingsOnDay = itemsOnDay.filter(item => item.type === 'booking');
    const totalCovers = bookingsOnDay.reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);

    let badgeDotsHtml = '';
    if (hasEvent || bookingsOnDay.length > 0) {
      badgeDotsHtml += '<div class="day-badges-row">';
      if (hasEvent) badgeDotsHtml += '<span class="dot-badge event" title="Événement"></span>';
      if (bookingsOnDay.length > 0) {
        badgeDotsHtml += totalCovers > 0
          ? `<span class="day-covers-mini" title="${totalCovers} couverts">${totalCovers}p</span>`
          : '<span class="dot-badge booking" title="Réservation"></span>';
      }
      badgeDotsHtml += '</div>';
    }

    const classes = ['calendar-day-cell'];
    if (isToday) classes.push('is-today');
    if (isSelected) classes.push('is-selected');

    html += `
      <div class="${classes.join(' ')}" onclick="selectCalendarDate('${cellDateIso}')">
        <span class="day-num">${d}</span>
        ${badgeDotsHtml}
      </div>
    `;
  }

  // 3. Jours du mois suivant pour compléter les 35 ou 42 cellules
  const totalCellsSoFar = firstDayIndex + daysInMonth;
  const remainingCells = (totalCellsSoFar % 7 === 0) ? 0 : 7 - (totalCellsSoFar % 7);
  for (let nextD = 1; nextD <= remainingCells; nextD++) {
    html += `
      <div class="calendar-day-cell other-month">
        <span class="day-num">${nextD}</span>
      </div>
    `;
  }

  grid.innerHTML = html;
}

function buildAgendaItemCardHtml(item) {
  const isBooking = item.type === 'booking';
  const cardClass = isBooking ? 'is-booking' : 'is-event';
  const typeLabel = isBooking ? '👥 Réservation' : '🎉 Événement';
  const tagClass = isBooking ? 'booking' : 'event';
  const timeDisplay = item.time ? `<div class="agenda-item-time"><i class="fa-regular fa-clock"></i> ${escapeHtml(item.time)}</div>` : '';

  let contentHtml = '';
  if (isBooking) {
    const cleanPhone = (item.phone || '').replace(/\s+/g, '');
    const phoneHtml = item.phone ? `
      <a href="tel:${cleanPhone}" class="btn-call-guest" title="Appeler ce client">
        <i class="fa-solid fa-phone"></i> ${escapeHtml(item.phone)}
      </a>
    ` : '';

    contentHtml = `
      <div class="agenda-item-main">
        <div class="agenda-item-title">${escapeHtml(item.name || 'Client')}</div>
        ${item.desc ? `<div class="agenda-item-desc">${escapeHtml(item.desc)}</div>` : ''}
        <div class="agenda-booking-meta">
          <span class="booking-guests-pill"><i class="fa-solid fa-users"></i> ${escapeHtml(String(item.guests || '1'))} pers.</span>
          ${phoneHtml}
        </div>
      </div>
    `;
  } else {
    contentHtml = `
      <div class="agenda-item-main">
        <div class="agenda-item-title">${escapeHtml(item.desc || 'Événement')}</div>
      </div>
    `;
  }

  return `
    <div class="agenda-item-card ${cardClass}" id="cal-item-${item.id}">
      <div class="agenda-item-top">
        <span class="agenda-item-type-tag ${tagClass}">${typeLabel}</span>
        ${timeDisplay}
      </div>
      ${contentHtml}
      <div class="agenda-item-actions">
        <button type="button" class="btn-edit-agenda-item" onclick="openEditCalendarModal('${item.id}')" title="Modifier cette entrée">
          <i class="fa-solid fa-pen-to-square"></i> Modifier
        </button>
        <button type="button" class="btn-delete-agenda-item" onclick="deleteCalendarItem('${item.id}')" title="Supprimer cette entrée" aria-label="Supprimer">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    </div>
  `;
}

function renderAgendaForSelectedDate() {
  const titleEl = document.getElementById('agenda-date-title');
  const countBadge = document.getElementById('agenda-count-badge');
  const coversBadge = document.getElementById('agenda-covers-badge');
  const listEl = document.getElementById('agenda-items-list');
  const btnDay = document.getElementById('btn-agenda-mode-day');
  const btnUpcoming = document.getElementById('btn-agenda-mode-upcoming');
  const upcomingPill = document.getElementById('upcoming-count-pill');
  if (!listEl) return;

  if (btnDay) btnDay.classList.toggle('active', calendarAgendaMode === 'day');
  if (btnUpcoming) btnUpcoming.classList.toggle('active', calendarAgendaMode === 'upcoming');

  // Calcul des entrées sur les 7 prochains jours pour le badge "À venir"
  const todayIso = getLocalIsoDate();
  const limitDate = new Date();
  limitDate.setDate(limitDate.getDate() + 7);
  const limitIso = getLocalIsoDate(limitDate);
  const upcomingItems = calendarItems
    .filter(item => item.date >= todayIso && item.date <= limitIso)
    .sort((a, b) => (a.date + (a.time || '99:99')).localeCompare(b.date + (b.time || '99:99')));

  if (upcomingPill) {
    if (upcomingItems.length > 0) {
      upcomingPill.textContent = upcomingItems.length;
      upcomingPill.classList.remove('hidden');
    } else {
      upcomingPill.classList.add('hidden');
    }
  }

  // MODE "À VENIR (7 JOURS)"
  if (calendarAgendaMode === 'upcoming') {
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-calendar-week text-gold"></i> 7 prochains jours`;
    if (countBadge) countBadge.textContent = `${upcomingItems.length} entrée${upcomingItems.length > 1 ? 's' : ''}`;
    const totalCoversUp = upcomingItems
      .filter(i => i.type === 'booking')
      .reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
    if (coversBadge) {
      if (totalCoversUp > 0) {
        coversBadge.innerHTML = `<i class="fa-solid fa-users"></i> ${totalCoversUp} pers.`;
        coversBadge.classList.remove('hidden');
      } else {
        coversBadge.classList.add('hidden');
      }
    }

    if (upcomingItems.length === 0) {
      listEl.innerHTML = `
        <div class="agenda-empty-state">
          <i class="fa-regular fa-calendar-check"></i>
          <p><strong>Rien de prévu dans les 7 prochains jours</strong></p>
          <span style="font-size:0.75rem; color:var(--text-muted);">Appuyez sur "+ Ajouter" en haut pour enregistrer une réservation ou un événement.</span>
        </div>
      `;
      return;
    }

    let html = '';
    let lastDate = '';
    upcomingItems.forEach(item => {
      if (item.date !== lastDate) {
        lastDate = item.date;
        const p = item.date.split('-');
        const dObj = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
        const label = dObj.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
        html += `<div class="upcoming-day-divider">${item.date === todayIso ? "Aujourd'hui — " : ''}${label}</div>`;
      }
      html += buildAgendaItemCardHtml(item);
    });
    listEl.innerHTML = html;
    return;
  }

  // MODE "JOUR SÉLECTIONNÉ"
  const parts = selectedCalendarDate.split('-');
  const selectedDateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  const fullDateFr = selectedDateObj.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  if (titleEl) {
    titleEl.innerHTML = `<i class="fa-regular fa-calendar-check text-gold"></i> ${fullDateFr}`;
  }

  const items = calendarItems.filter(item => item.date === selectedCalendarDate);
  items.sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

  if (countBadge) {
    countBadge.textContent = `${items.length} entrée${items.length > 1 ? 's' : ''}`;
  }

  const totalCovers = items
    .filter(i => i.type === 'booking')
    .reduce((sum, b) => sum + (parseInt(b.guests, 10) || 0), 0);
  if (coversBadge) {
    if (totalCovers > 0) {
      coversBadge.innerHTML = `<i class="fa-solid fa-users"></i> ${totalCovers} couverts`;
      coversBadge.classList.remove('hidden');
    } else {
      coversBadge.classList.add('hidden');
    }
  }

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="agenda-empty-state">
        <i class="fa-regular fa-calendar-plus"></i>
        <p><strong>Aucun événement ni réservation</strong></p>
        <span style="font-size:0.75rem; color:var(--text-muted);">Appuyez sur "+ Ajouter" en haut pour planifier une réservation ou noter un événement.</span>
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map(buildAgendaItemCardHtml).join('');
}

function openCalendarModal(defaultDate) {
  const modal = document.getElementById('calendar-modal');
  if (!modal) return;

  editingCalendarItemId = null;

  const modalTitle = document.getElementById('cal-modal-title');
  const btnSubmit = document.getElementById('btn-submit-cal');
  if (modalTitle) modalTitle.textContent = 'Nouvelle entrée';
  if (btnSubmit) btnSubmit.innerHTML = '<i class="fa-solid fa-check"></i> Enregistrer';

  const dateInput = document.getElementById('input-cal-date');
  const timeInput = document.getElementById('input-cal-time');
  const nameInput = document.getElementById('input-cal-name');
  const guestsInput = document.getElementById('input-cal-guests');
  const phoneInput = document.getElementById('input-cal-phone');
  const descInput = document.getElementById('input-cal-desc');

  if (dateInput) {
    dateInput.value = defaultDate || selectedCalendarDate || getLocalIsoDate();
  }
  if (timeInput) timeInput.value = '';
  if (nameInput) nameInput.value = '';
  if (guestsInput) guestsInput.value = '';
  if (phoneInput) phoneInput.value = '';
  if (descInput) descInput.value = '';

  const radioEvent = document.querySelector('input[name="calType"][value="event"]');
  if (radioEvent) radioEvent.checked = true;

  toggleCalendarType('event');
  modal.classList.remove('hidden');
}

function openEditCalendarModal(itemId) {
  const item = calendarItems.find(i => i.id === itemId);
  if (!item) return;

  const modal = document.getElementById('calendar-modal');
  if (!modal) return;

  editingCalendarItemId = itemId;

  const modalTitle = document.getElementById('cal-modal-title');
  const btnSubmit = document.getElementById('btn-submit-cal');
  if (modalTitle) {
    modalTitle.textContent = item.type === 'booking' ? 'Modifier la réservation' : "Modifier l'événement";
  }
  if (btnSubmit) {
    btnSubmit.innerHTML = '<i class="fa-solid fa-check"></i> Enregistrer les modifications';
  }

  const targetType = item.type || 'event';
  const radioEvent = document.querySelector('input[name="calType"][value="event"]');
  const radioBooking = document.querySelector('input[name="calType"][value="booking"]');
  if (targetType === 'booking' && radioBooking) {
    radioBooking.checked = true;
  } else if (radioEvent) {
    radioEvent.checked = true;
  }
  toggleCalendarType(targetType);

  const dateInput = document.getElementById('input-cal-date');
  const timeInput = document.getElementById('input-cal-time');
  const descInput = document.getElementById('input-cal-desc');
  const nameInput = document.getElementById('input-cal-name');
  const guestsInput = document.getElementById('input-cal-guests');
  const phoneInput = document.getElementById('input-cal-phone');

  if (dateInput) dateInput.value = item.date || selectedCalendarDate || getLocalIsoDate();
  if (timeInput) timeInput.value = item.time || '';
  if (descInput) descInput.value = item.desc || '';
  if (nameInput) nameInput.value = item.name || '';
  if (guestsInput) guestsInput.value = item.guests || '';
  if (phoneInput) phoneInput.value = item.phone || '';

  modal.classList.remove('hidden');
}

function closeCalendarModal() {
  const modal = document.getElementById('calendar-modal');
  if (modal) modal.classList.add('hidden');
  editingCalendarItemId = null;
}

function toggleCalendarType(type) {
  currentCalendarType = type;
  const labelEvent = document.getElementById('label-cal-type-event');
  const labelBooking = document.getElementById('label-cal-type-booking');
  const bookingFields = document.getElementById('cal-booking-fields');
  const labelDesc = document.getElementById('label-cal-desc');
  const inputDesc = document.getElementById('input-cal-desc');
  const inputName = document.getElementById('input-cal-name');
  const inputGuests = document.getElementById('input-cal-guests');
  const modalTitle = document.getElementById('cal-modal-title');

  if (labelDesc) labelDesc.innerHTML = '<i class="fa-solid fa-pen-nib text-gold"></i> Description';
  if (inputDesc) {
    inputDesc.placeholder = 'Description';
    inputDesc.required = false;
  }
  if (inputName) inputName.required = false;
  if (inputGuests) inputGuests.required = false;

  if (type === 'booking') {
    if (labelEvent) labelEvent.classList.remove('active');
    if (labelBooking) labelBooking.classList.add('active');
    if (bookingFields) bookingFields.classList.remove('hidden');
    if (editingCalendarItemId && modalTitle) modalTitle.textContent = 'Modifier la réservation';
  } else {
    if (labelEvent) labelEvent.classList.add('active');
    if (labelBooking) labelBooking.classList.remove('active');
    if (bookingFields) bookingFields.classList.add('hidden');
    if (editingCalendarItemId && modalTitle) modalTitle.textContent = "Modifier l'événement";
  }
}

function handleCalendarSubmit(e) {
  if (e) e.preventDefault();

  const dateInput = document.getElementById('input-cal-date');
  const timeInput = document.getElementById('input-cal-time');
  const descInput = document.getElementById('input-cal-desc');
  const nameInput = document.getElementById('input-cal-name');
  const guestsInput = document.getElementById('input-cal-guests');
  const phoneInput = document.getElementById('input-cal-phone');

  const dateVal = (dateInput && dateInput.value) ? dateInput.value : (selectedCalendarDate || getLocalIsoDate());
  const timeVal = (timeInput && timeInput.value) ? timeInput.value.trim() : '';
  let descVal = (descInput && descInput.value) ? descInput.value.trim() : '';

  let nameVal = '';
  let guestsVal = 1;
  let phoneVal = '';

  if (currentCalendarType === 'booking') {
    nameVal = (nameInput && nameInput.value) ? nameInput.value.trim() : '';
    guestsVal = (guestsInput && parseInt(guestsInput.value, 10) > 0) ? parseInt(guestsInput.value, 10) : 1;
    phoneVal = (phoneInput && phoneInput.value) ? phoneInput.value.trim() : '';

    if (!nameVal && !descVal) {
      showStaffToast('⚠️ Renseignez au moins un nom ou une note pour cette réservation.');
      if (nameInput) nameInput.focus();
      return;
    } else if (!nameVal) {
      nameVal = descVal;
    }
  } else {
    if (!descVal) {
      showStaffToast("⚠️ Renseignez une description pour l'événement.");
      if (descInput) descInput.focus();
      return;
    }
  }

  // Cas 1 : Modification d'une entrée existante
  if (editingCalendarItemId) {
    const existingIndex = calendarItems.findIndex(i => i.id === editingCalendarItemId);
    if (existingIndex !== -1) {
      const oldItem = calendarItems[existingIndex];
      const updatedItem = {
        ...oldItem,
        type: currentCalendarType,
        date: dateVal,
        time: timeVal,
        desc: descVal,
        name: nameVal,
        guests: guestsVal,
        phone: phoneVal,
        updatedAt: new Date().toISOString()
      };
      calendarItems[existingIndex] = updatedItem;

      try {
        localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarItems));
      } catch (err) {
        console.warn('Erreur stockage local calendar:', err);
      }

      if (db) {
        db.collection('calendar_items').doc(editingCalendarItemId).set(updatedItem)
          .catch(err => console.warn('Erreur set calendar cloud:', err));
      }

      closeCalendarModal();

      // Repositionner sur la date (au cas où le jour a été modifié)
      selectedCalendarDate = dateVal;
      const parts = dateVal.split('-');
      currentCalendarYear = parseInt(parts[0], 10);
      currentCalendarMonth = parseInt(parts[1], 10) - 1;

      renderCalendarMonth();
      renderAgendaForSelectedDate();
      updateCalendarBadge();

      if (navigator.vibrate) {
        try { navigator.vibrate(25); } catch (e) {}
      }

      showStaffToast(currentCalendarType === 'booking' ? `✏️ Réservation "${nameVal}" modifiée !` : `✏️ Événement "${descVal}" modifié !`);
      return;
    }
  }

  // Cas 2 : Création d'une nouvelle entrée
  const newItem = {
    id: 'cal_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    createdAt: new Date().toISOString(),
    type: currentCalendarType,
    date: dateVal,
    time: timeVal,
    desc: descVal,
    name: nameVal,
    guests: guestsVal,
    phone: phoneVal
  };

  calendarItems.push(newItem);

  try {
    localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarItems));
  } catch (err) {
    console.warn('Erreur stockage local calendar:', err);
  }

  if (db) {
    db.collection('calendar_items').doc(newItem.id).set(newItem)
      .catch(err => console.warn('Erreur set calendar cloud:', err));
  }

  closeCalendarModal();

  // Positionner sur le jour ajouté
  selectedCalendarDate = dateVal;
  const parts = dateVal.split('-');
  currentCalendarYear = parseInt(parts[0], 10);
  currentCalendarMonth = parseInt(parts[1], 10) - 1;

  renderCalendarMonth();
  renderAgendaForSelectedDate();
  updateCalendarBadge();

  if (navigator.vibrate) {
    try { navigator.vibrate(25); } catch (e) {}
  }

  showStaffToast(currentCalendarType === 'booking' ? `👥 Réservation "${nameVal}" enregistrée !` : `🎉 Événement "${descVal}" ajouté au planning !`);
}

function deleteCalendarItem(itemId) {
  const item = calendarItems.find(i => i.id === itemId);
  if (!item) return;

  const itemLabel = item.type === 'booking' ? `la réservation de "${item.name}"` : `l'événement "${item.desc}"`;
  if (confirm(`Supprimer ${itemLabel} ?`)) {
    if (editingCalendarItemId === itemId) {
      closeCalendarModal();
    }

    calendarItems = calendarItems.filter(i => i.id !== itemId);

    try {
      localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarItems));
    } catch (e) {}

    if (db) {
      db.collection('calendar_items').doc(itemId).delete()
        .catch(err => console.warn('Erreur delete calendar cloud:', err));
    }

    renderCalendarMonth();
    renderAgendaForSelectedDate();
    updateCalendarBadge();
    showStaffToast('🗑️ Entrée supprimée du planning');
  }
}

function updateCalendarBadge() {
  const badge = document.getElementById('badge-nav-calendar');
  if (!badge) return;

  const todayIso = getLocalIsoDate();
  const countToday = calendarItems.filter(i => i.date === todayIso).length;

  if (countToday > 0) {
    badge.textContent = countToday > 99 ? '99+' : countToday;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// =============================================================================
// 13. VUE ÉCLAIRAGE CONNECTÉ DU BAR (v1.9.0)
// =============================================================================

const DEFAULT_LIGHTS_URL = 'http://192.168.1.211:8080';
const DEFAULT_LIGHTS_HTTPS_FALLBACK = 'https://readings-yellow-owen-non.trycloudflare.com';

// Équipements répertoriés du bar (cache immédiat)
const DEFAULT_LIGHTS_DEVICES = [
  { id: 'win_L',  name: 'Window L (Vitrine Gauche)', kind: 'vintage' },
  { id: 'win_R',  name: 'Window R (Vitrine Droite)', kind: 'vintage' },
  { id: 'led_mz', name: 'LED Mezzanine',             kind: 'switch' },
  { id: 'lmp_mz', name: 'Lampe Mezzanine',           kind: 'switch' },
  { id: 'kit',    name: 'Cuisine',                   kind: 'switch' },
  { id: 'ext',    name: 'Extérieur (Terrasse)',      kind: 'switch' },
  { id: 'yee_1',  name: 'Salle (Milieu)',            kind: 'yeelight' },
  { id: 'yee_2',  name: 'Comptoir (Bar)',            kind: 'yeelight' },
  { id: 'yee_3',  name: 'Escalier',                  kind: 'yeelight' }
];

const LIGHTS_SECTIONS = [
  { title: 'Vitrines (Ampoules Vintage)', kind: 'vintage', icon: 'fa-regular fa-sun' },
  { title: 'Interrupteurs & Prises',     kind: 'switch',  icon: 'fa-solid fa-toggle-on' },
  { title: 'Yeelights (Ambiance Bar)',    kind: 'yeelight',icon: 'fa-solid fa-wand-magic-sparkles' }
];

let lightsDevices = [];
let lightsStatus = {};
let lightsPollingTimer = null;
let lightsIsInteracting = false;
let lightsConnectionState = 'checking'; // 'online' | 'offline' | 'checking'
let lightsRenderedSignature = '';

function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer = null;
  if (controller) {
    timer = setTimeout(() => controller.abort(), timeoutMs);
    options = { ...options, signal: controller.signal };
  }
  return fetch(url, options).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

document.addEventListener('pointerup', () => { lightsIsInteracting = false; });
document.addEventListener('pointercancel', () => { lightsIsInteracting = false; });

function getLightsServerUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.LIGHTS_URL);
    if (saved && saved.trim()) {
      const trimmed = saved.trim().replace(/\/+$/, '');
      // Si la page est en HTTPS (ex: https://www.boblyon.fr) et que l'URL locale HTTP est configurée,
      // les navigateurs bloquent la requête (Mixed Content). On bascule automatiquement sur le tunnel HTTPS.
      if (window.location.protocol === 'https:' && trimmed.startsWith('http://192.168.')) {
        return DEFAULT_LIGHTS_HTTPS_FALLBACK;
      }
      return trimmed;
    }
  } catch (e) {}

  // Par défaut : si la page actuelle est en HTTPS, utiliser le tunnel HTTPS pour éviter le blocage Mixed Content
  if (window.location.protocol === 'https:') {
    return DEFAULT_LIGHTS_HTTPS_FALLBACK;
  }
  return DEFAULT_LIGHTS_URL;
}

function listenToCloudLightsSettings() {
  if (!db) return;
  db.collection('settings').doc('lights').onSnapshot(doc => {
    if (doc && doc.exists) {
      const data = doc.data();
      if (data && data.url && data.url.trim()) {
        const cloudUrl = data.url.trim().replace(/\/+$/, '');
        const currentStored = localStorage.getItem(STORAGE_KEYS.LIGHTS_URL);
        if (!currentStored || currentStored.startsWith('http://192.168.') || currentStored !== cloudUrl) {
          localStorage.setItem(STORAGE_KEYS.LIGHTS_URL, cloudUrl);
          updateLightsEndpointLabel();
          if (currentActiveView === 'lights') {
            fetchLightsData();
          }
        }
      }
    }
  }, err => {
    console.warn('Erreur écoute cloud lights:', err);
  });
}

function saveLightsServerUrl() {
  const input = document.getElementById('settings-lights-url');
  if (!input) return;
  let val = input.value.trim().replace(/\/+$/, '');
  if (!val) {
    val = window.location.protocol === 'https:' ? DEFAULT_LIGHTS_HTTPS_FALLBACK : DEFAULT_LIGHTS_URL;
  }
  if (!val.startsWith('http://') && !val.startsWith('https://')) {
    val = 'http://' + val;
  }
  try {
    localStorage.setItem(STORAGE_KEYS.LIGHTS_URL, val);
  } catch (e) {}

  if (db) {
    db.collection('settings').doc('lights').set({ url: val, updatedAt: new Date().toISOString() }, { merge: true })
      .catch(err => console.warn('Erreur sync cloud lights URL:', err));
  }

  updateLightsEndpointLabel();
  showStaffToast(`⚙️ Contrôleur enregistré : ${val}`);
  closeSettingsModal();
  refreshLightsNow();
}

function resetLightsServerUrl() {
  try {
    localStorage.removeItem(STORAGE_KEYS.LIGHTS_URL);
  } catch (e) {}
  const input = document.getElementById('settings-lights-url');
  if (input) input.value = DEFAULT_LIGHTS_URL;
  updateLightsEndpointLabel();
  showStaffToast('🔄 Adresse réinitialisée sur 192.168.1.211:8080');
  refreshLightsNow();
}

// =============================================================================
// 17. INTELLIGENCE ARTIFICIELLE GOOGLE GEMINI VISION (LECTURE ÉTIQUETTES)
// =============================================================================

function getGeminiApiKey() {
  try {
    return (localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || '').trim();
  } catch (e) {
    return '';
  }
}

function listenToCloudAiSettings() {
  if (!db) return;
  db.collection('settings').doc('ai').onSnapshot(doc => {
    if (doc && doc.exists) {
      const data = doc.data();
      if (data && typeof data.geminiApiKey === 'string') {
        const cloudKey = data.geminiApiKey.trim();
        const currentStored = getGeminiApiKey();
        if (cloudKey && currentStored !== cloudKey) {
          try {
            localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, cloudKey);
          } catch (e) {}
          updateGeminiUiStatus();
          const geminiInput = document.getElementById('settings-gemini-key');
          if (geminiInput) geminiInput.value = cloudKey;
        }
      }
    }
  }, err => {
    console.warn('Erreur écoute cloud AI:', err);
  });
}

function saveGeminiApiKey() {
  const input = document.getElementById('settings-gemini-key');
  if (!input) return;
  const key = input.value.trim().replace(/["']/g, '');

  if (!key) {
    if (confirm("Supprimer la clé API Gemini et repasser sur le scanner local standard ?")) {
      try {
        localStorage.removeItem(STORAGE_KEYS.GEMINI_KEY);
      } catch (e) {}
      if (db) {
        db.collection('settings').doc('ai').set({ geminiApiKey: '', updatedAt: new Date().toISOString() }, { merge: true })
          .catch(err => console.warn(err));
      }
      updateGeminiUiStatus();
      showStaffToast("Scanner local restauré");
    }
    return;
  }

  if (key.length < 20) {
    alert("Format de clé suspect : la clé semble trop courte. Vérifiez que vous avez bien copié toute la clé depuis Google AI Studio.");
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, key);
  } catch (e) {}

  if (db) {
    db.collection('settings').doc('ai').set({ geminiApiKey: key, updatedAt: new Date().toISOString() }, { merge: true })
      .catch(err => console.warn('Erreur sync cloud Gemini key:', err));
  }

  updateGeminiUiStatus();
  showStaffToast("✨ Clé Gemini enregistrée et partagée avec l'équipe !");
}

async function testGeminiApiKey() {
  const input = document.getElementById('settings-gemini-key');
  const statusEl = document.getElementById('gemini-key-status');
  const key = input && input.value.trim() ? input.value.trim().replace(/["']/g, '') : getGeminiApiKey();

  if (!key) {
    alert("Veuillez d'abord coller votre clé API Gemini.");
    return;
  }

  if (statusEl) {
    statusEl.className = 'gemini-key-status';
    statusEl.style.display = 'block';
    statusEl.style.background = 'rgba(255, 209, 91, 0.1)';
    statusEl.style.color = 'var(--color-gold)';
    statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Test de connexion à Google Gemini en cours...';
  }

  const testModels = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'];
  let testSuccess = false;
  let lastErrorMsg = '';

  for (const model of testModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Reponds seulement 'OK'." }] }],
          generationConfig: { maxOutputTokens: 5 }
        })
      });

      if (resp.ok) {
        testSuccess = true;
        break;
      } else {
        const errText = await resp.text();
        lastErrorMsg = `HTTP ${resp.status}: ${errText}`;
      }
    } catch (e) {
      lastErrorMsg = e.message;
    }
  }

  if (testSuccess) {
    if (statusEl) {
      statusEl.style.background = 'rgba(16, 185, 129, 0.15)';
      statusEl.style.color = '#34d399';
      statusEl.style.border = '1px solid rgba(16, 185, 129, 0.3)';
      statusEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> <strong>Connexion réussie !</strong> La clé est valide et l\'IA Vision est prête.';
    }
    showStaffToast("✅ Clé Gemini valide et opérationnelle !");
  } else {
    console.error('Erreur test clé Gemini:', lastErrorMsg);
    if (statusEl) {
      statusEl.style.background = 'rgba(239, 68, 68, 0.15)';
      statusEl.style.color = '#f87171';
      statusEl.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      statusEl.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> <strong>Erreur de validation :</strong> ${lastErrorMsg}`;
    }
  }
}

function toggleGeminiKeyVisibility() {
  const input = document.getElementById('settings-gemini-key');
  const btn = document.getElementById('btn-toggle-gemini-key');
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
  } else {
    input.type = 'password';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
  }
}

function updateGeminiUiStatus() {
  const key = getGeminiApiKey();
  const badgeText = document.getElementById('ai-engine-badge-text');
  const badgeIcon = document.getElementById('ai-engine-badge-icon');
  const badge = document.getElementById('ai-engine-badge');

  if (badgeText) {
    if (key) {
      badgeText.textContent = "IA Gemini Vision active (99% de précision)";
      if (badgeIcon) badgeIcon.className = "fa-solid fa-wand-magic-sparkles text-gold";
      if (badge) {
        badge.style.borderColor = "var(--border-gold)";
        badge.style.color = "var(--color-gold)";
        badge.title = "IA Gemini Vision activée. Cliquer pour gérer la clé.";
      }
    } else {
      badgeText.textContent = "Activer l'IA Gemini (Gratuit) pour une lecture à 99%";
      if (badgeIcon) badgeIcon.className = "fa-solid fa-bolt text-gold";
      if (badge) {
        badge.style.borderColor = "rgba(255, 255, 255, 0.15)";
        badge.style.color = "var(--text-secondary)";
        badge.title = "Cliquer pour configurer la clé Gemini gratuite.";
      }
    }
  }
}

async function callGeminiVision(apiKey, imageDataUrl) {
  const base64Data = imageDataUrl.replace(/^data:image\/[a-zA-Z]+;base64,/, '');

  const prompt = `Tu es un expert HACCP en hygiène alimentaire et restauration pour un bar/restaurant.
Analyse cette photo d'étiquette, emballage ou carton alimentaire.
Extrais de façon chirurgicale et réponds STRICTEMENT avec un objet JSON valide (sans markdown) contenant :
- "date": la date de péremption au format "YYYY-MM-DD" (DLC ou DLUO/DDM). RÈGLE CRUCIALE : Ne confonds JAMAIS avec la date d'emballage, de fabrication ou de conditionnement (ex: "emb le", "fab le", "pck le", "lot le", "conditionné le") qui est antérieure à la DLC. Si aucune date de péremption n'est lisible, renvoie null.
- "type": "DLC" (si "à consommer jusqu'au", impératif sanitaire) ou "DLUO" (si "à consommer de préférence avant", DDM, qualité). Si incertain, mets "DLC".
- "lot": le numéro de lot fournisseur (généralement après "Lot", "L.", "N°", ou une série alphanumérique/code de traçabilité estampillé). Si introuvable, null.
- "productName": le nom ou désignation de la denrée alimentaire lisible sur l'étiquette (ex: "Jambon blanc supérieur", "Burrata", "Chorizo tranché"), ou null si non pertinent.`;

  // Modèles testés par ordre de rapidité / disponibilité
  const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            response_mime_type: "application/json"
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google Gemini HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textOutput) throw new Error("Réponse vide de Google Gemini");

      const cleanJson = textOutput.replace(/```json\s*|\s*```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (err) {
      lastError = err;
      console.warn(`Tentative Gemini modèle ${model} échouée :`, err);
    }
  }

  throw lastError || new Error("Impossible de joindre l'API Google Gemini");
}

function updateLightsEndpointLabel() {
  const label = document.getElementById('lights-endpoint-display');
  const directLink = document.getElementById('lights-direct-link');
  const url = getLightsServerUrl();
  try {
    const u = new URL(url);
    if (label) label.textContent = u.host || url;
  } catch (e) {
    if (label) label.textContent = url;
  }
  if (directLink) directLink.href = url;
}

function updateLightsConnectionBadge(state, message) {
  lightsConnectionState = state;
  const pill = document.getElementById('lights-status-pill');
  const label = document.getElementById('lights-status-label');
  const offlineBanner = document.getElementById('lights-offline-banner');

  if (pill) {
    pill.classList.remove('offline', 'checking');
    if (state === 'offline') pill.classList.add('offline');
    else if (state === 'checking') pill.classList.add('checking');
  }

  if (offlineBanner) {
    offlineBanner.classList.toggle('hidden', state !== 'offline');
  }

  if (label) {
    if (state === 'online') {
      label.textContent = message || 'En ligne (Raspberry Pi)';
    } else if (state === 'checking') {
      label.textContent = message || 'Connexion...';
    } else {
      label.textContent = message || 'Hors-ligne';
    }
  }
}

async function fetchLightsData() {
  if (lightsIsInteracting) return;
  const baseUrl = getLightsServerUrl();

  // 1. Récupération des devices si la liste n'est pas encore en mémoire
  if (!lightsDevices || lightsDevices.length === 0) {
    try {
      const resDevs = await fetchWithTimeout(`${baseUrl}/api/devices`, {}, 3000);
      if (resDevs.ok) {
        lightsDevices = await resDevs.json();
      }
    } catch (err) {
      if (!lightsDevices || lightsDevices.length === 0) {
        lightsDevices = DEFAULT_LIGHTS_DEVICES;
      }
    }
  }

  // 2. Récupération des statuts en direct
  try {
    const resStatus = await fetchWithTimeout(`${baseUrl}/api/status`, {}, 3000);
    if (resStatus.ok) {
      lightsStatus = await resStatus.json();
      updateLightsConnectionBadge('online', 'En ligne (Raspberry Pi)');
    } else {
      updateLightsConnectionBadge('offline', `Erreur HTTP ${resStatus.status}`);
    }
  } catch (err) {
    console.warn('Erreur connexion éclairage:', err);
    updateLightsConnectionBadge('offline', 'Injoignable');
  }

  renderLightsSections();
}

function startLightsPolling() {
  stopLightsPolling();
  updateLightsEndpointLabel();
  fetchLightsData();
  lightsPollingTimer = setInterval(() => {
    if (currentActiveView === 'lights') {
      fetchLightsData();
    }
  }, 3000);
}

function stopLightsPolling() {
  if (lightsPollingTimer) {
    clearInterval(lightsPollingTimer);
    lightsPollingTimer = null;
  }
}

function refreshLightsNow() {
  const icon = document.getElementById('lights-refresh-icon');
  if (icon) icon.classList.add('fa-spin');
  fetchLightsData().finally(() => {
    setTimeout(() => {
      if (icon) icon.classList.remove('fa-spin');
    }, 600);
  });
}

function rgbToHex(n) {
  if (typeof n !== 'number' || isNaN(n)) return '#ffffff';
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0');
}

function hexToInt(h) {
  return parseInt(h.replace('#', ''), 16);
}

function renderLightsSections() {
  const container = document.getElementById('lights-sections-container');
  if (!container) return;

  const devsToRender = (lightsDevices && lightsDevices.length > 0) ? lightsDevices : DEFAULT_LIGHTS_DEVICES;
  const signature = devsToRender.map(d => `${d.id}:${d.kind}:${d.name}`).join('|');

  // 1. Construction initiale du squelette DOM uniquement si la liste d'appareils a changé (zéro flash toutes les 3s)
  if (lightsRenderedSignature !== signature || !container.children.length) {
    let html = '';
    for (const sec of LIGHTS_SECTIONS) {
      const devs = devsToRender.filter(d => d.kind === sec.kind);
      if (!devs.length) continue;

      html += `
        <div class="lights-section">
          <div class="lights-section-title">
            <i class="${sec.icon}"></i> ${sec.title}
          </div>
          <div class="lights-grid">
      `;

      for (const d of devs) {
        html += `
          <div class="light-card is-off" id="card-light-${d.id}">
            <div class="light-card-top">
              <span class="light-card-name" title="${escapeHtml(d.name)}">${escapeHtml(d.name)}</span>
              <span class="light-badge-state off" id="badge-light-${d.id}">Éteint</span>
            </div>

            <button type="button" class="btn-light-power is-off" id="btn-power-${d.id}" onclick="actLight('${d.id}', 'toggle')">
              <i class="fa-regular fa-lightbulb" id="icon-power-${d.id}"></i>
              <span id="label-power-${d.id}">ALLUMER</span>
            </button>
        `;

        if (sec.kind === 'vintage' || sec.kind === 'yeelight') {
          html += `
            <div class="light-slider-row" id="slider-row-${d.id}">
              <i class="fa-solid fa-sun light-slider-icon"></i>
              <input type="range" min="1" max="100" value="50"
                id="bri-input-${d.id}"
                class="light-range-slider"
                onpointerdown="lightsIsInteracting=true"
                oninput="const el = document.getElementById('bri-val-${d.id}'); if (el) el.textContent = this.value + '%';"
                onchange="setLightBri('${d.id}', this.value)">
              <span class="light-slider-val" id="bri-val-${d.id}">50%</span>
            </div>
          `;
        }

        if (sec.kind === 'yeelight') {
          html += `
            <div class="light-color-row" id="color-row-${d.id}">
              <input type="color" value="#ffffff"
                id="color-input-${d.id}"
                class="light-color-input"
                title="Choisir une couleur"
                onfocus="lightsIsInteracting=true"
                onblur="lightsIsInteracting=false"
                onchange="setLightRgb('${d.id}', this.value)">
              <div class="light-color-presets">
                <button type="button" class="color-swatch-btn" style="background:#ffb74d;" title="Ambre chaleureux" aria-label="Ambre chaleureux" onclick="setLightRgb('${d.id}', '#ffb74d')"></button>
                <button type="button" class="color-swatch-btn" style="background:#fff3e0;" title="Blanc doux" aria-label="Blanc doux" onclick="setLightRgb('${d.id}', '#fff3e0')"></button>
                <button type="button" class="color-swatch-btn" style="background:#38bdf8;" title="Bleu nuit" aria-label="Bleu nuit" onclick="setLightRgb('${d.id}', '#38bdf8')"></button>
                <button type="button" class="color-swatch-btn" style="background:#f43f5e;" title="Rouge BOB" aria-label="Rouge BOB" onclick="setLightRgb('${d.id}', '#f43f5e')"></button>
                <button type="button" class="color-swatch-btn" style="background:#a855f7;" title="Violet tamisé" aria-label="Violet tamisé" onclick="setLightRgb('${d.id}', '#a855f7')"></button>
              </div>
            </div>
          `;
        }

        html += `
            <div class="light-offline-info hidden" id="offline-info-${d.id}">
              <span class="light-last-seen" id="last-seen-${d.id}">Jamais connecté</span>
              <button type="button" class="btn-light-retry" onclick="retryLightConnection('${d.id}')">
                <i class="fa-solid fa-arrows-rotate"></i> Réessayer
              </button>
            </div>
          </div>
        `;
      }

      html += `</div></div>`;
    }

    container.innerHTML = html;
    lightsRenderedSignature = signature;
  }

  // 2. Mise à jour chirurgicale des états existants (sans détruire les contrôles actifs)
  for (const d of devsToRender) {
    const s = lightsStatus[d.id] || {};
    const isOn = s.on === true;
    const isOffline = s.offline === true;

    const card = document.getElementById(`card-light-${d.id}`);
    if (card) {
      card.classList.toggle('is-on', isOn && !isOffline);
      card.classList.toggle('is-off', !isOn || isOffline);
      card.classList.toggle('is-offline', isOffline);
    }

    const badge = document.getElementById(`badge-light-${d.id}`);
    if (badge) {
      if (isOffline) {
        badge.className = 'light-badge-state offline';
        badge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Hors-ligne';
      } else if (isOn) {
        badge.className = 'light-badge-state on';
        badge.textContent = 'Allumé';
      } else {
        badge.className = 'light-badge-state off';
        badge.textContent = 'Éteint';
      }
    }

    const btn = document.getElementById(`btn-power-${d.id}`);
    const icon = document.getElementById(`icon-power-${d.id}`);
    const label = document.getElementById(`label-power-${d.id}`);
    if (btn) {
      btn.disabled = isOffline;
      btn.className = `btn-light-power ${isOffline ? '' : (isOn ? 'is-on' : 'is-off')}`;
    }
    if (icon) {
      icon.className = isOn ? 'fa-solid fa-power-off' : 'fa-regular fa-lightbulb';
    }
    if (label) {
      label.textContent = isOffline ? 'Injoignable' : (isOn ? 'ÉTEINDRE' : 'ALLUMER');
    }

    const sliderRow = document.getElementById(`slider-row-${d.id}`);
    if (sliderRow) {
      sliderRow.classList.toggle('hidden', isOffline);
      if (!isOffline) {
        const bri = typeof s.bri === 'number' ? s.bri : 50;
        const sliderInput = document.getElementById(`bri-input-${d.id}`);
        const briVal = document.getElementById(`bri-val-${d.id}`);
        if (sliderInput && document.activeElement !== sliderInput) sliderInput.value = bri;
        if (briVal) briVal.textContent = bri + '%';
      }
    }

    const colorRow = document.getElementById(`color-row-${d.id}`);
    if (colorRow) {
      colorRow.classList.toggle('hidden', isOffline);
      if (!isOffline) {
        const hex = rgbToHex(s.rgb || 0xffffff);
        const colorInput = document.getElementById(`color-input-${d.id}`);
        if (colorInput && document.activeElement !== colorInput) colorInput.value = hex;
      }
    }

    const offlineInfo = document.getElementById(`offline-info-${d.id}`);
    const lastSeenEl = document.getElementById(`last-seen-${d.id}`);
    if (offlineInfo) {
      offlineInfo.classList.toggle('hidden', !isOffline);
      if (isOffline && lastSeenEl) {
        lastSeenEl.textContent = (s.age_s !== null && s.age_s !== undefined)
          ? `Vu il y a ${Math.floor(s.age_s / 60) > 0 ? Math.floor(s.age_s / 60) + ' min' : s.age_s + ' s'}`
          : 'Jamais connecté';
      }
    }
  }
}

async function actLight(id, action, qs = '') {
  const baseUrl = getLightsServerUrl();
  try {
    fetch(`${baseUrl}/api/dev/${id}/${action}${qs ? '?' + qs : ''}`, { mode: 'no-cors' }).catch(() => {});
    if (lightsStatus[id]) {
      if (action === 'toggle') lightsStatus[id].on = !lightsStatus[id].on;
      else if (action === 'on') lightsStatus[id].on = true;
      else if (action === 'off') lightsStatus[id].on = false;
      renderLightsSections();
    }
    setTimeout(fetchLightsData, 350);
  } catch (err) {
    console.warn(`Erreur action ${action} sur ${id}:`, err);
    showStaffToast('⚠️ Erreur de communication');
  }
}

function setLightBri(id, val) {
  lightsIsInteracting = false;
  if (lightsStatus[id]) lightsStatus[id].bri = +val;
  actLight(id, 'bri', 'v=' + val);
}

function setLightRgb(id, hex) {
  const intVal = hexToInt(hex);
  if (lightsStatus[id]) lightsStatus[id].rgb = intVal;
  actLight(id, 'rgb', 'v=' + intVal);
}

async function retryLightConnection(id) {
  const baseUrl = getLightsServerUrl();
  showStaffToast(`↻ Tentative de reconnexion...`);
  try {
    fetch(`${baseUrl}/api/dev/${id}/retry`, { mode: 'no-cors' }).catch(() => {});
    setTimeout(fetchLightsData, 1500);
    setTimeout(fetchLightsData, 4000);
  } catch (e) {
    console.error(e);
  }
}

async function confirmBarOpenLights() {
  if (!confirm("Allumer l'éclairage d'ouverture du bar (salle, comptoir, mezzanine et vitrines en ligne) ?")) return;
  const baseUrl = getLightsServerUrl();
  const devs = (lightsDevices && lightsDevices.length > 0) ? lightsDevices : DEFAULT_LIGHTS_DEVICES;

  showStaffToast("☀️ Allumage de l'ambiance d'ouverture...");
  for (const d of devs) {
    if (d.id === 'ext') continue; // Ne pas allumer la terrasse par défaut en journée
    const s = lightsStatus[d.id] || {};
    if (s.offline) continue;
    fetch(`${baseUrl}/api/dev/${d.id}/on`, { mode: 'no-cors' }).catch(() => {});
    if (lightsStatus[d.id]) lightsStatus[d.id].on = true;
  }
  renderLightsSections();
  setTimeout(fetchLightsData, 800);
}

async function confirmAllLightsOff() {
  if (!confirm('Éteindre toutes les lumières du bar (fermeture) ?')) return;
  const baseUrl = getLightsServerUrl();
  const devs = (lightsDevices && lightsDevices.length > 0) ? lightsDevices : DEFAULT_LIGHTS_DEVICES;

  showStaffToast('🌙 Extinction de toutes les lampes...');
  for (const d of devs) {
    const s = lightsStatus[d.id] || {};
    if (s.offline) continue;
    fetch(`${baseUrl}/api/dev/${d.id}/off`, { mode: 'no-cors' }).catch(() => {});
    if (lightsStatus[d.id]) lightsStatus[d.id].on = false;
  }
  renderLightsSections();
  setTimeout(fetchLightsData, 800);
}

function copyWifiPassword() {
  const pwd = 'BOBblondeoubrune';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(pwd).then(() => {
      showStaffToast('🔑 Mot de passe Wi-Fi copié !');
    }).catch(() => {
      showStaffToast(`Wi-Fi : ${pwd}`);
    });
  } else {
    showStaffToast(`Wi-Fi : ${pwd}`);
  }
}

// =============================================================================
// 16. CHECKLIST D'OUVERTURE ET FERMETURE DU BAR (v2.0.0)
// =============================================================================

function switchChecklistType(type) {
  currentChecklistType = (type === 'close') ? 'close' : 'open';
  renderChecklistView();
  if (navigator.vibrate) {
    try { navigator.vibrate(15); } catch (e) {}
  }
}

function renderChecklistView() {
  const container = document.getElementById('checklist-items-list');
  if (!container) return;

  const btnOpen = document.getElementById('btn-checklist-type-open');
  const btnClose = document.getElementById('btn-checklist-type-close');
  const subOpen = document.getElementById('sub-open-progress');
  const subClose = document.getElementById('sub-close-progress');
  const activeHeading = document.getElementById('checklist-active-heading');
  const activePercentage = document.getElementById('checklist-active-percentage');
  const progressBadge = document.getElementById('checklist-status-badge');
  const progressFill = document.getElementById('checklist-progress-fill');

  // Filtrer les éléments par type
  const openItems = checklistItems.filter(i => i.type === 'open').sort((a, b) => (a.order || 0) - (b.order || 0));
  const closeItems = checklistItems.filter(i => i.type === 'close').sort((a, b) => (a.order || 0) - (b.order || 0));

  const openDone = openItems.filter(i => i.checked).length;
  const openTotal = openItems.length;
  const closeDone = closeItems.filter(i => i.checked).length;
  const closeTotal = closeItems.length;

  if (subOpen) subOpen.textContent = `${openDone}/${openTotal}`;
  if (subClose) subClose.textContent = `${closeDone}/${closeTotal}`;

  if (btnOpen) {
    if (currentChecklistType === 'open') btnOpen.classList.add('active');
    else btnOpen.classList.remove('active');
  }
  if (btnClose) {
    if (currentChecklistType === 'close') btnClose.classList.add('active');
    else btnClose.classList.remove('active');
  }

  const currentItems = (currentChecklistType === 'open') ? openItems : closeItems;
  const currentDone = (currentChecklistType === 'open') ? openDone : closeDone;
  const currentTotal = (currentChecklistType === 'open') ? openTotal : closeTotal;
  const pct = currentTotal > 0 ? Math.round((currentDone / currentTotal) * 100) : 0;

  if (activeHeading) {
    activeHeading.textContent = (currentChecklistType === 'open') ? "☀️ Ouverture" : "🌙 Fermeture";
  }
  if (activePercentage) {
    activePercentage.textContent = `${pct}% réalisé`;
  }
  if (progressBadge) {
    progressBadge.textContent = `${currentDone} / ${currentTotal} fait${currentDone > 1 ? 's' : ''}`;
    if (currentTotal > 0 && currentDone === currentTotal) {
      progressBadge.classList.add('all-done');
    } else {
      progressBadge.classList.remove('all-done');
    }
  }
  if (progressFill) {
    progressFill.style.width = `${pct}%`;
  }

  if (currentItems.length === 0) {
    container.innerHTML = `
      <div class="checklist-empty-state">
        <i class="fa-solid fa-clipboard-list"></i>
        <p>Aucune tâche configurée pour cette liste.</p>
        <button type="button" class="btn-checklist-edit" onclick="openChecklistEditModal()">
          <i class="fa-solid fa-plus"></i> Ajouter des tâches
        </button>
      </div>
    `;
    return;
  }

  let html = '';
  currentItems.forEach((item) => {
    const isChecked = !!item.checked;
    let timeMeta = '';
    if (isChecked && item.checkedAt) {
      try {
        const d = new Date(item.checkedAt);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        timeMeta = `Fait à ${hh}h${mm}`;
      } catch (e) {}
    }

    // Lien rapide contextuel vers l'onglet métier concerné
    const lowerText = (item.text || '').toLowerCase();
    let jumpBtnHtml = '';
    if (!isChecked) {
      if (lowerText.includes('lumi')) {
        jumpBtnHtml = `<button type="button" class="btn-checklist-jump" onclick="event.stopPropagation(); switchStaffView('lights')" title="Ouvrir l'onglet Lumières"><i class="fa-solid fa-lightbulb"></i> Ouvrir</button>`;
      } else if (lowerText.includes('température') || lowerText.includes('frigo')) {
        jumpBtnHtml = `<button type="button" class="btn-checklist-jump" onclick="event.stopPropagation(); switchStaffView('temperature')" title="Ouvrir les Températures"><i class="fa-solid fa-temperature-half"></i> Ouvrir</button>`;
      } else if (lowerText.includes('dlc')) {
        jumpBtnHtml = `<button type="button" class="btn-checklist-jump" onclick="event.stopPropagation(); switchStaffView('dlc')" title="Ouvrir les DLC"><i class="fa-solid fa-layer-group"></i> Ouvrir</button>`;
      }
    }

    html += `
      <div class="checklist-item-card ${isChecked ? 'is-checked' : ''}" onclick="toggleChecklistItem('${item.id}')">
        <button type="button" class="checklist-checkbox-btn" aria-label="Cocher tâche">
          <i class="fa-solid fa-check"></i>
        </button>
        <div class="checklist-item-text-wrap">
          <span class="checklist-item-text">${escapeHtml(item.text)}</span>
          ${timeMeta ? `<span class="checklist-item-meta"><i class="fa-regular fa-clock"></i> ${timeMeta}</span>` : ''}
        </div>
        ${jumpBtnHtml || `<span class="checklist-item-tag">${isChecked ? 'Fait' : 'À faire'}</span>`}
      </div>
    `;
  });

  container.innerHTML = html;
}

function toggleChecklistItem(itemId) {
  const item = checklistItems.find(i => i.id === itemId);
  if (!item) return;

  const wasChecked = !!item.checked;
  const previousCheckedAt = item.checkedAt || null;

  item.checked = !wasChecked;
  item.checkedAt = item.checked ? new Date().toISOString() : null;

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn('Erreur stockage local checklist:', e);
  }

  renderChecklistView();
  updateChecklistBadge();

  if (db) {
    db.collection('checklist_items').doc(itemId).set(item, { merge: true })
      .catch(err => console.warn('Erreur update checklist cloud:', err));
  }

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }

  // Anti faux-clic : si l'utilisateur vient de décocher par erreur, proposer "Annuler" 5s
  if (wasChecked) {
    showStaffToast('Tâche décochée', {
      actionLabel: 'Annuler',
      duration: 5000,
      onAction: () => {
        item.checked = true;
        item.checkedAt = previousCheckedAt || new Date().toISOString();
        try {
          localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
        } catch (e) {}
        if (db) {
          db.collection('checklist_items').doc(itemId).set(item, { merge: true }).catch(() => {});
        }
        renderChecklistView();
        updateChecklistBadge();
      }
    });
    return;
  }

  // Toast d'encouragement si 100% terminé
  const currentItems = checklistItems.filter(i => i.type === item.type);
  const doneCount = currentItems.filter(i => i.checked).length;
  if (currentItems.length > 0 && doneCount === currentItems.length) {
    const name = item.type === 'open' ? "Ouverture" : "Fermeture";
    showStaffToast(`🎉 Checklist ${name} complétée à 100% !`);
  }
}

function resetCurrentChecklist() {
  const name = currentChecklistType === 'open' ? "d'ouverture" : "de fermeture";
  if (!confirm(`Remettre à zéro la checklist ${name} ?\nToutes les cases de cette liste seront décochées pour commencer le prochain service.`)) {
    return;
  }

  const itemsToReset = checklistItems.filter(i => i.type === currentChecklistType);
  itemsToReset.forEach(item => {
    item.checked = false;
    item.checkedAt = null;
    if (db) {
      db.collection('checklist_items').doc(item.id).set(item, { merge: true }).catch(err => console.warn(err));
    }
  });

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn(e);
  }

  renderChecklistView();
  updateChecklistBadge();

  if (navigator.vibrate) {
    try { navigator.vibrate(25); } catch (e) {}
  }

  showStaffToast(`🔄 Checklist ${name} réinitialisée pour le service !`);
}

function openChecklistEditModal(type = currentChecklistType) {
  currentChecklistType = (type === 'close') ? 'close' : 'open';
  const modal = document.getElementById('checklist-edit-modal');
  const title = document.getElementById('checklist-edit-title');
  const subtitle = document.getElementById('checklist-edit-subtitle');

  if (title) {
    title.innerHTML = (currentChecklistType === 'open') ?
      '<i class="fa-solid fa-sun text-gold"></i> Modifier la Checklist Ouverture' :
      '<i class="fa-solid fa-moon text-blue"></i> Modifier la Checklist Fermeture';
  }
  if (subtitle) {
    subtitle.textContent = (currentChecklistType === 'open') ?
      "Tâches à réaliser pour l'ouverture du bar" :
      "Tâches à réaliser pour la fermeture du bar";
  }

  renderChecklistEditModalList();

  if (modal) modal.classList.remove('hidden');

  const input = document.getElementById('input-checklist-new-item');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 150);
  }
}

function closeChecklistEditModal() {
  const modal = document.getElementById('checklist-edit-modal');
  if (modal) modal.classList.add('hidden');
  renderChecklistView();
  updateChecklistBadge();
}

function renderChecklistEditModalList() {
  const container = document.getElementById('checklist-edit-items-list');
  if (!container) return;

  const items = checklistItems.filter(i => i.type === currentChecklistType).sort((a, b) => (a.order || 0) - (b.order || 0));

  if (items.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);font-size:0.85rem;padding:16px 0;">Aucune tâche configurée. Ajoutez-en une ci-dessus !</p>';
    return;
  }

  let html = '';
  items.forEach((item, index) => {
    html += `
      <div class="checklist-edit-row">
        <span class="checklist-edit-row-num">${index + 1}</span>
        <input type="text" class="checklist-edit-row-input" value="${escapeHtml(item.text)}"
          placeholder="Libellé de la tâche"
          onchange="saveChecklistItemText('${item.id}', this.value)"
          onkeydown="if(event.key==='Enter'){this.blur();}">
        <div class="checklist-edit-row-actions">
          <button type="button" class="btn-edit-action" onclick="moveChecklistItem('${item.id}', -1)" title="Monter" ${index === 0 ? 'disabled style="opacity:0.3;pointer-events:none;"' : ''}>
            <i class="fa-solid fa-arrow-up"></i>
          </button>
          <button type="button" class="btn-edit-action" onclick="moveChecklistItem('${item.id}', 1)" title="Descendre" ${index === items.length - 1 ? 'disabled style="opacity:0.3;pointer-events:none;"' : ''}>
            <i class="fa-solid fa-arrow-down"></i>
          </button>
          <button type="button" class="btn-edit-action btn-delete" onclick="deleteChecklistItem('${item.id}')" title="Supprimer cette tâche">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function handleChecklistAddItem(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('input-checklist-new-item');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const currentItems = checklistItems.filter(i => i.type === currentChecklistType);
  const maxOrder = currentItems.reduce((max, i) => Math.max(max, i.order || 0), 0);

  const newItem = {
    id: 'chk_' + currentChecklistType + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    type: currentChecklistType,
    text: text,
    checked: false,
    order: maxOrder + 1,
    checkedAt: null,
    updatedAt: new Date().toISOString()
  };

  checklistItems.push(newItem);

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (err) {
    console.warn(err);
  }

  if (db) {
    db.collection('checklist_items').doc(newItem.id).set(newItem)
      .catch(err => console.warn('Erreur ajout checklist cloud:', err));
  }

  input.value = '';
  input.focus();
  renderChecklistEditModalList();
  renderChecklistView();
  updateChecklistBadge();

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }

  showStaffToast(`✅ Tâche ajoutée à la liste !`);
}

function saveChecklistItemText(itemId, newText) {
  const item = checklistItems.find(i => i.id === itemId);
  if (!item) return;

  const cleanText = (newText || '').trim();
  if (!cleanText) {
    renderChecklistEditModalList();
    return;
  }

  item.text = cleanText;
  item.updatedAt = new Date().toISOString();

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn(e);
  }

  if (db) {
    db.collection('checklist_items').doc(itemId).set(item, { merge: true })
      .catch(err => console.warn('Erreur update checklist cloud:', err));
  }

  renderChecklistView();
  showStaffToast(`✏️ Tâche mise à jour`);
}

function moveChecklistItem(itemId, direction) {
  const currentItems = checklistItems.filter(i => i.type === currentChecklistType).sort((a, b) => (a.order || 0) - (b.order || 0));
  const idx = currentItems.findIndex(i => i.id === itemId);
  if (idx < 0) return;

  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= currentItems.length) return;

  const currentItem = currentItems[idx];
  const targetItem = currentItems[targetIdx];

  const tempOrder = currentItem.order;
  currentItem.order = targetItem.order;
  targetItem.order = tempOrder;

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn(e);
  }

  if (db) {
    db.collection('checklist_items').doc(currentItem.id).set(currentItem, { merge: true }).catch(err => console.warn(err));
    db.collection('checklist_items').doc(targetItem.id).set(targetItem, { merge: true }).catch(err => console.warn(err));
  }

  renderChecklistEditModalList();
  renderChecklistView();

  if (navigator.vibrate) {
    try { navigator.vibrate(15); } catch (e) {}
  }
}

function deleteChecklistItem(itemId) {
  const item = checklistItems.find(i => i.id === itemId);
  if (!item) return;

  if (!confirm(`Supprimer définitivement la tâche :\n"${item.text}" ?`)) {
    return;
  }

  checklistItems = checklistItems.filter(i => i.id !== itemId);

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn(e);
  }

  if (db) {
    db.collection('checklist_items').doc(itemId).delete()
      .catch(err => console.warn('Erreur delete checklist cloud:', err));
  }

  renderChecklistEditModalList();
  renderChecklistView();
  updateChecklistBadge();

  if (navigator.vibrate) {
    try { navigator.vibrate(20); } catch (e) {}
  }

  showStaffToast(`🗑️ Tâche supprimée`);
}

function restoreDefaultChecklistForCurrentType() {
  const name = currentChecklistType === 'open' ? "d'ouverture" : "de fermeture";
  if (!confirm(`Rétablir toutes les tâches d'origine de la checklist ${name} ?\nLes modifications apportées à cette liste seront remplacées.`)) {
    return;
  }

  const defaults = DEFAULT_CHECKLIST_ITEMS.filter(i => i.type === currentChecklistType);
  const oldItems = checklistItems.filter(i => i.type === currentChecklistType);
  if (db) {
    oldItems.forEach(old => {
      db.collection('checklist_items').doc(old.id).delete().catch(err => console.warn(err));
    });
  }

  checklistItems = checklistItems.filter(i => i.type !== currentChecklistType);
  defaults.forEach(d => {
    const fresh = JSON.parse(JSON.stringify(d));
    checklistItems.push(fresh);
    if (db) {
      db.collection('checklist_items').doc(fresh.id).set(fresh).catch(err => console.warn(err));
    }
  });

  try {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
  } catch (e) {
    console.warn(e);
  }

  renderChecklistEditModalList();
  renderChecklistView();
  updateChecklistBadge();

  showStaffToast(`🔄 Tâches ${name} rétablies par défaut !`);
}

function updateChecklistBadge() {
  const badge = document.getElementById('badge-nav-checklist');
  if (!badge) return;

  const currentItems = checklistItems.filter(i => i.type === currentChecklistType);
  const remaining = currentItems.filter(i => !i.checked).length;

  if (remaining > 0) {
    badge.textContent = remaining;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function listenToCloudChecklist() {
  if (!db) return;
  db.collection('checklist_items').onSnapshot(snapshot => {
    if (!snapshot.empty) {
      const items = [];
      snapshot.forEach(doc => items.push(doc.data()));
      items.sort((a, b) => (a.order || 0) - (b.order || 0));
      checklistItems = items;
      try {
        localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklistItems));
      } catch (e) {}
      renderChecklistView();
      updateChecklistBadge();
      const modal = document.getElementById('checklist-edit-modal');
      if (modal && !modal.classList.contains('hidden')) {
        renderChecklistEditModalList();
      }
    } else {
      // Si la collection cloud est vide (premier lancement), seed avec les tâches par défaut
      if (checklistItems && checklistItems.length > 0) {
        checklistItems.forEach(item => {
          db.collection('checklist_items').doc(item.id).set(item).catch(err => console.warn(err));
        });
      }
    }
  }, err => console.warn('Erreur écoute checklist Cloud:', err));
}



