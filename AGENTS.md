# AGENTS.md — Root File Reference

Quick reference for the root-level files in this MTG Commander repo.

| File | Description |
|---|---|
| `PLAN.md` | Overview of the player, the pod, and all 10 Commander decks with playstyles. |
| `game-changers.md` | Card reference for all 53 Commander Game Changers (Scryfall `is:gamechanger`), organized by color identity with Type, Mana, Colors, Oracle text, and Role. |
| `bracket-1.md` | Commander Bracket 1 — Exhibition (theme over power, no Game Changers). |
| `bracket-2.md` | Commander Bracket 2 — Core (unoptimized, straightforward, no Game Changers). |
| `bracket-3.md` | Commander Bracket 3 — Upgraded (powered up, up to 3 Game Changers, 6+ turn games). |
| `bracket-4.md` | Commander Bracket 4 — Optimized (lethal and fast, unlimited Game Changers). |
| `bracket-5.md` | Commander Bracket 5 — cEDH (competitive metagame, winning matters most). |
| `decks/` | Directory containing individual Commander decklists (e.g., `decks/Blue & Owen/main.md`). |
| `make-deck-md.js` | Node script that generates `deck.md` from `list.txt` by looking up each card on Scryfall (includes card images). Usage: `node make-deck-md.js <dir>` where `<dir>` is a deck folder or `decks/Miirym` to batch all sub-decks. |
| `check-deck.ps1` | PowerShell script that validates a deck's `deck.md`/`main.md` against its `list.txt`. Reports missing or extra cards. Usage: `pwsh check-deck.ps1 -DeckDir <dir>`. |

## Choosing a deck to promote

Each deck under `decks/<DeckName>/` may contain one or more hash-named subdirectories (e.g. `decks/<DeckName>/<hash>/`). Each subdirectory is a distinct deck build/list and contains:

- `info.txt` — deck metadata: name, tags (bracket, playstyle, colors), description, likes, views, comments, bookmarks, last updated.
- `list.txt` — raw decklist (card names).
- `main.md` / `deck.md` — generated card references from `list.txt` via `make-deck-md.js` (`deck.md` includes Scryfall images and Oracle text). `main.md` can mis-categorize cards; prefer `deck.md` for card text and `list.txt` for the authoritative card list.

To analyze a deck subdirectory:

1. **Read `info.txt` verbatim** — capture name, tags (bracket, playstyle, colors), description, and metadata (likes/views/last updated). Report metadata descriptively only; it does not affect the analysis.
2. **Read `list.txt`, `main.md`, and `deck.md`** — identify commander, colors, deck size, key cards, win conditions, and how the deck actually plays.
3. **Find the deck's section in `PLAN.md`** — note its stated playstyle, game plan, difficulty, and bracket.
4. **Compare the actual decklist against the `PLAN.md` description** — report where it matches (colors, commander, bracket, playstyle, key mechanics) and where it diverges (missing cards needed for the stated playstyle, wrong win condition, off-bracket power level, illegal deck size).
5. **Do not modify any files.** Report findings verbatim where possible.

Notes: deck sizes vary — some sub-decks are under the 100-card Commander minimum but are casual/proxy per the repo's play group, so they wouldn't be legal in sanctioned Commander. Treat `main.md` category headings as unreliable; `deck.md` and `list.txt` are consistent.

### Using subagents

When a deck has multiple hash-named subdirectories, dispatch one subagent per subdirectory — they are independent and can run in parallel. Each subagent should read all four files in its assigned subdirectory plus the relevant section of `PLAN.md`, then return:

- `info.txt` verbatim
- How the deck actually works (commander, colors, strategy, key cards, win conditions)
- A match/divergence report against `PLAN.md`

Compile all subagent results into one summary comparing the builds against each other and against `PLAN.md`.

### How to decide / match vs. PLAN.md

Evaluate on these criteria, in order:

1. **Colors & commander** — must match PLAN.md.
2. **Core mechanics** — does the decklist deliver PLAN.md's stated game plan? Check that the actual cards implement the described strategy (e.g. if PLAN.md says "ramp into big creatures," the list should contain ramp and big creatures).
3. **Playstyle tags vs. actual cards** — a deck tagging itself with a playstyle (e.g. "Group Hug," "Tokens," "Aggro") should run dedicated cards supporting that playstyle, not just rely on the commander's incidental abilities. A tagline that contradicts the card list (e.g. tagging "Group Hug" but running no group-hug cards) is a divergence.
4. **Table interaction elements** — does the list contain cards that let opponents benefit, negotiate, or be influenced, or is any "social/political" playstyle only in the player's intent?
5. **Win condition** — is it consistent with PLAN.md's description?
6. **Bracket / power level** — does info.txt's bracket align with PLAN.md's difficulty rating?
7. **Deck size** — flag anything under 100 physical cards as casual/proxy only, not sanctioned-legal.
8. **PLAN.md match + uniqueness against other decks** — when multiple builds match PLAN.md, prefer the one that best embodies PLAN.md's description and is most distinct from the other decks already described in PLAN.md (e.g. Animar = creature engine, Illuna = mutate/cheating, Kalamax = spell-copying). A pure cascade/chaos Maelstrom Wanderer is unique; a clone/extra-turn/token-heavy build overlaps with themes covered elsewhere.

Metadata (likes, views, comments, last updated) is descriptive only — it does not influence whether a deck matches its PLAN.md description.

### After the best of the decks is selected

Copy the files from the chosen subdirectory into the root `decks/<DeckName>/` folder, overwriting any existing files.

The root folder should contain only one deck build at a time.

## Creating main.md for Deck Subdirectories

When a deck subdirectory has `list.txt` and `deck.md` but no `main.md`, generate a card-reference `main.md` following the Miirym style (image + Type / Mana / Colors / Oracle / Role per card). The format is defined in `template-main.md` at the repo root.

**Subagent strategy (use this):** Each hash-named subdirectory is a distinct, independent deck build. When a deck has multiple subdirectories, dispatch **one subagent per subdirectory** — they are independent and run in parallel. Each subagent owns steps 1–7 below for its assigned subdirectory only, then reports back. The orchestrator compiles all subagent results into one summary comparing the builds. Do not have one agent process multiple subdirectories sequentially.

Each subdirectory contains:

- `info.txt` — deck metadata: name, tags (bracket, playstyle, colors), description, likes, views, comments, bookmarks, last updated.
- `list.txt` — raw decklist (card names); the authoritative card list.
- `deck.md` — generated card references from `list.txt` via `make-deck-md.js` (includes Scryfall images and Oracle text). The source of truth for card data.
- `primer.txt` — optional strategy primer giving deck context for writing Role lines.

To generate a `main.md` (one subagent per subdirectory):

1. **Read `template-main.md`** — it defines the exact Markdown structure: header meta (`**Colors:**`, `**Commander:**`, `**Size:**`), `### Name` headers with `![Name](image-url)`, `- **Key:** value` bullets, `---` section separators, and the `_N/N cards resolved with images._` footer.
2. **Read only your assigned subdirectory's files** — `info.txt`, `list.txt`, `deck.md`, and `primer.txt` if present. Do not read other subdirectories or other `main.md` files.
3. **Copy card data verbatim from `deck.md`** — image URL, Type, Mana, Colors, and Oracle text all come from `deck.md`. Do not re-query Scryfall.
4. **Write `Role` lines yourself** — based on deck context from `info.txt` tags and `primer.txt` (one short clause per card explaining what the card does in this deck). Omit `Role` for basics or self-evident cards, as the Xyris `main.md` does.
5. **Group cards into sections** — Commander, Ramp & Mana Acceleration, Lands (Utility / Dual / Fetch), Creatures & Threats, Enchantments, Artifacts & Equipment, Instants & Sorceries, Basics. Merge or drop empty sections.
6. **Match the count exactly** — every card in `list.txt` must appear once as a `###` header. Basic lands may be grouped as `### Forest (×5)` (one entry per basic type).
7. **Validate with `check-deck.ps1`** — run `pwsh check-deck.ps1 -DeckDir <dir>` (or the full `powershell.exe` path if `pwsh` isn't on PATH). Expect a known false positive on basics: the script reports basics as missing/extra because it parses `### Forest` but `main.md` groups them as `### Forest (×5)`. All cards are present; no cards are lost.

Each subagent returns:

- `info.txt` verbatim
- Confirmation that `main.md` was created, with card count
- Any cards missing images or other issues, and the `check-deck.ps1` result

Compile all subagent results into one summary comparing the builds.

