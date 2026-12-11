const fs = require("fs");
const path = require("path");
const https = require("https");

const TARGET = process.argv[2];
if (!TARGET) {
  console.error("Usage: node make-deck-md.js <dir>   (a deck folder, or decks/Miirym to batch all)");
  process.exit(1);
}

async function get(url, attempt = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        Accept: "application/json",
      },
    }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        if (res.statusCode === 429 && attempt < 6) {
          const retryAfter = res.headers["retry-after"];
          const wait = retryAfter ? parseInt(retryAfter, 10) * 1000 : 500 * (attempt + 1);
          process.stdout.write(`   (rate limited, retrying in ${wait}ms)\n`);
          setTimeout(() => resolve(get(url, attempt + 1)), wait);
          return;
        }
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        } else {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        }
      });
    });
    req.on("error", reject);
    req.setTimeout(20000, () => {
      req.destroy();
      reject(new Error("timeout for " + url));
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Scryfall exact-name lookup -> returns {name, imageUrl, type, mana, colors, oracle, isCommander?}
async function lookupCard(name) {
  const card = await get(
    `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(name)}`
  );
  let imageUrl = null;
  if (card.image_uris) imageUrl = card.image_uris.normal;
  else if (card.card_faces && card.card_faces[0]?.image_uris)
    imageUrl = card.card_faces[0].image_uris.normal;

  return {
    name: card.name,
    imageUrl,
    type: card.type_line || "",
    mana: card.mana_cost || "",
    colors: (card.colors || []).join("") || "Colorless",
    oracle: (card.oracle_text || "").replace(/\n/g, " "),
  };
}

function parseList(text) {
  const cards = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(\d+)\s+(.+)$/);
    if (!m) continue;
    cards.push({ qty: parseInt(m[1], 10), name: m[2].trim() });
  }
  return cards;
}

function readInfo(dir) {
  const p = path.join(dir, "info.txt");
  if (!fs.existsSync(p)) return { title: null };
  const lines = fs.readFileSync(p, "utf8").split("\n");
  return { title: lines[0] ? lines[0].trim() : null };
}

async function processDir(dir) {
  const listPath = path.join(dir, "list.txt");
  if (!fs.existsSync(listPath)) {
    process.stdout.write(`! no list.txt in ${dir}, skipping\n`);
    return;
  }

  const info = readInfo(dir);
  const cards = parseList(fs.readFileSync(listPath, "utf8"));

  const out = [];
  out.push(`# ${info.title || path.basename(dir)}\n`);
  out.push(`Generated from list.txt — ${cards.length} entries\n`);
  out.push("---\n");

  let lastReq = 0;
  let done = 0;

  for (const c of cards) {
    const now = Date.now();
    if (now - lastReq < 150) await sleep(150 - (now - lastReq));
    lastReq = Date.now();

    let entry;
    try {
      entry = await lookupCard(c.name);
      done++;
      process.stdout.write(`+ ${c.name} (×${c.qty})\n`);
    } catch (e) {
      process.stdout.write(`! SKIP ${c.name} (×${c.qty}): ${e.message}\n`);
      out.push(`### ${c.name} (×${c.qty})\n`);
      out.push(`_Image not found on Scryfall._\n\n`);
      continue;
    }

    const qtyLabel = c.qty > 1 ? ` (×${c.qty})` : "";
    out.push(`### ${entry.name}${qtyLabel}\n`);
    if (entry.imageUrl) {
      out.push(`![${entry.name}](${entry.imageUrl})\n`);
    }
    out.push(`- **Type:** ${entry.type}\n`);
    if (entry.mana) out.push(`- **Mana:** ${entry.mana}\n`);
    out.push(`- **Colors:** ${entry.colors}\n`);
    if (entry.oracle) out.push(`- **Oracle:** ${entry.oracle}\n`);
    out.push("\n");
  }

  out.push(`---\n`);
  out.push(`_${done}/${cards.length} cards resolved with images._\n`);

  const outPath = path.join(dir, "deck.md");
  fs.writeFileSync(outPath, out.join(""), "utf8");
  process.stdout.write(
    `\nWrote ${outPath} (${done}/${cards.length} cards with images)\n\n`
  );
}

(async () => {
  const stat = fs.statSync(TARGET);
  if (stat.isDirectory()) {
    const entries = fs
      .readdirSync(TARGET, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(TARGET, e.name, "list.txt")))
      .map((e) => e.name);

    if (entries.length === 0) {
      // Treat TARGET as a single deck dir
      await processDir(TARGET);
    } else {
      process.stdout.write(`Found ${entries.length} deck(s) in ${TARGET}\n\n`);
      for (const name of entries) {
        process.stdout.write(`=== ${name} ===\n`);
        await processDir(path.join(TARGET, name));
      }
    }
  } else {
    process.stdout.write(`${TARGET} is not a directory\n`);
  }
})();
