# Template for `main.md` — Animar decks

This template defines the format/style for each `main.md` file to be created in the Animar subdirectories.

Follow this structure exactly. Read ONLY the files in your assigned subdirectory (`info.txt`, `list.txt`, `deck.md`, and any `primer.txt`) plus this template. Do not read other subdirectories or other `main.md` files.

## Header

```markdown
# <Deck Name> - <Subtitle> (Card Reference)

**Colors:** Temur (Green / Blue / Red) — no white or black  
**Commander:** Animar, Soul of Elements  
**Size:** N cards

---
```

- `<Deck Name>` = the deck name from line 1 of `info.txt`.
- `<Subtitle>` = a short descriptor of the deck's theme/playstyle taken from `info.txt` tags and/or `primer.txt` (e.g. "+1/+1 Counters", "Eldrazi", "Budget", "Hydra Aggro"). If nothing fits, use just the deck name again as the subtitle.
- `**Colors:**` — copy the color-identity line from `info.txt` (e.g. `Temur (GUR)`); spell it out as `Temur (Green / Blue / Red) — no white or black`.
- `**Commander:**` — always `Animar, Soul of Elements`.
- `**Size:** N cards` — N = number of card entries in `list.txt` (count the non-blank lines; the commander is listed at the bottom too). Use the same count as in `deck.md`'s "Generated from list.txt — N entries".

## Body sections

Group cards into logical sections using `##` headers. Suggested section order (you may merge or drop empty sections):

```
## Commander
## Ramp & Mana Acceleration
## Lands (Utility / Dual / Fetch)
## Creatures & Threats
## Enchantments
## Artifacts & Equipment
## Instants & Sorceries
## Basics
```

For each card, in the order they appear in `list.txt` / `deck.md`:

```markdown
### Card Name

![Card Name](https://cards.scryfall.io/normal/front/XX/XX/...jpg?ts)

- **Type:** ...
- **Mana:** ...
- **Colors:** ...
- **Oracle:** ...
- **Role:** ...
```

- Copy `Type`, `Mana`, `Colors`, `Oracle`, and the image URL verbatim from the matching entry in `deck.md`.
- **`Role`** is the one field you write yourself, based on deck context from `info.txt` tags and `primer.txt`. It should explain what the card does *in this deck* (1 short clause or sentence). Examples:
  - `Role: Commander. Scales cost reduction with +1/+1 counters as creatures are cast.`
  - `Role: Early mana rock; fixes G/U/R.`
  - `Role: Draws a card whenever a creature spell is cast, fueling Animar's counters.`
  - `Role: Cheap one-land ramp.`
  - `Role: Board wipe that clears the way for big Eldrazi.`
  - `Role: Doubles +1/+1 counters, accelerating Animar's discount and hydra growth.`
  - If a card's role is self-evident from its Type/Oracle, you may omit the `Role` line (as the Xyris `main.md` does for many entries).
- For double-faced / split cards (Type contains `//`), copy the `deck.md` entry verbatim (Type/Mana/Colors/Oracle may be blank on one side, as in `deck.md`).
- For basic lands shown as `Forest (×5)`, write one entry with `### Forest (×5)` and copy the image/Oracle/Type from `deck.md`.

## Section separators

Put `---` between sections (as shown in the reference `main.md` files), and after the final section before the footer.

## Footer

```markdown
---
_N/N cards resolved with images._
```

- The first `N` = number of card entries resolved; the second `N` = total from `list.txt`. They should match.

## Rules

1. Do not re-query Scryfall. All image URLs, Type, Mana, Colors, and Oracle text come from `deck.md` in your own subdirectory.
2. Write `Role` lines yourself using context from `info.txt` and `primer.txt` only.
3. Match the `deck.md` card count exactly — every card in `list.txt` must appear once.
4. Keep the exact Markdown formatting: `### Name` header, blank line, `![Name](url)`, then `- **Key:** value` bullets, each on its own line.
