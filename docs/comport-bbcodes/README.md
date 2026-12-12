# JEDI Comport — custom BBCodes for phpBB 3.3

These match the composer prototype (SWRP-style formatting plus JEDI role-play codes). phpBB 3.2+ parses BBCodes with s9e TextFormatter, so optional attributes (`{TEXT1?}`), default values and XSL conditions in the HTML replacement all work.

## How to add them

1. **ACP › Posting › BBCodes › Add a new BBCode.**
2. For each entry below, paste **BBCode usage** and **HTML replacement** exactly as written, add the **Help line**, and tick **Display on posting page** if you want a button for it.
3. Add the stylesheet `jedi-bbcodes.css` to your style (see the end of this file), then **ACP › General › Purge the cache**.
4. Post the contents of `test-post.txt` in a test forum and check each block.

Test on a copy of the board first if you can. If the ACP rejects an entry, the error message names the token it doesn't like. Note it down and I'll adjust that one.

**Don't re-add phpBB built-ins.** These already exist: `b`, `i`, `u`, `quote`, `code`, `list`, `*`, `url`, `img`, `size`, `color`, `email`, `attachment`.

**If you install the ABBC3 extension** (it adds a full toolbar and many codes), skip any of mine whose tag name it already defines. Likely clashes are `s`, `sub`, `sup`, `font`, the alignment codes and `hr`. Two BBCodes can't share a tag name.

---

## 1. Text formatting

### Strikethrough
- **Usage:** `[s]{TEXT}[/s]`
- **HTML replacement:** `<s>{TEXT}</s>`
- **Help line:** Strikethrough: [s]text[/s]

### Subscript
- **Usage:** `[sub]{TEXT}[/sub]`
- **HTML replacement:** `<sub>{TEXT}</sub>`
- **Help line:** Subscript: [sub]text[/sub]

### Superscript
- **Usage:** `[sup]{TEXT}[/sup]`
- **HTML replacement:** `<sup>{TEXT}</sup>`
- **Help line:** Superscript: [sup]text[/sup]

### Font (Terminal / Datapad / Serif)
Limited to three named fonts through CSS classes, so posts can't pull in arbitrary fonts.
- **Usage:** `[font={IDENTIFIER}]{TEXT}[/font]`
- **HTML replacement:** `<span class="jbb-font-{IDENTIFIER}">{TEXT}</span>`
- **Help line:** Font: [font=terminal], [font=datapad] or [font=serif]

### Heading
- **Usage:** `[h2]{TEXT}[/h2]`
- **HTML replacement:** `<span class="jbb-h2">{TEXT}</span>`
- **Help line:** Heading: [h2]Title[/h2]

### Sub-heading
- **Usage:** `[h3]{TEXT}[/h3]`
- **HTML replacement:** `<span class="jbb-h3">{TEXT}</span>`
- **Help line:** Sub-heading: [h3]Title[/h3]

(Spans styled as headings rather than real `<h2>`/`<h3>`, so they don't fight prosilver's own heading styles inside posts.)

### Centre
- **Usage:** `[center]{TEXT}[/center]`
- **HTML replacement:** `<div class="jbb-center">{TEXT}</div>`
- **Help line:** Centre: [center]text[/center]

### Right-align
- **Usage:** `[right]{TEXT}[/right]`
- **HTML replacement:** `<div class="jbb-right">{TEXT}</div>`
- **Help line:** Right-align: [right]text[/right]

### Justify
- **Usage:** `[justify]{TEXT}[/justify]`
- **HTML replacement:** `<div class="jbb-justify">{TEXT}</div>`
- **Help line:** Justify: [justify]text[/justify]

### Indent
- **Usage:** `[indent]{TEXT}[/indent]`
- **HTML replacement:** `<div class="jbb-indent">{TEXT}</div>`
- **Help line:** Indent: [indent]text[/indent] (nestable)

### Divider
- **Usage:** `[hr]`
- **HTML replacement:** `<hr class="jbb-hr">`
- **Help line:** Divider: [hr]
- If your ACP refuses a BBCode with no content, use `[hr]{TEXT?}[/hr]` with the same replacement and write `[hr][/hr]` in posts.

### Abbreviation / hover text
- **Usage:** `[abbr={TEXT1}]{TEXT2}[/abbr]`
- **HTML replacement:** `<abbr class="jbb-abbr" title="{TEXT1}">{TEXT2}</abbr>`
- **Help line:** Hover text: [abbr=Galactic Standard Time]GST[/abbr]

---

## 2. Spoilers and layout

### Spoiler (block)
- **Usage:** `[spoiler title={TEXT1?}]{TEXT2}[/spoiler]`
- **HTML replacement:**
```
<details class="jbb-spoiler"><summary><xsl:choose><xsl:when test="@title">Spoiler: {TEXT1}</xsl:when><xsl:otherwise>Spoiler</xsl:otherwise></xsl:choose></summary><div class="jbb-spoiler-body">{TEXT2}</div></details>
```
- **Help line:** Spoiler: [spoiler]text[/spoiler] or [spoiler=Title]text[/spoiler]

`title` is the first attribute, so `[spoiler=Title]` works as shorthand.

### Inline spoiler
- **Usage:** `[ispoiler]{TEXT}[/ispoiler]`
- **HTML replacement:** `<span class="jbb-ispoiler">{TEXT}</span>`
- **Help line:** Inline spoiler, revealed on hover: [ispoiler]text[/ispoiler]

### Fieldset (titled box)
- **Usage:** `[fieldset title={TEXT1?}]{TEXT2}[/fieldset]`
- **HTML replacement:**
```
<fieldset class="jbb-fieldset"><xsl:if test="@title"><legend>{TEXT1}</legend></xsl:if>{TEXT2}</fieldset>
```
- **Help line:** Titled box: [fieldset=Title]text[/fieldset]

### Scrollbox
- **Usage:** `[scrollbox height={NUMBER;defaultValue=250}]{TEXT}[/scrollbox]`
- **HTML replacement:** `<div class="jbb-scrollbox" style="max-height:{NUMBER}px">{TEXT}</div>`
- **Help line:** Scrolling box: [scrollbox=200]long text[/scrollbox] (height in px)

### Slide (used inside Accordion and Tabs)
- **Usage:** `[slide title={TEXT1}]{TEXT2}[/slide]`
- **HTML replacement:**
```
<details class="jbb-slide"><summary>{TEXT1}</summary><div class="jbb-slide-body">{TEXT2}</div></details>
```
- **Help line:** Slide for accordion/tabs: [slide title="Name"]content[/slide]

### Accordion
- **Usage:** `[accordion]{TEXT}[/accordion]`
- **HTML replacement:** `<div class="jbb-accordion">{TEXT}</div>`
- **Help line:** Accordion: [accordion][slide title="One"]…[/slide][slide title="Two"]…[/slide][/accordion]

### Tabs
- **Usage:** `[tabs]{TEXT}[/tabs]`
- **HTML replacement:** `<div class="jbb-tabs">{TEXT}</div>`
- **Help line:** Tabs: [tabs][slide title="One"]…[/slide][slide title="Two"]…[/slide][/tabs]

Custom BBCodes can't contain scripts, so `[tabs]` works in two layers:
- **Without the script:** it degrades to an accordion. It's still usable.
- **With the script:** the small `jedi-tabs.js` turns each block into real tabs. Add the script once to your style's `overall_footer.html` (see the end of this file).

### Table
- **Usage:** `[table]{TEXT}[/table]`
- **HTML replacement:** `<table class="jbb-table">{TEXT}</table>`
- **Help line:** Table: [table][tr][th]Head[/th][/tr][tr][td]Cell[/td][/tr][/table]

### Table row
- **Usage:** `[tr]{TEXT}[/tr]`
- **HTML replacement:** `<tr>{TEXT}</tr>`
- **Help line:** Table row, inside [table]

### Table header cell
- **Usage:** `[th]{TEXT}[/th]`
- **HTML replacement:** `<th>{TEXT}</th>`
- **Help line:** Header cell, inside [tr]

### Table cell
- **Usage:** `[td]{TEXT}[/td]`
- **HTML replacement:** `<td>{TEXT}</td>`
- **Help line:** Cell, inside [tr]

**Line breaks in tables:** phpBB turns line breaks into `<br>`. Inside a table, browsers push those `<br>`s above the table, leaving a gap. Two ways to avoid it:
- Write each table on one line, or
- Keep the table rows together with no blank lines between them.

### Block image (sized / floated)
- **Usage:** `[bimg width={NUMBER;defaultValue=400} align={IDENTIFIER;defaultValue=none}]{URL}[/bimg]`
- **HTML replacement:** `<img class="jbb-bimg jbb-bimg-{IDENTIFIER}" src="{URL}" style="width:{NUMBER}px" alt="">`
- **Help line:** Sized image: [bimg width=250 align=right]https://…[/bimg] (align: left, right, center)

### Video and media embeds
Don't make a custom BBCode for these. Install phpBB's official **Media Embed** extension instead. It handles YouTube, Vimeo and many other sites safely, using `[media]` and plain pasted links.

---

## 3. JEDI role-play codes

### Comlink transmission
- **Usage:** `[comlink from={TEXT1?}]{TEXT2}[/comlink]`
- **HTML replacement:**
```
<div class="jbb-comlink"><div class="jbb-comlink-head"><span>◉ Comlink<xsl:if test="@from"> // {TEXT1}</xsl:if></span><span>Encrypted</span></div><div class="jbb-comlink-body">{TEXT2}</div></div>
```
- **Help line:** Comlink: [comlink=Sender]message[/comlink]

### Holo-message
- **Usage:** `[holo from={TEXT1?}]{TEXT2}[/holo]`
- **HTML replacement:**
```
<div class="jbb-holo"><div class="jbb-holo-head">Holo-message<xsl:if test="@from"> // {TEXT1}</xsl:if></div><div class="jbb-holo-body">{TEXT2}</div></div>
```
- **Help line:** Holo-message: [holo=Sender]message[/holo]

### Action / emote
- **Usage:** `[action]{TEXT}[/action]`
- **HTML replacement:** `<span class="jbb-action">::{TEXT}::</span>`
- **Help line:** Action, in-game style: [action]draws his lightsaber[/action]

### Out of character
- **Usage:** `[ooc]{TEXT}[/ooc]`
- **HTML replacement:** `<span class="jbb-ooc">(( {TEXT} ))</span>`
- **Help line:** Out of character: [ooc]note[/ooc]

### Translated speech
- **Usage:** `[trans lang={SIMPLETEXT?}]{TEXT}[/trans]`
- **HTML replacement:**
```
<span class="jbb-trans"><xsl:if test="@lang"><xsl:attribute name="title">Translated from <xsl:value-of select="@lang"/></xsl:attribute></xsl:if>&lt;&lt;{TEXT}&gt;&gt;</span>
```
- **Help line:** Translated speech: [trans=Huttese]Hello[/trans]

(Named `trans` because `[tr]` is the table row.)

### Character speech
- **Usage:** `[say={COLOR}]{TEXT}[/say]`
- **HTML replacement:** `<span class="jbb-say" style="color:{COLOR}">{TEXT}</span>`
- **Help line:** Dialogue in your character colour: [say=#7FD3F2]"Hello there."[/say]

The prototype fills in each character's colour automatically from their profile. A plain BBCode can't read profile fields, so for now members type their colour. Automating it needs a small extension, and so does auto-styling `::action::`, `((ooc))` and `<<…>>` when typed without BBCode.

### XP claim status
- **Usage:** `[claim]{SIMPLETEXT}[/claim]`
- **HTML replacement:** `<div class="jbb-claim">(( {SIMPLETEXT} ))</div>`
- **Help line:** Journal claim status: [claim]L2, M1, EM1, DIR1[/claim]

### Dice roll
**Not included.** A BBCode can only display text, so anyone could type their own result. A fair roller has to roll on the server when the post is saved and store the result. That needs a phpBB extension, either an existing dice extension or a small custom one.

---

## Adding the stylesheet

1. Upload `jedi-bbcodes.css` to `styles/<your style>/theme/`.
2. At the bottom of that folder's `stylesheet.css`, add:
   ```
   @import url("jedi-bbcodes.css?v=1");
   ```
   Bump `?v=1` whenever you change the CSS, so browsers reload it.
3. **ACP › General › Purge the cache.**

## Adding the tabs script

Open `styles/<your style>/template/overall_footer.html`. Just before `</body>`, paste the contents of `jedi-tabs.js` wrapped in a script tag:

```
<script>
/* paste jedi-tabs.js here */
</script>
```

Then purge the cache. If your style inherits `overall_footer.html` from prosilver rather than having its own copy, copy prosilver's file into your style first. Don't edit prosilver directly, because updates overwrite it.
