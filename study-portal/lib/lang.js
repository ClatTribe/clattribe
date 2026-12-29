
import { useCallback, useSyncExternalStore } from "react";

const KEY = "ct-lang";
const EVT = "ct-lang-change";

export function getLang() {
  if (typeof window === "undefined") return "en";
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "hi" ? "hi" : "en";
  } catch (e) {
    return "en";
  }
}

export function setLang(next) {
  const v = next === "hi" ? "hi" : "en";
  try {
    window.localStorage.setItem(KEY, v);
  } catch (e) {
    // storage may be unavailable (private mode), event still fires,
    // so the choice works for this page-load at least.
  }
  window.dispatchEvent(new Event(EVT));
}

// Pure helper (unit-tested in scripts/ssr-check.js): pick the string
// for an explicit lang. useLang()'s t() is this, curried on lang.
export function pick(lang, hi, en) {
  return lang === "hi" ? hi : en;
}

function subscribe(cb) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb); // cross-tab sync for free
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

function getServerSnapshot() {
  return "en";
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, getServerSnapshot);
  const t = useCallback((hi, en) => (lang === "hi" ? hi : en), [lang]);
  return { lang, setLang, t };
}
