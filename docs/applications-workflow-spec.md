# Applications workflow: spec (prototype)

This workflow replaces "PM the Council Secretary Droid". An application is tied to a site account. Knights and above vote on it, and the Council decides. Approval creates the RPMod account and the Residents file automatically.

## 1. Account first
- **Creating an account:** **Register** is in the site-wide account bar on every page. It asks for the character name, email, password and agreement to the rules.
- **Role:** a new account is a **Hopeful** (level 0). It can log in everywhere but has no member access.
- **Name rules:** the character name is the account name. It must be unique and can't match a reserved name such as the Council Secretary Droid.

## 2. Apply (Temple › Joining JEDI)
- **Account step:** the builder shows a "Your site account" step. Signed-out visitors get Create account and Log in buttons, which scroll up to the account panel.
- **Fields:** the character name is locked to the account. The applicant fills in species, age, homeworld, timezone and a biography, and the live checklist must pass.
- **Who can send:** only Hopeful accounts can send. Members see a "Review applications" link instead.
- **After sending:**
  - A status tracker replaces the form, with four stages: Submitted → Knights review (shows the vote count, not the votes) → Council decision → Welcome.
  - Council messages appear as transmissions.
  - The account menu also shows the application's status.
- **Changes requested:** "Edit and resubmit" reopens the form, filled in with the previous answers.

## 3. Review (Comport › Applications tab)
- **The tab:** applicants and Padawans see how the process works and their own status. Knights and above see the review queue.
- **Badge:** the tab shows how many open applications the signed-in Knight hasn't voted on.
- **Queue:** filters for Under review, Changes requested, Accepted, Declined and All.
- **Each application shows:**
  - The applicant's details and the linked site account, with registration date and masked email.
  - Automatic checks: 80+ words, third person, timezone, age 5–10 (advisory), homeworld fits the era, no famous names, name not already on the roster.
  - The biography and a history log.
- **Voting:** Knights+ vote Accept, Not yet or Decline, with a reason. Votes are visible only to Knights+ and can be changed until the decision.

## 4. Council decision (Council and Admin only)
- **Advisories:** shown, not enforced: fewer than two votes, more declines than accepts, failed checks.
- **Inputs:** the RPMod account name (suggested as `::JEDI::Firstname` and checked for uniqueness), the starting rank (Initiate, or Padawan for returning members), and a message to the applicant.
- **Approve & create accounts:**
  - Creates the RPMod account, linked to the site account, with a first-login code.
  - Moves the site account from Hopeful to Initiate.
  - Adds the person to Residents under their rank, already linked to RPMod, with their biography.
  - Logs the action in the Residents change log and shows the welcome on the applicant's Temple page.
- **Request changes or Decline:** both require a message. The account stays a Hopeful account.

## Prototype storage (localStorage)
- `jedi.accounts.v1`: site accounts.
- `jedi.apps.v1`: applications, with votes, messages and history.
- The session (`jedi.sso.v1`) is refreshed from the account's role, so an approval upgrades a signed-in applicant.
- The account menu has a "Switch account" list for testing several people.

## For the real build
- Accounts should be phpBB users, with Hopeful and Initiate as groups.
- Applications should be a phpBB extension table. Votes should be visible only to Knights+.
- RPMod account creation needs an API or a command queue (see the ledger spec). The first-login code should be single-use and expire.
- Notifications to the applicant should use PM or email.
