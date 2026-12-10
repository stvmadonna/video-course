// Builds SSML for Azure Speech from plain narration text, applying the pronunciation lexicon.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './script-parse.mjs';

export const xmlEscape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function loadVoiceConfig() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'voice.config.json'), 'utf8'));
}

export function loadLexicon() {
  const lex = JSON.parse(fs.readFileSync(path.join(ROOT, 'lexicon.json'), 'utf8'));
  for (const t of lex.terms) {
    const kinds = ['alias', 'ipa', 'spell'].filter((k) => t[k]);
    if (!t.term || kinds.length !== 1) throw new Error(`lexicon.json: "${t.term}" needs exactly one of alias, ipa or spell`);
  }
  return lex.terms;
}

const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/**
 * Narration text to SSML body text: XML-escaped, with every lexicon term wrapped in
 * <sub alias>, <phoneme> or <say-as>. Whole-word, case-sensitive, longest term first.
 * Returns {ssml, used} where `used` lists the terms that were matched.
 */
export function applyLexicon(text, terms) {
  const sorted = terms.slice().sort((a, b) => b.term.length - a.term.length);
  const byTerm = new Map(sorted.map((t) => [t.term, t]));
  const re = new RegExp(`(?<![A-Za-z0-9])(${sorted.map((t) => reEscape(t.term)).join('|')})(?![A-Za-z0-9])`, 'g');
  const used = [];
  let out = '';
  let last = 0;
  for (const m of text.matchAll(re)) {
    const t = byTerm.get(m[1]);
    out += xmlEscape(text.slice(last, m.index));
    const shown = xmlEscape(m[1]);
    if (t.alias) out += `<sub alias="${xmlEscape(t.alias)}">${shown}</sub>`;
    else if (t.ipa) out += `<phoneme alphabet="ipa" ph="${xmlEscape(t.ipa)}">${shown}</phoneme>`;
    else out += `<say-as interpret-as="characters">${shown}</say-as>`;
    used.push(t.term);
    last = m.index + m[1].length;
  }
  out += xmlEscape(text.slice(last));
  return {ssml: out, used};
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
