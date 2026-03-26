// Materialrechner Pro - Complete App
// State Management
let state = {
  activeModule: 'paint',
  roomPreset: 'custom',
  paint: { length: '', width: '', height: '2.5', windows: 0, doors: 0, coats: 2, paintType: 'wand', includeCeiling: false },
  wallpaper: { length: '', width: '', height: '2.5', windows: 0, doors: 0, rollType: 'euro', rapportType: 'none', rapport: 0 },
  tile: { length: '', width: '', tilePreset: '60x60', groutWidth: 3, pattern: 'straight', customWaste: '' },
  floor: { length: '', width: '', floorType: 'laminat', pattern: 'straight', customWaste: 5 },
  shoppingCart: [],
  savedProjects: JSON.parse(localStorage.getItem('materialrechner-projects') || '[]'),
};

// Room Presets
const roomPresets = {
  custom: { name: 'Benutzerdefiniert', length: '', width: '', height: '2.5', windows: 0, doors: 0 },
  badezimmer: { name: 'Badezimmer', length: '2.5', width: '3.0', height: '2.5', windows: 1, doors: 1 },
  schlafzimmer: { name: 'Schlafzimmer', length: '4.0', width: '4.5', height: '2.5', windows: 2, doors: 1 },
  wohnzimmer: { name: 'Wohnzimmer', length: '5.0', width: '6.0', height: '2.5', windows: 3, doors: 1 },
  kueche: { name: 'Küche', length: '3.0', width: '4.0', height: '2.5', windows: 1, doors: 1 },
  flur: { name: 'Flur', length: '1.5', width: '5.0', height: '2.5', windows: 0, doors: 3 },
};

// URL State Sync
function loadFromURL() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('module')) state.activeModule = params.get('module');
  if (params.get('preset')) state.roomPreset = params.get('preset');
  const preset = roomPresets[state.roomPreset];
  if (preset && preset !== 'custom') {
    ['length', 'width', 'height', 'windows', 'doors'].forEach(key => {
      if (preset[key]) {
        state.paint[key] = preset[key];
        state.wallpaper[key] = preset[key];
        state.floor[key] = preset[key];
      }
    });
  }
}

function saveToURL() {
  const params = new URLSearchParams();
  params.set('module', state.activeModule);
  params.set('preset', state.roomPreset);
  window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
}

// Calculation Helpers
function round2(num) { return Math.round(num * 100) / 100; }
function ceil(num) { return Math.ceil(num); }

// Paint Calculator
function calculatePaint() {
  const { length, width, height, windows, doors, coats, paintType, includeCeiling } = state.paint;
  const L = parseFloat(length) || 0, W = parseFloat(width) || 0, H = parseFloat(height) || 2.5;
  const totalArea = 2 * (L + W) * H;
  const deductions = windows * 1.2 + doors * 1.89;
  const netArea = Math.max(0, totalArea - deductions);
  const ceilingArea = includeCeiling ? L * W : 0;
  const coverage = paintType === 'latex' ? 6 : paintType === 'decke' ? 7 : 7;
  const totalPaintArea = netArea + ceilingArea;
  const liters = (totalPaintArea * coats) / coverage;
  
  // Container optimization
  const containers = [12.5, 10, 5, 2.5, 1];
  let remaining = liters;
  const combination = [];
  for (const size of containers) {
    if (remaining >= size * 0.9) {
      const count = Math.ceil(remaining / size);
      if (count > 0) { combination.push({ size, count }); remaining = 0; }
    }
  }
  
  return {
    totalArea: round2(totalArea),
    deductions: round2(deductions),
    netArea: round2(netArea),
    ceilingArea: round2(ceilingArea),
    totalPaintArea: round2(totalPaintArea),
    liters: round2(liters),
    containers: combination,
    coats,
  };
}

// Wallpaper Calculator
function calculateWallpaper() {
  const { length, width, height, windows, doors, rollType, rapportType, rapport } = state.wallpaper;
  const L = parseFloat(length) || 0, W = parseFloat(width) || 0, H = parseFloat(height) || 2.5;
  const perimeter = 2 * (L + W);
  const rollWidth = rollType === 'breit' ? 1.06 : 0.53;
  const rollLength = 10.05;
  const rapportM = (parseFloat(rapport) || 0) / 100;
  const strips = ceil(perimeter / rollWidth);
  const stripLength = H + rapportM;
  const stripsPerRoll = Math.floor(rollLength / stripLength);
  const rolls = ceil(strips / Math.max(1, stripsPerRoll));
  const wastePercent = rapportType === 'none' ? 10 : rapportType === 'straight' ? 15 : 20;
  
  return {
    perimeter: round2(perimeter),
    strips,
    stripsPerRoll: Math.max(1, stripsPerRoll),
    rolls,
    rollsReserve: rolls + 1,
    wastePercent,
    pastePacks: ceil((rolls + 1) / 7),
  };
}

// Tile Calculator
function calculateTile() {
  const { length, width, tilePreset, groutWidth, pattern, customWaste } = state.tile;
  const L = parseFloat(length) || 0, W = parseFloat(width) || 0;
  const area = L * W;
  const sizes = { '30x30': [30, 30], '33x33': [33, 33], '45x45': [45, 45], '60x60': [60, 60], '60x30': [60, 30], '120x60': [120, 60] };
  const [tw, th] = sizes[tilePreset] || [60, 60];
  const tileSizeM2 = (tw / 100) * (th / 100);
  const tilesPerM2 = 10000 / ((tw + parseFloat(groutWidth)) * (th + parseFloat(groutWidth)));
  const wasteMap = { straight: 0, half: 5, diagonal: 12, third: 7 };
  const wastePercent = customWaste ? parseFloat(customWaste) : wasteMap[pattern] || 0;
  const tilesNeeded = ceil(area * tilesPerM2);
  const tilesWithWaste = ceil(tilesNeeded * (1 + wastePercent / 100));
  const groutKg = area * 0.5 * (parseFloat(groutWidth) / 3);
  const adhesiveKg = area * 4;
  
  return {
    area: round2(area),
    tileSize: `${tw}×${th} cm`,
    tilesPerM2: round2(tilesPerM2),
    tilesNeeded,
    tilesWithWaste,
    wastePercent,
    groutKg: round2(groutKg),
    adhesiveKg: round2(adhesiveKg),
  };
}

// Floor Calculator
function calculateFloor() {
  const { length, width, floorType, pattern, customWaste } = state.floor;
  const L = parseFloat(length) || 0, W = parseFloat(width) || 0;
  const area = L * W;
  const perimeters = 2 * (L + W);
  const panelSizes = {
    laminat: { l: 1380, w: 193, perPack: 8 },
    vinyl: { l: 1220, w: 180, perPack: 10 },
    parkett: { l: 2200, w: 180, perPack: 6 },
  };
  const panel = panelSizes[floorType] || panelSizes.laminat;
  const panelArea = (panel.l / 1000) * (panel.w / 1000);
  const wasteMap = { straight: 5, half: 7, third: 10, diagonal: 15 };
  const wastePercent = customWaste || wasteMap[pattern] || 5;
  const panelsNeeded = ceil((area * (1 + wastePercent / 100)) / panelArea);
  const packsNeeded = ceil(panelsNeeded / panel.perPack);
  const underlayment = round2(area * 1.05);
  const skirtingLength = perimeters - 0.9 * 3;
  const skirtingPieces = ceil(skirtingLength / 2.4);
  
  return {
    area: round2(area),
    perimeter: round2(perimeters),
    panelsNeeded,
    packsNeeded,
    panelsPerPack: panel.perPack,
    wastePercent,
    underlayment,
    skirtingPieces,
    skirtingLength: round2(skirtingLength),
  };
}

// Shopping Cart
function addToCart(item) {
  const existing = state.shoppingCart.find(i => i.name === item.name);
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    state.shoppingCart.push(item);
  }
  render();
}

function removeFromCart(index) {
  state.shoppingCart.splice(index, 1);
  render();
}

function clearCart() {
  state.shoppingCart = [];
  render();
}

function saveProject() {
  const name = prompt('Projektname:');
  if (!name) return;
  const project = {
    id: Date.now().toString(),
    name,
    module: state.activeModule,
    preset: state.roomPreset,
    data: state[state.activeModule],
    result: state.activeModule === 'paint' ? calculatePaint() : state.activeModule === 'wallpaper' ? calculateWallpaper() : state.activeModule === 'tile' ? calculateTile() : calculateFloor(),
    savedAt: new Date().toLocaleDateString('de-DE'),
  };
  state.savedProjects = [project, ...state.savedProjects];
  localStorage.setItem('materialrechner-projects', JSON.stringify(state.savedProjects));
  alert('✅ Projekt gespeichert!');
}

function loadProject(id) {
  const project = state.savedProjects.find(p => p.id === id);
  if (!project) return;
  state.activeModule = project.module;
  state.roomPreset = project.preset || 'custom';
  state[project.module] = { ...state[project.module], ...project.data };
  render();
}

function deleteProject(id) {
  if (!confirm('Wirklich löschen?')) return;
  state.savedProjects = state.savedProjects.filter(p => p.id !== id);
  localStorage.setItem('materialrechner-projects', JSON.stringify(state.savedProjects));
  render();
}

// Render Functions
function render() {
  saveToURL();
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderHeader()}
    <main class="max-w-6xl mx-auto px-4 py-8">
      ${renderRoomPresets()}
      ${renderModuleTabs()}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        ${renderInputs()}
        ${renderResults()}
      </div>
      ${renderShoppingCart()}
      ${renderSavedProjects()}
    </main>
    ${renderFooter()}
    ${renderMobileResult()}
  `;
}

function renderHeader() {
  return `
    <header class="bg-gradient-to-r from-primary to-gray-800 text-white shadow-lg">
      <div class="max-w-6xl mx-auto px-4 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-12 h-12 bg-accent/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <svg class="w-7 h-7 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 36v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
            </div>
            <div>
              <h1 class="text-2xl font-display font-bold">Materialrechner PRO</h1>
              <p class="text-sm text-gray-300">Für Heimwerker & Renovierer</p>
            </div>
          </div>
          <div class="flex space-x-2">
            <button onclick="toggleSavedModal()" class="touch-target px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors flex items-center space-x-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
              <span class="hidden sm:inline">Projekte</span>
              ${state.savedProjects.length > 0 ? `<span class="w-5 h-5 bg-accent text-white rounded-full text-xs font-bold flex items-center justify-center">${state.savedProjects.length}</span>` : ''}
            </button>
            <button onclick="toggleCart()" class="touch-target px-4 py-2 bg-accent hover:bg-orange-700 rounded-lg transition-colors flex items-center space-x-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              <span class="hidden sm:inline">Einkaufsliste</span>
              ${state.shoppingCart.length > 0 ? `<span class="w-5 h-5 bg-white text-accent rounded-full text-xs font-bold flex items-center justify-center">${state.shoppingCart.length}</span>` : ''}
            </button>
          </div>
        </div>
      </div>
    </header>
  `;
}

function renderRoomPresets() {
  return `
    <div class="mb-6">
      <label class="block text-sm font-medium text-gray-700 mb-2">Raum-Preset (optional)</label>
      <div class="flex flex-wrap gap-2">
        ${Object.entries(roomPresets).map(([key, preset]) => `
          <button onclick="setRoomPreset('${key}')" class="touch-target px-4 py-2 rounded-lg font-medium transition-colors ${state.roomPreset === key ? 'bg-accent text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}">
            ${preset.name}
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderModuleTabs() {
  const modules = [
    { id: 'paint', name: 'Farbe', icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01' },
    { id: 'wallpaper', name: 'Tapete', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'tile', name: 'Fliesen', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { id: 'floor', name: 'Boden', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z' },
  ];
  return `
    <nav class="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
      <div class="grid grid-cols-4 gap-2">
        ${modules.map(m => `
          <button onclick="setModule('${m.id}')" class="touch-target flex flex-col items-center justify-center p-4 rounded-lg transition-colors ${state.activeModule === m.id ? 'bg-accent text-white' : 'hover:bg-gray-100 text-gray-700'}">
            <svg class="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${m.icon}"></path></svg>
            <span class="font-medium text-sm">${m.name}</span>
          </button>
        `).join('')}
      </div>
    </nav>
  `;
}

function setModule(id) {
  state.activeModule = id;
  render();
}

function setRoomPreset(key) {
  state.roomPreset = key;
  const preset = roomPresets[key];
  if (preset && key !== 'custom') {
    ['paint', 'wallpaper', 'floor'].forEach(module => {
      state[module].length = preset.length;
      state[module].width = preset.width;
      state[module].height = preset.height;
      state[module].windows = preset.windows;
      state[module].doors = preset.doors;
    });
  }
  render();
}

function renderInputs() {
  if (state.activeModule === 'paint') return renderPaintInputs();
  if (state.activeModule === 'wallpaper') return renderWallpaperInputs();
  if (state.activeModule === 'tile') return renderTileInputs();
  if (state.activeModule === 'floor') return renderFloorInputs();
}

function renderPaintInputs() {
  const { length, width, height, windows, doors, coats, paintType, includeCeiling } = state.paint;
  return `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 print-card">
      <h3 class="text-lg font-display font-bold text-gray-900 mb-6 flex items-center">
        <svg class="w-6 h-6 mr-2 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path></svg>
        Farbe & Anstrich
      </h3>
      <div class="space-y-6">
        <div class="grid grid-cols-3 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label><input type="number" value="${length}" oninput="updateState('paint', 'length', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Breite (m)</label><input type="number" value="${width}" oninput="updateState('paint', 'width', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Höhe (m)</label><input type="number" value="${height}" oninput="updateState('paint', 'height', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent" placeholder="2.5" step="0.1"></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Fenster</label><input type="number" value="${windows}" oninput="updateState('paint', 'windows', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" min="0"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Türen</label><input type="number" value="${doors}" oninput="updateState('paint', 'doors', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" min="0"></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Farbtyp</label><select value="${paintType}" onchange="updateState('paint', 'paintType', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="wand">Wandfarbe</option><option value="latex">Latexfarbe</option><option value="decke">Deckenfarbe</option></select></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Anstriche</label><select value="${coats}" onchange="updateState('paint', 'coats', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="1">1x</option><option value="2">2x</option><option value="3">3x</option></select></div>
        </div>
        <label class="flex items-center space-x-2"><input type="checkbox" ${includeCeiling ? 'checked' : ''} onchange="updateState('paint', 'includeCeiling', this.checked)" class="rounded text-accent"><span class="text-sm font-medium">Decke mit einbeziehen</span></label>
        <button onclick="saveProject()" class="touch-target w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-gray-800">Projekt speichern</button>
      </div>
    </div>
  `;
}

function renderWallpaperInputs() {
  const { length, width, height, windows, doors, rollType, rapportType, rapport } = state.wallpaper;
  return `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 print-card">
      <h3 class="text-lg font-display font-bold text-gray-900 mb-6 flex items-center">
        <svg class="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        Tapete
      </h3>
      <div class="space-y-6">
        <div class="grid grid-cols-3 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label><input type="number" value="${length}" oninput="updateState('wallpaper', 'length', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Breite (m)</label><input type="number" value="${width}" oninput="updateState('wallpaper', 'width', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Höhe (m)</label><input type="number" value="${height}" oninput="updateState('wallpaper', 'height', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="2.5" step="0.1"></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Fenster</label><input type="number" value="${windows}" oninput="updateState('wallpaper', 'windows', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" min="0"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Türen</label><input type="number" value="${doors}" oninput="updateState('wallpaper', 'doors', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" min="0"></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Rollentyp</label><select value="${rollType}" onchange="updateState('wallpaper', 'rollType', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="euro">Eurorolle (0,53m)</option><option value="breit">Breitrolle (1,06m)</option></select></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Rapport</label><select value="${rapportType}" onchange="updateState('wallpaper', 'rapportType', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="none">Kein</option><option value="straight">Gerade</option><option value="offset">Versetzt</option></select></div>
        </div>
        ${rapportType !== 'none' ? `<div><label class="block text-sm font-medium text-gray-700 mb-1">Rapport (cm)</label><input type="number" value="${rapport}" oninput="updateState('wallpaper', 'rapport', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" step="1"></div>` : ''}
        <button onclick="saveProject()" class="touch-target w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-gray-800">Projekt speichern</button>
      </div>
    </div>
  `;
}

function renderTileInputs() {
  const { length, width, tilePreset, groutWidth, pattern, customWaste } = state.tile;
  return `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 print-card">
      <h3 class="text-lg font-display font-bold text-gray-900 mb-6 flex items-center">
        <svg class="w-6 h-6 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
        Fliesen
      </h3>
      <div class="space-y-6">
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label><input type="number" value="${length}" oninput="updateState('tile', 'length', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Breite (m)</label><input type="number" value="${width}" oninput="updateState('tile', 'width', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Fliesengröße</label><select value="${tilePreset}" onchange="updateState('tile', 'tilePreset', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="30x30">30×30</option><option value="60x60">60×60</option><option value="120x60">120×60</option></select></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Fuge (mm)</label><input type="number" value="${groutWidth}" oninput="updateState('tile', 'groutWidth', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" min="1" max="10"></div>
        </div>
        <div><label class="block text-sm font-medium text-gray-700 mb-1">Verlegemuster</label><select value="${pattern}" onchange="updateState('tile', 'pattern', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="straight">Gerade</option><option value="half">Halbverband (+5%)</option><option value="diagonal">Diagonal (+12%)</option></select></div>
        <button onclick="saveProject()" class="touch-target w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-gray-800">Projekt speichern</button>
      </div>
    </div>
  `;
}

function renderFloorInputs() {
  const { length, width, floorType, pattern, customWaste } = state.floor;
  return `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 print-card">
      <h3 class="text-lg font-display font-bold text-gray-900 mb-6 flex items-center">
        <svg class="w-6 h-6 mr-2 text-wood" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"></path></svg>
        Bodenbelag
      </h3>
      <div class="space-y-6">
        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label><input type="number" value="${length}" oninput="updateState('floor', 'length', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Breite (m)</label><input type="number" value="${width}" oninput="updateState('floor', 'width', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="0" step="0.1"></div>
        </div>
        <div><label class="block text-sm font-medium text-gray-700 mb-1">Bodentyp</label><select value="${floorType}" onchange="updateState('floor', 'floorType', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="laminat">Laminat</option><option value="vinyl">Vinyl</option><option value="parkett">Parkett</option></select></div>
        <div><label class="block text-sm font-medium text-gray-700 mb-1">Verlegemuster</label><select value="${pattern}" onchange="updateState('floor', 'pattern', this.value)" class="touch-target w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="straight">Gerade</option><option value="half">Halbverband</option><option value="diagonal">Diagonal</option></select></div>
        <button onclick="saveProject()" class="touch-target w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-gray-800">Projekt speichern</button>
      </div>
    </div>
  `;
}

function updateState(module, key, value) {
  state[module][key] = value;
  render();
}

function renderResults() {
  if (state.activeModule === 'paint') return renderPaintResults();
  if (state.activeModule === 'wallpaper') return renderWallpaperResults();
  if (state.activeModule === 'tile') return renderTileResults();
  if (state.activeModule === 'floor') return renderFloorResults();
}

function renderPaintResults() {
  const result = calculatePaint();
  return `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-success p-6 sticky top-8">
      <h3 class="text-lg font-display font-bold text-success mb-4">Ergebnis</h3>
      <div class="space-y-4">
        <div class="flex justify-between items-center"><span class="text-gray-600">Wandfläche</span><span class="font-mono font-bold text-xl">${result.netArea} m²</span></div>
        ${result.ceilingArea > 0 ? `<div class="flex justify-between items-center"><span class="text-gray-600">Decke</span><span class="font-mono font-bold text-xl">${result.ceilingArea} m²</span></div>` : ''}
        <div class="flex justify-between items-center"><span class="text-gray-600">Anstriche</span><span class="font-mono font-bold text-xl">${result.coats}x</span></div>
        <div class="border-t pt-4">
          <div class="flex justify-between items-center mb-2"><span class="text-gray-600">Farbbedarf</span><span class="font-mono font-bold text-2xl text-accent">${result.liters} L</span></div>
          ${result.containers.map(c => `<div class="flex justify-between text-sm"><span>Gebinde</span><span class="font-mono">${c.size}L × ${c.count}</span></div>`).join('')}
        </div>
        <button onclick="addToCart({name: 'Wandfarbe', quantity: ${result.liters}, unit: 'Liter', price: 0})" class="touch-target w-full py-3 bg-success text-white font-bold rounded-xl hover:bg-green-700">+ Zur Einkaufsliste</button>
      </div>
    </div>
  `;
}

function renderWallpaperResults() {
  const result = calculateWallpaper();
  return `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-green-600 p-6 sticky top-8">
      <h3 class="text-lg font-display font-bold text-green-600 mb-4">Ergebnis</h3>
      <div class="space-y-4">
        <div class="flex justify-between items-center"><span class="text-gray-600">Bahnen</span><span class="font-mono font-bold text-xl">${result.strips}</span></div>
        <div class="flex justify-between items-center"><span class="text-gray-600">Bahnen/Rolle</span><span class="font-mono font-bold text-xl">${result.stripsPerRoll}</span></div>
        <div class="border-t pt-4">
          <div class="flex justify-between items-center mb-2"><span class="text-gray-600">Rollen</span><span class="font-mono font-bold text-2xl text-accent">${result.rolls}</span></div>
          <div class="flex justify-between text-sm text-gray-500"><span>Mit Reserve</span><span class="font-mono">${result.rollsReserve} Rollen</span></div>
          <div class="flex justify-between text-sm mt-2"><span>Kleister</span><span class="font-mono">${result.pastePacks} Pakete</span></div>
        </div>
        <button onclick="addToCart({name: 'Tapetenrollen', quantity: ${result.rollsReserve}, unit: 'Stück', price: 0})" class="touch-target w-full py-3 bg-success text-white font-bold rounded-xl hover:bg-green-700">+ Zur Einkaufsliste</button>
      </div>
    </div>
  `;
}

function renderTileResults() {
  const result = calculateTile();
  return `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-orange-600 p-6 sticky top-8">
      <h3 class="text-lg font-display font-bold text-orange-600 mb-4">Ergebnis</h3>
      <div class="space-y-4">
        <div class="flex justify-between items-center"><span class="text-gray-600">Fläche</span><span class="font-mono font-bold text-xl">${result.area} m²</span></div>
        <div class="flex justify-between items-center"><span class="text-gray-600">Fliesen/m²</span><span class="font-mono font-bold text-xl">${result.tilesPerM2}</span></div>
        <div class="border-t pt-4">
          <div class="flex justify-between items-center mb-2"><span class="text-gray-600">Fliesen</span><span class="font-mono font-bold text-2xl text-accent">${result.tilesWithWaste}</span></div>
          <div class="flex justify-between text-sm text-gray-500"><span>Verschnitt</span><span class="font-mono">${result.wastePercent}%</span></div>
          <div class="flex justify-between text-sm mt-2"><span>Fugenmasse</span><span class="font-mono">~${result.groutKg} kg</span></div>
          <div class="flex justify-between text-sm"><span>Kleber</span><span class="font-mono">~${result.adhesiveKg} kg</span></div>
        </div>
        <button onclick="addToCart({name: 'Fliesen', quantity: ${result.tilesWithWaste}, unit: 'Stück', price: 0})" class="touch-target w-full py-3 bg-success text-white font-bold rounded-xl hover:bg-green-700">+ Zur Einkaufsliste</button>
      </div>
    </div>
  `;
}

function renderFloorResults() {
  const result = calculateFloor();
  return `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-wood p-6 sticky top-8">
      <h3 class="text-lg font-display font-bold text-wood mb-4">Ergebnis</h3>
      <div class="space-y-4">
        <div class="flex justify-between items-center"><span class="text-gray-600">Fläche</span><span class="font-mono font-bold text-xl">${result.area} m²</span></div>
        <div class="flex justify-between items-center"><span class="text-gray-600">Paneele</span><span class="font-mono font-bold text-xl">${result.panelsNeeded}</span></div>
        <div class="border-t pt-4">
          <div class="flex justify-between items-center mb-2"><span class="text-gray-600">Pakete</span><span class="font-mono font-bold text-2xl text-accent">${result.packsNeeded}</span></div>
          <div class="flex justify-between text-sm text-gray-500"><span>Verschnitt</span><span class="font-mono">${result.wastePercent}%</span></div>
          <div class="flex justify-between text-sm mt-2"><span>Trittschall</span><span class="font-mono">${result.underlayment} m²</span></div>
          <div class="flex justify-between text-sm"><span>Sockelleisten</span><span class="font-mono">${result.skirtingPieces}× 2,4m</span></div>
        </div>
        <button onclick="addToCart({name: 'Bodenpakete', quantity: ${result.packsNeeded}, unit: 'Pakete', price: 0})" class="touch-target w-full py-3 bg-success text-white font-bold rounded-xl hover:bg-green-700">+ Zur Einkaufsliste</button>
      </div>
    </div>
  `;
}

function renderShoppingCart() {
  if (state.shoppingCart.length === 0) return '';
  const total = state.shoppingCart.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
  return `
    <div class="mt-8 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 print-card">
      <h3 class="text-lg font-display font-bold text-gray-900 mb-4">Einkaufsliste</h3>
      <div class="space-y-3">
        ${state.shoppingCart.map((item, i) => `
          <div class="flex justify-between items-center py-2 border-b">
            <div><span class="font-medium">${item.name}</span><span class="text-gray-500 ml-2">${item.quantity} ${item.unit}</span></div>
            <button onclick="removeFromCart(${i})" class="text-red-500 hover:text-red-700">×</button>
          </div>
        `).join('')}
      </div>
      <div class="flex justify-between items-center mt-4 pt-4 border-t">
        <button onclick="clearCart()" class="text-gray-500 hover:text-gray-700">Leeren</button>
        <button onclick="window.print()" class="touch-target px-6 py-3 bg-accent text-white font-bold rounded-xl hover:bg-orange-700">Drucken</button>
      </div>
    </div>
  `;
}

let showSaved = false;
function toggleSavedModal() { showSaved = !showSaved; render(); }

function renderSavedProjects() {
  if (!showSaved || state.savedProjects.length === 0) return '';
  return `
    <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onclick="toggleSavedModal()">
      <div class="bg-white rounded-2xl max-w-lg w-full" onclick="e => e.stopPropagation()">
        <div class="px-6 py-4 border-b flex justify-between items-center">
          <h3 class="text-lg font-bold">Gespeicherte Projekte</h3>
          <button onclick="toggleSavedModal()"><span class="text-2xl">×</span></button>
        </div>
        <div class="p-6 max-h-96 overflow-y-auto">
          ${state.savedProjects.map(p => `
            <div class="border rounded-xl p-4 mb-3">
              <div class="flex justify-between items-start">
                <div>
                  <span class="font-bold">${p.name}</span>
                  <span class="ml-2 px-2 py-0.5 bg-accent/20 text-accent rounded text-xs">${p.module}</span>
                  <p class="text-sm text-gray-500">${p.savedAt}</p>
                </div>
                <div class="flex space-x-2">
                  <button onclick="loadProject('${p.id}')" class="px-3 py-1 bg-accent text-white rounded-lg text-sm">Laden</button>
                  <button onclick="deleteProject('${p.id}')" class="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm">Löschen</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function toggleCart() {
  const cartSection = document.querySelector('.shopping-cart-section');
  if (cartSection) cartSection.scrollIntoView({ behavior: 'smooth' });
}

function renderFooter() {
  return `
    <footer class="bg-primary text-gray-400 mt-16 border-t border-gray-800">
      <div class="max-w-6xl mx-auto px-4 py-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          <div>
            <h4 class="text-white font-bold mb-3">Materialrechner</h4>
            <ul class="space-y-2 text-sm">
              <li><a href="#" onclick="openModal('impressum')" class="hover:text-white transition-colors">Impressum</a></li>
              <li><a href="#" onclick="openModal('datenschutz')" class="hover:text-white transition-colors">Datenschutz</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-white font-bold mb-3">Rechtliches</h4>
            <ul class="space-y-2 text-sm">
              <li><a href="#" onclick="openModal('agb')" class="hover:text-white transition-colors">AGB</a></li>
              <li><a href="#" onclick="openModal('widerruf')" class="hover:text-white transition-colors">Widerruf</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-white font-bold mb-3">Module</h4>
            <ul class="space-y-2 text-sm">
              <li><button onclick="setModule('paint')" class="hover:text-white transition-colors">Farbe</button></li>
              <li><button onclick="setModule('wallpaper')" class="hover:text-white transition-colors">Tapete</button></li>
              <li><button onclick="setModule('tile')" class="hover:text-white transition-colors">Fliesen</button></li>
              <li><button onclick="setModule('floor')" class="hover:text-white transition-colors">Boden</button></li>
            </ul>
          </div>
          <div>
            <h4 class="text-white font-bold mb-3">Features</h4>
            <ul class="space-y-2 text-sm">
              <li class="text-gray-500">Kostenlos</li>
              <li class="text-gray-500">Offline nutzbar</li>
              <li class="text-gray-500">Keine Registrierung</li>
              <li class="text-gray-500">DSGVO-konform</li>
            </ul>
          </div>
        </div>
        <div class="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p class="text-sm">© 2026 Materialrechner PRO - Alle Rechte vorbehalten</p>
          <div class="flex space-x-4 text-sm">
            <span class="text-gray-500">Made with ❤️ in Germany</span>
            <span class="text-gray-500">v1.0.0</span>
          </div>
        </div>
        <div class="mt-4 text-xs text-gray-600 text-center">
          <p>Alle Berechnungen ohne Gewähr. Bitte überprüfen Sie die Ergebnisse vor dem Kauf.</p>
        </div>
      </div>
    </footer>
    ${renderLegalModals()}
  `;
}

function renderLegalModals() {
  if (!activeModal) return '';
  
  const modals = {
    impressum: `
      <h2 class="text-2xl font-display font-bold mb-4">Impressum</h2>
      <div class="space-y-4 text-sm">
        <div>
          <h3 class="font-bold mb-2">Angaben gemäß § 5 TMG:</h3>
          <p class="text-gray-700">
            [Ihr Name / Firmenname]<br>
            [Straße Hausnummer]<br>
            [PLZ Ort]<br>
            Deutschland
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Kontakt:</h3>
          <p class="text-gray-700">
            Telefon: [Ihre Telefonnummer]<br>
            E-Mail: [Ihre E-Mail-Adresse]<br>
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Umsatzsteuer-ID:</h3>
          <p class="text-gray-700">
            Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:<br>
            [Ihre USt-IdNr.]
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Berufsbezeichnung und berufsrechtliche Regelungen:</h3>
          <p class="text-gray-700">
            Berufsbezeichnung: [Ihre Berufsbezeichnung]<br>
            Verliehen in: [Staat]<br>
            Es gelten folgende berufsrechtliche Regelungen: [Link zu den Regelungen]
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV:</h3>
          <p class="text-gray-700">
            [Ihr Name]<br>
            [Ihre Adresse]
          </p>
        </div>
        <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
          <h3 class="font-bold mb-2 text-amber-800">⚠️ Hinweis zur Haftung:</h3>
          <p class="text-gray-700 text-xs">
            Alle Berechnungen auf dieser Website erfolgen ohne Gewähr. Die Ergebnisse dienen nur als Orientierungshilfe und ersetzen keine professionelle Beratung. Bitte überprüfen Sie alle Berechnungen vor dem Kauf von Materialien. Der Betreiber übernimmt keine Haftung für Materialfehlkäufe oder daraus entstehende Schäden.
          </p>
        </div>
      </div>
    `,
    datenschutz: `
      <h2 class="text-2xl font-display font-bold mb-4">Datenschutzerklärung</h2>
      <div class="space-y-4 text-sm">
        <div>
          <h3 class="font-bold mb-2">1. Datenschutz auf einen Blick</h3>
          <h4 class="font-semibold mt-3 mb-1">Allgemeine Hinweise</h4>
          <p class="text-gray-700">
            Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
          </p>
          <h4 class="font-semibold mt-3 mb-1">Datenerfassung auf dieser Website</h4>
          <p class="text-gray-700">
            <strong>Wer ist verantwortlich für die Datenerfassung?</strong><br>
            Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten können Sie dem Impressum dieser Website entnehmen.
          </p>
          <p class="text-gray-700 mt-2">
            <strong>Wie erfassen wir Ihre Daten?</strong><br>
            Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei kann es sich z.B. um Daten handeln, die Sie in ein Kontaktformular eingeben.<br><br>
            Andere Daten werden automatisch beim Besuch der Website durch unsere IT-Systeme erfasst. Das sind vor allem technische Daten (z.B. Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs). Die Erfassung dieser Daten erfolgt automatisch, sobald Sie diese Website betreten.
          </p>
          <p class="text-gray-700 mt-2">
            <strong>Wofür nutzen wir Ihre Daten?</strong><br>
            Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten. Andere Daten können zur Analyse Ihres Nutzerverhaltens verwendet werden.
          </p>
          <p class="text-gray-700 mt-2">
            <strong>Welche Rechte haben Sie bezüglich Ihrer Daten?</strong><br>
            Sie haben jederzeit das Recht unentgeltlich Auskunft über Herkunft, Empfänger und Zweck Ihrer gespeicherten personenbezogenen Daten zu erhalten. Sie haben außerdem ein Recht, die Berichtigung oder Löschung dieser Daten zu verlangen. Hierzu sowie zu weiteren Fragen zum Thema Datenschutz können Sie sich jederzeit unter der im Impressum angegebenen Adresse an uns wenden. Des Weiteren steht Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">2. Hosting</h3>
          <p class="text-gray-700">
            Diese Website wird bei einem externen Dienstleister gehostet (Hoster). Die personenbezogenen Daten, die auf dieser Website erfasst werden, werden auf den Servern des Hosters gespeichert. Hierbei kann es sich v.a. um IP-Adressen, Kontaktanfragen, Meta- und Kommunikationsdaten, Vertragsdaten, Kontaktdaten, Namen, Webseitenzugriffe und sonstige Daten, die über eine Website generiert werden, handeln.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">3. Lokale Datenspeicherung (LocalStorage)</h3>
          <p class="text-gray-700">
            Diese Website verwendet LocalStorage Ihres Browsers, um Ihre Berechnungen und Projekte lokal auf Ihrem Gerät zu speichern. Diese Daten:<br><br>
            • Werden ausschließlich auf Ihrem Endgerät gespeichert<br>
            • Werden nicht an uns oder Dritte übertragen<br>
            • Können Sie jederzeit in den Browser-Einstellungen löschen<br>
            • Dienen ausschließlich der Benutzerfreundlichkeit (Speichern von Projekten)
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">4. Cookies</h3>
          <p class="text-gray-700">
            Unsere Internetseiten verwenden so genannte "Cookies". Cookies sind kleine Textdateien und richten auf Ihrem Endgerät keinen Schaden an. Sie werden entweder vorübergehend für die Dauer einer Sitzung (Session-Cookies) oder dauerhaft (permanente Cookies) auf Ihrem Endgerät gespeichert. Session-Cookies werden nach Ende Ihres Besuchs automatisch gelöscht. Permanente Cookies bleiben auf Ihrem Endgerät gespeichert, bis Sie diese selbst löschen oder eine automatische Löschung durch Ihren Webbrowser erfolgt.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">5. Ihre Rechte</h3>
          <p class="text-gray-700">
            Sie haben im Rahmen der geltenden gesetzlichen Bestimmungen jederzeit das Recht auf unentgeltliche Auskunft über Ihre gespeicherten personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der Datenverarbeitung und ggf. ein Recht auf Berichtigung oder Löschung dieser Daten. Hierzu sowie zu weiteren Fragen zum Thema personenbezogene Daten können Sie sich jederzeit unter der im Impressum angegebenen Adresse an uns wenden.
          </p>
        </div>
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
          <h3 class="font-bold mb-2 text-blue-800">📧 Kontakt Datenschutz:</h3>
          <p class="text-gray-700 text-xs">
            Bei Fragen zum Datenschutz kontaktieren Sie uns bitte unter:<br>
            E-Mail: [Ihre E-Mail-Adresse]<br>
            Post: [Ihre Adresse]
          </p>
        </div>
      </div>
    `,
    agb: `
      <h2 class="text-2xl font-display font-bold mb-4">Allgemeine Geschäftsbedingungen (AGB)</h2>
      <div class="space-y-4 text-sm">
        <div>
          <h3 class="font-bold mb-2">§ 1 Geltungsbereich</h3>
          <p class="text-gray-700">
            Diese Allgemeinen Geschäftsbedingungen gelten für alle Nutzungen der Website Materialrechner PRO (nachfolgend "Website").
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 2 Leistungsumfang</h3>
          <p class="text-gray-700">
            Die Website bietet kostenlose Rechenwerkzeuge für Heimwerker zur Berechnung von Materialbedarf für Farbe, Tapete, Fliesen und Bodenbeläge. Alle Berechnungen dienen ausschließlich Informationszwecken.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 3 Haftungsausschluss</h3>
          <p class="text-gray-700">
            <strong>(1)</strong> Alle Berechnungen erfolgen ohne Gewähr. Die Ergebnisse dienen nur als Orientierungshilfe und ersetzen keine professionelle Beratung.<br><br>
            <strong>(2)</strong> Der Betreiber übernimmt keine Haftung für:<br>
            • Materialfehlkäufe<br>
            • Falsche Berechnungsergebnisse<br>
            • Schäden, die aus der Nutzung der Website entstehen<br>
            • Direkte oder indirekte Schäden<br><br>
            <strong>(3)</strong> Nutzer sind angehalten, alle Berechnungen vor dem Kauf von Materialien eigenständig zu überprüfen.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 4 Urheberrecht</h3>
          <p class="text-gray-700">
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 5 Datenschutz</h3>
          <p class="text-gray-700">
            Es gilt die Datenschutzerklärung dieser Website. Die Nutzung der Website ist in der Regel ohne Angabe personenbezogener Daten möglich.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 6 Änderungen der AGB</h3>
          <p class="text-gray-700">
            Der Betreiber behält sich das Recht vor, diese AGB jederzeit zu ändern. Die jeweils aktuelle Version ist auf der Website einsehbar.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">§ 7 Schlussbestimmungen</h3>
          <p class="text-gray-700">
            Es gilt das Recht der Bundesrepublik Deutschland. Sollten einzelne Bestimmungen dieser AGB unwirksam sein oder werden, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt.
          </p>
        </div>
      </div>
    `,
    widerruf: `
      <h2 class="text-2xl font-display font-bold mb-4">Widerrufsbelehrung</h2>
      <div class="space-y-4 text-sm">
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 class="font-bold mb-2 text-green-800">ℹ️ Hinweis:</h3>
          <p class="text-gray-700">
            Da es sich bei Materialrechner PRO um einen kostenlosen Online-Dienst handelt, besteht kein Widerrufsrecht im Sinne des § 355 BGB.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Allgemeine Informationen zum Widerrufsrecht</h3>
          <p class="text-gray-700">
            <strong>Widerrufsrecht für Verbraucher:</strong><br>
            Verbrauchern steht ein gesetzliches Widerrufsrecht nach § 355 BGB zu. Ein Verbraucher ist jede natürliche Person, die ein Rechtsgeschäft zu Zwecken abschließt, die überwiegend weder ihrer gewerblichen noch ihrer selbständigen beruflichen Tätigkeit zugerechnet werden können.
          </p>
        </div>
        <div>
          <h3 class="font-bold mb-2">Muster-Widerrufsformular</h3>
          <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 font-mono text-xs">
            <p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
            <p class="mt-2">An:</p>
            <p>[Ihr Name / Firmenname]</p>
            <p>[Straße Hausnummer]</p>
            <p>[PLZ Ort]</p>
            <p>[E-Mail-Adresse]</p>
            <p class="mt-2">Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)</p>
            <p class="mt-2">Bestellt am (*) / erhalten am (*): _______________</p>
            <p class="mt-2">Name des/der Verbraucher(s): _______________</p>
            <p class="mt-2">Anschrift des/der Verbraucher(s): _______________</p>
            <p class="mt-2">Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier): _______________</p>
            <p class="mt-2">Datum: _______________</p>
            <p class="mt-2">(*) Unzutreffendes streichen.</p>
          </div>
        </div>
        <div>
          <h3 class="font-bold mb-2">Folgen des Widerrufs</h3>
          <p class="text-gray-700">
            Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist.
          </p>
        </div>
        <div class="text-xs text-gray-500 mt-4">
          <p>Stand: März 2026</p>
        </div>
      </div>
    `,
  };
  
  return `
    <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onclick="closeModal()">
      <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onclick="e => e.stopPropagation()">
        <div class="px-6 py-4 border-b flex justify-between items-center sticky top-0 bg-white">
          <h3 class="text-lg font-bold">Rechtliches</h3>
          <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>
        <div class="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
          ${modals[activeModal] || '<p>Seite nicht gefunden</p>'}
        </div>
        <div class="px-6 py-4 border-t bg-gray-50">
          <button onclick="closeModal()" class="touch-target w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-gray-800">Schließen</button>
        </div>
      </div>
    </div>
  `;
}

let activeModal = null;
function openModal(type) {
  activeModal = type;
  render();
}

function closeModal() {
  activeModal = null;
  render();
}

function renderMobileResult() {
  return '';
}

// Init
loadFromURL();
render();

// PWA Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
