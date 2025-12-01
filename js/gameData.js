// Datos centrales para skins, campaña y modos cooperativos
const SKINS = [
  {
    id: 'fire',
    name: 'Fuego Estelar',
    price: 0,
    rarity: 'Inicial',
    video: 'img/fire.mp4',
    description: 'Cartón básico envuelto en llamaradas cálidas.'
  },
  {
    id: 'ice',
    name: 'Nébula Helada',
    price: 350,
    rarity: 'Raro',
    video: 'img/ice.mp4',
    description: 'Congela el tablero con luz azulada y reflejos fríos.'
  },
  {
    id: 'galaxy',
    name: 'Galaxia Carmesí',
    price: 500,
    rarity: 'Épico',
    video: 'img/home.mp4',
    description: 'Nebulosas rojizas y destellos cósmicos recorren el cartón.'
  },
  {
    id: 'aurora',
    name: 'Aurora Boreal',
    price: 0,
    rarity: 'Campaña',
    video: 'img/home.mp4',
    description: 'Luces verdes en movimiento. Se obtiene en la campaña.',
    unlock: 'campaign-lvl3'
  },
  {
    id: 'umbra',
    name: 'Sombra Interestelar',
    price: 0,
    rarity: 'Campaña',
    video: 'img/fire.mp4',
    description: 'Oscuridad profunda con destellos púrpuras. Recompensa final.',
    unlock: 'campaign-lvl5'
  }
];

const CAMPAIGN_LEVELS = [
  {
    id: 'lvl1',
    title: 'Órbita de Entrenamiento',
    description: 'Gana completando una línea clásica.',
    mode: 'linea',
    reward: { points: 150 }
  },
  {
    id: 'lvl2',
    title: 'Cinturón Meteoro',
    description: 'Consigue bingo de esquinas.',
    mode: 'esquinas',
    reward: { points: 200 }
  },
  {
    id: 'lvl3',
    title: 'Aurora Polar',
    description: 'Completa dos líneas en la misma partida.',
    mode: 'linea',
    requirementText: 'Logra al menos dos líneas antes de cantar BINGO.',
    constraints: { linesRequired: 2 },
    reward: { points: 250, skin: 'aurora' }
  },
  {
    id: 'lvl4',
    title: 'Tormenta Solar',
    description: 'Juega al modo cartón completo.',
    mode: 'full',
    reward: { points: 300 }
  },
  {
    id: 'lvl5',
    title: 'Eclipse Total',
    description: 'Gana en modo full con menos de 60 bolas.',
    mode: 'full',
    requirementText: 'Di BINGO antes de que salgan 60 números.',
    constraints: { maxCalls: 60 },
    reward: { points: 400, skin: 'umbra' }
  }
];

const COOP_MODES = [
  {
    id: 'clasico-veloz',
    title: 'Clásico Veloz',
    description: 'Todos los jugadores comparten números en modo línea.',
    suggestedPlayers: '2-6',
    settings: { mode: 'linea', interval: 2500 }
  },
  {
    id: 'lineas-cruzadas',
    title: 'Líneas Cruzadas',
    description: 'Se necesitan dos líneas simultáneas para ganar.',
    suggestedPlayers: '3-10',
    settings: { mode: 'linea', linesRequired: 2 }
  },
  {
    id: 'carton-solidario',
    title: 'Cartón Solidario',
    description: 'Cada jugador cubre un cuadrante del cartón para completarlo.',
    suggestedPlayers: '4-12',
    settings: { mode: 'full' }
  }
];

function loadUsers() {
  return JSON.parse(localStorage.getItem('usuarios')) || [];
}

function saveUsers(usuarios) {
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function ensureUserDefaults(user) {
  let changed = false;

  if (!user.skins || !Array.isArray(user.skins) || user.skins.length === 0) {
    user.skins = ['fire'];
    changed = true;
  } else if (!user.skins.includes('fire')) {
    user.skins.push('fire');
    changed = true;
  }

  if (!user.campaignProgress) {
    user.campaignProgress = {};
    changed = true;
  }

  if (!user.coopStats) {
    user.coopStats = { matches: 0, favoriteMode: null };
    changed = true;
  }

  return changed;
}

function getCurrentUserInfo() {
  const username = localStorage.getItem('usuarioActual');
  if (!username) return null;

  const usuarios = loadUsers();
  const index = usuarios.findIndex(u => u.username === username);
  if (index === -1) return null;

  const user = usuarios[index];
  const changed = ensureUserDefaults(user);
  if (changed) {
    usuarios[index] = user;
    saveUsers(usuarios);
  }

  return { usuarios, user, index };
}

function saveCurrentUser(updatedUser) {
  const info = getCurrentUserInfo();
  if (!info) return;
  info.usuarios[info.index] = { ...info.user, ...updatedUser };
  saveUsers(info.usuarios);
}

function getOwnedSkins() {
  const info = getCurrentUserInfo();
  if (!info) return ['fire'];
  return Array.from(new Set(info.user.skins));
}

function purchaseSkin(skinId) {
  const info = getCurrentUserInfo();
  if (!info) return { status: 'no_user' };

  // Asegurar que el usuario tenga skins inicializadas
  if (!info.user.skins || !Array.isArray(info.user.skins)) {
    info.user.skins = ['fire'];
  }

  const skin = SKINS.find(s => s.id === skinId);
  if (!skin) return { status: 'not_found' };

  if (info.user.skins.includes(skinId)) {
    return { status: 'owned' };
  }

  if ((info.user.puntos || 0) < skin.price) {
    return { status: 'no_points' };
  }

  info.user.puntos -= skin.price;
  info.user.skins.push(skinId);
  info.usuarios[info.index] = info.user;
  saveUsers(info.usuarios);
  return { status: 'purchased', puntos: info.user.puntos };
}

function equipSkin(skinId) {
  const skinExists = SKINS.some(s => s.id === skinId);
  if (!skinExists) return;
  
  // Verificar que el usuario tenga la skin
  const info = getCurrentUserInfo();
  if (info) {
    if (!info.user.skins || !Array.isArray(info.user.skins)) {
      info.user.skins = ['fire'];
    }
    if (!info.user.skins.includes(skinId)) {
      console.warn('Usuario intenta equipar skin que no posee:', skinId);
      return;
    }
  }
  
  const config = getBingoConfig();
  config.skin = skinId;
  localStorage.setItem('bingoConfig', JSON.stringify(config));
}

function getBingoConfig() {
  const config = JSON.parse(localStorage.getItem('bingoConfig')) || { modo: 'linea', skin: 'fire' };
  if (!config.skin) config.skin = 'fire';
  if (!config.modo) config.modo = 'linea';
  return config;
}

function setGameMode(mode) {
  const config = getBingoConfig();
  config.modo = mode;
  localStorage.setItem('bingoConfig', JSON.stringify(config));
}

function completeCampaignLevel(levelId) {
  const info = getCurrentUserInfo();
  if (!info) return;

  const level = CAMPAIGN_LEVELS.find(l => l.id === levelId);
  if (!level) return;

  info.user.campaignProgress = info.user.campaignProgress || {};
  if (info.user.campaignProgress[levelId]?.completed) {
    localStorage.removeItem('campaignLevelActive');
    return;
  }

  info.user.campaignProgress[levelId] = {
    completed: true,
    completedAt: new Date().toISOString()
  };

  const rewardPoints = level.reward?.points || 0;
  info.user.puntos = (info.user.puntos || 0) + rewardPoints;

  if (level.reward?.skin) {
    if (!info.user.skins || !Array.isArray(info.user.skins)) {
      info.user.skins = ['fire'];
    }
    if (!info.user.skins.includes(level.reward.skin)) {
      info.user.skins.push(level.reward.skin);
    }
  }

  info.usuarios[info.index] = info.user;
  saveUsers(info.usuarios);
  localStorage.removeItem('campaignLevelActive');
}

function setCoopMode(modeId) {
  const mode = COOP_MODES.find(m => m.id === modeId);
  if (!mode) return;
  localStorage.setItem('coopMode', modeId);
  setGameMode(mode.settings.mode);
  if (mode.settings.interval) {
    localStorage.setItem('coopInterval', mode.settings.interval);
  } else {
    localStorage.removeItem('coopInterval');
  }
  if (mode.settings.linesRequired) {
    localStorage.setItem('coopLinesRequired', mode.settings.linesRequired);
  } else {
    localStorage.removeItem('coopLinesRequired');
  }
}

window.GameData = {
  SKINS,
  CAMPAIGN_LEVELS,
  COOP_MODES,
  getCurrentUserInfo,
  getOwnedSkins,
  purchaseSkin,
  equipSkin,
  getBingoConfig,
  setGameMode,
  completeCampaignLevel,
  setCoopMode,
  ensureUserDefaults,
  loadUsers,
  saveUsers
};

