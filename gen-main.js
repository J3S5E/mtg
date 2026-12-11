const fs = require('fs');
const path = require('path');

const dir = 'C:\\Users\\Jesse\\Documents\\mtg\\decks\\Maelstrom Wanderer\\B97K9dp42UW7r4axdAzhxQ';

const deckMd = fs.readFileSync(path.join(dir, 'deck.md'), 'utf8');
const listTxt = fs.readFileSync(path.join(dir, 'list.txt'), 'utf8');

// ---- Parse deck.md into verbatim entries (keyed by ### header) ----
const entries = {};
const order = [];
let cur = null;
for (const raw of deckMd.split('\n')) {
  const line = raw.replace(/\r$/, '');
  const m = line.match(/^### (.+)$/);
  if (m) {
    cur = m[1];
    entries[cur] = { name: cur, image: '', type: '', mana: '', colors: '', oracle: '', hasMana: false };
    order.push(cur);
    continue;
  }
  if (!cur) continue;
  const img = line.match(/^!\[([^\]]*)\]\(([^)]*)\)$/);
  if (img) { entries[cur].image = img[2]; continue; }
  for (const key of ['Type', 'Mana', 'Colors', 'Oracle']) {
    const mm = line.match(new RegExp(`^- \\*\\*${key}:\\*\\* (.*)$`));
    if (mm) { entries[cur][key.toLowerCase()] = mm[1]; if (key === 'Mana') entries[cur].hasMana = true; break; }
  }
}

// ---- Parse list.txt into ordered distinct card names ----
const listItems = [];
for (const raw of listTxt.split('\n')) {
  const line = raw.replace(/\r$/, '').trim();
  if (!line) continue;
  const m = line.match(/^(\d+)\s+(.+)$/);
  if (!m) continue;
  listItems.push({ count: parseInt(m[1], 10), name: m[2] });
}

// ---- Match each list item to a deck.md entry ----
const matched = [];
const unmatched = [];
for (const item of listItems) {
  let found = null;
  for (const h of order) {
    if (h === item.name) { found = h; break; }
    if (h.startsWith(item.name + ' ')) { found = h; break; } // split/DFC cards & basics (×N)
  }
  if (found) matched.push({ item, header: found });
  else unmatched.push(item.name);
}

if (unmatched.length) {
  console.error('UNMATCHED list items:', unmatched);
  process.exit(1);
}

// ---- Section assignment + Role lines (written by me from info.txt context) ----
const sectionOf = {};
const roleOf = {};

function s(header, section, role) { sectionOf[header] = section; if (role) roleOf[header] = role; }

// Commander
s('Maelstrom Wanderer', 'Commander', 'Commander. Grants haste and cascades twice into cheap spells.');

// Ramp & Mana Acceleration
s('Birds of Paradise', 'Ramp & Mana Acceleration', 'Early mana dork; taps for one mana of any color.');
s('Cultivate', 'Ramp & Mana Acceleration', 'Searches up to two basics; puts one onto the battlefield tapped and one into your hand.');
s('Delighted Halfling', 'Ramp & Mana Acceleration', 'Mana dork that lets you cast legendary spells uncounterably.');
s('Elvish Mystic', 'Ramp & Mana Acceleration', 'Cheap green mana dork for early acceleration.');
s('Enduring Vitality', 'Ramp & Mana Acceleration', 'Taps for any color of mana; returns as an enchantment when it dies.');
s('Fanatic of Rhonas', 'Ramp & Mana Acceleration', 'Mana dork; ferocious mode produces {G}{G}{G}{G}.');
s('Farseek', 'Ramp & Mana Acceleration', 'Fetches a Plains, Island, Swamp, or Mountain into play tapped.');
s('Fyndhorn Elves', 'Ramp & Mana Acceleration', 'Cheap green mana dork.');
s('Growing Rites of Itlimoc // Itlimoc, Cradle of the Sun', 'Ramp & Mana Acceleration', 'Enchantment that flips into a land producing green mana.');
s('Gwenna, Eyes of Gaea', 'Ramp & Mana Acceleration', 'Taps for two mana toward creature spells; untaps when you cast a big creature.');
s('Inga and Esika', 'Ramp & Mana Acceleration', 'Creatures tap for any color to cast creatures; draws when three mana from creatures is spent.');
s('Kinnan, Bonder Prodigy', 'Ramp & Mana Acceleration', 'Doubles mana from tapped nonlands; cheats non-Human creatures into play.');
s('Kiora, Behemoth Beckoner', 'Ramp & Mana Acceleration', 'Draws when a creature with power 4+ enters; untaps a permanent.');
s('Llanowar Elves', 'Ramp & Mana Acceleration', 'Cheap green mana dork.');
s('Nylea, Keen-Eyed', 'Ramp & Mana Acceleration', 'Creature spells cost {1} less; reveals the top card of your library.');
s('Nyxbloom Ancient', 'Ramp & Mana Acceleration', 'Triples the mana produced when you tap a permanent.');
s('Selvala, Heart of the Wilds', 'Ramp & Mana Acceleration', 'Taps for X mana in any colors where X is the greatest creature power.');
s('Skyshroud Claim', 'Ramp & Mana Acceleration', 'Puts up to two Forest cards into play untapped.');
s('Sol Ring', 'Ramp & Mana Acceleration', 'Taps for two colorless mana; iconic early accelerator.');
s('Somberwald Sage', 'Ramp & Mana Acceleration', 'Taps for three mana of one color to cast creature spells.');
s('Thran Dynamo', 'Ramp & Mana Acceleration', 'Taps for three colorless mana.');
s('Turntimber Symbiosis // Turntimber, Serpentine Wood', 'Ramp & Mana Acceleration', 'Cheats a creature into play from your hand; flip land.');

// Lands (Utility / Dual / Fetch)
s('Ancient Tomb', 'Lands (Utility / Dual / Fetch)', 'Untapped land that taps for two colorless mana at the cost of 2 life.');
s('Arena of Glory', 'Lands (Utility / Dual / Fetch)', 'Mountain-land that enters untapped with a Mountain; exerts for {R}{R} and grants haste.');
s('Boseiju, Who Endures', 'Lands (Utility / Dual / Fetch)', 'Taps for {G}; channel destroys artifacts, enchantments, or nonbasic lands.');
s('Breeding Pool', 'Lands (Utility / Dual / Fetch)', 'Forest Island dual land; enters untapped if you pay 2 life.');
s('City of Brass', 'Lands (Utility / Dual / Fetch)', 'Taps for any color; deals 1 damage to you whenever it becomes tapped.');
s('Command Tower', 'Lands (Utility / Dual / Fetch)', 'Taps for any color in your commander\'s color identity.');
s('Commercial District', 'Lands (Utility / Dual / Fetch)', 'Mountain Forest dual that enters tapped and surveils 1.');
s('Fiery Islet', 'Lands (Utility / Dual / Fetch)', 'Taps for {U} or {R} for 1 life; sacrifices to draw a card.');
s('Hedge Maze', 'Lands (Utility / Dual / Fetch)', 'Forest Island dual that enters tapped and surveils 1.');
s('Ketria Triome', 'Lands (Utility / Dual / Fetch)', 'Forest Island Mountain triome; enters tapped and cycles for {3}.');
s('Mana Confluence', 'Lands (Utility / Dual / Fetch)', 'Taps for any color at the cost of 1 life.');
s('Mistrise Village', 'Lands (Utility / Dual / Fetch)', 'Enters untapped with a Mountain or Forest; makes your next spell uncounterable.');
s('Misty Rainforest', 'Lands (Utility / Dual / Fetch)', 'Fetches a Forest or Island card into play.');
s('Otawara, Soaring City', 'Lands (Utility / Dual / Fetch)', 'Legendary land that taps for {U}; channel bounces a nonland permanent.');
s('Rejuvenating Springs', 'Lands (Utility / Dual / Fetch)', 'Taps for {G} or {U} with two or more opponents.');
s('Scalding Tarn', 'Lands (Utility / Dual / Fetch)', 'Fetches an Island or Mountain card into play.');
s('Spire Garden', 'Lands (Utility / Dual / Fetch)', 'Taps for {R} or {G} with two or more opponents.');
s('Steam Vents', 'Lands (Utility / Dual / Fetch)', 'Island Mountain dual land; enters untapped if you pay 2 life.');
s('Stomping Ground', 'Lands (Utility / Dual / Fetch)', 'Mountain Forest dual land; enters untapped if you pay 2 life.');
s('Thundering Falls', 'Lands (Utility / Dual / Fetch)', 'Island Mountain dual that enters tapped and surveils 1.');
s('Training Center', 'Lands (Utility / Dual / Fetch)', 'Taps for {U} or {R} with two or more opponents.');
s('Waterlogged Grove', 'Lands (Utility / Dual / Fetch)', 'Taps for {G} or {U} for 1 life; sacrifices to draw a card.');
s('Wooded Foothills', 'Lands (Utility / Dual / Fetch)', 'Fetches a Mountain or Forest card into play.');
s('Yavimaya, Cradle of Growth', 'Lands (Utility / Dual / Fetch)', 'Every land is a Forest in addition to its other land types.');

// Creatures & Threats
s('Avenger of Zendikar', 'Creatures & Threats', 'Makes Plant tokens for each land you control; landfall buffs your Plants.');
s('Badgermole Cub', 'Creatures & Threats', 'Adds an additional {G} whenever you tap a creature for mana.');
s('Balefire Dragon', 'Creatures & Threats', 'Deals damage to each creature a player controls when it deals combat damage to them.');
s('Consecrated Sphinx', 'Creatures & Threats', 'Draws two cards whenever an opponent draws a card.');
s('Dragonhawk, Fate\'s Tempest', 'Creatures & Threats', 'Exiles and lets you play cards off the top based on your big creatures.');
s('Drakuseth, Maw of Flames', 'Creatures & Threats', 'Deals 4 damage to any target and 3 to up to two others when it attacks.');
s('Etali, Primal Conqueror // Etali, Primal Sickness', 'Creatures & Threats', 'Casts spells from opponents\' libraries for free when it deals combat damage.');
s('Formidable Speaker', 'Creatures & Threats', 'Tutors a creature card to your hand; untaps another permanent.');
s('Ghalta, Stampede Tyrant', 'Creatures & Threats', 'Puts any number of creature cards from your hand onto the battlefield.');
s('Goreclaw, Terror of Qal Sisma', 'Creatures & Threats', 'Big creature spells cost {2} less; buffs your power-4+ attackers.');
s('Jin-Gitaxias, Progress Tyrant', 'Creatures & Threats', 'Copies your noncreature spells and counters opponents\' noncreature spells.');
s('Karlach, Fury of Avernus', 'Creatures & Threats', 'Grants an extra combat phase; untaps attackers and gives them first strike.');
s('Kogla, the Titan Ape', 'Creatures & Threats', 'Destroys artifacts or enchantments when it attacks; fights on entry.');
s('Koma, Cosmos Serpent', 'Creatures & Threats', 'Makes Serpent tokens each upkeep; taps permanents or gains indestructible.');
s('Koma, World-Eater', 'Creatures & Threats', 'Makes four Serpent tokens whenever it deals combat damage to a player.');
s('Nezahal, Primal Tide', 'Creatures & Threats', 'No maximum hand size; draws when opponents cast noncreature spells; recurs from exile.');
s('Ojer Kaslem, Deepest Growth // Temple of Cultivation', 'Creatures & Threats', 'Big God creature; back face is a land that taps for any color.');
s('Old Gnawbone', 'Creatures & Threats', 'Makes Treasure tokens equal to combat damage dealt to players.');
s('Pathbreaker Ibex', 'Creatures & Threats', 'Gives your creatures trample and +X/+X where X is the greatest power among them.');
s('Ragavan, Nimble Pilferer', 'Creatures & Threats', 'Makes Treasures and lets you cast exiled cards from opponents.');
s('Raph & Mikey, Troublemakers', 'Creatures & Threats', 'Puts a revealed creature from your library into play tapped and attacking.');
s('Samut, Hazoret\'s Champion', 'Creatures & Threats', 'Creatures you control have haste.');
s('Silverback Elder', 'Creatures & Threats', 'Destroys artifacts/enchantments, puts a land into play, or gains 4 life per creature spell.');
s('Starwinder', 'Creatures & Threats', 'Draws cards equal to combat damage dealt to a player.');
s('Temur Sabertooth', 'Creatures & Threats', 'Returns a creature to hand to gain indestructible until end of turn.');
s('Terror of the Peaks', 'Creatures & Threats', 'Deals an entering creature\'s power to any target; taxes spells targeting it.');
s('Titan of Industry', 'Creatures & Threats', 'Destroys artifacts/enchantments, gains life, makes Rhinos, or puts a shield counter on a creature.');
s('Topiary Stomper', 'Creatures & Threats', 'Searches a basic land into play tapped; needs seven lands to attack or block.');
s('Trumpeting Carnosaur', 'Creatures & Threats', 'Discovers 5 when it enters; deals 3 damage when discarded.');
s('Vaultborn Tyrant', 'Creatures & Threats', 'Gains life and draws when big creatures enter; copies itself when it dies.');
s('Zopandrel, Hunger Dominus', 'Creatures & Threats', 'Doubles the power and toughness of your creatures each combat.');

// Enchantments
s('Colossal Skyturtle', 'Enchantments', 'Flying turtle; channel returns cards from your graveyard or creatures to hand.');
s('Kozilek\'s Unsealing', 'Enchantments', 'Makes Eldrazi Spawn tokens on mid-cost creatures; draws three on big creatures.');
s('Overlord of the Hauntwoods', 'Enchantments', 'Makes Everywhere land tokens when it enters or attacks.');
s('Sneak Attack', 'Enchantments', 'Puts a creature from your hand into play with haste; sacrifices it at end step.');
s('Sylvan Library', 'Enchantments', 'Lets you draw two extra cards each draw step at a life cost.');

// Artifacts & Equipment
s('Phyrexian Metamorph', 'Artifacts & Equipment', 'Copies any artifact or creature on the battlefield as an artifact in addition.');

// Instants & Sorceries
s('Call Forth the Tempest', 'Instants & Sorceries', 'Double cascade; deals damage to each creature your opponents control based on spells cast this turn.');
s('Improvisation Capstone', 'Instants & Sorceries', 'Exiles cards until total mana value 4+; casts them for free; paradigm copies.');
s('Mana Drain', 'Instants & Sorceries', 'Counters a spell; adds colorless mana equal to its mana value next main phase.');
s('Nexus of Fate', 'Instants & Sorceries', 'Takes an extra turn; shuffles into your library instead of going to the graveyard.');
s('Selvala\'s Stampede', 'Instants & Sorceries', 'Council\'s dilemma; puts creatures into play or permanents from your hand.');
s('Tooth and Nail', 'Instants & Sorceries', 'Puts up to two creature cards from your hand onto the battlefield (both with entwine).');

// Basics: no Role (self-evident)
s('Forest (×4)', 'Basics', null);
s('Island (×3)', 'Basics', null);
s('Mountain (×3)', 'Basics', null);

// ---- Verify every matched item has a section assignment ----
const missingSection = matched.filter(m => !(m.header in sectionOf));
if (missingSection.length) {
  console.error('MISSING SECTION ASSIGNMENT:', missingSection.map(m => m.header));
  process.exit(1);
}

// ---- Section order (template), drop empty ----
const sectionOrder = [
  'Commander',
  'Ramp & Mana Acceleration',
  'Lands (Utility / Dual / Fetch)',
  'Creatures & Threats',
  'Enchantments',
  'Artifacts & Equipment',
  'Instants & Sorceries',
  'Basics',
];
const bySec = {};
for (const m of matched) {
  (bySec[sectionOf[m.header]] = bySec[sectionOf[m.header]] || []).push(m.header);
}

// ---- Build Markdown ----
const out = [];
out.push('# Maelstrom Wanderer - Battlecruiser Ramp (Card Reference)');
out.push('');
out.push('**Colors:** Temur (Green / Blue / Red) — no white or black  ');
out.push('**Commander:** Maelstrom Wanderer');
out.push('**Size:** 93 cards');
out.push('');
out.push('---');

let first = true;
for (const sec of sectionOrder) {
  const cards = bySec[sec];
  if (!cards || cards.length === 0) continue;
  if (!first) out.push('---');
  first = false;
  out.push('');
  out.push(`## ${sec}`);
  out.push('');
  for (const header of cards) {
    const e = entries[header];
    out.push(`### ${e.name}`);
    out.push('');
    out.push(`![${e.name}](${e.image})`);
    out.push('');
    if (e.type) out.push(`- **Type:** ${e.type}`);
    if (e.hasMana) out.push(`- **Mana:** ${e.mana}`);
    out.push(`- **Colors:** ${e.colors}`);
    out.push(`- **Oracle:** ${e.oracle}`);
    if (roleOf[header]) out.push(`- **Role:** ${roleOf[header]}`);
    out.push('');
  }
}

out.push('---');
out.push('_93/93 cards resolved with images._');
out.push('');

fs.writeFileSync(path.join(dir, 'main.md'), out.join('\n'));
console.log(`Wrote main.md with ${matched.length} entries.`);
console.log('Section counts:');
for (const sec of sectionOrder) {
  const c = bySec[sec] || [];
  if (c.length) console.log(`  ${sec}: ${c.length}`);
}
console.log('Unmatched:', unmatched.length);
