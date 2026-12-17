// CommonJS on purpose: with no import syntax, Node runs this .ts file
// directly instead of detecting module syntax and reparsing it as ESM.
const { readFileSync, writeFileSync, readdirSync, mkdirSync } = require('node:fs');

// Fastest log secret redactor.
//
// The three replacements run in the brief's order: keys, then emails on the
// text with keys already replaced, then cards on the text with both replaced.
//
// The file is read and written as latin1. Every character the patterns name
// is ASCII, and every byte at or above 128 is a non-word character to the
// patterns either way, so working byte by byte gives exactly the same
// matches as working on the decoded UTF-8 text, while every other byte is
// written back unchanged. A one-byte string also scans faster than a
// two-byte UTF-16 string full of non-ASCII text.
//
// Keys and cards use the brief's patterns (the card pattern with its digit
// groups written out, which matches in exactly the same places). The email
// pattern is the slow one as a regular expression: its local part backtracks
// over every word in the log. Emails are therefore found by hand, anchored
// on '@' with indexOf, which is exactly equivalent:
//   - a match holds exactly one '@', since neither side of the pattern
//     allows one, so matches are found in '@' order, leftmost first;
//   - the local part is the whole run of local-part characters ending at
//     the '@' (a shorter one would end inside the run, where the next
//     character is not '@'), cut off at the end of the previous match;
//   - the domain part is greedy, so it takes the rightmost dot that still
//     has a domain character before it and two letters after it, and then
//     every letter that follows that dot.

const isLocal = new Uint8Array(256);
const isDomain = new Uint8Array(256);
const isLetter = new Uint8Array(256);
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-') {
  isLocal[c.charCodeAt(0)] = 1;
}
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-') {
  isDomain[c.charCodeAt(0)] = 1;
}
for (let i = 65; i <= 90; i++) isLetter[i] = 1;
for (let i = 97; i <= 122; i++) isLetter[i] = 1;

function redactEmails(s) {
  const n = s.length;
  // Output is built by concatenation, so the untouched stretches stay as
  // slices of the input and are copied once, when the result is flattened
  // by the card pass, instead of once for a join and again after it.
  let out = '';
  let last = 0; // end of the previous match; output is copied from here
  let resume = 0; // search for the next '@' from here
  for (;;) {
    const at = s.indexOf('@', resume);
    if (at < 0) break;
    let a = at;
    while (a > last && isLocal[s.charCodeAt(a - 1)]) a--;
    if (a === at) {
      resume = at + 1;
      continue;
    }
    let b = at + 1;
    while (b < n && isDomain[s.charCodeAt(b)]) b++;
    // Rightmost dot with a domain character before it (position at + 2 or
    // later) and two letters after it (both inside the domain run).
    let p = -1;
    for (let q = b - 3; q >= at + 2; q--) {
      if (s.charCodeAt(q) === 46 && isLetter[s.charCodeAt(q + 1)] && isLetter[s.charCodeAt(q + 2)]) {
        p = q;
        break;
      }
    }
    if (p < 0) {
      resume = at + 1;
      continue;
    }
    let e = p + 3;
    while (e < b && isLetter[s.charCodeAt(e)]) e++;
    out += s.slice(last, a) + '[EMAIL]';
    last = e;
    resume = e;
  }
  return last === 0 ? s : out + s.slice(last);
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let inputPath = process.env.INPUT_PATH || '';
let outputPath = process.env.OUTPUT_PATH || '';
if (!inputPath) {
  const names = readdirSync(inputDir);
  let name = names[0];
  for (const candidate of names) {
    if (candidate.endsWith('.in')) {
      name = candidate;
      break;
    }
  }
  inputPath = inputDir + '/' + name;
  if (!outputPath) {
    outputPath = outputDir + '/' + name.replace(/\.in$/, '.out');
  }
} else if (!outputPath) {
  outputPath = outputDir + '/entry.out';
}

const text = readFileSync(inputPath, 'latin1');
const redacted = redactEmails(
  text.replace(/(?:sk_|pk_|mfk_)[A-Za-z0-9_-]{12,}/g, '[KEY]')
).replace(/\b\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d\b/g, '[CARD]');

try {
  writeFileSync(outputPath, redacted, 'latin1');
} catch (err) {
  if (err && err.code === 'ENOENT') {
    mkdirSync(outputPath.slice(0, outputPath.lastIndexOf('/')), { recursive: true });
    writeFileSync(outputPath, redacted, 'latin1');
  } else {
    throw err;
  }
}
