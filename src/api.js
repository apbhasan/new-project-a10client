// src/api.js
// One place for every server call.
// If the API / database is unreachable, the site switches to "demo mode":
// it serves the built-in gallery (src/data/artworks.json) and keeps the
// visitor's likes, favorites and uploads in localStorage, so the site
// always looks complete when showcased.
import axios from "axios";
import demoArtworks from "./data/artworks.json";

export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

const http = axios.create({ baseURL: API_BASE, timeout: 10000 });

/* ---------------------------- demo mode ---------------------------- */
let demoMode = false;
const listeners = new Set();

export const isDemoMode = () => demoMode;
export const onDemoModeChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const enterDemoMode = () => {
  if (demoMode) return;
  demoMode = true;
  listeners.forEach((fn) => fn(true));
};

// Server unreachable, timed out, 5xx or 503 "offline" -> fall back.
const shouldFallback = (err) =>
  !err.response || err.response.status >= 500 || err.response.data?.offline;

async function call(serverFn, demoFn) {
  if (demoMode) return demoFn();
  try {
    const res = await serverFn();
    return res.data;
  } catch (err) {
    if (shouldFallback(err)) {
      console.warn("Artify API unavailable, using demo gallery:", err.message);
      enterDemoMode();
      return demoFn();
    }
    throw err;
  }
}

/* ---------------------- local store for demo mode ------------------ */
const STORE_KEY = "artify-demo-v1";
const emptyStore = () => ({ added: [], deleted: [], edits: {}, likes: {}, favorites: [] });

function readStore() {
  try {
    return { ...emptyStore(), ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}") };
  } catch {
    return emptyStore();
  }
}
function writeStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: changes last until reload */
  }
}

function allDemoArtworks() {
  const s = readStore();
  return [...s.added, ...demoArtworks]
    .filter((a) => !s.deleted.includes(a._id))
    .map((a) => ({
      ...a,
      ...(s.edits[a._id] || {}),
      likes: Math.max(0, (a.likes || 0) + (s.likes[a._id] || 0)),
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function filterArtworks(list, { visibility, email, search, category } = {}) {
  const q = (search || "").trim().toLowerCase();
  return list.filter(
    (a) =>
      (!visibility || a.visibility === visibility) &&
      (!email || a.userEmail === email) &&
      (!category || category === "All" || a.category === category) &&
      (!q ||
        a.title?.toLowerCase().includes(q) ||
        a.artistName?.toLowerCase().includes(q))
  );
}

const notFound = () => {
  const err = new Error("Artwork not found");
  err.response = { status: 404 };
  throw err;
};

/* ------------------------------ API -------------------------------- */
export const getArtworks = (params = {}) =>
  call(
    () => http.get("/artworks", { params }),
    () => filterArtworks(allDemoArtworks(), params)
  );

export const getFeaturedArtworks = () =>
  call(
    () => http.get("/featured-artworks"),
    () => filterArtworks(allDemoArtworks(), { visibility: "Public" }).slice(0, 6)
  );

export const getArtwork = (id) =>
  call(
    () => http.get(`/artworks/${id}`),
    () => allDemoArtworks().find((a) => a._id === id) || notFound()
  );

export const addArtwork = (artwork) =>
  call(
    () => http.post("/artworks", artwork),
    () => {
      const s = readStore();
      const doc = {
        ...artwork,
        _id: `local-${Date.now()}`,
        likes: 0,
        price: artwork.price === "" || artwork.price == null ? null : Number(artwork.price),
        createdAt: new Date().toISOString(),
      };
      s.added.unshift(doc);
      writeStore(s);
      return { insertedId: doc._id };
    }
  );

export const updateArtwork = (id, fields) =>
  call(
    () => http.put(`/artworks/${id}`, fields),
    () => {
      const s = readStore();
      s.edits[id] = { ...(s.edits[id] || {}), ...fields };
      writeStore(s);
      return { modifiedCount: 1 };
    }
  );

export const deleteArtwork = (id) =>
  call(
    () => http.delete(`/artworks/${id}`),
    () => {
      const s = readStore();
      s.added = s.added.filter((a) => a._id !== id);
      if (!s.deleted.includes(id)) s.deleted.push(id);
      s.favorites = s.favorites.filter((f) => f.artworkId !== id);
      writeStore(s);
      return { deletedCount: 1 };
    }
  );

export const likeArtwork = (id, action = "inc") =>
  call(
    () => http.patch(`/artworks/${id}/like`, null, { params: { action } }),
    () => {
      const s = readStore();
      s.likes[id] = (s.likes[id] || 0) + (action === "dec" ? -1 : 1);
      writeStore(s);
      const art = allDemoArtworks().find((a) => a._id === id);
      return { likes: art?.likes || 0 };
    }
  );

export const getFavorites = (email) =>
  call(
    () => http.get("/favorites", { params: { email } }),
    () => readStore().favorites.filter((f) => f.userEmail === email)
  );

export const addFavorite = (favorite) =>
  call(
    () => http.post("/favorites", favorite),
    () => {
      const s = readStore();
      const existing = s.favorites.find(
        (f) => f.artworkId === favorite.artworkId && f.userEmail === favorite.userEmail
      );
      if (existing) return { alreadyExists: true, insertedId: existing._id };
      const doc = { ...favorite, _id: `fav-${Date.now()}`, addedAt: new Date().toISOString() };
      s.favorites.unshift(doc);
      writeStore(s);
      return { insertedId: doc._id };
    }
  );

export const removeFavorite = (id) =>
  call(
    () => http.delete(`/favorites/${id}`),
    () => {
      const s = readStore();
      s.favorites = s.favorites.filter((f) => f._id !== id);
      writeStore(s);
      return { deletedCount: 1 };
    }
  );

/* --------------------- per-browser "liked" memory ------------------ */
const LIKED_KEY = "artify-liked";
export function hasLiked(id) {
  try {
    return JSON.parse(localStorage.getItem(LIKED_KEY) || "[]").includes(id);
  } catch {
    return false;
  }
}
export function setLiked(id, liked) {
  try {
    const list = new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || "[]"));
    liked ? list.add(id) : list.delete(id);
    localStorage.setItem(LIKED_KEY, JSON.stringify([...list]));
  } catch {
    /* ignore */
  }
}

export const CATEGORIES = ["Painting", "Digital", "Photography", "Sketch", "3D"];
