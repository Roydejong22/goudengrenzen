// Rendert pagina's van de PDF naar één contactvel-PNG. Gebruik: node ebook/preview.mjs <uit.png> <van> <tot> [kolommen]
import fs from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
const [out, from = "1", to = "8", cols = "4"] = process.argv.slice(2);
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync("ebook/dist/gouden-grenzen.pdf")), verbosity: 0 }).promise;
const a = +from, b = Math.min(+to, doc.numPages), c = +cols, scale = 1.6;
const first = (await doc.getPage(a)).getViewport({ scale });
const W = Math.ceil(first.width), H = Math.ceil(first.height), gap = 12;
const n = b - a + 1, rows = Math.ceil(n / c);
const sheet = createCanvas(c * (W + gap) + gap, rows * (H + gap) + gap);
const ctx = sheet.getContext("2d");
ctx.fillStyle = "#777"; ctx.fillRect(0, 0, sheet.width, sheet.height);
for (let i = 0; i < n; i++) {
  const page = await doc.getPage(a + i);
  const vp = page.getViewport({ scale });
  const cv = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  await page.render({ canvasContext: cv.getContext("2d"), viewport: vp, canvas: cv }).promise;
  ctx.drawImage(cv, gap + (i % c) * (W + gap), gap + Math.floor(i / c) * (H + gap));
}
fs.writeFileSync(out, sheet.toBuffer("image/png"));
console.log(`pagina ${a}-${b} van ${doc.numPages}`);
