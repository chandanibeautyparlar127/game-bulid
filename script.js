// ============================================================
// TOWNSHIP CLONE — CORE GAME ENGINE
// ============================================================

const GRID_COLS = 6;
const GRID_ROWS = 6;
const SAVE_KEY = "township_clone_save_v1";

// === CROP DEFINITIONS ===
const CROPS = {
  wheat:  { id: "wheat",  name: "Wheat",  emoji: "🌾", cost: 5,  reward: 15, growTime: 10, xp: 5,  unlockLevel: 1 },
  corn:   { id: "corn",   name: "Corn",   emoji: "🌽", cost: 12, reward: 35, growTime: 20, xp: 8,  unlockLevel: 2 },
  carrot: { id: "carrot", name: "Carrot", emoji: "🥕", cost: 25, reward: 70, growTime: 30, xp: 12, unlockLevel: 3 },
};

// === FACTORY DEFINITIONS ===
const FACTORIES = {
  bakery: {
    id: "bakery", name: "Bakery", emoji: "🍞",
    cost: 200, buildTime: 0, unlockLevel: 2,
    recipes: [
      { id: "bread", name: "Bread", emoji: "🍞", inputs: { wheat: 2 }, output: 1, time: 15, xp: 10, sell: 30 }
    ]
  },
  dairy: {
    id: "dairy", name: "Dairy", emoji: "🥛",
    cost: 400, buildTime: 0, unlockLevel: 3,
    recipes: [
      { id: "milk", name: "Milk", emoji: "🥛", inputs: { corn: 2 }, output: 1, time: 20, xp: 15, sell: 50 }
    ]
  },
  feedmill: {
    id: "feedmill", name: "Feed Mill", emoji: "🌰",
    cost: 300, buildTime: 0, unlockLevel: 4,
    recipes: [
      { id: "cowfeed", name: "Cow Feed", emoji: "🌰", inputs: { corn: 2, wheat: 1 }, output: 1, time: 18, xp: 12, sell: 40 }
    ]
  },
};

// === ANIMAL DEFINITIONS ===
const ANIMALS = {
  cowshed: {
    id: "cowshed", name: "Cowshed", emoji: "🐄",
    cost: 500, unlockLevel: 4,
    feedItem: "cowfeed", product: "milk", productEmoji: "🥛", time: 25, xp: 20
  }
};

// === BUILDING DEFINITIONS ===
const BUILDINGS = {
  house: {
    id: "house", name: "House", emoji: "🏠", category: "residential",
    costCoins: 100, costBricks: 2, popCap: 5, unlockLevel: 1
  },
  school: {
    id: "school", name: "School", emoji: "🏫", category: "community",
    costCoins: 500, costBricks: 5, costGlass: 2, popBonus: 0, unlockLevel: 3
  },
  grocery: {
    id: "grocery", name: "Grocery Store", emoji: "🏪", category: "community",
    costCoins: 600, costBricks: 6, costGlass: 3, unlockLevel: 4
  }
};

// === ORDER DEFINITIONS ===
const ORDER_ITEMS = {
  wheat:  { name: "Wheat",  emoji: "🌾", baseValue: 15 },
  corn:   { name: "Corn",   emoji: "🌽", baseValue: 35 },
  carrot: { name: "Carrot", emoji: "🥕", baseValue: 70 },
  bread:  { name: "Bread",  emoji: "🍞", baseValue: 30 },
  milk:   { name: "Milk",   emoji: "🥛", baseValue: 50 },
  cowfeed:{ name: "Cow Feed", emoji: "🌰", baseValue: 40 },
};

// === TRAIN REQUIREMENTS ===
const TRAIN_ITEMS = {
  bricks: { name: "Bricks", emoji: "🧱" },
  glass:  { name: "Glass",  emoji: "🪟" },
};

// ============================================================
// GAME STATE
// ============================================================
let state = {
  playerInsta: "@player",
  level: 1,
  xp: 0,
  coins: 500,
  cash: 5,
  population: 0,
  barn: {},          // { itemId: quantity }
  barnCapacity: 50,
  grid: [],          // 2D array of cells: { type, ... }
  orders: [],        // active helicopter orders
  trainStatus: null, // { status, items, timeLeft, ... }
  factories: {},     // { factoryId: { queue: [], producing: null } }
  lastTick: Date.now(),
  gameActive: false,
  selectedTool: null,
};

// ============================================================
// HELPERS
// ============================================================
function xpForLevel(level) {
  return Math.floor(100 * Math.pow(1.6, level - 1));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function formatTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return sec + "s";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + "m " + s + "s";
}

// ============================================================
// SAVE / LOAD
// ============================================================
function saveGame() {
  try {
    const toSave = {
      playerInsta: state.playerInsta,
      level: state.level,
      xp: state.xp,
      coins: state.coins,
      cash: state.cash,
      population: state.population,
      barn: state.barn,
      barnCapacity: state.barnCapacity,
      grid: state.grid,
      orders: state.orders,
      trainStatus: state.trainStatus,
      factories: state.factories,
      lastTick: state.lastTick,
      savedAt: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(toSave));
  } catch (e) { console.error("Save failed", e); }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    Object.assign(state, data);
    // Recalculate offline progress
    const now = Date.now();
    const offlineSec = Math.min(3600, Math.floor((now - state.lastTick) / 1000));
    if (offlineSec > 0 && state.grid && state.grid.length > 0) {
      applyOfflineProgress(offlineSec);
    }
    state.lastTick = now;
    return true;
  } catch (e) { console.error("Load failed", e); return false; }
}

function applyOfflineProgress(seconds) {
  // Advance crops
  for (const row of state.grid) {
    for (const cell of row) {
      if (cell.type === "farm" && cell.state === "growing") {
        cell.plantedAt -= seconds * 1000;
      }
      if (cell.type === "animal" && cell.feedPending) {
        cell.feedStartAt -= seconds * 1000;
      }
    }
  }
  // Advance factory production
  for (const id in state.factories) {
    const f = state.factories[id];
    if (f.producing) {
      f.producing.startAt -= seconds * 1000;
    }
  }
  // Advance train
  if (state.trainStatus && state.trainStatus.status === "traveling") {
    state.trainStatus.arrivalAt -= seconds * 1000;
  }
}

// ============================================================
// INIT / NEW GAME
// ============================================================
function newGame() {
  state.level = 1;
  state.xp = 0;
  state.coins = 500;
  state.cash = 5;
  state.population = 0;
  state.barn = {};
  state.barnCapacity = 50;
  state.orders = [];
  state.trainStatus = null;
  state.factories = {};
  state.lastTick = Date.now();

  // Grid: 6x6, center 3x3 unlocked as grass, rest locked
  state.grid = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const inCenter = r >= 2 && r < 5 && c >= 2 && c < 5;
      row.push({
        type: inCenter ? "grass" : "locked",
        unlockCost: 100 + (r + c) * 25
      });
    }
    state.grid.push(row);
  }

  // Generate initial orders
  generateOrders();
}

// ============================================================
// GAME LOOP
// ============================================================
function gameTick() {
  if (!state.gameActive) return;
  const now = Date.now();
  const dt = (now - state.lastTick) / 1000;
  state.lastTick = now;

  // Process crops
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const cell = state.grid[r][c];
      if (cell.type === "farm" && cell.state === "growing") {
        const crop = CROPS[cell.crop];
        if (now - cell.plantedAt >= crop.growTime * 1000) {
          cell.state = "ready";
          updateCellDisplay(r, c);
        }
      }
      if (cell.type === "animal" && cell.feedPending) {
        const animal = ANIMALS[cell.animal];
        if (now - cell.feedStartAt >= animal.time * 1000) {
          cell.feedPending = false;
          cell.productReady = true;
          updateCellDisplay(r, c);
        }
      }
    }
  }

  // Process factories
  for (const id in state.factories) {
    const f = state.factories[id];
    if (f.producing && now - f.producing.startAt >= f.producing.recipe.time * 1000) {
      // Complete production
      const recipe = f.producing.recipe;
      addToBarn(recipe.id, recipe.output);
      addXP(recipe.xp);
      f.producing = null;
      // Try next in queue
      if (f.queue.length > 0) {
        startFactoryProduction(id);
      }
      saveGame();
    }
  }

  // Process train
  if (state.trainStatus && state.trainStatus.status === "traveling") {
    if (now >= state.trainStatus.arrivalAt) {
      // Train arrived with goods
      for (const item in state.trainStatus.returnItems) {
        const qty = state.trainStatus.returnItems[item];
        state.barn[item] = (state.barn[item] || 0) + qty;
      }
      state.trainStatus = null;
      addXP(50);
      showToast("🚂 Train arrived! Materials added to barn");
      saveGame();
    }
  }

  // Update UI
  updateHUD();
  updateAllCells();
}

// ============================================================
// RENDERING
// ============================================================
function renderWorld() {
  const world = document.getElementById("world");
  world.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
  world.innerHTML = "";

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const cell = state.grid[r][c];
      const el = document.createElement("div");
      el.className = "cell " + cell.type;
      el.dataset.r = r;
      el.dataset.c = c;
      el.id = `cell-${r}-${c}`;
      el.onclick = () => handleCellClick(r, c);
      world.appendChild(el);
      updateCellDisplay(r, c);
    }
  }
}

function updateAllCells() {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      updateCellDisplay(r, c);
    }
  }
}

function updateCellDisplay(r, c) {
  const cell = state.grid[r][c];
  const el = document.getElementById(`cell-${r}-${c}`);
  if (!el) return;

  el.className = "cell " + cell.type;
  el.innerHTML = "";

  if (cell.type === "locked") {
    el.innerHTML = `<div class="emoji">🔒</div>`;
    return;
  }
  if (cell.type === "grass") {
    el.innerHTML = "";
    return;
  }
  if (cell.type === "farm") {
    if (cell.state === "growing") {
      const crop = CROPS[cell.crop];
      const progress = Math.min(1, (Date.now() - cell.plantedAt) / (crop.growTime * 1000));
      el.innerHTML = `
        <div class="emoji">${crop.emoji}</div>
        <div class="progress"><div class="progress-fill" style="width:${progress * 100}%"></div></div>
      `;
    } else if (cell.state === "ready") {
      const crop = CROPS[cell.crop];
      el.classList.add("ready");
      el.innerHTML = `
        <div class="emoji">${crop.emoji}</div>
        <div class="badge ready">✓</div>
      `;
    }
    return;
  }
  if (cell.type === "factory") {
    const factory = FACTORIES[cell.factory];
    el.innerHTML = `<div class="emoji">${factory.emoji}</div>`;
    const f = state.factories[cell.factory];
    if (f && f.producing) {
      const progress = Math.min(1, (Date.now() - f.producing.startAt) / (f.producing.recipe.time * 1000));
      el.innerHTML += `<div class="progress"><div class="progress-fill" style="width:${progress * 100}%"></div></div>`;
    }
    if (f && f.queue.length > 0) {
      el.innerHTML += `<div class="badge info">${f.queue.length + (f.producing ? 1 : 0)}</div>`;
    }
    return;
  }
  if (cell.type === "animal") {
    const animal = ANIMALS[cell.animal];
    el.innerHTML = `<div class="emoji">${animal.emoji}</div>`;
    if (cell.feedPending) {
      const progress = Math.min(1, (Date.now() - cell.feedStartAt) / (animal.time * 1000));
      el.innerHTML += `<div class="progress"><div class="progress-fill" style="width:${progress * 100}%"></div></div>`;
    } else if (cell.productReady) {
      el.innerHTML += `<div class="badge ready">✓</div>`;
    } else {
      el.innerHTML += `<div class="badge info">🌰</div>`;
    }
    return;
  }
  if (cell.type === "building") {
    const b = BUILDINGS[cell.building];
    el.innerHTML = `<div class="emoji">${b.emoji}</div>`;
    return;
  }
}

function updateHUD() {
  document.getElementById("hudLevel").textContent = state.level;
  document.getElementById("hudCoins").textContent = state.coins;
  document.getElementById("hudCash").textContent = state.cash;
  document.getElementById("hudPop").textContent = state.population;
  
  const xpMax = xpForLevel(state.level);
  document.getElementById("xpFill").style.width = Math.min(100, (state.xp / xpMax) * 100) + "%";
  document.getElementById("xpText").textContent = `${state.xp}/${xpMax} XP`;

  // Badge counts
  const barnCount = Object.values(state.barn).reduce((a, b) => a + b, 0);
  const barnBadge = document.getElementById("barnBadge");
  barnBadge.textContent = barnCount;
  barnBadge.classList.toggle("zero", barnCount === 0);

  const ordersBadge = document.getElementById("ordersBadge");
  ordersBadge.textContent = state.orders.length;
  ordersBadge.classList.toggle("zero", state.orders.length === 0);
}

// ============================================================
// XP / LEVEL
// ============================================================
function addXP(amount) {
  state.xp += amount;
  const xpMax = xpForLevel(state.level);
  while (state.xp >= xpMax) {
    state.xp -= xpMax;
    state.level++;
    showToast(`🎉 Level ${state.level} reached!`);
    saveGame();
  }
  updateHUD();
}

// ============================================================
// BARN / INVENTORY
// ============================================================
function addToBarn(itemId, qty) {
  const current = Object.values(state.barn).reduce((a, b) => a + b, 0);
  if (current + qty > state.barnCapacity) {
    showToast(`⚠️ Barn full! (${state.barnCapacity} capacity)`);
    return false;
  }
  state.barn[itemId] = (state.barn[itemId] || 0) + qty;
  updateHUD();
  return true;
}

function removeFromBarn(itemId, qty) {
  if ((state.barn[itemId] || 0) < qty) return false;
  state.barn[itemId] -= qty;
  if (state.barn[itemId] <= 0) delete state.barn[itemId];
  updateHUD();
  return true;
}

function getBarnCount(itemId) {
  return state.barn[itemId] || 0;
}

// ============================================================
// CELL CLICK HANDLER
// ============================================================
function handleCellClick(r, c) {
  if (!state.gameActive) return;
  const cell = state.grid[r][c];

  // Locked cell → unlock
  if (cell.type === "locked") {
    if (state.coins >= cell.unlockCost) {
      state.coins -= cell.unlockCost;
      cell.type = "grass";
      showToast(`Land unlocked! -${cell.unlockCost} coins`);
      playSound("unlock");
      updateAllCells();
      updateHUD();
      saveGame();
    } else {
      showToast(`Need ${cell.unlockCost} coins to unlock`);
      playSound("error");
    }
    return;
  }

  // Grass → plant if crop selected, else show what to do
  if (cell.type === "grass") {
    if (state.selectedTool && state.selectedTool.type === "crop") {
      const crop = CROPS[state.selectedTool.id];
      if (crop.unlockLevel > state.level) {
        showToast(`Unlocks at level ${crop.unlockLevel}`);
        return;
      }
      if (state.coins >= crop.cost) {
        state.coins -= crop.cost;
        cell.type = "farm";
        cell.crop = crop.id;
        cell.state = "growing";
        cell.plantedAt = Date.now();
        showToast(`Planted ${crop.name}!`);
        playSound("plant");
        updateAllCells();
        updateHUD();
        saveGame();
      } else {
        showToast("Not enough coins!");
        playSound("error");
      }
    } else if (state.selectedTool && state.selectedTool.type === "building") {
      const building = BUILDINGS[state.selectedTool.id];
      if (building.unlockLevel > state.level) {
        showToast(`Unlocks at level ${building.unlockLevel}`);
        return;
      }
      if (state.coins < building.costCoins) {
        showToast("Not enough coins!");
        return;
      }
      // Check materials
      if (building.costBricks && getBarnCount("bricks") < building.costBricks) {
        showToast(`Need ${building.costBricks} 🧱 bricks`);
        return;
      }
      if (building.costGlass && getBarnCount("glass") < building.costGlass) {
        showToast(`Need ${building.costGlass} 🪟 glass`);
        return;
      }
      state.coins -= building.costCoins;
      if (building.costBricks) removeFromBarn("bricks", building.costBricks);
      if (building.costGlass) removeFromBarn("glass", building.costGlass);
      cell.type = "building";
      cell.building = building.id;
      if (building.popCap) state.population += building.popCap;
      showToast(`Built ${building.name}!`);
      playSound("build");
      updateAllCells();
      updateHUD();
      saveGame();
    } else {
      showToast("Select a crop or building from the menus below");
    }
    return;
  }

  // Farm cell → harvest if ready
  if (cell.type === "farm" && cell.state === "ready") {
    const crop = CROPS[cell.crop];
    if (addToBarn(crop.id, 1)) {
      state.coins += crop.reward;
      addXP(crop.xp);
      cell.type = "grass";
      delete cell.crop;
      delete cell.state;
      delete cell.plantedAt;
      showToast(`Harvested ${crop.name}! +${crop.reward} coins`);
      playSound("harvest");
      updateAllCells();
      updateHUD();
      saveGame();
    }
    return;
  }

  // Factory cell → open factory panel
  if (cell.type === "factory") {
    openFactory(cell.factory);
    return;
  }

  // Animal cell → collect product or feed
  if (cell.type === "animal") {
    const animal = ANIMALS[cell.animal];
    if (cell.productReady) {
      if (addToBarn(animal.product, 1)) {
        cell.productReady = false;
        addXP(animal.xp);
        showToast(`Collected ${animal.productEmoji} ${animal.product}!`);
        playSound("harvest");
        updateCellDisplay(r, c);
        saveGame();
      }
    } else if (!cell.feedPending) {
      // Try to feed
      if (removeFromBarn(animal.feedItem, 1)) {
        cell.feedPending = true;
        cell.feedStartAt = Date.now();
        showToast("Cow is eating...");
        playSound("plant");
        updateCellDisplay(r, c);
        saveGame();
      } else {
        showToast(`Need ${animal.feedItem} to feed the cow!`);
        playSound("error");
      }
    }
    return;
  }

  // Building → show info
  if (cell.type === "building") {
    const b = BUILDINGS[cell.building];
    showToast(`${b.emoji} ${b.name}`);
    return;
  }
}

// ============================================================
// FACTORIES
// ============================================================
function buildFactory(factoryId) {
  const factory = FACTORIES[factoryId];
  if (factory.unlockLevel > state.level) {
    showToast(`Unlocks at level ${factory.unlockLevel}`);
    return;
  }
  if (state.coins < factory.cost) {
    showToast(`Need ${factory.cost} coins`);
    return;
  }
  // Find empty grass cell
  const grassCell = findGrassCell();
  if (!grassCell) {
    showToast("No empty land! Unlock more.");
    return;
  }
  state.coins -= factory.cost;
  const [r, c] = grassCell;
  state.grid[r][c].type = "factory";
  state.grid[r][c].factory = factoryId;
  state.factories[factoryId] = { queue: [], producing: null };
  showToast(`Built ${factory.name}!`);
  playSound("build");
  updateAllCells();
  updateHUD();
  saveGame();
}

function findGrassCell() {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (state.grid[r][c].type === "grass") return [r, c];
    }
  }
  return null;
}

function openFactory(factoryId) {
  const factory = FACTORIES[factoryId];
  const f = state.factories[factoryId];
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = `${factory.emoji} ${factory.name}`;

  let html = `<h4>Recipes</h4>`;
  factory.recipes.forEach(recipe => {
    const canMake = Object.entries(recipe.inputs).every(([item, qty]) => getBarnCount(item) >= qty);
    const inputsText = Object.entries(recipe.inputs).map(([item, qty]) => {
      const info = ORDER_ITEMS[item];
      return `${qty}${info ? info.emoji : item}`;
    }).join(" + ");
    html += `
      <div class="item-row">
        <div class="item-left">
          <div class="item-emoji">${recipe.emoji}</div>
          <div class="item-info">
            <div class="item-name">${recipe.name}</div>
            <div class="item-sub">${inputsText} → 1 ${recipe.emoji} · ${formatTime(recipe.time)}</div>
          </div>
        </div>
        <button class="item-btn" onclick="queueRecipe('${factoryId}','${recipe.id}')" ${canMake ? "" : "disabled"}>Make</button>
      </div>
    `;
  });

  html += `<h4>Queue</h4>`;
  if (f.producing) {
    const progress = Math.min(1, (Date.now() - f.producing.startAt) / (f.producing.recipe.time * 1000));
    html += `
      <div class="item-row">
        <div class="item-left">
          <div class="item-emoji">${f.producing.recipe.emoji}</div>
          <div class="item-info">
            <div class="item-name">${f.producing.recipe.name}</div>
            <div class="item-sub">Producing... ${Math.round(progress * 100)}%</div>
          </div>
        </div>
      </div>
    `;
  }
  if (f.queue.length > 0) {
    f.queue.forEach((q, i) => {
      html += `
        <div class="item-row">
          <div class="item-left">
            <div class="item-emoji">${q.recipe.emoji}</div>
            <div class="item-info">
              <div class="item-name">${q.recipe.name}</div>
              <div class="item-sub">Queued #${i + 1}</div>
            </div>
          </div>
        </div>
      `;
    });
  }
  if (!f.producing && f.queue.length === 0) {
    html += `<div style="text-align:center;color:#8a6a2a;font-weight:700;padding:10px">Empty queue</div>`;
  }

  body.innerHTML = html;
  showModal();
}

function queueRecipe(factoryId, recipeId) {
  const factory = FACTORIES[factoryId];
  const f = state.factories[factoryId];
  const recipe = factory.recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  // Consume inputs
  for (const [item, qty] of Object.entries(recipe.inputs)) {
    if (!removeFromBarn(item, qty)) {
      showToast("Not enough ingredients!");
      return;
    }
  }

  f.queue.push({ recipe });
  if (!f.producing) {
    startFactoryProduction(factoryId);
  }
  showToast(`Queued ${recipe.name}!`);
  playSound("plant");
  updateAllCells();
  saveGame();
  openFactory(factoryId); // refresh modal
}

function startFactoryProduction(factoryId) {
  const f = state.factories[factoryId];
  if (f.queue.length === 0) return;
  const next = f.queue.shift();
  f.producing = { recipe: next.recipe, startAt: Date.now() };
  updateAllCells();
}

// ============================================================
// ANIMALS
// ============================================================
function buildCowshed() {
  const animal = ANIMALS.cowshed;
  if (animal.unlockLevel > state.level) {
    showToast(`Unlocks at level ${animal.unlockLevel}`);
    return;
  }
  if (state.coins < animal.cost) {
    showToast(`Need ${animal.cost} coins`);
    return;
  }
  const grassCell = findGrassCell();
  if (!grassCell) {
    showToast("No empty land!");
    return;
  }
  state.coins -= animal.cost;
  const [r, c] = grassCell;
  state.grid[r][c].type = "animal";
  state.grid[r][c].animal = "cowshed";
  state.grid[r][c].feedPending = false;
  state.grid[r][c].productReady = false;
  showToast("Cowshed built! Feed the cow.");
  playSound("build");
  updateAllCells();
  updateHUD();
  saveGame();
}

// ============================================================
// ORDERS (Helicopter)
// ============================================================
function generateOrders() {
  const itemPool = [];
  for (const id in ORDER_ITEMS) {
    const info = ORDER_ITEMS[id];
    // Only generate orders for items we can reasonably produce
    if (id === "wheat") itemPool.push({ id, ...info });
    if (id === "corn" && state.level >= 2) itemPool.push({ id, ...info });
    if (id === "carrot" && state.level >= 3) itemPool.push({ id, ...info });
    if (id === "bread" && state.level >= 2) itemPool.push({ id, ...info });
    if (id === "milk" && state.level >= 4) itemPool.push({ id, ...info });
    if (id === "cowfeed" && state.level >= 4) itemPool.push({ id, ...info });
  }
  if (itemPool.length === 0) itemPool.push({ id: "wheat", ...ORDER_ITEMS.wheat });

  state.orders = [];
  while (state.orders.length < 3) {
    const item = pick(itemPool);
    const qty = randomInt(1, 5);
    const reward = Math.round(item.baseValue * qty * 1.5);
    const xp = Math.round(5 * qty);
    state.orders.push({
      id: "order_" + Math.random().toString(36).substr(2, 6),
      itemId: item.id,
      itemName: item.name,
      itemEmoji: item.emoji,
      qty,
      reward,
      xp
    });
  }
}

function openOrders() {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = "🚁 Helicopter Orders";

  if (state.orders.length === 0) {
    body.innerHTML = `<div style="text-align:center;color:#8a6a2a;font-weight:700;padding:20px">No orders! Check back later.</div>`;
    showModal();
    return;
  }

  let html = "";
  state.orders.forEach(order => {
    const have = getBarnCount(order.itemId);
    const canFulfill = have >= order.qty;
    html += `
      <div class="item-row">
        <div class="item-left">
          <div class="item-emoji">${order.itemEmoji}</div>
          <div class="item-info">
            <div class="item-name">${order.itemName}</div>
            <div class="item-sub">Have ${have}/${order.qty} · +${order.reward}🪙 +${order.xp}XP</div>
          </div>
        </div>
        <button class="item-btn" onclick="fulfillOrder('${order.id}')" ${canFulfill ? "" : "disabled"}>Deliver</button>
      </div>
    `;
  });
  body.innerHTML = html;
  showModal();
}

function fulfillOrder(orderId) {
  const idx = state.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  const order = state.orders[idx];
  if (!removeFromBarn(order.itemId, order.qty)) {
    showToast("Not enough items!");
    return;
  }
  state.coins += order.reward;
  addXP(order.xp);
  state.orders.splice(idx, 1);
  showToast(`Order complete! +${order.reward}🪙 +${order.xp}XP`);
  playSound("harvest");
  updateHUD();
  saveGame();
  openOrders();
}

// ============================================================
// TRAIN
// ============================================================
function openTrain() {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = "🚂 Train Station";

  if (state.trainStatus && state.trainStatus.status === "traveling") {
    const remain = Math.max(0, (state.trainStatus.arrivalAt - Date.now()) / 1000);
    body.innerHTML = `
      <div style="text-align:center;padding:20px">
        <div style="font-size:60px;margin-bottom:10px">🚂</div>
        <div style="font-weight:900;color:#3a2a1a;margin-bottom:6px">Train is on the way!</div>
        <div style="color:#8a6a2a;font-weight:700">Returns in ${formatTime(remain)}</div>
        <div style="color:#8a6a2a;font-weight:700;margin-top:10px">Return goods:</div>
        ${Object.entries(state.trainStatus.returnItems).map(([item, qty]) => {
          const info = TRAIN_ITEMS[item];
          return `<div>${info.emoji} ${info.name} × ${qty}</div>`;
        }).join("")}
      </div>
    `;
    showModal();
    return;
  }

  // Offer train: send 2 wheat + 2 corn → returns bricks + glass
  const canSend = getBarnCount("wheat") >= 2 && getBarnCount("corn") >= 2;
  body.innerHTML = `
    <div style="text-align:center;padding:10px;margin-bottom:10px;background:#fff;border-radius:12px;border:2px solid #e0c080">
      <div style="font-size:40px">🚂</div>
      <div style="font-weight:900;color:#3a2a1a;margin:6px 0">Send train to city</div>
      <div style="color:#8a6a2a;font-weight:700;font-size:13px">Send 2🌾 + 2🌽 → Returns in 45s</div>
    </div>
    <div class="item-row">
      <div class="item-left">
        <div class="item-emoji">🧱</div>
        <div class="item-info">
          <div class="item-name">Bricks</div>
          <div class="item-sub">Building material</div>
        </div>
      </div>
    </div>
    <div class="item-row">
      <div class="item-left">
        <div class="item-emoji">🪟</div>
        <div class="item-info">
          <div class="item-name">Glass</div>
          <div class="item-sub">Building material</div>
        </div>
      </div>
    </div>
    <button class="item-btn" style="width:100%;margin-top:10px;padding:12px;font-size:14px" onclick="sendTrain()" ${canSend ? "" : "disabled"}>
      ${canSend ? "Send Train (2🌾 + 2🌽)" : "Need 2🌾 + 2🌽"}
    </button>
  `;
  showModal();
}

function sendTrain() {
  if (getBarnCount("wheat") < 2 || getBarnCount("corn") < 2) {
    showToast("Not enough items!");
    return;
  }
  removeFromBarn("wheat", 2);
  removeFromBarn("corn", 2);
  state.trainStatus = {
    status: "traveling",
    departureAt: Date.now(),
    arrivalAt: Date.now() + 45 * 1000,
    returnItems: { bricks: 3, glass: 2 }
  };
  showToast("🚂 Train sent! Returns in 45s");
  playSound("plant");
  saveGame();
  closeModal();
}

// ============================================================
// BARN MODAL
// ============================================================
function openBarn() {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = "🏚️ Barn / Inventory";

  const current = Object.values(state.barn).reduce((a, b) => a + b, 0);
  let html = `<div style="text-align:center;margin-bottom:12px;font-weight:900;color:#3a2a1a">
    Capacity: ${current}/${state.barnCapacity}
  </div>`;

  const items = Object.keys(state.barn).filter(k => state.barn[k] > 0);
  if (items.length === 0) {
    html += `<div style="text-align:center;color:#8a6a2a;font-weight:700;padding:20px">Barn is empty. Harvest crops!</div>`;
  } else {
    items.forEach(item => {
      const info = ORDER_ITEMS[item] || TRAIN_ITEMS[item] || { name: item, emoji: "📦", baseValue: 10 };
      const qty = state.barn[item];
      const sellValue = Math.round((info.baseValue || 10) * 0.5);
      html += `
        <div class="item-row">
          <div class="item-left">
            <div class="item-emoji">${info.emoji}</div>
            <div class="item-info">
              <div class="item-name">${info.name}</div>
              <div class="item-sub">×${qty} · Sell for ${sellValue}🪙</div>
            </div>
          </div>
          <button class="item-btn red" onclick="sellItem('${item}')">Sell 1</button>
        </div>
      `;
    });
  }

  // Upgrade barn capacity
  const upgradeCost = state.barnCapacity * 5;
  html += `
    <div class="item-row" style="margin-top:12px;background:#ffe8c0">
      <div class="item-left">
        <div class="item-emoji">📦</div>
        <div class="item-info">
          <div class="item-name">Upgrade Barn</div>
          <div class="item-sub">+20 capacity · ${upgradeCost}🪙</div>
        </div>
      </div>
      <button class="item-btn" onclick="upgradeBarn()" ${state.coins >= upgradeCost ? "" : "disabled"}>Upgrade</button>
    </div>
  `;

  body.innerHTML = html;
  showModal();
}

function sellItem(itemId) {
  const info = ORDER_ITEMS[itemId] || TRAIN_ITEMS[itemId] || { baseValue: 10 };
  const value = Math.round((info.baseValue || 10) * 0.5);
  if (removeFromBarn(itemId, 1)) {
    state.coins += value;
    showToast(`Sold for ${value}🪙`);
    playSound("coin");
    updateHUD();
    saveGame();
    openBarn();
  }
}

function upgradeBarn() {
  const cost = state.barnCapacity * 5;
  if (state.coins < cost) return;
  state.coins -= cost;
  state.barnCapacity += 20;
  showToast(`Barn upgraded! Capacity: ${state.barnCapacity}`);
  playSound("unlock");
  updateHUD();
  saveGame();
  openBarn();
}

// ============================================================
// SHOP MODAL (Crops / Factories / Animals)
// ============================================================
function openShop() {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = "🛒 Shop";

  let html = `<h4>🌾 Crops (select to plant)</h4>`;
  for (const id in CROPS) {
    const c = CROPS[id];
    const locked = c.unlockLevel > state.level;
    html += `
      <div class="item-row" style="${locked ? 'opacity:0.5' : ''}">
        <div class="item-left">
          <div class="item-emoji">${c.emoji}</div>
          <div class="item-info">
            <div class="item-name">${c.name}</div>
            <div class="item-sub">${c.cost}🪙 · ${c.growTime}s · +${c.reward}🪙 ${locked ? '· Lv ' + c.unlockLevel : ''}</div>
          </div>
        </div>
        <button class="item-btn" onclick="selectCrop('${id}')" ${locked ? "disabled" : ""}>Select</button>
      </div>
    `;
  }

  html += `<h4>🏭 Factories</h4>`;
  for (const id in FACTORIES) {
    const f = FACTORIES[id];
    const locked = f.unlockLevel > state.level;
    const alreadyBuilt = state.factories[id];
    html += `
      <div class="item-row" style="${locked ? 'opacity:0.5' : ''}">
        <div class="item-left">
          <div class="item-emoji">${f.emoji}</div>
          <div class="item-info">
            <div class="item-name">${f.name}</div>
            <div class="item-sub">${f.cost}🪙 ${locked ? '· Lv ' + f.unlockLevel : alreadyBuilt ? '· Built' : ''}</div>
          </div>
        </div>
        <button class="item-btn" onclick="buildFactory('${id}');closeModal()" ${locked || alreadyBuilt ? "disabled" : ""}>${alreadyBuilt ? "Built" : "Build"}</button>
      </div>
    `;
  }

  html += `<h4>🐄 Animals</h4>`;
  for (const id in ANIMALS) {
    const a = ANIMALS[id];
    const locked = a.unlockLevel > state.level;
    html += `
      <div class="item-row" style="${locked ? 'opacity:0.5' : ''}">
        <div class="item-left">
          <div class="item-emoji">${a.emoji}</div>
          <div class="item-info">
            <div class="item-name">${a.name}</div>
            <div class="item-sub">${a.cost}🪙 ${locked ? '· Lv ' + a.unlockLevel : ''}</div>
          </div>
        </div>
        <button class="item-btn" onclick="buildCowshed();closeModal()" ${locked ? "disabled" : ""}>Build</button>
      </div>
    `;
  }

  body.innerHTML = html;
  showModal();
}

function selectCrop(cropId) {
  state.selectedTool = { type: "crop", id: cropId };
  showToast(`Selected ${CROPS[cropId].name} — tap grass to plant`);
  closeModal();
}

// ============================================================
// BUILD MENU
// ============================================================
function openBuildMenu() {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = "🏗️ Build";

  let html = "";
  for (const id in BUILDINGS) {
    const b = BUILDINGS[id];
    const locked = b.unlockLevel > state.level;
    const haveBricks = getBarnCount("bricks");
    const haveGlass = getBarnCount("glass");
    const canAfford = state.coins >= b.costCoins &&
      (!b.costBricks || haveBricks >= b.costBricks) &&
      (!b.costGlass || haveGlass >= b.costGlass);
    const costParts = [`${b.costCoins}🪙`];
    if (b.costBricks) costParts.push(`${b.costBricks}🧱`);
    if (b.costGlass) costParts.push(`${b.costGlass}🪟`);
    html += `
      <div class="item-row" style="${locked ? 'opacity:0.5' : ''}">
        <div class="item-left">
          <div class="item-emoji">${b.emoji}</div>
          <div class="item-info">
            <div class="item-name">${b.name}</div>
            <div class="item-sub">${costParts.join(' + ')} ${b.popCap ? '· +' + b.popCap + ' pop' : ''} ${locked ? '· Lv ' + b.unlockLevel : ''}</div>
          </div>
        </div>
        <button class="item-btn" onclick="selectBuilding('${id}')" ${locked || !canAfford ? "disabled" : ""}>Select</button>
      </div>
    `;
  }

  body.innerHTML = html;
  showModal();
}

function selectBuilding(buildingId) {
  state.selectedTool = { type: "building", id: buildingId };
  showToast(`Selected ${BUILDINGS[buildingId].name} — tap grass to build`);
  closeModal();
}

// ============================================================
// MODAL CONTROL
// ============================================================
function showModal() {
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
  // Clear selected tool unless it's a building/crop (keep it)
}

// ============================================================
// TOAST
// ============================================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

// ============================================================
// SOUNDS
// ============================================================
let audioCtx = null;
function playSound(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    const now = ctx.currentTime;
    const play = (freq, dur, wave = "sine", vol = 0.08, delay = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur);
    };
    switch (type) {
      case "plant": play(440, 0.08); play(550, 0.1, "sine", 0.08, 0.06); break;
      case "harvest": play(660, 0.1, "triangle", 0.1); play(880, 0.15, "triangle", 0.1, 0.08); break;
      case "coin": play(1200, 0.08, "square", 0.05); play(1600, 0.1, "square", 0.05, 0.06); break;
      case "unlock": play(523, 0.1); play(659, 0.1, "sine", 0.1, 0.08); play(784, 0.15, "sine", 0.1, 0.16); break;
      case "build": play(523, 0.12, "triangle", 0.1); play(659, 0.15, "triangle", 0.1, 0.1); break;
      case "error": play(200, 0.15, "sawtooth", 0.06); break;
    }
  } catch (e) {}
}

// ============================================================
// START / RESTART
// ============================================================
function startGame() {
  const input = document.getElementById("instaInput").value.trim();
  if (!input) {
    alert("Please enter your Instagram ID first!");
    return;
  }
  let handle = input;
  if (!handle.startsWith("@")) handle = "@" + handle;
  state.playerInsta = handle;

  // Try load existing save
  const loaded = loadGame();
  if (loaded && state.grid && state.grid.length > 0) {
    showToast("📂 Progress loaded!");
  } else {
    newGame();
    saveGame();
  }

  document.getElementById("screen-start").classList.add("hidden");
  document.getElementById("screen-game").classList.remove("hidden");
  state.gameActive = true;
  state.lastTick = Date.now();

  renderWorld();
  updateHUD();

  // Start game loop
  setInterval(gameTick, 200);
}

// ============================================================
// INIT
// ============================================================
document.getElementById("instaInput").addEventListener("keydown", e => {
  if (e.key === "Enter") startGame();
});

// Close modal on overlay click
document.getElementById("modalOverlay").addEventListener("click", e => {
  if (e.target.id === "modalOverlay") closeModal();
});
