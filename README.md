# JEDI HoloNet & Comport redesign

A working prototype of a redesigned [jediholo.net](https://www.jediholo.net) (the HoloNet) and the Comport forum, with a "datapad" look, one account across the whole site, and Council tools built in.

It is a **design prototype**, not a production site. Everything can be clicked through and tested. Data (sign-in, journals, edits) is saved only in the viewer's own browser.

## Try it

Open **`dist/index.html`** in any browser, on desktop or phone. No install or server is needed.

- The round **☰** button (bottom right) lists every page.
- **View as** switches between Signed out, Hopeful, Padawan, Knight and Council, so you can see what each rank sees.
- **Reset prototype data** clears everything you've tried.

## What's in it

**HoloNet**
- **HoloNews:** front page plus a Council newsroom (templates, story blocks, scheduling, breaking ticker), so posting no longer needs WordPress.
- **Temple:** overview, rank ladder, servers, rules, and an application form linked to the site account, with a status tracker.
- **Archives:** searchable, cross-linked records, a history timeline, and an interactive galaxy map with world dossiers, faction territory and relations. Councillors can edit all of it.
- **Residents:** a roster grouped by rank. Councillors can manage it, and it fills in automatically from approved applications.
- **Data:** setup guide, landing requirements, resource library, server addresses.
- **About:** what JEDI offers, clan history, promoting JEDI, legal & privacy.

**Comport**
- **Board index:** channels, calendar, who's online.
- **Classes & XP:** session sign-up, attendance, per-student journal posts, mentor XP approvals, and a Padawan tracker (hidden from students).
- **Journals:** members' journals, with guest entries written by Knights and above.
- **Applications:** Knights and above vote, and Council approval creates the RPMod account and the Residents entry.
- **Post composer:** every JEDI BB code, with a live preview.

## Repository layout

| Path | What it is |
|---|---|
| `dist/index.html` | The built prototype, one self-contained file. |
| `src/*.dc.html` | Source pages and components (Design Component format). `canvas.json` is the board layout on the design canvas. `Main` and `Comport` are the first-draft boards, kept for reference and not built. |
| `assets/` | Images: the HoloNet logo, header art and background. |
| `build/` | The build script, the small page runtime and the bundled React. |
| `docs/` | Specs for each system, the Council review guide, and the phpBB BB-code kit (`docs/comport-bbcodes/`). |

## Rebuild after editing

```
python3 build/build.py
```

This reads `src/`, embeds the images from `assets/`, and writes `dist/index.html`. It needs Python 3 and nothing else.

Each `.dc.html` file holds a page's markup (inside `<x-dc>`), its styles (in `<helmet>`), and its logic (a `class Component` in the `data-dc-script` script). Images are referenced as `/_blob/<id>`. `build/build.py` maps each id to a file in `assets/`.

## Status

See [`docs/council-review-guide.md`](docs/council-review-guide.md) for what to review and what content is still placeholder: four HoloNews articles to migrate, the Persons archive, galaxy-map territories to redraw, and the legal wording to confirm.

Moving to production would mean phpBB as the single login, server-side storage instead of browser storage, and an RPMod API for accounts and XP. The specs in `docs/` cover each of these.

---

*Star Wars and related names belong to their respective owners. JEDI is a non-profit fan community. React is included under the MIT License.*
