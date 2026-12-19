#!/usr/bin/env node
/*
 * Split the single-file artifact (index.html) into index.html + css/*.css + js/**.js, 1:1.
 *
 *   node tools/split-artifact.js [--in site/index.html] [--out <dir>] [--plan tools/split-plan.json]
 *
 * Without --out it only analyses and verifies (dry run). With --out it writes index.html, css/
 * and js/ into <dir> (assets are not touched). Use --out site to split in place (git can undo it).
 *
 * What it guarantees (and verifies, otherwise it stops):
 *  - every <style>/<script> block is moved byte for byte; only two mechanical changes:
 *      1. relative url(...) in CSS gets "../" because the CSS now lives in css/
 *      2. the big game script loses its outer "{" and "}" lines so it can be split into files
 *  - joining the game files again gives exactly the original block content
 *  - every cut is at the top level of the game block (not inside a function, string or comment)
 *  - every JS file passes `node --check`
 *  - a report of "load-time forward references": code that runs while the page loads and needs a
 *    function from a later file. In one block that worked (functions are hoisted); across files it
 *    would not. Must be empty, or each case checked by hand.
 * No dependencies, Node 18+.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const os = require("os");

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, l) => (v.startsWith("--") ? a.concat([[v.slice(2), l[i + 1] && !l[i + 1].startsWith("--") ? l[i + 1] : true]]) : a), []));
const ROOT = path.resolve(__dirname, "..");
const IN = path.resolve(args.in || path.join(ROOT, "site/index.html"));
const PLAN = JSON.parse(fs.readFileSync(path.resolve(args.plan || path.join(__dirname, "split-plan.json")), "utf8"));
const OUT = args.out ? path.resolve(args.out) : null;

const problems = [];
const fail = (m) => { console.error("STOP: " + m); process.exit(1); };
const html = fs.readFileSync(IN, "utf8");

// ---------- 1. find the inline <style> and <script> blocks ----------
const blockRe = /<(style|script)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
const blocks = [];
for (let m; (m = blockRe.exec(html)); ) {
  const attrs = m[2] || "";
  if (m[1].toLowerCase() === "script" && /\bsrc\s*=/.test(attrs)) continue; // already external
  blocks.push({ tag: m[1].toLowerCase(), attrs, body: m[3], start: m.index, end: m.index + m[0].length });
}
const styles = blocks.filter((b) => b.tag === "style");
const scripts = blocks.filter((b) => b.tag === "script");
if (styles.length !== PLAN.styles.length) fail(`found ${styles.length} <style> blocks, plan has ${PLAN.styles.length}. Update tools/split-plan.json.`);
if (scripts.length !== PLAN.scripts.length) fail(`found ${scripts.length} inline <script> blocks, plan has ${PLAN.scripts.length}. Update tools/split-plan.json.`);

// ---------- 2. JS tokenizer (enough to know depth, strings, comments, templates, regex) ----------
const KW_RE = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
function tokenize(s) {
  const toks = [], lineDepth = [0]; // lineDepth[n] = depth at the start of line n (0-based), -1 = inside string/comment/template
  let i = 0, line = 0, depth = 0, prev = null;
  const tstack = [], n = s.length;
  const push = (type, v, at) => { const t = { type, v, depth, line, at }; toks.push(t); prev = t; };
  const nl = (inside) => { line++; lineDepth[line] = inside ? -1 : depth; };
  const reOk = () => !prev || (prev.type === "id" ? KW_RE.has(prev.v) : prev.type === "p" ? !(prev.v === ")" || prev.v === "]" || prev.v === "}") : false);
  const tpl = () => { while (i < n) { const c = s[i]; if (c === "\\") { i += 2; continue; } if (c === "\n") nl(true); if (c === "`") { i++; return; } if (c === "$" && s[i + 1] === "{") { i += 2; tstack.push(depth); depth++; return; } i++; } };
  while (i < n) {
    const c = s[i];
    if (c === "\n") { i++; nl(false); continue; }
    if (c === " " || c === "\t" || c === "\r") { i++; continue; }
    if (c === "/" && s[i + 1] === "/") { while (i < n && s[i] !== "\n") i++; continue; }
    if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); for (let k = i; k < e; k++) if (s[k] === "\n") nl(true); i = e + 2; continue; }
    if (c === '"' || c === "'") { const at = i; i++; while (i < n && s[i] !== c) { if (s[i] === "\\") i++; i++; } i++; push("str", s.slice(at, i), at); continue; }
    if (c === "`") { push("tpl", "`", i); i++; tpl(); continue; }
    if (c === "/" && reOk()) { const at = i; i++; let cls = false; while (i < n) { const d = s[i]; if (d === "\\") { i += 2; continue; } if (d === "[") cls = true; else if (d === "]") cls = false; else if (d === "/" && !cls) break; i++; } i++; while (/[a-z]/i.test(s[i] || "")) i++; push("re", "/", at); continue; }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(s[i + 1]))) { const at = i; while (i < n && /[0-9a-zA-Z_.]/.test(s[i])) i++; push("num", "0", at); continue; }
    if (/[A-Za-z_$\u00c0-\uffff]/.test(c)) { let j = i; while (j < n && /[A-Za-z0-9_$\u00c0-\uffff]/.test(s[j])) j++; push("id", s.slice(i, j), i); i = j; continue; }
    if (c === "{") { push("p", "{", i); depth++; i++; continue; }
    if (c === "}") {
      if (tstack.length && tstack[tstack.length - 1] === depth - 1) { depth--; tstack.pop(); i++; tpl(); prev = { type: "tpl" }; continue; }
      depth--; push("p", "}", i); i++; continue;
    }
    if (c === "(" || c === "[") { push("p", c, i); depth++; i++; continue; }
    if (c === ")" || c === "]") { depth--; push("p", c, i); i++; continue; }
    const three = s.substr(i, 3), two = s.substr(i, 2);
    if (["===", "!==", "...", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??="].includes(three)) { push("p", three, i); i += 3; continue; }
    if (["=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "**", "<<", ">>"].includes(two)) { push("p", two, i); i += 2; continue; }
    push("p", c, i); i++;
  }
  return { toks, lineDepth, endDepth: depth, open: tstack.length };
}

// ---------- 3. the game block: strip the outer braces, cut at the planned lines ----------
const gameIdx = PLAN.scripts.findIndex((p) => p.parts);
const game = scripts[gameIdx];
const gl = game.body.split("\n");
// expected shape: "\n{\n ... \n}\n"
const first = gl.findIndex((l) => l.trim() !== "");
let last = gl.length - 1; while (gl[last].trim() === "") last--;
if (gl[first] !== "{" || gl[last] !== "}") fail("the game script is not wrapped in a single outer { } block any more. The plan needs a review.");
const inner = gl.slice(first + 1, last); // lines of the block body
const innerText = inner.join("\n");
const GAME_LINE0 = html.slice(0, game.start).split("\n").length + first; // file line of the first body line, minus 1
const tk = tokenize(innerText);
if (tk.endDepth !== 0 || tk.open) fail(`tokenizer ended at depth ${tk.endDepth} in the game block: cannot trust the cut points.`);
// the outer braces must really pair up: no line of the body may start below depth 0
const cuts = PLAN.scripts[gameIdx].parts.map((p, k) => {
  if (k === 0) return 0;
  const hits = inner.map((l, n) => (l.startsWith(p.from) ? n : -1)).filter((n) => n >= 0);
  if (hits.length !== 1) fail(`anchor for ${p.file} ("${p.from}") found ${hits.length} times (needs exactly 1).`);
  const n = hits[0];
  if (tk.lineDepth[n] !== 0) fail(`anchor for ${p.file} is not at the top level of the game block (depth ${tk.lineDepth[n]}).`);
  return n;
});
for (let k = 1; k < cuts.length; k++) if (cuts[k] <= cuts[k - 1]) fail(`anchors out of order at ${PLAN.scripts[gameIdx].parts[k].file}`);
const parts = PLAN.scripts[gameIdx].parts.map((p, k) => ({ ...p, lines: inner.slice(cuts[k], k + 1 < cuts.length ? cuts[k + 1] : inner.length) }));
if (parts.map((p) => p.lines.join("\n")).join("\n") !== innerText) fail("joining the parts does not give the original game block.");

// ---------- 4. forward-reference report ----------
// top-level statements: start at a depth-0 token that is first on its line or follows ";" at depth 0
const T = tk.toks;
const partOfLine = (ln) => { let k = 0; while (k + 1 < cuts.length && ln >= cuts[k + 1]) k++; return k; };
const stmts = [];
for (let k = 0; k < T.length; k++) {
  const t = T[k], p = T[k - 1];
  if (t.depth !== 0) continue;
  if (!p || p.line < t.line || (p.depth === 0 && p.v === ";")) stmts.push(k);
}
const funcs = new Map(); // name -> {part, from, to}
const S = stmts.map((k, j) => {
  const to = j + 1 < stmts.length ? stmts[j + 1] : T.length;
  let m = k, isFn = false, name = null;
  if (T[m].v === "async") m++;
  if (T[m].v === "function") { isFn = true; m++; if (T[m].v === "*") m++; name = T[m].v; }
  const s = { from: k, to, isFn, name, part: partOfLine(T[k].line), line: T[k].line };
  if (isFn) funcs.set(name, s);
  return s;
});
// Which code runs right away? Skip the bodies of nested functions (callbacks, handlers), except
// functions that are called on the spot: IIFEs and callbacks of forEach/map/filter/… .
const closeOf = (k) => { const d = T[k].depth, c = { "{": "}", "(": ")", "[": "]" }[T[k].v]; for (let j = k + 1; j < T.length; j++) if (T[j].depth === d && T[j].v === c) return j; return T.length - 1; };
const SYNC = new Set(["forEach", "map", "filter", "reduce", "reduceRight", "some", "every", "find", "findIndex", "findLast", "sort", "flatMap", "replace", "replaceAll", "from", "call", "apply"]);
const NOT_METHOD = new Set(["if", "for", "while", "switch", "catch", "with", "function"]);
function fnAt(k) { // if a function starts at token k: [bodyStart, bodyEnd, startOfWholeFunction] else null
  const t = T[k];
  if (t.v === "function" && t.type === "id") { let j = k + 1; while (T[j] && T[j].v !== "(") j++; const pe = closeOf(j); return [pe + 1, closeOf(pe + 1), k]; }
  if (t.v === "=>") {
    let s = k - 1; if (T[s].v === ")") { while (s > 0 && !(T[s].v === "(" && T[s].depth === T[k].depth)) s--; } if (T[s - 1] && T[s - 1].v === "async") s--;
    if (T[k + 1] && T[k + 1].v === "{") return [k + 1, closeOf(k + 1), s];
    let j = k + 1; while (j < T.length && !(T[j].depth < t.depth) && !(T[j].depth === t.depth && (T[j].v === "," || T[j].v === ";"))) j++; return [k + 1, j - 1, s];
  }
  if (t.v === ")" && T[k + 1] && T[k + 1].v === "{") { // method shorthand: name(args){...}
    let s = k - 1; while (s > 0 && !(T[s].v === "(" && T[s].depth === t.depth)) s--;
    const nm = T[s - 1]; if (nm && nm.type === "id" && !NOT_METHOD.has(nm.v) && (!T[s - 2] || T[s - 2].v !== "function")) return [k + 1, closeOf(k + 1), s - 1];
  }
  return null;
}
function runsNow(f) { // [bodyStart, bodyEnd, start]: is it executed right away?
  const after = T[f[1] + 1], after2 = T[f[1] + 2], before = T[f[2] - 1], before2 = T[f[2] - 2];
  if (after && after.v === ")" && after2 && (after2.v === "(" || after2.v === ".")) return true; // (function(){})() / (()=>{})() / .call
  if (after && after.v === "(") return true;
  if (before && before.v === "(" && before2 && before2.type === "id" && SYNC.has(before2.v)) return true; // arr.forEach(x=>…)
  return false;
}
const ASYNC = new Set(["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback", "queueMicrotask", "then", "catch", "finally", "addEventListener"]);
let asyncSink = null; // collects async callbacks while scanning load-time code
const refsCache = new Map();
function liveRefs(from, to) {
  const key = from + ":" + to; if (!asyncSink && refsCache.has(key)) return refsCache.get(key);
  const r = new Set();
  for (let k = from; k < to; k++) {
    const t = T[k];
    if (k > from) {
      const f = fnAt(k);
      if (f && !runsNow(f)) {
        const b = T[f[2] - 1], call = T[f[2] - 2];
        if (asyncSink && b && (b.v === "(" || b.v === ",")) { let c = f[2] - 1; if (b.v === ",") { while (c > 0 && !(T[c].v === "(" && T[c].depth === T[f[2]].depth - 1)) c--; } const nm = T[c - 1]; if (nm && ASYNC.has(nm.v)) asyncSink.push({ name: nm.v, body: [f[0], f[1]] }); }
        k = Math.max(k, f[1]); continue;
      }
      if (asyncSink && t.type === "id" && funcs.has(t.v) && T[k - 1] && T[k - 1].v === "(" && T[k - 2] && ASYNC.has(T[k - 2].v)) { asyncSink.push({ name: T[k - 2].v, fn: t.v }); continue; }
    }
    const isKey = T[k + 1] && T[k + 1].v === ":" && T[k - 1] && (T[k - 1].v === "{" || T[k - 1].v === ",");
    if (t.type === "id" && funcs.has(t.v) && !isKey && !(T[k - 1] && (T[k - 1].v === "." || T[k - 1].v === "?."))) r.add(t.v);
  }
  if (!asyncSink) refsCache.set(key, r); return r;
}
const refsOf = (s) => { if (!s.isFn) return liveRefs(s.from, s.to); const f = fnAt(s.from + (T[s.from].v === "async" ? 1 : 0)); return liveRefs(f[0], f[1]); };
// ---------- 3b. hoists: move single function declarations into an earlier file ----------
// Inside one block every function declaration is hoisted to the top of the block, so its position
// has no effect. Across files it matters, so functions that earlier files call during load move up.
parts.forEach((p) => (p.text = p.lines.join("\n")));
const hoisted = [];
PLAN.scripts[gameIdx].parts.forEach((q, target) => (q.hoist || []).forEach((name) => {
  const d = funcs.get(name);
  if (!d) fail(`hoist: no top-level function ${name}()`);
  const a = T[d.from].at, b = T[d.to - 1].at + 1; // from "function" to its closing "}"
  if (T[d.to - 1].v !== "}") fail(`hoist: ${name}() does not end with "}"`);
  const src = d.part;
  if (src <= target) fail(`hoist: ${name}() is already in ${parts[src].file} or earlier`);
  const lineStart = innerText.lastIndexOf("\n", a - 1) + 1, partStart = innerText.split("\n").slice(0, cuts[src]).join("\n").length + (cuts[src] ? 1 : 0);
  const fnText = innerText.slice(a, b);
  const marker = `/* ${name}() moved to ${parts[target].file} (needed there while the page loads) */`;
  const rel = a - partStart;
  if (parts[src].text.slice(rel, rel + fnText.length) !== fnText) fail(`hoist: could not locate ${name}() in ${parts[src].file}`);
  parts[src].text = parts[src].text.slice(0, rel) + marker + parts[src].text.slice(rel + fnText.length);
  const intro = `// ${name}() moved here from ${parts[src].file}: this file calls it while the page loads\n`;
  parts[target].text = intro + fnText + "\n" + parts[target].text;
  hoisted.push({ name, fnText, marker, intro, src, target });
  d.part = target;
}));
{ // verify: undoing the hoists gives the original block again
  const t = parts.map((p) => p.text);
  for (const h of hoisted) { t[h.target] = t[h.target].replace(h.intro + h.fnText + "\n", ""); t[h.src] = t[h.src].replace(h.marker, h.fnText); }
  if (t.join("\n") !== innerText) fail("hoist verification failed: undoing the moves does not give the original block.");
}

const fwd = [], late = [];
// all functions reachable from a set of refs, running synchronously; returns [name, chain, part]
function reach(refs) {
  const seen = new Set(), via = new Map(), queue = [...refs], out = [];
  const chain = (f) => { const c = [f]; while (via.has(c[0])) c.unshift(via.get(c[0])); return c.join(" > "); };
  while (queue.length) {
    const f = queue.shift(); if (seen.has(f)) continue; seen.add(f);
    const d = funcs.get(f); out.push([f, chain(f), d.part]);
    for (const g of refsOf(d)) if (!seen.has(g)) { if (!via.has(g)) via.set(g, f); queue.push(g); }
  }
  return out;
}
for (const s of S) {
  if (s.isFn) continue;
  // A: runs during load
  asyncSink = [];
  const now = reach(refsOf(s));
  for (const [f, c, part] of now) { const d = funcs.get(f); liveRefs(...(d.isFn ? (() => { const x = fnAt(d.from + (T[d.from].v === "async" ? 1 : 0)); return [x[0], x[1]]; })() : [d.from, d.to])); }
  const sinks = asyncSink; asyncSink = null;
  for (const [, c, part] of now) if (part > s.part) fwd.push({ line: s.line, part: s.part, fn: c, fnPart: part });
  // B: callbacks started during load (timers, frames, promises, events) that may run before later files are loaded
  for (const a of sinks) {
    const refs = a.fn ? new Set([a.fn]) : liveRefs(a.body[0], a.body[1]);
    for (const [, c, part] of reach(refs)) if (part > s.part) late.push({ line: s.line, part: s.part, fn: a.name + "(" + c + ")", fnPart: part });
  }
}
// group: one line per (statement, later file)
const fwdKey = new Map();
for (const f of fwd) { const k = f.line + ">" + f.fnPart; if (!fwdKey.has(k)) fwdKey.set(k, { ...f, fns: new Set() }); fwdKey.get(k).fns.add(f.fn); }

// ---------- 5. build the files ----------
const files = new Map(); // relative path -> content
const header = (about, extra) => `/* Level Up: ${about}.\n   Moved 1:1 from the artifact by tools/split-artifact.js${extra ? "; " + extra : ""}. */\n`;
PLAN.styles.forEach((p, k) => {
  const css = styles[k].body.replace(/url\(\s*(["']?)(?![a-z]+:|\/|#|\.\.\/|data:)([^"')]+)\1\s*\)/gi, (m, q, u) => `url(${q}../${u}${q})`);
  files.set(p.file, header(p.about) + css.replace(/^\n/, "") + (css.endsWith("\n") ? "" : "\n"));
});
PLAN.scripts.forEach((p, k) => {
  if (p.parts) {
    p.parts.forEach((q, j) => files.set(`${p.dir}/${q.file}`, header(q.about, `part ${j + 1} of ${p.parts.length} of the game, load in order`) + parts[j].text + "\n"));
  } else {
    files.set(p.file, header(p.about) + scripts[k].body.replace(/^\n/, "") + (scripts[k].body.endsWith("\n") ? "" : "\n"));
  }
});
// new index.html: each block replaced by tags, everything else untouched.
// "?v=<APPVER>" on every tag: after an update, browsers fetch the new files instead of mixing
// cached old ones with new ones. tools/check.py keeps these in step with APPVER.
const verM = innerText.match(/\bAPPVER\s*=\s*(\d+)/);
if (!verM) fail("no APPVER=<n> found in the game block");
const V = "?v=" + verM[1];
let out = "", pos = 0;
for (const b of blocks) {
  out += html.slice(pos, b.start);
  if (b.tag === "style") {
    const p = PLAN.styles[styles.indexOf(b)];
    out += `<link rel="stylesheet"${b.attrs} href="${p.file}${V}">`;
  } else {
    const p = PLAN.scripts[scripts.indexOf(b)];
    out += p.parts ? p.parts.map((q) => `<script${b.attrs} src="${p.dir}/${q.file}${V}"></script>`).join("\n") : `<script${b.attrs} src="${p.file}${V}"></script>`;
  }
  pos = b.end;
}
out += html.slice(pos);
files.set("index.html", out);

// ---------- 6. syntax check ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lu-split-"));
for (const [f, c] of files) {
  if (!f.endsWith(".js")) continue;
  const p = path.join(tmp, f.replace(/\//g, "_"));
  fs.writeFileSync(p, c);
  const r = cp.spawnSync(process.execPath, ["--check", p], { encoding: "utf8" });
  if (r.status !== 0) problems.push(`${f}: syntax error: ${(r.stderr.split("\n").find((l) => /Error/.test(l)) || r.stderr).trim()}`);
}
fs.rmSync(tmp, { recursive: true, force: true });

// ---------- 7. report and write ----------
console.log(`input: ${path.relative(ROOT, IN)} (${(html.length / 1048576).toFixed(2)} MB)`);
console.log(`styles: ${styles.length}, scripts: ${scripts.length}, game block: ${inner.length} lines -> ${parts.length} files`);
for (const [f, c] of files) console.log(`  ${f.padEnd(34)} ${String(c.split("\n").length).padStart(6)} lines ${String(Math.round(c.length / 1024)).padStart(6)} KB`);
console.log(`top-level statements: ${S.length}, top-level functions: ${funcs.size}`);
if (fwdKey.size) {
  console.log(`\nLOAD-TIME FORWARD REFERENCES (${fwdKey.size}) — code that runs at load and reaches a function in a later file:`);
  for (const f of fwdKey.values()) console.log(`  line ${f.line + 1 + GAME_LINE0} in ${parts[f.part].file} -> ${parts[f.fnPart].file}: ${[...f.fns].slice(0, 6).join(", ")}${f.fns.size > 6 ? " …" : ""}`);
}
const lateKey = new Map();
for (const f of late) { const k = f.line + ">" + f.fnPart; if (!lateKey.has(k)) lateKey.set(k, { ...f, fns: new Set() }); lateKey.get(k).fns.add(f.fn); }
if (lateKey.size) {
  console.log(`\nCALLBACKS STARTED AT LOAD THAT NEED A LATER FILE (${lateKey.size}) — harmless if they run after all files are loaded:`);
  for (const f of lateKey.values()) console.log(`  line ${f.line + 1 + GAME_LINE0} in ${parts[f.part].file} -> ${parts[f.fnPart].file}: ${[...f.fns].slice(0, 3).join(", ")}${f.fns.size > 3 ? " …" : ""}`);
}
for (const p of problems) console.log("PROBLEM " + p);
if (problems.length) fail(`${problems.length} problem(s), nothing written.`);
if (!OUT) { console.log("\ndry run OK (use --out <dir> to write)"); process.exit(0); }
for (const [f, c] of files) { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); }
console.log(`\nwritten to ${path.relative(process.cwd(), OUT) || "."}`);
