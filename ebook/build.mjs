// Bouwt het e-book Gouden Grenzen als PDF van precies TARGET pagina's.
// Gebruik: npm run ebook
//
// Werkwijze:
// 1. Voegt ebook/content/*.html samen met style.css.
// 2. Rendert met headless Chrome (DevTools-protocol) naar PDF.
// 3. Leest de PDF terug (pdfjs) om te zien op welke pagina elk hoofdstuk begint
//    (aan de hand van de kicker, bv. "HOOFDSTUK 4") en vult de inhoudsopgave in.
// 4. Vult aan met notitiepagina's tot precies TARGET pagina's.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const TARGET = 100;
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const contentDir = path.join(here, "content");
const distDir = path.join(here, "dist");
const outPdf = path.join(root, "private", "gouden-grenzen.pdf");
const chromePath =
  process.env.CHROME_PATH ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));

// Inhoudsopgave: kicker zoals die in de tekst staat → titel in de inhoudsopgave
const TOC = [
  { part: null, kicker: "WELKOM", n: "", title: "Welkom" },
  { part: null, kicker: "ZELFTEST", n: "", title: "Zelftest: waar sta je nu?" },
  { part: "DEEL 1 · BEGRIJPEN", kicker: "HOOFDSTUK 1", n: "1", title: "Wat is manipulatie?" },
  { kicker: "HOOFDSTUK 2", n: "2", title: "Waarom grenzen stellen zo moeilijk voelt" },
  { kicker: "HOOFDSTUK 3", n: "3", title: "Wat zijn Gouden Grenzen?" },
  { part: "DEEL 2 · DE 5 GOUDEN GRENZEN", kicker: "HOOFDSTUK 4", n: "4", title: "Grens 1: Je tijd" },
  { kicker: "HOOFDSTUK 5", n: "5", title: "Grens 2: Je gevoel" },
  { kicker: "HOOFDSTUK 6", n: "6", title: "Grens 3: Je communicatie" },
  { kicker: "HOOFDSTUK 7", n: "7", title: "Grens 4: Je ruimte" },
  { kicker: "HOOFDSTUK 8", n: "8", title: "Grens 5: Je waarde" },
  { part: "DEEL 3 · VOLHOUDEN", kicker: "HOOFDSTUK 9", n: "9", title: "Als de ander terugduwt" },
  { kicker: "HOOFDSTUK 10", n: "10", title: "Schuldgevoel de baas" },
  { kicker: "HOOFDSTUK 11", n: "11", title: "Als contact moet (bijv. door de kinderen)" },
  { kicker: "HOOFDSTUK 12", n: "12", title: "Zorgen voor jezelf" },
  { part: "TOT SLOT · TOEPASSEN", kicker: "OEFENEN", n: "", title: "Oefensituaties" },
  { kicker: "OVERZICHT", n: "", title: "Mijn grenzen op een rij" },
  { kicker: "30 DAGEN", n: "", title: "Jouw 30-dagenplan" },
  { kicker: "SPIEKBRIEF", n: "", title: "Spiekbrief: zinnen voor elke grens" },
  { kicker: "TERUGBLIK", n: "", title: "Terugblik na 3 maanden" },
  { kicker: "AFSLUITING", n: "", title: "Een laatste woord" },
  { kicker: "HULP", n: "", title: "Hier vind je hulp" },
];

function tocHtml(pages) {
  let html = `<section class="page toc"><p class="kicker">INHOUD</p><h1>Inhoudsopgave</h1>`;
  for (const e of TOC) {
    if (e.part) html += `<div class="part-row">${e.part}</div>`;
    html += `<div class="row"><span class="n">${e.n}</span><span class="label">${e.title}</span><span class="dots"></span><span class="p">${pages[e.kicker] ?? "00"}</span></div>`;
  }
  return html + `</section>`;
}

function notesHtml(count) {
  let html = "";
  for (let i = 0; i < count; i++) {
    html += `<section class="page notes">${i === 0 ? `<p class="kicker">NOTITIES</p>` : ""}<h2>Notities</h2><div class="lines"></div></section>`;
  }
  return html;
}

function assemble(pages, notes) {
  const fontsUrl = pathToFileURL(path.join(root, "node_modules", "@fontsource")).href;
  const css = fs.readFileSync(path.join(here, "style.css"), "utf8").replaceAll("{{FONTS}}", fontsUrl);
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".html")).sort();
  let body = "";
  for (const f of files) {
    const html = fs.readFileSync(path.join(contentDir, f), "utf8");
    if (f.startsWith("99")) body += notesHtml(notes);
    body += html;
    if (f.startsWith("00")) body += tocHtml(pages);
  }
  if (!files.some((f) => f.startsWith("99"))) body += notesHtml(notes);
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Gouden Grenzen – digitaal werkboek</title><style>${css}</style></head><body>${body}</body></html>`;
}

// ---------- Chrome via DevTools-protocol ----------
async function startChrome() {
  const port = 9400 + Math.floor(Math.random() * 400);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "gg-chrome-"));
  const proc = spawn(chromePath, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return { proc, ws: page.webSocketDebuggerUrl };
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Chrome start niet");
}

async function renderPdf(chrome, htmlFile) {
  const ws = new WebSocket(chrome.ws);
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
    } else if (m.method) events.push(m.method);
  };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      pending.set(i, { resolve, reject });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  await send("Page.enable");
  await send("Page.navigate", { url: pathToFileURL(htmlFile).href });
  for (let i = 0; i < 80 && !events.includes("Page.loadEventFired"); i++) await new Promise((r) => setTimeout(r, 100));
  await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => document.fonts.size)", awaitPromise: true });
  const { data } = await send("Page.printToPDF", {
    printBackground: true,
    preferCSSPageSize: true,
    generateDocumentOutline: true,
    generateTaggedPDF: true,
  });
  ws.close();
  return Buffer.from(data, "base64");
}

async function readPages(buf) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), verbosity: 0 }).promise;
  const found = {};
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    const text = tc.items.map((it) => it.str).join("").replace(/\s+/g, "");
    for (const e of TOC) {
      if (found[e.kicker]) continue;
      const k = e.kicker.replace(/\s+/g, "");
      const idx = text.indexOf(k);
      if (idx !== -1 && !/\d/.test(text[idx + k.length] ?? "")) found[e.kicker] = p;
    }
  }
  return { count: doc.numPages, found };
}

// ---------- Bouwen ----------
fs.mkdirSync(distDir, { recursive: true });
const htmlFile = path.join(distDir, "gouden-grenzen.html");
const chrome = await startChrome();

try {
  let pages = {};
  let notes = 0;
  let result;
  for (let pass = 1; pass <= 4; pass++) {
    fs.writeFileSync(htmlFile, assemble(pages, notes));
    const pdf = await renderPdf(chrome, htmlFile);
    fs.writeFileSync(path.join(distDir, "gouden-grenzen.pdf"), pdf);
    result = await readPages(pdf);
    const contentPages = result.count - notes;
    console.log(`Ronde ${pass}: ${result.count} pagina's (${contentPages} inhoud + ${notes} notities)`);

    const wantNotes = Math.max(1, TARGET - contentPages);
    const missing = TOC.filter((e) => e.kicker !== "NOTITIES" && !result.found[e.kicker]).map((e) => e.kicker);
    if (missing.length) console.warn("  Niet gevonden in PDF:", missing.join(", "));

    const same = TOC.every((e) => pages[e.kicker] === result.found[e.kicker]);
    if (same && notes === wantNotes) {
      fs.mkdirSync(path.dirname(outPdf), { recursive: true });
      fs.writeFileSync(outPdf, pdf);
      fs.writeFileSync(path.join(distDir, "gouden-grenzen.pdf"), pdf);
      console.log(`\n✓ Klaar: ${result.count} pagina's → ${path.relative(root, outPdf)}`);
      if (result.count !== TARGET) console.warn(`  Let op: doel was ${TARGET} pagina's (inhoud is te lang: ${contentPages}).`);
      break;
    }
    pages = result.found;
    notes = wantNotes;
    if (pass === 4) throw new Error("Paginanummers werden niet stabiel");
  }
} finally {
  chrome.proc.kill();
}
