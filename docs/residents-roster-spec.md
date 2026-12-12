# Residents roster & site-wide login: recommendation & spec (draft)

Prototype: `src/Residents.dc.html`. It is seeded with the 61 residents listed on jediholo.net/residents on 473.21. The live page's Master heading says 9, but only 8 Masters are listed.

## Recommendation: stop hand-editing a WordPress page

Today the Residents page is a WordPress page that someone edits by hand. Rank is written in three places: the page, the Comport (phpBB) groups and RPMod in-game. These drift apart.

**Make the roster data, kept in one place, with every site reading from it.**

- **Source of truth:** the Comport (phpBB) member database, because every resident already has an account there.
  - **Rank** = phpBB group (Council, Master, Knight, Padawan, Initiate). Councillors already manage groups in phpBB.
  - **Species, title/role, mentor** = phpBB custom profile fields.
  - **RPMod account** = a verified profile field, filled by the in-game link flow below.
- **HoloNet Residents page:** reads the roster live. On WordPress, use a small plugin or shortcode that queries the phpBB database or a JSON endpoint. If the HoloNet is ever rebuilt, it becomes a page reading the same endpoint.
- **Council editing:** a Council-only roster screen (the prototype's Council mode) that writes back to phpBB. Councillors never touch WordPress or SQL.
- **The same data feeds** the Classes & XP ledger (mentor links, overseers, department heads) and RPMod rank sync.

Alternative if you'd rather leave phpBB alone: a small standalone roster service (tiny database + admin page) that both phpBB and WordPress read. It works, but it's one more system to host.

## Site-wide login (one account everywhere)

- **The Comport account is the only login.** The HoloNet, Comport, Classes & XP and RPMod linking all use it. Nobody keeps a separate WordPress or ledger login.
- **How it works in production:**
  - phpBB is the identity provider.
  - The sites share one session, either by sharing the phpBB session cookie across `*.jediholo.net` or by having phpBB act as an OAuth/OpenID provider.
  - WordPress logs users in from that session through a small bridge plugin. Existing phpBB↔WordPress bridges can do this, or a light custom plugin.
- **Access comes from Comport groups, checked on every page:**
  - Anyone: public HoloNet pages.
  - Any member (Initiate/Padawan and up): post on the Comport; "My training" in Classes & XP (sign-ups, own XP).
  - Knight and above: "Run a session" (confirm attendance and XP).
  - Mentors (Knights/Masters with an apprentice): "My apprentices" (approve recommended XP).
  - Council: Council tools in Classes & XP (session log, amendments, month-end claims, XP rules) and Council mode on the Residents page.
  - Administrators: everything.
- **Locked tools stay visible but disabled**, with the rank they need, so members can see what exists. Members-only pages show a "Log in" prompt instead of content.
- **Prototype note:** the pages share the session through browser storage, standing in for the shared cookie. The local build's ☰ menu has a "View as" switch to try every access level.

## RPMod account linking (every resident)
- **States:** Not linked · Code sent · Verified · Linked without code (Council override, shown as unverified).
- **Flow:**
  1. A Councillor, or the member themselves, enters the in-game account name.
  2. The site issues a one-time code, e.g. `JEDI-4F2K`.
  3. The member types `/link JEDI-4F2K` in-game.
  4. RPMod confirms back to the site and the link becomes Verified.
- **Once linked, the Residents page can show RPMod data:** in-game XP and last seen in-game. Rank changes made by the Council queue a sync to RPMod.
- **Needs from RPMod maintainers:** a `/link` command, and an endpoint or shared table so the site can read and verify accounts and push rank and XP.

## Council actions (all logged with who and when)
- Edit name, species, title, mentor and rank.
- Promote or demote one step (queues an RPMod rank sync).
- Link or unlink an RPMod account, send a link code, or link without a code.
- Add a resident.
- Archive a resident (left, inactive, character retired, character deceased), or restore them. Archived residents are hidden from the public page but kept for the Archives.

## Public page
- Grouped by rank, searchable by name, species, title or RPMod account.
- Rank filters with counts, and a "linked to RPMod" filter.
- Each resident opens a file panel with their RPMod status and a link to their Comport journal.
