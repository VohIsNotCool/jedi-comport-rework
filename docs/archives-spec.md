# HoloNet Archives: redesign spec

This is the prototype board `src/Archives.dc.html`. It replaces the WordPress pages under jediholo.net/archives/.

## Sections
- **Index.** Search across every record, five section tiles, a shortcut to the current era, and a "Contribute" card.
- **History.** 21 eras from Prelude (127 ABY) to Present Day (464 ABY to now), shown on a clickable timeline. Each era lists the Jedi facilities, clans and corps founded or closed in it, plus any overlapping Chronicled Eras documents. These lists are computed from the records' dates.
- **Documents.** 55 records in 8 categories (Resources, Lightsaber & Combat Theory, Articles, Guides, Essays, Vessels, Chronicled Eras, Parables), with filters by category and by title or author.
- **Persons.** A rank-distribution bar for about 410 former members and figures. Only the example names are migrated so far. Current members stay on Residents; an archived resident moves here.
- **Galaxy.** The interactive galaxy map (component `src/GalaxyMap.dc.html`, described below). Factions, organisations, figures and species are listed under the map.
- **Jedi.** Tabs for Facilities (with an opened/closed timeline), Padawan clans (4 current, 20 historical), Service Corps and Circles.

## Galaxy map (GalaxyMap component)
- **Map.** A star-map stage with:
  - region rings (Deep Core to Outer Rim, plus the Unknown Regions)
  - hyperlanes (the Perlemian, Corellian Run, Hydian Way and Rimma by default)
  - an optional A–U × 1–21 grid.

  Drag to pan, and double-click or use the buttons to zoom (1× to 6×). Search jumps to a world and zooms in. Layer toggles: Territory, Hyperlanes, Grid, All names.
- **Worlds.** 41 by default: the 36 archive planets plus facility-only worlds (Duneeden, Taloraan, Bespin, Cotellier, Arkania). Positions are approximate. Jedi facility worlds are gold diamonds. Worlds with live intel have a red ring.
- **World dossier** (click a world):
  - Grid square and region.
  - Who controls it, computed from the territory polygons. A world inside two powers' territory is marked contested.
  - The Order's facilities there, which open the facility records.
  - Current intel: dated notes the Council posts and removes.
  - HoloNews articles that mention the world (from the newsroom store).
  - Members' journal entries that mention it. Only entries visible to the Order are included, and each links to that member's journal.
  - A button that opens the planet's archive record.
- **Factions panel.**
  - Lists the eight powers, each with its world count and its number of allies and tense relations.
  - A toggle shows or hides each power.
  - Selecting a power highlights its territory. Lines run from its largest territory to every power it is allied with (solid green) or tense or hostile with (dashed).
  - Each power links to its faction record.
- **Relations panel.** The 8×8 matrix (Allied, Tense, Neutral, Hostile). Council members click a cell to cycle Neutral → Allied → Tense → Hostile. Both directions update together.

## Council map editor
Only Council members see the "Edit map" toggle. It has four tools and a reset.

- **Move & select.**
  - Drag any world to move it.
  - **Hyperlanes:**
    - Each lane shows a gold square. Click it to select the lane and show its points, then drag the points to reroute it.
    - The side panel can rename the lane, add a bend, extend the end, delete the selected point, or delete the lane.
  - **Territories:**
    - Select a territory to show square corner handles, then drag them.
    - The side panel can rename it, add or remove a corner, reassign it to another power, mark it contested, or delete it.
- **+ World.**
  - Click the map to place a new world.
  - The dossier edits its name, region, listed affiliation and other names. Other names are aliases used to match news and journals.
  - Any world can be deleted, with confirmation.
- **+ Hyperlane.** Click points along the route (at least 2), name it, then Finish. Lanes are drawn as smooth curves through their points.
- **+ Territory.** Pick a power, optionally name the region, click corners (at least 3), then Finish. Undo and Cancel are available.
- **Reset map.** Restores the default worlds, hyperlanes and territories, with confirmation. Relations and intel are kept.

**Link rules:**
- A moved or renamed default world keeps its archive record and facility links, which are matched by its original name.
- Renaming a world moves its intel notes with it.

## Map defaults and storage
- **Seed content:**
  - The seed territories are rough placeholders for the Council to redraw.
  - Seed intel notes are labelled "Council (sample)".
- **Storage:** `jedi.galaxy.v1` holds:

  ```
  {
    worlds: [{id, name, x, y, region, aff, alias, orig}],
    lanes: [{id, name, points}],
    territories: [{id, f, label, points, contested}],
    relations: [8 strings],
    notes: { worldName: [{id, date, by, text}] }
  }
  ```

  Points use a 1000×1000 map space, with the galactic centre at (500, 450).

## Record reader
- **Links:**
  - A planet record links to its Jedi facilities.
  - A facility links to its planet and its era.
  - An era links to the events in it.
  - An author links to their other documents.
- **Controls:** each record has previous/next navigation and a "copy BB code link" button, which copies `[url=…]Title[/url]`.
- **Text:** record text renders with the Comport BB codes (PostBody). Records not yet migrated link to the original WordPress page.

## Permissions (site-wide login)
- **Everyone:** read, explore the map, open dossiers.
- **Knight and above:** submit a document. Submissions stay pending, visible only to the author and the Council.
- **Council:**
  - Publish or return submissions, add documents directly, and edit any record's text.
  - Edit the whole map (worlds, hyperlanes, territory), set relations, and post or remove world intel.

## Data notes
- **Storage:** the prototype stores edits in localStorage (`jedi.archives.v1`, `jedi.galaxy.v1`).
- **Default relations:** these follow the live site.
  - Allied: GR–GE, GR–LSS.
  - Tense: GR–HS, GR–TTE, HS–LSS, LSS–TTE.
  - Every other pair is Neutral.
- **Persons counts** are approximate.
