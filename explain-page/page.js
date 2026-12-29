#!/usr/bin/env node
// Makes and checks explanation pages. Needs Node only, nothing to install, and never goes online.
//   node page.js new   my-page.html
//   node page.js check my-page.html          (add --long if the reader asked for a long page)
'use strict';
const fs = require('fs');
const path = require('path');

const TEMPLATE = path.join(__dirname, 'template.html');
const START = 'PAGE START';
const END = '<!-- PAGE END -->';
const LIMITS = { sentence: 12, paragraph: 45, warnWords: 600, maxWords: 900, pictures: 8, wordsPerPicture: 150, smallestText: 15 };
const SHOWN_WIDTH = 610; // how wide a drawing really is inside the page's column

const plain = h => h.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&#183;|&middot;/g, '·').replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const words = t => (t.match(/[A-Za-z0-9][\w'’.,%$-]*/g) || []).length;
const attr = (tag, name) => (tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*"([^"]*)"`, 'i')) || [])[1];

function split(html) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a) return null;
  return { head: html.slice(0, a), body: html.slice(html.indexOf('-->', a) + 3, b), foot: html.slice(b) };
}
const frame = part => (part.head.replace(/<title>[\s\S]*?<\/title>/i, '') + part.foot).replace(/\s+/g, ' ').trim();

function reading(body) {
  const text = body.replace(/<(svg|table|pre|script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<div class="cap">[\s\S]*?<\/div>/gi, '');
  // A list item holding a <p> is counted once, through the <p>.
  const blocks = [...text.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)(?=<\/\1>|<(?:p|li|ul|ol)\b)/gi)].map(m => plain(m[2])).filter(Boolean);
  let total = 0, sentences = 0;
  const long = [];
  for (const b of blocks) {
    total += words(b);
    if (words(b) > LIMITS.paragraph) long.push(b.slice(0, 60));
    sentences += b.split(/(?<=[.!?])\s+(?=[A-Z"“(])/).filter(s => words(s)).length;
  }
  return { total, average: sentences ? total / sentences : 0, long };
}

function drawingFaults(svg, n) {
  const bad = [];
  const box = (attr(svg.match(/<svg[^>]*>/i)[0], 'viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (box.length !== 4 || box.some(Number.isNaN)) return [`drawing ${n} has no viewBox, so it cannot shrink on a small screen`];
  if (/(?:fill|stroke|stop-color|color)\s*[=:]\s*"?\s*(?:#[0-9a-f]{3,8}|rgba?\(|hsla?\(|white|black|gr[ae]y|red|green|blue|orange|yellow|purple)\b/i.test(svg)) {
    bad.push(`drawing ${n} uses a fixed color: use var(--tx), var(--mut), var(--card), var(--line2), var(--blu), var(--grn), var(--amb) or var(--red), or it disappears in dark mode`);
  }
  for (const m of svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi)) {
    const t = plain(m[2]), size = parseFloat(attr(m[1], 'font-size')) || 16, x = parseFloat(attr(m[1], 'x')) || 0;
    if (!t) continue;
    if (!attr(m[1], 'fill') && !/fill\s*:/.test(m[1])) bad.push(`text "${t.slice(0, 30)}" in drawing ${n} has no fill, so it is black on a dark page: add fill="var(--tx)"`);
    if (size * SHOWN_WIDTH / box[2] < LIMITS.smallestText - 0.01) bad.push(`text "${t.slice(0, 30)}" in drawing ${n} is too small to read: give it a bigger font-size`);
    if (/transform/.test(m[1])) continue;
    const w = t.length * size * (parseInt(attr(m[1], 'font-weight'), 10) >= 600 ? 0.53 : 0.49), a = attr(m[1], 'text-anchor');
    const left = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
    if (left < box[0] - 2 || left + w > box[0] + box[2] + 2) bad.push(`text "${t.slice(0, 40)}" in drawing ${n} runs off the edge: shorten it or split it in two lines`);
  }
  return bad;
}

function check(html, { long = false, template = fs.readFileSync(TEMPLATE, 'utf8') } = {}) {
  const faults = [], notes = [];
  const part = split(html);
  if (!part) return { faults: ['the PAGE START and PAGE END marks are gone: start again with "node page.js new"'], notes, facts: {} };
  const { body } = part;
  if (frame(part) !== frame(split(template))) faults.push('the look was changed: everything outside PAGE START and PAGE END must stay exactly as in template.html');
  if (/Replace me/i.test(html)) faults.push('"Replace me" is still in the page');
  if (/<(style|script|link|iframe)\b/i.test(body)) faults.push('the page has its own style, script, link or iframe: use only the parts in SKILL.md');
  if (!/<h1\b/i.test(body)) faults.push('no headline (h1)');
  const h2 = body.search(/<h2\b/i), you = body.search(/<div class="you (todo|none)"/i);
  if (you < 0 || (h2 >= 0 && you > h2)) faults.push('no "you" box above the first section: it says what the reader must do, or that there is nothing to do');

  const open = [...body.matchAll(/<div class="fig"/gi)].map(m => m.index);
  if (open.length < LIMITS.pictures) faults.push(`${open.length} pictures, at least ${LIMITS.pictures} needed`);
  open.forEach((at, i) => {
    const fig = body.slice(at, open[i + 1] || body.length), cap = fig.match(/<div class="cap">([\s\S]*?)<\/div>/i);
    if (!cap || !plain(cap[1])) faults.push(`picture ${i + 1} has no caption`);
    const svg = fig.match(/<svg\b[\s\S]*?<\/svg>/i), img = fig.match(/<img\b[^>]*>/i);
    if (!svg && !img) faults.push(`picture ${i + 1} is empty`);
    if (svg) { if (!attr(svg[0], 'aria-label')) faults.push(`drawing ${i + 1} has no aria-label (it is read aloud)`); faults.push(...drawingFaults(svg[0], i + 1)); }
  });
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    if (!attr(m[0], 'alt')) faults.push('a picture has no alt text');
    if (!/^data:image\//i.test(attr(m[0], 'src') || '')) faults.push(`picture "${(attr(m[0], 'src') || '').slice(0, 60)}" is not inside the file: put it in as a data:image address, so the page works anywhere`);
  }

  const r = reading(body);
  if (r.average > LIMITS.sentence + 0.5) faults.push(`sentences average ${r.average.toFixed(1)} words, the limit is ${LIMITS.sentence}: split them`);
  for (const p of r.long) faults.push(`paragraph over ${LIMITS.paragraph} words: "${p}..."`);
  if (!long && r.total > LIMITS.maxWords) faults.push(`${r.total} words, the limit is ${LIMITS.maxWords}: cover fewer things`);
  else if (!long && r.total > LIMITS.warnWords) notes.push(`${r.total} words: past ${LIMITS.warnWords} it starts to feel like a lot. Can a picture replace a paragraph?`);
  if (open.length && r.total / open.length > LIMITS.wordsPerPicture) faults.push(`too much text per picture: ${r.total} words for ${open.length} pictures`);
  const text = plain(body.replace(/<svg\b[\s\S]*?<\/svg>/gi, m => ' ' + [...m.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi)].map(t => t[1]).join(' ') + ' '));
  if (/—|&mdash;/.test(body)) faults.push('there is a long dash (—): use a period or a comma');
  const stiff = text.match(/\b(it is important to note|furthermore|moreover|delve|leverag\w+|holistic|robust solution|game-chang\w+|revolutionary|rapidly evolving|seamless\w*)\b/i);
  if (stiff) faults.push(`"${stiff[0]}" sounds like a robot: say it in plain words`);
  for (const m of body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)) {
    if (/^(overview|introduction|background|analysis|discussion|summary|conclusion|details|next steps)$/i.test(plain(m[1]))) faults.push(`the heading "${plain(m[1])}" says nothing: write what the section proves`);
  }
  return { faults, notes, facts: { pictures: open.length, words: r.total, sentence: +r.average.toFixed(1) } };
}

function main([cmd, file, ...rest]) {
  if (cmd === 'new' && file) {
    if (fs.existsSync(file)) { console.error(`${file} already exists, so nothing was changed`); return 1; }
    fs.copyFileSync(TEMPLATE, file);
    console.log(`Made ${path.resolve(file)}. Change only what is between PAGE START and PAGE END, and the <title>.`);
    return 0;
  }
  if (cmd === 'check' && file) {
    const r = check(fs.readFileSync(file, 'utf8'), { long: rest.includes('--long') });
    console.log(`${r.facts.pictures || 0} pictures, ${r.facts.words || 0} words, ${r.facts.sentence || 0} words per sentence`);
    r.faults.forEach(f => console.log('  FIX   ' + f));
    r.notes.forEach(f => console.log('  note  ' + f));
    if (!r.faults.length) console.log('  Clean. Now open the page and look at every picture with your own eyes.');
    return r.faults.length ? 1 : 0;
  }
  console.log('node page.js new my-page.html\nnode page.js check my-page.html [--long]');
  return 1;
}

module.exports = { check, reading, drawingFaults };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
