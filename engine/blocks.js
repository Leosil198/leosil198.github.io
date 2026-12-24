/* ============================================================
   BLOCKS: what can go inside a card's  body: [ ... ]
   Each entry is  name: (block) => HTML.
   To invent a block, add an entry here, use it in a card as
   { myblock: "..." }, and style it in style.css as .block-myblock
   ============================================================ */

const escapeHTML = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* **bold**, *italic*, [label](https://link) */
const inline = (s) => escapeHTML(s)
  .replace(/\[([^\]]+)\]\((https?:[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/\*([^*]+)\*/g, "<em>$1</em>");

const paragraphs = (s) => String(s ?? "").trim().split(/\n\s*\n/)
  .map((p) => `<p>${inline(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");

const imagePath = (file) => /^(https?:|data:)/.test(file) ? file : "images/" + file;

const BLOCKS = {
  text: (b) => paragraphs(b.text),

  heading: (b) => `<h3>${inline(b.heading)}</h3>`,

  quote: (b) => `<blockquote>${paragraphs(b.quote)}${
    b.by ? `<footer>${inline(b.by)}</footer>` : ""}</blockquote>`,

  image: (b) => b.image ? `<figure><img src="${escapeHTML(imagePath(b.image))}" alt="${
    escapeHTML(b.alt ?? b.caption ?? "")}" loading="lazy">${
    b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ""}</figure>` : "",

  link: (b) => `<p><a href="${escapeHTML(b.link)}" target="_blank" rel="noopener">${
    escapeHTML(b.label || b.link)}</a></p>`,

  /* Raw HTML, for embeds such as a video or a song player */
  html: (b) => b.html,
};

function renderBlocks(body) {
  return (body || []).map((block) => {
    const kind = Object.keys(BLOCKS).find((k) => k in block);
    return kind ? `<div class="block block-${kind}">${BLOCKS[kind](block)}</div>` : "";
  }).join("");
}
