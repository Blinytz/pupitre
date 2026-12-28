// Questions (table commune wikideck_questions), associations d'idées et progression.
// La progression vit dans Supabase (pupitre_etat) ; cet appareil en garde une copie
// pour jouer hors connexion. La version modifiée le plus récemment gagne.
import { appel, utilisateur } from './serveur.js';

const CLE = 'pupitre-etat';
const VIDE = { emissions: [], der: {}, rates: {}, chaines: {}, themes: {}, repris: false, maj: 0 };
export let M = structuredClone(VIDE);
let relie = false, minuterie = null, message = '';
export const etatSauvegarde = () => message;

function lireLocal() {
  try { const l = JSON.parse(localStorage.getItem(CLE) || 'null'); return l && l.qui === utilisateur()?.id ? l.etat : null; } catch { return null; }
}
function ecrireLocal() { try { localStorage.setItem(CLE, JSON.stringify({ qui: utilisateur()?.id, etat: M })); } catch {} }

export function garder() { M.maj = Date.now(); ecrireLocal(); clearTimeout(minuterie); minuterie = setTimeout(envoyer, 3000); }

// Rien ne part tant que la copie du serveur n'a pas été lue : un appareil neuf
// ou hors connexion ne peut donc pas l'écraser.
export async function envoyer() {
  clearTimeout(minuterie);
  if (!relie) return;
  try {
    await appel('/rest/v1/pupitre_etat?on_conflict=user_id', { method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ etat: M, updated_at: new Date().toISOString() }) });
    message = '';
  } catch { message = 'Pas de connexion : tes résultats sont gardés sur ce téléphone et partiront plus tard.'; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && minuterie) envoyer(); });
window.addEventListener('online', async () => { if (!relie) await relier().catch(() => {}); envoyer(); });

async function relier() {
  const [ligne] = await appel('/rest/v1/pupitre_etat?select=etat');
  if (ligne && (ligne.etat.maj || 0) >= (M.maj || 0)) { M = { ...structuredClone(VIDE), ...ligne.etat }; ecrireLocal(); }
  const aRattraper = !!ligne && (M.maj || 0) > (ligne.etat.maj || 0);   // joué hors connexion
  relie = true; message = '';
  if (aRattraper) await envoyer();
  if (!M.repris) {
    // Première fois : on reprend les questions ratées du carnet de Wikideck, sans y toucher.
    const [w] = await appel('/rest/v1/wikideck_etat?select=carnet:etat->carnets->super');
    for (const id of Object.keys(w?.carnet || {})) M.rates[id] ??= 2;
    M.repris = true; garder(); await envoyer();
  }
}

/* ---------- cache des questions (IndexedDB : trop lourd pour localStorage) ---------- */
const base = () => new Promise((ok, non) => { const r = indexedDB.open('pupitre', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
async function cache(valeur) {
  const b = await base();
  return new Promise((ok, non) => { const t = b.transaction('c', valeur ? 'readwrite' : 'readonly').objectStore('c'); const r = valeur ? t.put(valeur, 'questions') : t.get('questions'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
}
async function toutLire(chemin) {
  const tout = [];
  for (let d = 0; ; d += 1000) {
    const lot = await appel(chemin, { headers: { Range: `${d}-${d + 999}` } });
    tout.push(...lot);
    if (lot.length < 1000) return tout;
  }
}
async function telecharger() {
  const [qs, ch] = await Promise.all([
    toutLire('/rest/v1/wikideck_questions?select=i:id,t:theme,d:difficulte,q:question,r:reponse,v:variantes&actif=eq.true&order=id'),
    toutLire('/rest/v1/pupitre_chaines?select=question_id,chaine&order=question_id')]);
  const c = new Map(ch.map((x) => [x.question_id, x.chaine]));
  // une réponse trop longue ne s'écrit pas en quelques secondes
  const liste = qs.filter((q) => q.r.length <= 28 || c.has(q.i)).map((q) => (c.has(q.i) ? { ...q, c: c.get(q.i) } : q));
  if (!liste.length) throw new Error('Le serveur n\'a renvoyé aucune question.');
  await cache({ le: Date.now(), liste }).catch(() => {});
  return liste;
}

export async function charger() {
  M = { ...structuredClone(VIDE), ...(lireLocal() || {}) };
  const garde = await cache().catch(() => null);
  const lien = relier().catch(() => { message = 'Pas de connexion : tes résultats sont gardés sur ce téléphone et partiront plus tard.'; });
  const reseau = telecharger();
  if (!garde) { const l = await reseau; await lien; return l; }
  await lien;
  // copie de moins d'un jour : on joue tout de suite, la mise à jour servira la prochaine fois
  if (Date.now() - garde.le < 864e5) { reseau.catch(() => {}); return garde.liste; }
  return reseau.catch(() => garde.liste);
}
