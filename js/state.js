// Simple pub/sub state store with localStorage persistence
const STORAGE_KEY = 'mowyourlane_state';

const defaultState = {
  currentUser: 'colby', // volunteer ID
  currentRole: 'volunteer', // volunteer | client | admin
  tasks: [],
  chatMessages: {},
  hazardMarkers: {},
  etiquetteStatus: {},
  privateNotes: {},
  scores: {},
  volunteers: {},
  clients: {},
  userSettings: {
    privacyMode: false,
    equipment: ['mower', 'trimmer'],
    radiusMiles: 5
  },
  chatExpiry: {} // taskId -> expiry timestamp
};

let state = {};
const listeners = new Map();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      state = JSON.parse(saved);
    } else {
      state = {};
    }
  } catch {
    state = {};
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota exceeded, ignore */ }
}

export function initState(mockData) {
  loadState();
  // Merge mock data as defaults (don't overwrite user changes)
  const merged = { ...defaultState, ...mockData, ...state };
  // Always refresh mock data references on init
  merged.volunteers = mockData.volunteers;
  merged.clients = mockData.clients;
  if (!state.tasks || state.tasks.length === 0) {
    merged.tasks = mockData.tasks;
  }
  if (!state.chatMessages || Object.keys(state.chatMessages).length === 0) {
    merged.chatMessages = mockData.chatMessages;
  }
  if (!state.hazardMarkers || Object.keys(state.hazardMarkers).length === 0) {
    merged.hazardMarkers = mockData.hazardMarkers;
  }
  if (!state.privateNotes || Object.keys(state.privateNotes).length === 0) {
    merged.privateNotes = mockData.privateNotes;
  }
  if (!state.scores || Object.keys(state.scores).length === 0) {
    merged.scores = mockData.scores;
  }
  if (!state.etiquetteStatus || Object.keys(state.etiquetteStatus).length === 0) {
    merged.etiquetteStatus = mockData.etiquetteStatus;
  }
  state = merged;
  saveState();
}

export function getState() {
  return state;
}

export function setState(path, value) {
  const keys = path.split('.');
  let obj = state;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!(keys[i] in obj)) obj[keys[i]] = {};
    obj = obj[keys[i]];
  }
  obj[keys[keys.length - 1]] = value;
  saveState();
  notify(path);
}

export function updateState(updater) {
  updater(state);
  saveState();
  notify('*');
}

export function subscribe(path, callback) {
  if (!listeners.has(path)) listeners.set(path, new Set());
  listeners.get(path).add(callback);
  return () => listeners.get(path).delete(callback);
}

function notify(changedPath) {
  listeners.forEach((callbacks, path) => {
    if (path === '*' || changedPath === '*' || changedPath.startsWith(path) || path.startsWith(changedPath)) {
      callbacks.forEach(cb => cb(getState()));
    }
  });
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  state = { ...defaultState };
  saveState();
  notify('*');
}
