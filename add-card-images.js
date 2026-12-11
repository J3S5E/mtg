const fs = require("fs");
const https = require("https");

const FILE = process.argv[2];
if (!FILE) {
  console.error("Usage: node add-card-images.js <path-to-main.md>");
  process.exit(1);
}

function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
          Accept: "application/json",
        },
      }, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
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
      })
      .on("error", reject);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function imageUrl(set, num) {
  const card = await get(`https://api.scryfall.com/cards/${set}/${num}`);
  if (card.image_uris) return card.image_uris.normal;
  if (card.card_faces && card.card_faces[0]?.image_uris)
    return card.card_faces[0].image_uris.normal;
  throw new Error("no image_uris for " + set + ":" + num);
}

(async () => {
  const text = fs.readFileSync(FILE, "utf8");
  const lines = text.split("\n");

  const headerRe = /^### (.+?)\s*\[([A-Za-z0-9]+):([^\]]+)\]\s*$/;
  const inserts = [];
  let lastReq = 0;

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(headerRe);
    if (!m) continue;
    const name = m[1].trim();
    const set = m[2].toLowerCase();
    const num = m[3];

    const now = Date.now();
    if (now - lastReq < 120) await sleep(120 - (now - lastReq));
    lastReq = Date.now();

    try {
      const url = await imageUrl(set, num);
      inserts.push({ index: i, name, url });
      process.stdout.write("+ " + name + " [" + set + ":" + num + "]\n");
    } catch (e) {
      process.stdout.write(
        "! SKIP " + name + " [" + set + ":" + num + "]: " + e.message + "\n"
      );
    }
  }

  for (const ins of inserts.reverse()) {
    const imageLine = `![${ins.name}](${ins.url})`;
    lines.splice(ins.index + 1, 0, "", imageLine, "");
  }

  fs.writeFileSync(FILE, lines.join("\n"), "utf8");
  process.stdout.write(`\nDone. Inserted ${inserts.length} images into ${FILE}\n`);
})();
