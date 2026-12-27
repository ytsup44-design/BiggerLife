// Checks scripts/bl/love-lines.js. Run: node tests/bl/check_love_lines.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = new URL("../../scripts/bl/love-lines.js", import.meta.url);
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(file, "utf8"), sandbox, { filename: "love-lines.js" });
const data = sandbox.window.BL_LOVE_LINES;

const MAX_LINE = 110, MAX_BUTTON = 70, MIN_REPLIES = 3, MIN_TOTAL = 1000;
const min = {};
const group = (prefix, names, n) => names.split(" ").forEach((k) => { min[`${prefix}.${k}`] = n; });
const roles = "spouse lover ex friend new coworker boss employee";
group("enter", roles, 8);
group("during", roles, 7);
group("morning", roles, 7);
group("no", roles, 6);
group("start", roles, 6);
group("voice", "shy confident romantic casual", 14);
group("trait", "outgoing guarded ambitious patient playful private", 6);
group("place", "smallhome nicehome mansion theirs dorm motel suite cabin beachhouse yacht island office car", 6);
group("hint", "modern", 24);
group("hint", "old", 14);
group("funny", "zipper phone giggles", 6);
group("sweet", "ily comfort met", 10);
group("pillow", "joke secret future howwas", 10);
group("age", "young mid mature old", 8);
group("old", "enter", 12);
group("old", "during morning", 10);
group("risky", "caught", 10);
group("risky", "trouble thrill", 8);
Object.assign(min, { breakfast: 14, awkward: 16, note: 16, talk: 12, anniversary: 10, makeup: 10, baby: 10, again: 12, first: 12 });

const TOPICS = "room nerves compliment music comfort joke secret future howwas iloveyou morning talk".split(" ");
const TONES = "sweet tease honest bold".split(" ");

// Whole words. Explicit or crude terms, body parts the scene never names, and anything about youth or being related.
const BANNED = new RegExp("\\b(" + [
  "sex", "sexual\\w*", "nud(?:e|es|ity)", "naked", "undress\\w*", "strip(?:s|ped|ping)?", "topless", "orgasm\\w*", "climax\\w*",
  "horny", "arous\\w*", "erotic\\w*", "porn\\w*", "fetish\\w*", "kink\\w*", "condom\\w*", "foreplay", "intercourse", "genital\\w*",
  "penis\\w*", "vagina\\w*", "cock", "dick", "pussy", "tits?", "boobs?", "breasts?", "nipples?", "chest", "butt", "bum", "arse", "ass",
  "thighs?", "hips?", "groin", "crotch", "waist", "bell(?:y|ies)", "stomach", "necks?", "legs?", "knees?", "laps?", "skin", "bod(?:y|ies)",
  "bras?", "panties", "knickers", "underwear", "lingerie", "thong", "grop\\w*", "moan\\w*", "groan\\w*", "thrust\\w*",
  "lick\\w*", "suck\\w*", "spank\\w*", "slut\\w*", "whore\\w*", "fuck\\w*", "shit\\w*", "bitch\\w*", "bastard\\w*", "screw\\w*", "shag\\w*",
  "teen\\w*", "underage", "minors?", "schoolgirls?", "schoolboys?", "schools?", "classmates?", "childhood", "kids?", "jailbait",
  "daddy", "mommy", "stepbrother", "stepsister", "stepmother", "stepfather", "incest\\w*",
  "mum", "mom", "dad", "mothers?", "fathers?", "sisters?", "brothers?", "aunts?", "uncles?", "cousins?", "gran", "grans",
].join("|") + ")\\b", "i");
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u{FE0F}/u;

const errors = [];
const seen = new Map();
let total = 0;

function check(text, where, max) {
  total++;
  if (typeof text !== "string" || !text.trim()) { errors.push(`${where}: not a filled string`); return; }
  if (text !== text.trim() || / {2}/.test(text)) errors.push(`${where}: stray spaces: ${text}`);
  if (text.length > max) errors.push(`${where}: ${text.length} characters, max ${max}: ${text}`);
  if (EMOJI.test(text)) errors.push(`${where}: emoji: ${text}`);
  const bad = text.match(BANNED);
  if (bad) errors.push(`${where}: banned word "${bad[0]}": ${text}`);
  const odd = text.replace(/\{(you|them)\}/g, "");
  if (/[{}<>]/.test(odd)) errors.push(`${where}: unknown placeholder or markup: ${text}`);
  const key = text.toLowerCase().replace(/[^a-z0-9{}]+/g, " ").trim();
  if (seen.has(key)) errors.push(`${where}: same line as ${seen.get(key)}: ${text}`);
  else seen.set(key, where);
}

if (!data) {
  errors.push("window.BL_LOVE_LINES is missing");
} else {
  for (const [key, n] of Object.entries(min)) {
    if (!Array.isArray(data[key])) errors.push(`${key}: missing`);
    else if (data[key].length < n) errors.push(`${key}: ${data[key].length} lines, needs ${n}`);
  }
  for (const [key, list] of Object.entries(data)) {
    if (key === "replies") continue;
    if (!(key in min)) errors.push(`${key}: unknown key`);
    if (Array.isArray(list)) list.forEach((t, i) => check(t, `${key}[${i}]`, MAX_LINE));
  }
  const replies = data.replies || {};
  for (const t of Object.keys(replies)) if (!TOPICS.includes(t)) errors.push(`replies.${t}: unknown topic`);
  for (const topic of TOPICS) {
    for (const t of Object.keys(replies[topic] || {})) if (!TONES.includes(t)) errors.push(`replies.${topic}.${t}: unknown tone`);
    for (const tone of TONES) {
      const list = (replies[topic] || {})[tone];
      const where = `replies.${topic}.${tone}`;
      if (!Array.isArray(list)) { errors.push(`${where}: missing`); continue; }
      if (list.length < MIN_REPLIES) errors.push(`${where}: ${list.length} entries, needs ${MIN_REPLIES}`);
      list.forEach((entry, i) => {
        if (Object.keys(entry).sort().join() !== "bold,shy,you") errors.push(`${where}[${i}]: needs exactly you, shy, bold`);
        check(entry.you, `${where}[${i}].you`, MAX_BUTTON);
        check(entry.shy, `${where}[${i}].shy`, MAX_LINE);
        check(entry.bold, `${where}[${i}].bold`, MAX_LINE);
      });
    }
  }
  if (total < MIN_TOTAL) errors.push(`only ${total} lines, needs ${MIN_TOTAL}`);
}

console.log(`love-lines: ${total} lines, ${seen.size} unique, ${Object.keys(min).length} pools, ${TOPICS.length * TONES.length} reply groups`);
if (errors.length) {
  console.error(errors.map((e) => "  FAIL " + e).join("\n"));
  console.error(`${errors.length} problem(s)`);
  process.exit(1);
}
console.log("OK: all checks passed");
