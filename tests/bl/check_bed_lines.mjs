// Checks scripts/bl/bed-lines.js. Run: node tests/bl/check_bed_lines.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

function load(name, global) {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(new URL(`../../scripts/bl/${name}`, import.meta.url), "utf8"), sandbox, { filename: name });
  return sandbox.window[global];
}
const data = load("bed-lines.js", "BL_BED_LINES");
const love = load("love-lines.js", "BL_LOVE_LINES");

const MAX_LINE = 100, MAX_SHORT = 60;
const min = {};
const group = (prefix, names, n) => names.split(" ").forEach((k) => { min[`${prefix}.${k}`] = n; });
const moods = "tease bossy needy sweet";
group("arrive", moods, 12);
group("talk", moods, 18);
group("you", moods, 12);
group("during", moods, 18);
for (const act of ["neck", "whisper", "ontop", "wait"]) { min[`${act}.say`] = 10; min[`${act}.do`] = 5; }
for (const act of ["slow", "tease", "lead"]) min[`${act}.say`] = 10;
Object.assign(min, {
  sure: 12, narrate: 16, breath: 18, rate: 12, cuddle: 18, "again.ask": 12, "again.yes": 12, "again.no": 10, second: 12, sleep: 14,
});
const isShort = (key) => /^(you|during)\./.test(key);

// Whole words. Explicit or crude terms, body parts the scene never names, youth, family, drink, and gendered words.
const BANNED = new RegExp("\\b(" + [
  "sex", "sexy", "sexual\\w*", "nud(?:e|es|ity)", "naked", "undress\\w*", "strip(?:s|ped|ping)?", "topless", "orgasm\\w*", "climax\\w*",
  "horny", "arous\\w*", "erotic\\w*", "porn\\w*", "fetish\\w*", "kink\\w*", "condom\\w*", "foreplay", "intercourse", "genital\\w*",
  "penis\\w*", "vagina\\w*", "cock", "dick", "pussy", "tits?", "boobs?", "breasts?", "nipples?", "chest", "butts?", "bum", "bottoms?", "arse", "ass",
  "thighs?", "hips?", "groin", "crotch", "waist", "bell(?:y|ies)", "stomach", "legs", "knees?", "laps?", "skin", "bod(?:y|ies)",
  "bras?", "panties", "knickers", "underwear", "lingerie", "thong", "grop\\w*", "moan\\w*", "groan\\w*", "thrust\\w*",
  "lick\\w*", "suck\\w*", "spank\\w*", "slut\\w*", "whore\\w*", "fuck\\w*", "shit\\w*", "bitch\\w*", "bastard\\w*", "screw\\w*", "shag\\w*",
  "a+h{2,}", "o+h{2,}", "u+h{2,}",
  "teen\\w*", "underage", "minors?", "schoolgirls?", "schoolboys?", "schools?", "classmates?", "childhood", "child", "children", "kids?", "jailbait",
  "daddy", "mommy", "stepbrother", "stepsister", "stepmother", "stepfather", "incest\\w*",
  "mum", "mom", "dad", "mothers?", "fathers?", "sisters?", "brothers?", "aunts?", "uncles?", "cousins?", "gran", "grans",
  "drunk\\w*", "tipsy", "wine", "beer", "whisk(?:e)?y", "champagne",
  "he", "him", "his", "hers?", "himself", "herself", "man", "woman", "boys?", "girls?", "husband", "wife", "handsome", "king", "queen", "sir", "madam",
].join("|") + ")\\b", "i");
const NECK_OK = /^neck\./; // the only pools that may name the neck
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u{FE0F}/u;
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9{}]+/g, " ").trim();

const errors = [];
const seen = new Map();
let total = 0;

// Every string anywhere in love-lines.js counts as taken.
(function walk(node, where) {
  if (typeof node === "string") seen.set(norm(node), `love-lines ${where}`);
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, where ? `${where}.${k}` : k);
})(love, "");
if (!seen.size) errors.push("window.BL_LOVE_LINES is missing or empty");

function check(text, where, max) {
  total++;
  if (typeof text !== "string" || !text.trim()) { errors.push(`${where}: not a filled string`); return; }
  if (text !== text.trim() || / {2}/.test(text)) errors.push(`${where}: stray spaces: ${text}`);
  if (text.length > max) errors.push(`${where}: ${text.length} characters, max ${max}: ${text}`);
  if (/[\u2013\u2014]|--/.test(text)) errors.push(`${where}: long dash: ${text}`);
  if (EMOJI.test(text)) errors.push(`${where}: emoji: ${text}`);
  const bad = text.match(BANNED) || (!NECK_OK.test(where) && text.match(/\bnecks?\b/i));
  if (bad) errors.push(`${where}: banned word "${bad[0]}": ${text}`);
  if (/[{}<>]/.test(text.replace(/\{(you|them)\}/g, ""))) errors.push(`${where}: unknown placeholder or markup: ${text}`);
  const key = norm(text);
  if (seen.has(key)) errors.push(`${where}: same line as ${seen.get(key)}: ${text}`);
  else seen.set(key, where);
}

if (!data) {
  errors.push("window.BL_BED_LINES is missing");
} else {
  for (const [key, n] of Object.entries(min)) {
    if (!Array.isArray(data[key])) errors.push(`${key}: missing`);
    else if (data[key].length < n) errors.push(`${key}: ${data[key].length} lines, needs ${n}`);
  }
  for (const [key, list] of Object.entries(data)) {
    if (!(key in min)) errors.push(`${key}: unknown key`);
    if (!Array.isArray(list)) continue;
    list.forEach((entry, i) => {
      const where = `${key}[${i}]`;
      if (key !== "rate") { check(entry, where, isShort(key) ? MAX_SHORT : MAX_LINE); return; }
      if (!entry || Object.keys(entry).sort().join() !== "them,you") { errors.push(`${where}: needs exactly you, them`); return; }
      check(entry.you, `${where}.you`, MAX_SHORT);
      check(entry.them, `${where}.them`, MAX_LINE);
    });
    if (/\.do$/.test(key)) list.forEach((t, i) => { if (!String(t).includes("{them}")) errors.push(`${key}[${i}]: narration needs {them}: ${t}`); });
  }
}

console.log(`bed-lines: ${total} lines, ${Object.keys(min).length} pools`);
if (errors.length) {
  console.error(errors.map((e) => "  FAIL " + e).join("\n"));
  console.error(`${errors.length} problem(s)`);
  process.exit(1);
}
console.log("OK: all checks passed");
