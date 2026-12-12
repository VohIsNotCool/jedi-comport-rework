# HoloNews newsroom: spec (prototype)

This replaces WordPress posting for HoloNews on the HoloNet front page. It lives on the "HoloNet Home" board (`src/Datapad.dc.html`), and the shared renderer is the `NewsArticle` component (`src/NewsArticle.dc.html`).

## Front page (everyone)
- **Lead story:** shown as a big hero card, with category filter chips for Galactic, Regional, Jedi, Business, Science & Technology, Entertainment & Arts and Sports.
- **Article cards:** each card has a cover, kicker, headline, excerpt and a "Read transmission" button. The Latest HoloNews list links to articles too.
- **Breaking ticker:** a red BREAKING bar for articles flagged as breaking, shown for 2 days.
- **Article view:** the full article, with older/newer navigation and "Back to HoloNews".

## Council newsroom (Council and Admin)
- **Newsroom strip:** shows live, scheduled and draft counts, with buttons for **+ New transmission** and **Manage articles**.
- **Managing articles:** the article list shows each article's status chip (Live, Scheduled or Draft), with Edit, Duplicate, Unpublish and Delete. Delete asks for confirmation.
- **Editor:** opens full screen, with three steps on the left and a live preview on the right. The preview has four views: Article, Front page, Card and Phone.
  1. **Look:**
     - **Style templates:** Feature (headline over the cover), Breaking bulletin (red band, all caps), Council notice (gold seal, centred, signed "By order of the Jedi Council"), Field dispatch (terminal type) and Holo-interview (Q&A). Picking a template on an empty article fills in starter blocks and a matching highlight colour.
     - **Cover:** none, HoloNet art (Temple, Sunrise, Comport), six painted presets, an image upload (scaled down automatically) or an image link.
     - **Cover finish:** Holo scanlines, Tinted or Clean.
     - **Highlight colour:** seven swatches.
  2. **Write:**
     - **Basics:** headline (with a 90-character guide), standfirst, dateline, byline (a preset outlet, your own name or custom) and category.
     - **Story blocks:** Paragraph (BB codes, with a quick toolbar for bold, italic, underline, holo-blue, gold, link, centre and big text), Heading, Pull quote, Image (upload or link, with caption), Holo-message, Intercepted comlink, Fact box ("Label: value" lines), Q&A and Divider.
     - Blocks can be reordered (↑ ↓) and removed. There's a live word count.
  3. **Publish:**
     - **When:** publish now, schedule for a later GST date, or keep as draft.
     - **Placement:** "Lead story" replaces the current lead; "Breaking ticker" adds the red bar.
     - **Ready check:** headline, a real paragraph, a category, and a valid date for the chosen option.
- **Saving:** Save draft works at any time. Closing with unsaved changes offers Save & close, Discard or Keep editing.

## Prototype data
- Articles are stored in localStorage `jedi.news.v1`, seeded with the five current headlines.
- Only the Chalacta lead has its real text. The other four show "[Article text to be migrated from the WordPress HoloNews archive.]".
- Uploaded images are stored inline. Large images can fill browser storage, and the editor warns if a save fails.

## For the real build
- Store articles server-side, with images in a media library instead of inline.
- Restrict publishing to the Council group.
- Add an RSS feed from published articles (the old site has one), and optionally cross-post to the Comport's Announcements forum.
- Scheduling needs a server clock, not the prototype's fixed date.
