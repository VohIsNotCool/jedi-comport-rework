# JEDI HoloNet & Comport redesign: Council review guide

A guide for councillors reviewing the redesign prototype before approval.

## How to open it
- **Canvas (design boards):** the "JEDI HoloNet Redesign" artifact. Every board is interactive.
- **Single file:** `dist/index.html` (shared as `jedi-holonet-local.html`).
  - Open it in any browser, on a desktop or a phone. No install is needed.
  - The round ☰ button (bottom right) lists every page and has a **View as** switcher: Signed out, Hopeful, Padawan, Knight, Council. Use it to see each member's view.
  - "Reset prototype data" clears test data.
- All data is stored only in your own browser. Nothing you try is shared or sent anywhere.

## Pages to review
### HoloNet (jediholo.net)
| Page | What to check |
|---|---|
| HoloNews (home) | Front page, categories, breaking ticker. **Council:** newsroom for writing, scheduling and publishing articles. |
| Temple | Overview and rank ladder, servers, rules, Joining JEDI. The application is linked to the site account and has a status tracker. |
| Archives | Index, history timeline, documents, persons, Jedi records. **Galaxy:** interactive map with dossiers, territories and relations. **Council:** map editor, and adding and editing records. |
| Residents | Roster by rank. **Council:** add, edit and archive residents, plus a change log. |
| Data (new) | Five-step setup guide, landing requirements, resource library, server addresses. **Council:** add, edit and remove library resources. |
| About (new) | What JEDI offers, Clan history timeline, Promoting JEDI (logo pack, copyable links), Legal & privacy summary. |

### Comport (forum)
| Page | What to check |
|---|---|
| Board index | Channels, calendar, who is online. |
| Classes & XP | Session sign-up. Knights confirm attendance and write journal posts for each student. Mentors approve XP. Student tracker under "My apprentices", hidden from students. |
| Journals | Members' journals, and guest entries written by Knights and above. |
| Applications | Knights and above vote. The Council approves, which creates the RPMod account and the Residents entry. |
| Post composer | BB-code editor with live preview. |

## What changed in this release build
- **Phones:**
  - Every page uses the full screen width. The decorative frame is used only on larger screens.
  - Site switcher (HoloNet, Comport, RPMod) along the top.
  - Navigation fits in a compact grid, and section tabs scroll sideways.
  - Larger tap targets.
- **Navigation:**
  - Data and About are new, finished pages, so every main navigation item now works.
  - Footers match across the site, and each footer link goes to a real page. Legal & Privacy opens the legal section, and Rules & Tips opens the Temple rules.
  - Dead links were removed or connected.
- **Testing:**
  - Every page was checked at phone (390 px), tablet (768 px) and desktop (1440 px) widths, signed in and signed out. None needs sideways scrolling.
  - The main flows were tested end to end: newsroom publishing, applications and approval, journals, and the map editor.

## Content still to supply before going live
- **HoloNews:** four seed articles show "[Article text to be migrated from the WordPress HoloNews archive]".
- **Temple → Servers:** the purpose of the "JEDI Region" server needs confirming.
- **Galaxy map:**
  - The starting territories and world positions are rough placeholders for the Council to redraw.
  - The two intel notes labelled "(sample)" should be deleted.
- **Archives → Persons:** only example names are migrated so far.
- **Legal & privacy:** a plain-language summary of the current legal page, which was last modified on 2011-07-19. The Council should confirm the wording, or link to the full text.

## Decisions for the Council
1. **Approve the overall look:** the datapad frame on desktop, edge to edge on phones.
2. **Agree who can do what:**
   - Council edits news, archives, residents, the map and the Data library.
   - Knights and above vote on applications and can write in other members' journals.
3. **Plan the migration:** decide who migrates the HoloNews and Persons archives, and when.
