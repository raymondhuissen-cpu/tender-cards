'use strict';

const Storage = {
  PREFIX: 'rozg_',

  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(this.PREFIX + key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },

  set(key, value) {
    try { localStorage.setItem(this.PREFIX + key, JSON.stringify(value)); } catch {}
  },

  // Favorieten
  getFavorites() { return this.get('favorites', []); },
  addFavorite(id) {
    const favs = this.getFavorites();
    if (!favs.includes(id)) { favs.push(id); this.set('favorites', favs); }
  },
  removeFavorite(id) {
    this.set('favorites', this.getFavorites().filter(f => f !== id));
  },
  isFavorite(id) { return this.getFavorites().includes(id); },
  toggleFavorite(id) {
    if (this.isFavorite(id)) { this.removeFavorite(id); return false; }
    else { this.addFavorite(id); return true; }
  },

  // Recente berekeningen (max 10, geen patiëntdata)
  getRecent() { return this.get('recent', []); },
  addRecent(entry) {
    const recent = this.getRecent();
    recent.unshift({ ...entry, ts: Date.now() });
    this.set('recent', recent.slice(0, 10));
  },

  // Voortgang oefeningen
  getProgress() { return this.get('progress', { total: 0, correct: 0, byCategory: {} }); },
  updateProgress(category, correct) {
    const p = this.getProgress();
    p.total++;
    if (correct) p.correct++;
    if (!p.byCategory[category]) p.byCategory[category] = { total: 0, correct: 0 };
    p.byCategory[category].total++;
    if (correct) p.byCategory[category].correct++;
    this.set('progress', p);
  },

  // Profiel
  getProfile() { return this.get('profile', { naam: '', niveau: 'mbo', doel: 20 }); },
  saveProfile(data) { this.set('profile', { ...this.getProfile(), ...data }); },

  // Toestemming
  hasConsented() { return this.get('consent_v1', false); },
  setConsented() { this.set('consent_v1', true); },

  // Alle data verwijderen
  deleteAllData() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(this.PREFIX));
    keys.forEach(k => { try { localStorage.removeItem(k); } catch {} });
  },

  // Instellingen
  getSettings() {
    return this.get('settings', {
      theme: 'auto',
      mode: 'praktijk',
      decimals: 2,
      saveHistory: true,
    });
  },
  saveSetting(key, value) {
    const s = this.getSettings();
    s[key] = value;
    this.set('settings', s);
  },
};
