# Comport: Classes & XP Ledger: feature spec (draft v2)

Status: clickable design prototype (`src/ClassLedger.dc.html`), with Padawan, Knight, Mentor and Council views. Rules follow the **Mentor Experience Guidelines** (Sections I and II). Character names, RPMod totals and roles in the prototype are sample data.

## Goal
Automate what the Guidelines currently do by hand: student XP grants and journal posts after each activity, the Knight/Master claim status tags, and the month-end claim to the Council Secretary Droid. Keep the Council as the reviewer: amend or flag anything, approve claims at month end.

## Roles
- **Student**: browse sessions, sign up / withdraw, see grants and their status (applied, waiting for mentor).
- **Running Knight**: mark attendance, set each student's grant within the activity's maximum, toggle "+1 on assignment" (pending), mark participating Knights/Masters, write journal posts (shared or per student), confirm.
- **Mentor**: approve (or adjust within the maximum) XP other Knights recommended for their apprentices; keep the student progress tracker.
- **Council**: session log with per-session review, amend grants, flag; month-end claims per Knight; edit rule values.

## Student XP (Guidelines §II)
- Standard class / lesson / exercise: 1 XP, regardless of duration.
- Outing / simulation with a practical component: max 2 XP.
- Mission or key character event (crystal, lightsaber, trials): max 3 XP. Key events can't be duplicated (track per student per event type).
- +1 XP after completing a set assignment: recorded as pending until the assignment is marked done.
- Routing:
  - Student has a mentor who is not the running Knight → **recommendation** goes to the mentor's queue; mentor approves and it's applied.
  - Masterless student, or the running Knight is their mentor → applied to RPMod directly.
  - No linked RPMod account → **held** for the Council.
- Every grant is applied and journaled separately (no "outstanding XP grants").

## Journal posts on confirm
- Two modes, chosen by the running Knight:
  - **Same post for everyone**: one feedback text goes into every attendee's journal.
  - **Write to each student**: an optional shared opening, plus a personal note per present student. The UI shows "n of m written", each student's grant beside their box, and supports BB codes.
- Each post is a "Knight's entry" in the student's own journal. It is signed with the Knight's name, linked to the session, and ends with an OOC grant line, e.g. `((Session 473.21 · Hostile Negotiations · +3 XP · applied to RPMod · confirmed by Kn. X))`.
- After confirming, the Knight gets an "Open their journal" link for each student. Resetting or amending the session updates those posts.

## Writing in other members' journals
- Knights and above can write in any journal they can read: feedback, a training log, or a session record.
- These entries are signed ("Written by …") and can be visible to the Order, to the student's mentor and the Council, or only to the student and the writer.
- Only the writer can edit the entry; the writer or the Council can delete it. The journal's owner can't edit it.
- These entries never count toward the journal owner's or the writer's claim tags.
- Padawans can still only write in their own journal.

## Student progress tracker (My apprentices › Student tracker)
Replaces the hand-kept training-record posts.
- **Hidden from students:** the tracker lives under My apprentices, which unlocks at Knight rank, and Padawans and Initiates never see their own. It has no export: the record stays inside the tracker.
- **Who is listed:** the Knight's own apprentices, plus every masterless Padawan and new Initiate (including people just approved through Applications). Knights and above can view.
- **Who can edit:** the mentor, the overseer, any Knight for masterless students, and the Council.
- **Sections:** the same as the current record format:
  - Class sections: LS&T, FM&T, MED and Other.
  - Covered Topics and Mission Experiences.
  - The Trials of Skill, Courage, Spirit, Flesh and Insight.
  - Lightsaber Crystal Mission and Lightsaber Construction.
  - Teaching Experiences and Misc Achievements.
- **Milestone strip:** the five trials, crystal mission and construction, each shown complete (with date) or not yet. The student list shows the trial dots, entry count and last activity date.
- **Automatic entries:**
  - Every session the student attended in the ledger is added automatically, labelled "SESSION LOG".
  - Each session carries a *tracker section*, picked when the session is created. A mission or event defaults to Mission Experiences; otherwise the system guesses from the department and title.
  - A "JOURNAL ✓" badge appears when the student wrote about that session.
- **Journal suggestions:**
  - Session reports, training logs, Knight's entries, and anything mentioning a trial, crystal or mission are offered as suggestions.
  - Each suggestion comes with a guessed section, which the Knight can change. One click adds it, or the Knight can ignore it.
  - The tracker only reads the journal: nothing is written back to it or marked on it.
- **Manual entries:**
  - "Enter by hand" takes a GST date, a title and an optional Comport post link. Use it for trials, crystal missions and older posts.
  - "Link a journal entry" picks any entry from the student's journal.
  - Every entry shows its source (session log, journal, imported, or "added by").
  - Entries can be removed; removing an automatic entry hides it.
- **Prototype:** the example record from the current system is loaded as sample student Maro Venn, with its Comport links. Data is kept in localStorage `jedi.tracker.v1`.

## Knight/Master monthly claims (Guidelines §I), auto-tallied from the ledger
| Code | Grant | XP | Max/month | Auto rule |
|---|---|---|---|---|
| K | Knight/Master base | 25 | 1 | every active Knight/Master |
| P | Padawan | 5 each | 2 | from mentor–apprentice links |
| O | Overseer | 2 | 1 | ≥1 logged activity with their approved Masterless Padawan |
| L | Lesson | 2 | 6 | host, 1–2 students |
| C | Class | 3 | 4 | host, 3+ students |
| M | Mission | 5 | 2 | Knight role-plays in a session marked Council/Arc-approved |
| EM | Extra mission | 3 | 3 | Knight role-plays in a Knight-run mission/event |
| DIR | Director | 5 | 4 | host who wrote & directed a mission; up to 2 co-directors |
| HOD | Head of Department | 5 | 1 | HOD's first dept class/exercise of the month (not claimable separately) |
| DEP | Department activity | 1 | 5 | add-on for dept-tagged sessions (DEPC, DEPDIR, DEPEM) |

Auto-checks the system raises for Council (not auto-denied):
- Sessions where every student is the host's own apprentice → no L/C claim.
- Directing for own apprentice → no DIR.
- DIR for a mission with the same participants as an earlier mission by the same director → flag "check DIR eligibility".
- Missing IC journal entry (lessons/missions) or OOC journal entry (directorial work) → flag; Guidelines allow K-only when a claim has errors.
- Caps applied automatically; excess logged activities shown as "capped".

Outputs:
- Running **claim status tag** per Knight, e.g. `(( L2, M1, EM1, DIR1, DEPC ))`, available to paste into or auto-append to journal footers.
- Month-end claim in the Guidelines' format, e.g. `(( K + HOD + L = 32 XP · New Total: 422 XP ))`, submitted to the Council Secretary Droid account on the last day of the month. Late claims close after the 5th of the following month.
- Council decision per claim: Approve / K grant only / amend sessions first. Approval applies XP to RPMod.

## Session metadata needed when a session is posted
Type (class/lesson, outing/simulation, mission, event, key character event), Council/Arc-approved flag, department tag, tracker section, host(s)/director(s), date/time/location, capacity.

## Technical requirements / open questions
- **Account linking** Comport user ↔ RPMod account (one-time code from in-game).
- **Mentor/Overseer/HOD data**: apprentice links, approved Masterless Padawans per Overseer, department membership and heads. Needs a source of truth (Comport groups?).
- **RPMod XP API**: can XP be added from outside the game (endpoint, shared DB, command queue)? Decides instant vs. queued apply.
- **Idempotency**: unique id per grant; amendments sync the delta.
- **Journals**: confirm-time posts and Knight-written entries need write access to other members' journals. Either Knights+ get permission to post in each journal, or a system/droid account posts on their behalf, matching the current "transmitted message transcribed into the journal" convention.
- **Tracker import**: existing training-record posts could be imported by parsing their `[url=…]GST | Title[/url]` lines under each section heading.
- **Tracker privacy**: tracker data must be served only to Knights and above (server-side permission check, not just a hidden tab).
- **Implementation**: phpBB extension (sessions, sign-ups, ledger, mentor queue, tracker, Council pages) + small RPMod sync service.
- **Audit**: every confirm, approval, amendment, flag and claim decision logged with who/when.
