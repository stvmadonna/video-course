// Builds SSML for Azure Speech from plain narration text, applying the pronunciation lexicon,
// and the plain-text equivalent for providers that take no SSML (Piper).
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './script-parse.mjs';

export const xmlEscape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function loadVoiceConfig() {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'voice.config.json'), 'utf8'));
  cfg.provider ??= 'azure'; // configs from before Piper have no provider
  if (!['azure', 'piper'].includes(cfg.provider)) throw new Error(`voice.config.json: provider must be "azure" or "piper", not "${cfg.provider}"`);
  if (cfg.provider === 'piper' && !cfg.piper?.voice) throw new Error('voice.config.json: provider "piper" needs a "piper" block with a voice (for example "en_US-ryan-high")');
  return cfg;
}

/**
 * The series lexicon (lexicon.json), plus the episode's own episodes/<id>/lexicon.json when
 * `id` is given and that file exists. An episode's entry replaces a series entry for the same term.
 */
export function loadLexicon(id) {
  const read = (file, label) => {
    const lex = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(lex.terms)) throw new Error(`${label}: needs a "terms" array`);
    for (const t of lex.terms) {
      const kinds = ['alias', 'ipa', 'spell'].filter((k) => t[k]);
      if (!t.term || kinds.length !== 1) throw new Error(`${label}: "${t.term}" needs exactly one of alias, ipa or spell`);
      if (t.say != null && (!t.ipa || typeof t.say !== 'string' || !t.say.trim())) throw new Error(`${label}: "${t.term}": "say" is plain text for an ipa term (alias and spell need none)`);
    }
    return lex.terms;
  };
  const byTerm = new Map(read(path.join(ROOT, 'lexicon.json'), 'lexicon.json').map((t) => [t.term, t]));
  if (id) {
    const own = path.join(ROOT, 'episodes', id, 'lexicon.json');
    if (fs.existsSync(own)) for (const t of read(own, `episodes/${id}/lexicon.json`)) byTerm.set(t.term, t);
  }
  return [...byTerm.values()];
}

const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/**
 * Walks `text`, passing the stretches between lexicon terms through `plain` and each matched
 * term through `term(t, shown)`. Whole-word, case-sensitive, longest term first.
 * Returns {out, used} where `used` lists the terms that were matched.
 */
function rewrite(text, terms, plain, term) {
  if (!terms.length) return {out: plain(text), used: []};
  const sorted = terms.slice().sort((a, b) => b.term.length - a.term.length);
  const byTerm = new Map(sorted.map((t) => [t.term, t]));
  const re = new RegExp(`(?<![A-Za-z0-9])(${sorted.map((t) => reEscape(t.term)).join('|')})(?![A-Za-z0-9])`, 'g');
  const used = [];
  let out = '';
  let last = 0;
  for (const m of text.matchAll(re)) {
    const t = byTerm.get(m[1]);
    out += plain(text.slice(last, m.index)) + term(t, m[1]);
    used.push(t.term);
    last = m.index + m[1].length;
  }
  out += plain(text.slice(last));
  return {out, used};
}

/**
 * Narration text to SSML body text: XML-escaped, with every lexicon term wrapped in
 * <sub alias>, <phoneme> or <say-as>. Returns {ssml, used}.
 */
export function applyLexicon(text, terms) {
  const {out, used} = rewrite(text, terms, xmlEscape, (t, term) => {
    const shown = xmlEscape(term);
    if (t.alias) return `<sub alias="${xmlEscape(t.alias)}">${shown}</sub>`;
    if (t.ipa) return `<phoneme alphabet="ipa" ph="${xmlEscape(t.ipa)}">${shown}</phoneme>`;
    return `<say-as interpret-as="characters">${shown}</say-as>`;
  });
  return {ssml: out, used};
}

// espeak (Piper's phonemizer) reads a lone capital A as the article "uh" (unless punctuation
// follows). In a spelled-out term ("A T S", "A C") it is always the letter; in the narration it is
// the letter unless it starts a sentence ("side A and side B", but "A transformer steps it down").
// Letters become "Eh", which espeak reads as the letter's sound (eɪ) as plain text; a [[ ˈeɪ ]]
// block would also work but splits the text around it (see applyLexiconPlain).
const loneA = /(?<![A-Za-z0-9'’])A(?![A-Za-z0-9'’])/g;
const letterA = (s) => s.replace(loneA, 'Eh');
const letterAMidSentence = (s) => s.replace(loneA, (a, i) => (/(^|[.!?]["'”’)\]]*)\s*["'“‘(\[]*$/.test(s.slice(0, i)) ? a : 'Eh'));

/**
 * Narration text to plain text for a provider without SSML (Piper): alias -> the alias,
 * spell -> the letters with spaces, ipa -> `say` if given, else Piper phonemes [[ ipa ]]
 * (espeak wants stress marks in them, e.g. krˈɑː). Prefer `say`: piper phonemizes the text on
 * each side of a [[ ]] block on its own, so a lone "a" just before one is read as the letter and
 * punctuation just after one is lost (moved inside the block here). Returns {text, used}.
 */
export function applyLexiconPlain(text, terms) {
  const {out, used} = rewrite(letterAMidSentence(text), terms, (s) => s, (t, term) => {
    if (t.alias) return letterA(t.alias);
    if (t.ipa) return t.say || `[[ ${t.ipa} ]]`;
    return letterA([...term].filter((c) => c.trim()).join(' '));
  });
  return {text: out.replace(/ \]\]([,.;:!?]+)/g, '$1 ]]'), used};
}

/** A complete SSML document for one narration segment. */
export function buildSsml(text, cfg, terms, voiceOverride) {
  const voice = voiceOverride || cfg.voice;
  const {ssml, used} = applyLexicon(text, terms);
  const prosody = [];
  if (cfg.rate && cfg.rate !== '0%') prosody.push(`rate="${xmlEscape(cfg.rate)}"`);
  if (cfg.pitch && cfg.pitch !== '0%') prosody.push(`pitch="${xmlEscape(cfg.pitch)}"`);
  const inner = prosody.length ? `<prosody ${prosody.join(' ')}>${ssml}</prosody>` : ssml;
  const doc =
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${xmlEscape(cfg.locale || 'en-US')}">` +
    `<voice name="${xmlEscape(voice)}">${inner}</voice></speak>`;
  return {doc, used, voice};
}
