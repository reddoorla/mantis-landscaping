# Reddoor Starter — Work Journal

Running log of build work: what was done, why, and where it landed.
Chronological — newest entry at the bottom. [STARTER.md](STARTER.md) says what
the stack ships; this is the history of getting it there.

The convention is in [CLAUDE.md](../CLAUDE.md) under "The work journal". In
short: every working session appends a dated entry, prose over bullets, why
over what, and history is never edited to be right — a later entry corrects an
earlier one and says so.

---

## 2026-09-05 — Journal opened, and 280 commits of history summarised rather than reconstructed (`chore/work-journal`)

> Superseded in part by 2026-09-08 — The Webflow rebuild pipeline has a home,
> and it is not this repo.

The journal starts today, so this first entry is a **backfill**: a deliberately
coarse summary of what came before, written from the commit log rather than
from memory. Detail below this line is trustworthy; detail above it is not, and
nothing here should be cited as though someone wrote it down at the time. The
commit log remains the record for anything before 2026-09-05.

**What this repo is.** A forkable SvelteKit 2 / Svelte 5 / Tailwind v4 /
Prismic starting point for every site Reddoor builds, deployed on Netlify. 280
commits from `initial` on 2024-02-22 to here — 72 in 2024, 68 in 2025, 140 in
2026, which is the shape of a template that stopped being a side project once
sites started shipping from it.

**The eras, roughly.** 2024 and 2025 are the slow build of the stack itself.
2026 is where the volume is, and it clusters: **July alone carries 61 commits**,
mostly the Blux migration track — a frozen-render pipeline for pixel-faithful
migration of an existing catalog site, proven on `the-pointe-burbank` and then
upstreamed (#78, #81–#84, #88, #89). That layer was snapshotted out to
[reddoor-starter-blux](https://github.com/reddoorla/reddoor-starter-blux) on
2026-08-31 as forward-merge-only, so this repo keeps the general case and the
Blux specifics live next door. August and September are consolidation: the
shared configs adopted so sync drift went to zero (#110), Prismic srcset widths
capped with a real `sizes` on every image (#109), and `Testimonial` and
`CtaBanner` added to the slice library, taking it to nine.

**One trap worth pulling forward, because it recurred downstream.** #74
(2026-07-18) reworded a comment in `src/app.html` so that `%sveltekit.body%`
was not trapped inside it — SvelteKit substitutes the **first** occurrence of a
placeholder and only the first, so merely _mentioning_ one in prose consumes
it. The fix was correct and it held. The lesson did not generalise: on
2026-09-04 the Vida Legacy Foundation site shipped the identical defect against
`%sveltekit.head%` **twice in one hour**, the second time while writing the
explanation of the first. A fix that lands in one repo as a one-line reword,
with no test and no note that the whole placeholder _family_ is affected, is a
fix that gets to happen again. That is a large part of why this journal exists.

**State as of this entry.** `main` at `2377e9c`, CI green. Nine shared slices,
each with `model.json`, `mocks.json` and a vitest suite. The `pnpm verify`
gate runs prettier → eslint → svelte-check → build → axe → unit + smoke, which
is exactly CI's order. `docs/NEW-SITE.md` lists what is still a template
default in a fresh clone.

**What changed today.** `CLAUDE.md` gained "The work journal", and this file
exists. Because this file ships with the template, every site generated from
the starter now starts with the convention rather than acquiring it later —
which was the actual gap: Vida Legacy Foundation accumulated four days of
hard-won detail in `CLAUDE.md` prose and PR bodies, where it is real but
unordered, because there was nowhere chronological to put it.

## 2026-09-05 — Ten retrospective rules made into defaults, and the half of the journal rule that was missing (#115, `15abd0d`)

Two changes, a few hours apart, and the second exists because a research pass
went looking for what the first got wrong.

**The ten rules landed (#115).** `scripts/figma-compare/` is now in the template
rather than in one site's repo, `package.json` ships
`reddoor.a11yRoutes: ["/"]` so a clone's axe gate measures a real page from the
first commit instead of only `/dev/a11y-fixtures`, and `CLAUDE.md` gained "Six
rules that came from shipping a site". The provenance of all ten is Vida Legacy
Foundation's `docs/workJournal.md`, written the same week.

**And the journal rule turned out to be half a mechanism.** It says an entry
that stops being true is never rewritten — a later entry corrects it and names
which one. That is right, and on its own it fails at the only moment it
matters. The correction goes to the bottom of the file. A reader searching for
"sticky band" or "Turnstile" lands in the middle, on the superseded paragraph,
and leaves with the answer that was already known to be wrong. Nothing in the
old entry points forward, because the rule forbade touching it.

So: one line under a superseded heading, `> Superseded in part by <date> —
<title>.` It asserts nothing and retracts nothing, so the record of what was
believed at the time survives whole; it only redirects. The distinction that
makes it safe is that a pointer is *navigation*, not *content* — the prohibition
is on editing the claim, and a pointer makes no claim.

The evidence it was needed showed up by accident. Sweeping the convention across
the fleet found `a-budget`'s `CLAUDE.md` already doing it by hand, uncommitted:
`**SUPERSEDED WHILE IN DEBT PAYOFF — see "Envelopes: pure retroactive" below.**`
Somebody hit the problem and invented the fix locally, which is usually the sign
that a convention is missing rather than that a person is wrong.

**One thing not to copy from the site that produced these rules.** Its
`CLAUDE.md` is 963 lines and ~13K tokens, loaded into every session whatever the
task. The only measured study of this file class (Gloaguen et al., ETH Zurich,
arXiv:2602.11988, Feb 2026 — 138 tasks, four agents) puts developer-written
context files at **+4% task success for +19% inference cost**, and concludes
that unnecessary requirements in them make tasks _harder_. The archive is worth
having; keeping all of it in the always-on file is not. Traps and history belong
in the journal, and `CLAUDE.md` should hold the minimum a session must not
violate. This starter’s own is 194 lines and should stay closer to that than to 963.

## 2026-09-08 — The Webflow rebuild pipeline has a home, and it is not this repo (`docs/webflow-pipeline-records`)

Docs only. Nothing Webflow-specific enters this template, and that is the
decision worth recording.

The 2026-08-31 track-split spec said the Webflow importer targets the native
`page` type. **That was a third true.** The importer also emits `person`,
`news_article` and `collection_item` documents, and Beachfront renders them
through a `CollectionList` slice and a collections loader wired into the page
route — all of which exist in the Blux track and in Beachfront, none of them
here. Believing the old sentence would have made "point the importer at a native
clone" sound like a small job.

So the pipeline lives next door: importer and seed runner in reddoor-maintenance,
round scripts and the `/dev/match` twin installed by a new `match-harness`
recipe, the phase protocol in the `matching-a-page` skill, the round rules
written into each site's own `CLAUDE.md`. This repo gets one orientation row. The
rule behind that placement is what the Blux split taught: **the template ships no
hook whose default does work, and no field an editor cannot fill.** A "three-line
seam" in `page-load` was considered and rejected — same species as the two
document types probed per page load that native-ize deleted in #106 (242 files
changed, 178 deleted, slices 28 → 9, custom types 7 → 1, build 840K → 412K).

Lists on a rebuilt site are content relationships by default (a repeatable group
restricted to a type; order is the group's order; no route change), and automatic
indexes are dedicated routes with their own server load, like `/contact`. Both
are site-side patterns, not template mechanisms.

**The largest thing NOT done, so it is not rediscovered as new.** Fourteen
generic product-quality fixes Beachfront made between 2026-08-07 and 2026-09-02 —
noindex prefixes, reveal state in the markup, a focus-ring floor, live
reduced-motion, modal scroll-lock, nav tap response — are absent here and are
already propagating into sites bootstrapped from this template; Vida Legacy
Foundation inherited five of them on 2026-09-01 and independently re-fixed a
sixth. It is the largest per-site saving measured anywhere in this work (~18% of
a Beachfront-sized build, against ~10% for every conversion layer combined), and
it is now #121 on this repo with commits, files, native counterpart and a test
for each, one PR per item.

**Honest accounting, because this entry was drafted before the work it
describes.** The paragraphs above were written into the plan on 2026-09-08 and
are unchanged; what follows is what actually happened, and some of it contradicts
what was believed while planning. Two of the plan's own predictions were wrong on
contact. An empty Prismic repository does not 404 — it 500s, because the Content
API rejects the _predicate_ when nothing of that type is published. And the error
it gives, `unexpected field 'my.page.uid'`, was then documented as meaning "the
type was never pushed", which is also wrong: the same error appears with the type
registered, byte-identical to the error for a type that has never existed. Both
corrections are in reddoor-maintenance, the second one twice, because the first
fix asserted a discriminating check in both directions when it only holds in one.

That pattern is the entry's real content. Across one session, eight separate
claims failed the same way — a derived, cached, or configuration view of state
read as though it were the state. A CDN served a `no-store` response as a cache
hit. An author-filtered PR search returned a confident empty set because
self-hosted Renovate authors as a person, not an app. A `>>` redirect denied by a
sandbox still printed "appended", because the `echo` after it reports on itself.
Three of the eight were committed by someone actively holding the fleet rule
about positive evidence in mind, and one _while writing the correction to a
previous instance of it_. They are enumerated as reddoor-maintenance#711.

The eighth is the one worth carrying into this repo, because it is a different
shape and no rule here covers it. A verification step existed, was correct, was
run, and passed — and its coverage was exactly complementary to its bug: it
checked a CLI entry guard by invoking the script through a real path, and the
guard only fails when invoked through a symlink. An absent check is visibly
absent. A check blind in precisely the configuration that breaks reads as green
diligence. `CLAUDE.md`'s existing rules tell you to demand positive evidence and
to enumerate the class; neither tells you to ask **under what invocation the
evidence was produced, and whether that is the invocation that fails.**

## 2026-09-17 — Ready for site #2, except the a11y gate has been measuring a 404 page (audit only, no code change; #147)

A fifteen-agent workflow asked one question before the second client site is built
from this template: can `/new-site` clone `origin/main` today and produce a green
site? Four readiness audits — the starter itself, the `/new-site` and
`/figma-slices` skills, the Vida Legacy Foundation backport, and the
fleet-maintenance side — each had an adversarial verifier whose job was to
confirm, partially confirm or refute, and to list the claims that rested on the
absence of an error rather than on an artifact. Nothing in this repo was changed
today. This entry records what the audit found about the template and the
pipeline; the client-specific inventory is being written into another repo.

**The answer is yes, with numbers.** A fresh clone of `origin/main` at `0859ab8`,
with `/new-site`'s bootstrap edits applied (package name, the `netlify-site` CI
input, `SITE_NAME`, the README placeholders), installs from the frozen lockfile
and passes `pnpm verify`: prettier clean, eslint over 165 files with 0 errors and
0 warnings, svelte-check `COMPLETED 4519 FILES 0 ERRORS 0 WARNINGS`, a build, the
a11y audit, 60 test files / 469 unit tests, and 12 smoke specs. CI on that same
SHA (run 35182451450) logged the same counts, so the local run is not a different
configuration that happens to agree. eslint and prettier really do reach the
`.svelte` files — 46 of them, 0 different — which is the hole `.prettierrc`
closed and is worth re-measuring rather than assuming.

**The most valuable correction is that the a11y green is vacuous at bootstrap.**
The template ships `reddoor.a11yRoutes: ["/"]`, and `/new-site` step 3c sets it
before Prismic exists. While the `your-prismic-repo-name` sentinel is in place,
`/` returns 404 on purpose — `tests/smoke/routes.ts` knows that and asserts it.
The a11y audit does not: `@reddoorla/maintenance` 0.93.1, which the lockfile
pins, calls `page.goto(path)` and hands the page straight to axe with no status
check, so axe scans the SvelteKit error page and reports zero violations for a
home page that does not exist. A verifier reproduced the whole shape in its own
clone rather than trusting the auditor's logs: on 0.93.1 with `a11yRoutes ["/"]`,
`pnpm test:a11y` exits 0 and prints "0 violations across 2 routes"; pinned to
0.96.0 with the same config it exits 1 with `{id: "route-missing", impact:
"serious", route: "/", help: "/ returned 404"}`; the control, 0.96.0 with
`a11yRoutes []`, exits 0 again. The status branch first appears in v0.96.0 and is
absent from 0.93.1 through 0.95.1.

That matters more than a stale pin. This repo's own first rule says a pass must
require an artifact only a working system produces, and that a field which can
only observe configuration must not be named after the thing it cannot observe.
Here the rule fails _inside the instrument that enforces the other rules_: the
gate whose whole job is to produce positive evidence about rendered pages has
been producing an absence-of-violations result on an error page, and every
previous audit that cited "a11y: 0 violations" as evidence of health — including
this one's own positive-evidence list, as its verifier pointed out — inherited
that vacuity. The verifier also corrected the blast radius. Nothing is red today,
because `main` and fresh clones pin 0.93.1 and the shared Renovate config only
acts before 6pm on Mondays with a one-day `minimumReleaseAge`, so the earliest
window is 2026-09-21. When it fires, the red lands on the grouped
`renovate/all-minor-patch` PR, which carries `@lucide/svelte`, `@playwright/test`,
eslint, prettier, svelte, vite, typescript-eslint and the `reddoorla/.github` pin
along with the maintenance bump. One 404 therefore stalls every non-major update
in the group, not just the bump that exposes it.

**A fix that looked obvious would have broken the template.** The natural
follow-on to bumping to 0.96.0 is to take the new `reddoor.gateServer:
"preview"` option, which answers this repo's "verify on a production build" rule
and VLF's open issue about it. Two verifiers independently showed that setting it
at bootstrap is wrong. Under `preview`, the v0.96.0 Playwright `webServer` runs
the build and probes `http://localhost:<port>/` for readiness, and Playwright
1.62.1 treats a server as ready only for `statusCode >= 200 && statusCode < 404`
— so on the placeholder, where `/` is a deliberate 404, the server never becomes
ready and both gates fail at the five-minute timeout. Separately, the starter's
own browser specs target `/dev/a11y-fixtures` and `/dev/animate-in`, which `#134`
made 404 in a production build, so they would fail under preview even with a home
page. The order is: bootstrap on the dev server and report explicitly that the
gate is not yet measuring the site, publish the home document, then opt into
preview and split the `/dev`-targeting specs into their own project. One more
correction from the same thread: `gateServer` moves the hydration smoke, not the
axe scan, which stays on `vite dev` by design.

**VLF's process lessons came back; its code lessons largely did not.** The six
standing rules, the journal convention with its forward-pointer clause, the
figma-compare harness with the cap-height trim recorded per style, real
`a11yRoutes` at bootstrap, the locale-string inventory and the review-round rules
all landed here or in the skills. The generic defects VLF found while fixing its
own did not, and four of them were re-measured today rather than taken on
report. A Prismic preview of any non-home page lands on `/`: since `#90` the
client is routes-free, so the Content API leaves `doc.url` null, `/api/preview`
passes the bare client to `redirectToPreviewURL`, and `asLink` with no
linkResolver returns null, falling back to `defaultURL`. Run against the
installed `@prismicio/client` 7.22.0 with a stubbed fetch returning
`{uid: "about", url: null}`, this template answers `Location: /preview/` where
VLF's wrapper answers `Location: /preview/about`. The `--screen-*` tokens in
`app.css` are Tailwind v3 naming that v4 ignores: compiling `@theme { --screen-sm:
560px; --screen-xl: 1340px }` with the installed `@tailwindcss/node` 4.3.3 emits
`@media (width >= 40rem)` and `@media (width >= 80rem)`, so `sm` is really 640px
and `xl` really 1280px and the declared 560/1340 are dead — the second site to
rediscover this, after the Beachfront note. The fleet's Typekit swap,
`media="print" onload="this.media='all'"`, is an inline handler that the nonce
CSP refuses; measured in Chromium, media stays `print` and `faces=0`. The
verifier refuted half of that finding as received: all 210 font URLs in kit
`noj4tji.css` are `use.typekit.net/af/...`, so faces register and load with only
`use.typekit.net` in `style-src` and `font-src`; `p.typekit.net` is needed only
to silence the console error from the `p.css` tracking `@import`, which matters
because a console-error smoke assertion would fail on it. And `Nav.svelte` has no
no-JS path below `lg`: the link list is `hidden ... lg:flex` and the menu exists
only inside `{#if isMenuOpen}`, so a phone visitor without JS cannot navigate at
all — while the fleet Playwright config still forces `reducedMotion: "reduce"` on
every test, which is what made a class of no-JS assertions vacuous before.

**Four fleet-side facts would bite site #2 on day one.** The local maintenance
`dist/` was built at 2026-09-15 11:05, four hours before `#812` landed at 15:10,
so `ensure-site --name` still behaves create-only there; the skill never passes
`--name` anyway, which is why two fleet rows still carry their bare slug as the
client-facing Name sixteen days later. Checking `--version` does not detect this,
because the CLI reads its version from `package.json` at runtime and this stale
build cheerfully prints `0.96.0`. `sync-configs` still decides by exact byte
match for eslint, playwright, lighthouse and prettier: today's starter plans zero
writes, but VLF's `origin/main` plans two, and one of them replaces a 3020-byte
`playwright.config.ts` carrying a four-project no-JS/phone rendering matrix with
the 74-byte re-export — the suite still passes afterwards and simply covers less.
Across 24 local checkouts the planner would overwrite 38 such files. The starter
sits on maintenance 0.93.1 against a released 0.96.0, and on `reddoorla/.github`
v1.4.1 against v1.4.2 (22 of 23 org repos are on the old pin); v1.4.2 is the
commit that stops apt reading Google's Chrome repo, the failure that took out
every fleet CI run three times in forty minutes on 2026-09-09.

**Two of the traps the verifiers found are not about code at all.**
`ensure-site` throws unless the display name slugifies back to the slug, and
`siteSlug` lowercases and collapses non-alphanumerics, so the skill's own example
slug cannot take the client's real name — the slug decides the client-facing
name, in auto-reply copy and report subjects, and it also becomes the GitHub repo,
the Netlify site, the forms-ingest path and the suggested Prismic repo name.
Deciding it late means renaming five systems; the operator has now settled on
`roalson-interests`. The second: `FIGMA_PAT` is the only working Figma REST
credential on this machine — a read-only `/v1/me` with it returns 200 — and it is
what `scripts/figma-compare/pull-figma.mjs` in _this_ repo consumes at Stage A.
It appears on the maintenance meta-week list of "the four keys nothing reads",
tagged as measured, because that census grepped only the maintenance repo and
never saw the consumer that lives here. Carrying out that five-minute rider would
have deleted Stage A's credential days before it is needed.

**Honest accounting about the audit itself.** The verifiers' most useful output
was not the confirmations but the list of claims resting on absence of evidence:
grep finding no analytics IDs or font-kit strings is not proof the routes are
clean; `gh repo create --help` listing `--public` is not a repo created;
`node --check` passing on the figma-compare scripts is not the harness run
against a comp; "`/dev` routes 404 in production" was verified by observing that
the guard file exists in both repos, with no production build loaded; the
scroll-reveal no-JS spec was read, not mutated to watch it go red. Several
severities were corrected downward on contact — the missing capability-index
mention in the skills is belt-and-braces now that `docs/COMPONENTS.md` is tracked
and `CLAUDE.md` points every session at it, and the chrome-link prerender failure
names its own referrer in the error, so it costs one failed build rather than an
afternoon. Two side effects are worth recording because someone will otherwise
pay for them without knowing why: the starter-health agent's unsandboxed run of
`playwright install chromium` made Playwright 1.62.1 evict the cached
`chromium-1243` and `chromium_headless_shell-1243` builds from
`~/Library/Caches/ms-playwright`, so every other checkout pinned to 1243 will
re-download them on its next install; and one agent briefly wrote a probe script
into the `reddoor-maintenance` checkout before deleting it seconds later.

**Nothing was fixed today.** No file in this repo changed; this entry is the only
artifact. The skill patches — the `--name` argument, the rebuild step, the gate
order, the Typekit and Turnstile traps — are being made in the `claude-skills`
repo, and the template-side work (bump maintenance to 0.96.0 behind a
sentinel-aware a11y audit, the CI pin to v1.4.2, and the VLF backports named
above) is a separate batch that has not landed.

## 2026-09-17 — The maintenance bump and the CI pin, held together by a gate that was scanning a 404 (#148, `chore/bump-maintenance-0.96-ci-v142`)

Two pins were stale — `@reddoorla/maintenance` at `^0.93.1` against a published
0.96.0, and the reusable CI workflow at `v1.4.1`. They went in one PR because
bumping the first one alone turns this template's own CI red, and the reason it
does is worth more than either bump.

**The pairing.** 0.96.0 carries the route-status guard from
reddoor-maintenance#807 (closing #680): a route listed in
`package.json` → `reddoor.a11yRoutes` that does not answer 200 is recorded as
`route-missing`, impact `serious`, and axe is **not** run over the error page.
This template ships `a11yRoutes: ["/"]` and sits on the `your-prismic-repo-name`
sentinel permanently, so `/` 404s by design — `src/routes/[[preview=preview]]/+page.server.ts`
calls `error(404)` while `isPlaceholderRepo`, and `tests/smoke/routes.ts`
asserts exactly that 404. The two are not in conflict; they were never
introduced to each other.

**Measured, both directions, on this tree with 0.96.0 installed.** The rule is
that a guard you have not watched go red is not a guard you have tested, so the
`["/"]` case was restored on purpose and run:

```
a11yRoutes ["/"]  → exit 1
  a11y: 1 violations across 3 routes (2 fixtures + 1 from package.json) — route-missing on / (/ returned 404)

a11yRoutes []     → exit 0
  a11y: 0 violations across 2 routes (+1 hydration smoke)
```

**The belief that was wrong before contact.** The instinct was that this bump
merely _broke_ the template's a11y gate. It did the opposite: it exposed that
the gate had never been measuring anything here. For as long as `["/"]` has been
in this file against the sentinel, `pnpm test:a11y` was loading the 404 page,
running axe over it, finding nothing to flag on a bare error page, and reporting
a pass. The line `0 violations` was true and meant nothing — the exact shape
CLAUDE.md's "a pass needs positive evidence" rule names. 0.96.0 did not create a
red; it converted a false green into an honest one.

**Honest accounting: that diagnosis is not this session's.** It was made and
measured in the 2026-09-17 readiness audit (#147), whose verifier pinned 0.93.1
with `a11yRoutes ["/"]` in a clone and watched `pnpm test:a11y` exit 0 printing
"0 violations across 2 routes" for a home page that does not exist, then pinned
0.96.0 with the same config and watched it exit 1. This session measured only
the two runs above — 0.96.0 with `["/"]` and with `[]` — and did not re-run
0.93.1. Anyone re-deriving the blast radius should read #147's entry, not this
one; it also records the part that made the timing matter, which is that the red
would otherwise have landed on the grouped `renovate/all-minor-patch` PR on
2026-09-21, stalling eight unrelated updates behind one 404.

**The fix here is a workaround, and the better one is filed.** The template set
`a11yRoutes` to `[]` and `docs/NEW-SITE.md` grew a section saying why, and
saying that a real site adds `"/"` back at `/new-site` step 6 once the Prismic
repository exists and a `home` document is published — at which point the 0.96
guard becomes a genuine positive-evidence check instead of a scan of a 404.
Empty is not "gate off": the audit still scans `/dev/a11y-fixtures` and
`/dev/animate-in` and still hydration-smokes `/`, which is why the green above
reads `2 routes (+1 hydration smoke)`.

But `[]` is the only answer available to a template that can never have a real
route. It is the wrong answer for a real site, because an empty list is
precisely the configuration that once let a critical `image-alt` violation ship
to five production pages with CI green. The better fix is to make the audit
sentinel-aware the way `tests/smoke/routes.ts` already is — read
`slicemachine.config.json`, and on `your-prismic-repo-name` either expect the
404 or skip the route _with a labeled note in the summary_. That is
reddoorla/reddoor-maintenance#863. It matters well beyond this repo: `/new-site`
step 3c points the gates at real routes at bootstrap, step 6 replaces the
sentinel, and **every new site lives between those two steps** — so its first
maintenance-bump PR goes red for something that is not a defect in the site, and
whoever picks it up either debugs a non-bug or learns to route around the gate.

**The CI pin, and why it is not cosmetic.** `v1.4.2` adds one step before
`playwright install --with-deps`: `sudo rm -f /etc/apt/sources.list.d/google-chrome.list`.
On 2026-09-09 Google's Chrome apt repo served a `Packages.gz` whose hash did not
match its own signed `Release`, apt refused the entire update with "Hash Sum
mismatch", and every fleet CI run died there before a single test ran — three
times in forty minutes. Nothing in this stack installs `google-chrome`;
Playwright brings its own Chromium. Dropping the source takes a third party we
do not depend on out of the critical path. Pinned to the full SHA
`c714d9e472885bbf66f386e9f056a16aab7986d2`, tag comment kept, per the fleet
convention — a tag is a movable ref and a short SHA is not a pin.

**Found and not fixed.** The `/new-site` skill's step 3c still carries a "known
reporting trap" note claiming the a11y pass summary always reads
`0 violations across 2 routes` no matter how many routes ran (reddoor-maintenance#697),
and tells the operator to poll for the audit's temp spec file to learn the
truth. The run above disproves it — 0.96.0 prints
`3 routes (2 fixtures + 1 from package.json)`. The note lives in the
`claude-skills` repo, so it could not be fixed in this PR; it is recorded in
reddoorla/reddoor-maintenance#863 so it is not lost.

**Merge order.** This branch was cut from `origin/main` while #147
(journal-only) was still open against the same file. The conflict in
`docs/workJournal.md` duly happened; it was resolved by rebasing onto #147 and
keeping both entries in the order they merged, since they are appends to the
same tail and neither contradicts the other.

## 2026-09-17 — Two template defects the second site paid for: a frozen copyright year and a text token that cannot be trusted with a brand colour (`fix/footer-year-and-text-contrast`)

Both of these were found by bootstrapping roalson-interests earlier today, and
both are template problems rather than that site's, so they are fixed here.

**The copyright year could only be right once.** `SiteConfig.footer.text` is a
plain string and `<Footer>` rendered it verbatim, falling back to
`© ${new Date().getFullYear()} Company Name`. So a site had two options: leave
the placeholder, which says "Company Name" on every page, or set `text` to its
own line — which freezes whatever year it typed. Correct in the January it is
written, wrong every January after, in a repo nobody is looking at. Roalson took
the second option at bootstrap and its footer now reads a hardcoded 2026.

`footer.owner` is the fix: the site names the entity, `<Footer>` supplies the
year. `text` stays, documented down to what it is actually for — a rights line
that is not of the form `© <year> <owner>`, which is why composition-hospitality
has one. Its test asserts the CURRENT year computed at assertion time rather
than a literal, because a literal expectation would pass for a year and then
start failing on a date nobody associates with the change.

**`--color-secondary` asserts something the template never checked.** The name
says the token is text-capable. A brand's "secondary colour" very often is not,
and the template spends this one as text in eight places a new site never
touches — footer copyright, `Field.svelte`'s description, the eyebrows on
LeadText, TextColumns and Testimonial, the testimonial role line, the contact
intro, a dev fixture. So assigning a light tint to it does not fail somewhere; it
fails on every page that renders a footer.

Roalson's dust `#B2AC9F` measured **1.97:1** on the page ground. The a11y gate
caught it, and that is later than it sounds: the gate needs a built site and a
browser, it names one node rather than the class, and on a fresh clone it is
pointed at fixtures — on a site that had not yet published a home document it
would not have run on a real page at all.

`src/lib/theme-contrast.test.ts` now parses the `@theme` block and measures
every text/ground pair the template actually composes, failing below 4.5:1 in
milliseconds with no browser. Both halves were proven by mutation rather than
asserted:

- setting `--color-secondary` to Roalson's dust fails two cases with
  `--color-secondary on --color-background is 2.26:1, below AA (4.5:1)` — and
  the message names the fix, which is to split the token rather than to change
  the pair being measured;
- changing one `text-secondary` to `text-accent` fails the completeness case
  with `unmeasured: accent`, so a new text token cannot quietly arrive without
  someone saying which ground it lands on.

**One measurement worth recording, which is NOT asserted.** In the shipped
placeholder palette `secondary` `#6b7280` on `light` `#e5e7eb` is **3.90:1** —
already below AA. `bg-light` is used 17 times and `text-secondary` 12 times, but
no component currently nests one in the other: in `/dev/animate-in`, the only
file with both, they are siblings. So the pair is not asserted, because
asserting it would fail the template's own defaults for a composition that does
not exist. It is one nesting away from being real, and that is written into the
test beside the list rather than left to be rediscovered.

**Honest accounting.** The class was not obvious from the failure. The first fix
here repointed the dev fixture at a new `-aa` token, which left the gate red,
because the fixture was never the failing element — the footer was.
`grep -rn "text-secondary"` returns eight files and was available the whole
time. CLAUDE.md already says to enumerate the class before fixing an instance;
this session still had to pay for it once before doing so.

## 2026-09-29 — The none-hued Tailwind palette gets explicit hues, so axe can measure the Hero (#152, PR to follow)

Tailwind 4.3 writes 13 palette entries with a `none` hue: every `neutral-*`,
`zinc-50` and `mauve-50`. The Hero slice's `bg-neutral-900`, for example, is
`oklch(20.5% 0 none)`. Browsers render `none` as 0. axe-core 4.13.0, the
latest release, cannot parse it. The Hero's white "Explore" CTA sits on that
band, so axe finds the CTA's white first. It then parses every element under
the CTA to build the stacking context, reaches the band, and throws. The
color-contrast rule is skipped for the whole `/dev/a11y-fixtures` page. The
gate fails only on violations, so the page read as clean. Contrast had not
been measured there at all.

@reddoorla/maintenance#916 turns that crash into a `rule-errored` failure. It
also turns text sitting directly on such a colour into a
`contrast-unmeasured` failure. Measured in a copy of this repo at `f96b4ac`
with a packed build of that PR:

- On main: `rule-errored on a11y fixtures`. The crash node was the CTA
  (`.inline-block`), and 0 color-contrast nodes were measured on the page.
- With this change: `0 violations across 2 routes`. 64 color-contrast nodes
  were measured on the fixtures page.
- On main with the locked 0.97.0: `0 violations`. That was the blind green.

The fix overrides the 13 tokens in `@theme` with Tailwind 4.3.3's own values,
with the hue written as 0. The screenshots of `oklch(L 0 none)` and
`oklch(L 0 0)` are byte-identical at all 11 lightness values, so nothing on
screen moves. Once Tailwind or axe is fixed upstream, the override can go,
but only after the gate has been seen passing without it.

The override sits inside the `@theme` block that `theme-contrast.test.ts`
scans, and it stays there. That put the 13 tokens in front of a guard that
read only hex. A later `text-neutral-600` would have failed as unclassified,
and classifying it would then have failed as "cannot measure oklch". This
was found by review, by adding a throwaway `text-neutral-600` line. The guard
now reads an achromatic `oklch(L 0 H)` as the sRGB encoding of L³ in linear
light, which gives Tailwind's own greys: #fafafa, #525252, #171717, #0a0a0a.
It still refuses a `none` hue. With the fix, the same probe passes both
steps (15 tests), and the probe was removed. This is the first part of #152.
Field's `red-600` failing AA off white, the issue's second part, is not
touched here.

## 2026-10-01 — Mantis Landscaping P0: identity, the matching harness, and the Blux reference (this PR)

This repo was generated from reddoor-starter for mantislandscaping.com, which was served by Blux. The plan and the operator's answers are in reddoorla/reddoor-maintenance: `docs/mantis-landscaping-plan-2026-10.md`, #1107, and BACKLOG Operator decisions 59–62. This PR is P0 of that plan. Everything above this entry is the starter's own history.

**Identity.**

- `package.json#name`, the CI `netlify-site` and `SITE_NAME` are now `mantis-landscaping` / Mantis Landscaping.
- The Netlify name is assumed from the fleet convention (name = slug) and is not yet confirmed.
- `slicemachine.config.json` still carries `your-prismic-repo-name`. The Prismic repository `mantis-landscaping` exists (its `/api/v2` answers 200; a made-up name answers 404) but has no content. Naming it now would re-arm loud-fail prerendering and turn the build red. The rename rides with P2's seed.

**The matching harness** was installed by `reddoor-maint match-harness --ref https://mantislandscaping.com`, which committed to a branch of its own; that commit is folded in here.

- `refMark` is the Blux site id. `--check-ref` passed against the live site (200, no redirect, mark present).
- A deliberately wrong `refMark` was refused with "served 200 but WITHOUT refMark". So the check can say no, and it is not just printing OK.

**The reference, in `matching/spec/`** (2.7 MB, README there):

- **The Blux dashboard export** (the operator downloaded it). `site.json` is **redacted**: this repo is public, and the export carried 6 email addresses plus owner and collaborator records. The original's sha256 is in the README. Re-applying the same redaction to the parsed original gives byte-identical JSON. The 370 KB → 170 KB drop is only the export's pretty-printing.
- **The live-site capture** taken in the planning session. Its manifest still lists the 89 photo originals (242.3 MB); those bytes are not committed and stay on Blux's CDN until the seed.

**`blux convert` on the export: what it does and does not do.**

- Every page came back "FAITHFUL" (3 pages, 17 bands, 5 low-confidence blocks).
- It ignores the `projects` collection (water-wise and the three disabled drafts).
- It resolves only 2 of the 89 used images, even with `--probe`.
- So the seed will be built from the export's text plus the capture's images, not from `blux migrate`. The planning session had already chosen that, because `migrate` writes Blux-track types.

**Verification.**

- `pnpm verify` ran clean through prettier, eslint, svelte-check and the build.
- Its axe step wrote no results. The same step on an untouched checkout of `main` failed identically, so the cause is the cloud container, not this PR; CI's runner is the authority there.
- Unit tests found one real failure, from this PR: the harness adds `src/lib/site-pages.js`, so `docs/COMPONENTS.md` was stale. It was regenerated, and 503/503 now pass.
- The smoke suite was not run here: its script runs `playwright install`, which this container must not. CI runs it.

## 2026-10-01 — The first Netlify build failed on a third party's API key in `matching/spec/` (this PR)

The Netlify site `mantis-landscaping` was created at 18:33Z (`f0ce133b`), linked to this repo's `main`, and its first production build of `69b7975` failed: "Build script returned non-zero exit code: 2". The REST API had no build log for it. The Netlify connector's deploy record named the cause in `deploy_validations_report`: an enhanced secret-scan match for `AIza` at line 41 of `matching/spec/capture/files/mantislandscaping.com/__analytics.js`.

That is Blux's own analytics script. P0 vendored it with the rest of the live capture, and the key in it is Blux's browser key, which the live site serves to every visitor. P0's CI was green because CI does not run Netlify's scan, so nothing before the first production build could have caught it.

The file is removed rather than exempting `matching/spec/` from the scan. The matching gate compares rendering and never needs an analytics script, and an exemption would also hide a real secret committed there later. The manifest keeps the file's sha256. The key remains in P0's commit, because rewriting published history is not done here.

## 2026-10-04 — P2a built, two dirty review rounds, stopped (#3; reddoor-maintenance Operator decisions 64)

#3 adds the native content model:

- a `project` type, with a nested `case_studies.photos` group and an `order` field;
- seven slices: SplitHero, FeatureTrio, ServiceCards, Steps, TextBlock, CaseStudies and ProjectList;
- `/projects/[uid]`;
- 301s from `/ediblegardens` and `/projects/ediblegardens`, served by the hook and forced in `netlify.toml`.

It is not merged. Its second adversarial review round found a real defect: a single-photo case-study strip overflows at 768–1022px with no tab stop. The central repo's two-round rule sends it to the operator rather than into a third round.

**Gold, by job.** White on the Blux gold `#dfb726` measured 1.91:1. White on `gold-deep` `#836a10` measures 5.21:1, and `gold-deep` on `#f5f5f5` measures 4.77:1. The bright gold stays as text on the dark band (7.48:1), and as the ground under dark type on the project "How it Works" band, which already passed (8.33:1).

**Defects round 1 named, worth keeping.**

- `PrismicImage` drops `alt` entirely when the field's alt is blank and no `fallbackAlt` is given.
- SvelteKit throws on `url.search` during prerender. adapter-netlify writes a crawled redirect as a meta-refresh file, not a 301, hence `force = true`.
- The routes-free client makes every Document link `href=""`, hence `SiteLink`.
- Slice `items` is legacy, so the repeatables moved into primary Groups before any content existed.

**An instrument that first failed its own mutation.** The class-pair contrast scan in `theme-contrast.test.ts` let `text-gold` on `bg-light` (the Blux Submit pair, 1.76:1) pass. Its quote regex paired across `class="… {x ? '…' : '…'}"`. Fixed, it reports 1.76:1.

**Types without Slice Machine.** `scripts/generate-prismic-types.mjs` runs `prismic-ts-codegen`. On main's untouched models, `slices/index.js` came out byte-identical, and the types differed only by the `form_replies` type the committed file lacked.

**Waiting:**

- the seed content, all five documents with alt text on 74 photos, on `claude/p2b-seed-draft`;
- the seed script; the Migration API does not dedupe existing assets, so a re-run must look up its own uploads;
- the model push, with `PRISMIC_TOKEN_MANTIS_LANDSCAPING` set explicitly, because a generic token for another repository sits in the cloud environment;
- the placeholder swap, P4 and P5.

## 2026-10-04 — P2a round 3 landed; P2b seeded, repaired, and waiting on the publish (#3 `e9d5f95`, #7 `2470e01`, #8 `95ddb1a`)

**Round 3 of #3.** Operator decision 64 (a) limited this round to round 2's list.

- Fixes:
  - one case-study photo now fills its column instead of scrolling;
  - `SiteLink` renders no anchor for a link that resolves to nothing;
  - empty groups render no band;
  - the ProjectList scrim's weakest point is 0.6 black, so white text on a pure-white photo is 5.74:1;
  - the photo strip's focus ring is two-tone;
  - TextBlock offers no h1.
- Tests were added for the orderings, the meta fallbacks, `SiteLink`'s `target`/`rel`, the `building` guard, and fields inside primary groups.
- The one review of those fixes found a real gap. The two-tone ring is a `box-shadow` on a frame, Windows High Contrast drops box-shadows, and `outline: none` had removed the fallback, so a focused strip showed nothing at all. The strip now keeps a transparent outline that forced colours repaint.

**The seed (#7).** It fetches each original from the Blux CDN and checks its sha256 against the capture manifest. The bytes stay out of this repo.

Round 1 of #7's review found that the manifest lists five photos twice: the original, and a 1000px copy under `/w:1000/` on a second CDN host. The planner kept whichever came last, so three heroes would have shipped as thumbnails, edible gardens' at 220 KB instead of 8.0 MB. The sha check could not catch it, because it compared against the thumbnail's own hash.

`src/lib/site-pages.content.test.ts` holds every value the documents set to its model. The Migration API validates against the models and drops what does not fit, so this is the check that stands between a passing build and a page that publishes wrong.

**What the first live run got wrong (#8).**

- **Photos with no dimensions.** 18 of 74 uploads came back without width or height. Every one carried more than 64 KB of metadata before the image data, almost all of it a Pixel phone's portrait depth map stored as extended XMP. Prismic sized every photo with 57,187 bytes or less and none with 71,782 or more.
  - Stripping XMP losslessly (same pixels; EXIF and ICC kept) leaves at most 58,268 bytes, and the two largest of those were probed and sized.
  - So the seed strips XMP from every JPEG and refuses a header over 58,268 bytes. A file whose segment walk does not reach the image data is refused too.
- **An icon default.** FeatureTrio's icon had a default, so the home pillars' empty icons became "design". The default is gone, and the content test reports any empty Select whose model has one.

`seed.mjs --update <ids.json>` repaired the release in place: 18 stripped uploads, all sized, and five documents PUT by id. The 18 old assets were deleted once a query of every image path showed nothing used them.

**State.**

- Models are in Prismic.
- The five documents are in migration release `asKQBhIAAC0ATypp`.
- The library holds 74 photos, all sized.
- Nothing is published; that is reddoor-maintenance Operator decisions 66.
- The placeholder is still in `slicemachine.config.json`. Swapping it makes the build require a published `home`, so it waits on the publish.

## 2026-10-04 — The content is published, and the site builds from Prismic (#10, `8a005df`)

The operator answered reddoor-maintenance decision 66: publish. `seed.mjs --publish` returned `{"totalItems":5}`, and about 25 seconds later the Content API's master ref (`asKx_xIAACkAT7mT`) listed all five documents. The publish is accepted at once and completes a little later, so the read-back is the proof, not the 202.

#10 replaced `your-prismic-repo-name`, listed the five kept paths in `reddoor.a11yRoutes`, and taught the smoke manifest to expect 200 on each and 404 on an unknown page and an unknown project. The build now prerenders exactly those five paths. axe reports 0 violations on them. Nothing in the output points at Blux.

Two things the review found, filed rather than fixed:

- **#11:** the starter's `/contact` (with a form, linked from nowhere) and the Prismic `/contact-us` (linked everywhere, no form yet) are both indexable. P4 puts the form on `/contact-us`, removes `/contact`, and 301s it. The same overlap is why a smoke mutation using `/contact` passed when it should have failed.
- **#12:** bare `/preview` serves home without `noindex`, because the prefix list says `/preview/`. This is a starter defect.

**Still open:**

- **The Prismic-side publish webhook.** With every page prerendered, a publish reaches production only through the "Prismic publish" Netlify build hook, and the Prismic webhook that calls it is the operator's to add.
- **The model-delivery workflow** (#13) waits on the `PRISMIC_WRITE_TOKEN` secret (reddoor-maintenance Operator decisions 69).

## 2026-10-04 — The contact form moves to /contact-us, and survives a Prismic outage (#15)

> Superseded in part by 2026-10-05 — The newsletter signup goes native, through Resend and the digest (P4b).

P4a, for reddoor-maintenance P1-30. The starter's `/contact` form route and the Prismic `contact-us` page (#11) are now one route. `/contact-us` renders the page's slices and then the form. `/contact` answers 301 there from both the hook and `netlify.toml`, with the query string kept, so form-e2e's `goto('/contact')` still finds the form. The generic `[uid]` route no longer prerenders `contact-us`, because a form action cannot live on a prerendered page.

**A defect the review caught.** The first cut threw on any Prismic error other than a 404, which I chose on purpose so an outage would not hide behind the fallback. That was the wrong trade, for a reason I had not counted: every other page is prerendered, so `/contact-us` became the only page whose render depended on Prismic at request time. With Prismic unreachable, the reviewer saw `/` answer 200 and `/contact-us` answer 500. Worse, a no-JS POST reached ingest and then the post-action reload threw, so a visitor whose message had been received was shown an error page and would resubmit. That also broke a rule this repo already states in `reply-copy.ts`: an outage costs a tailored confirmation, never the submission. The load now serves the form on any error and `console.error`s anything that is not a 404. `/health` already reports Prismic outages, so nothing is hidden.

**Tests that existed but proved nothing.** Three of the reviewer's mutations survived:

- `_reply` taken from the visitor's own form field, which would make the autoresponder a phishing relay. This gap predates the PR.
- `testMode` from `form.has`, so `testMode=false` would count as a test.
- The 404 check loosened.

Each now has a test, and each was mutated back and went red, along with the outage and logging tests and a new smoke check that `/contact` 301s with its query string.

**Filed, not fixed:** #16. A Prismic preview of `contact-us` lands on the generic route and shows no form.

**Next:** P4b, the newsletter signup, waits on the client's Mailchimp API key. The Turso row has neither the key nor the audience ID. When it lands, form-e2e fills the first `[name="email"]` on the page and marks the first `<form>`, so a newsletter form placed above the contact form would take the probe's submission.

## 2026-10-05 — The newsletter signup goes native, through Resend and the digest (P4b)

The Blux `/contact-us` carried Mailchimp's embed: 143 KB of `mc-validate.js`, an unlabelled badge, and a list that posted straight to Mailchimp. The plan said to replace it with a native signup "backed by Mailchimp". The Turso row for this site has no Mailchimp key and no audience ID. The operator says the client does not use Mailchimp, and that signups should go through our own Resend and the digest.

The central code already does exactly that, so no credential was needed. Central ingest saves a `newsletter` submission, sends it through the same Resend notification as a contact message (subject "New newsletter from Mantis Landscaping"), and counts it as a signup in the digest. Mailchimp and a webhook are optional add-ons that run only when the site row names them.

**Two forms on one route.** `/contact-us` now has two named actions, `contact` and `subscribe`. Each result is tagged with the form it came from, so one form's confirmation or error never appears in the other. Without the tags, a successful signup would have unmounted the contact form. The `?/contact` key that a named action adds to the URL is removed from `sourceUrl`.

The signup sits **below** the contact form on purpose. form-e2e fills the first `[name="email"]` on the page and marks the first `<form>`. A test checks that the contact form owns both. The signup has its own honeypot, timing token and Turnstile widget. Without Turnstile, a signup would be bucketed as spam on any site row with `requireTurnstile` set.

Its copy ("Mantis Monthly Newsletter" and the one-line pitch) is the Blux band's, and is written in the route rather than in Prismic, because the seed never carried that band. The home page's "Join Newsletter" button still links to `/contact-us` without the `#newsletter` anchor. Adding the anchor is a content change in Prismic.

**Proof.** The seven mutations named before the code each went red. On a production build pointed at a local fake ingest:

- A no-JS POST to `?/subscribe` delivered `{email, firstName, lastName, sourceUrl, formType: "newsletter"}` and left the contact form on the page.
- A no-JS POST to `?/contact` delivered a contact payload and left the signup on the page.
- A browser signup with JS showed and focused its confirmation, and the text typed into the contact form survived.
- form-e2e, run against that build, still submitted the contact form (`formType: contact`, `testMode: true`).

`pnpm verify` passed: 699 unit and 21 smoke tests, and axe 0 violations on 7 routes.

**Review round 1 found the PR's own evidence was hand-built.** A relative `action="?/contact"` _replaces_ the page's query string. So once the forms had named actions, every POST from `/contact-us?utm_source=x` went to `/contact-us?/contact`, and no lead carried its UTMs. On `main`, the form had no `action`, posted to the page's own URL and kept them. My unit test and PR body "showed" UTMs surviving, from a URL no browser sends (`?/subscribe&utm_source=x`). Each form's action is now built from the live query (`$lib/action-url.ts`, through `$app/state`), and a component test renders the page at `?utm_source=x`.

Two more from the same round:

- **Each form's result was the only record of it.** The confirmations derived from the single `form` prop, so sending the contact form and then signing up brought the contact form back, empty, which invites a duplicate. Each success now latches.
- **A POST to `/contact-us` naming no action 404s** once named actions exist. That is what a tab opened before this deploy sends. The hook answers it with a 307 to `?…&/contact`, and the browser re-sends the same body there.

Also: each form's timing token is fixed when it mounts. `update()` re-runs `load`, which used to re-plant the other form's token and could screen a quick second submit as too fast. The forms got distinct accessible names, and `testMode`, which form-e2e never sends to the signup, was dropped from it.

**Round 2 confirmed every round-1 fix on a production build, and found one defect the fix had introduced.** SvelteKit decodes each query key and takes the first that starts with `/` as the action. My filter matched only the raw prefixes `/` and `%2F`, so a crafted `?%2fsubscribe=` link sent the contact form's fields to the signup action. The name and message were dropped with no error. The filter now decodes each key first, which is the same rule SvelteKit and `pageUrl` apply. Round 2's other finding: the signup latch had no test of its own, because round 1's mutation removed both latches at once. It now has one.

That made two dirty rounds. The operator chose to fix and land on green CI rather than run a third. The reviewer's request for a comment on the hook's 307 went unmet, because the operator wants code without comments. The reason is here instead: a tab opened before this deploy posts to `/contact-us` with no action. A 303 would turn that POST into a GET and lose the body, while a 307 makes the browser re-send it to `?…&/contact`.

One instrument failure is worth remembering. Round 1's reviewer wrote its fake ingest over mine in the shared scratchpad and left it bound to another port. My next browser run then showed a 502 and an error banner on a correct page. A probe confirming the fake ingest answers, run first, would have caught that before the browser run.

## 2026-10-05 — P5: faster than Blux on every measured page, 0 axe violations; the matching gate waits on the laptop (#19, #20, #24, #25)

P5's "done when" had five parts. Four are met and measured here. The fifth, the matching gate, cannot run in a cloud container: `page-diff.mjs` lives in the laptop's `~/.claude/skills/matching-a-page`. No page has a `matching/SPEC.md` section yet either, and the matching rules forbid a geometry round without one.

**Lighthouse.** Lighthouse 12.6.1, mobile, 3 runs per page, medians. Blux was measured the same way on the same day, because single runs swing too far to compare against the plan's one-run baseline from 10-01. Blux's project page ran 92, 74 and 66.

| Page                           | Blux perf | This site's perf, production `f636d3d` |
| ------------------------------ | --------- | -------------------------------------- |
| `/`                            | 97        | **98**                                 |
| `/projects/water-wise-gardens` | 74        | **98**                                 |
| `/contact-us`                  | 92        | **100**                                |

The other categories:

- **Accessibility:** 100 on every page, against Blux's 76–79.
- **SEO** reads 69 on the `netlify.app` mirror, whose only failing audit is `is-crawlable`: the mirror's deliberate `noindex`. A production build served from a non-mirror host scores SEO 100 and Best Practices 100 on all three pages. That build lists five URLs in the sitemap and names the sitemap in `robots.txt`.
- **Best Practices** on `/contact-us` reads 96 because headless Chrome draws Turnstile error 600010. Cloudflare refuses automation, and the operator's live submission in an ordinary browser passed Turnstile.

**What moved the numbers.**

- On `/`, first paint was 2.0–2.9 s behind three render-blocking stylesheets: Google Fonts' CSS at 850 ms, plus a gstatic hop, and two app CSS files, one of them 122 bytes costing 592 ms. Self-hosting Nunito (#20; Google's own two variable woff2 files, sha256-pinned) and inlining the 43 KB of CSS brought first paint to 1.1 s on every page.
- `/contact-us` weighed 1,532 KiB, of which 1,366 KiB was Cloudflare's challenge, about 570 KB per Turnstile widget. The signup's widget now renders on first focus and keeps its reserved box, which brought the page to 288 KiB at load.

**Accessibility, checked by more than one instrument.**

- The CI gate's axe found 0 violations.
- A full axe run (all rules) on the five live pages at 1440 and 390 also found 0. A positive control on the same page proved axe could see faults: an injected unlabelled image and `#ddd` text on white came back `critical: image-alt` and `serious: color-contrast`.
- Text over photos, which axe can only call "incomplete", was measured by pixel sampling with the text hidden. The fifth-percentile contrast ran 5.49–14.67 against the required 3 or 4.5.

**Defects found and fixed.**

- **The logo was squashed** (#19, #24). It rendered at 240×32 (7.5:1) from a 1377×153 (9:1) file. It was invisible until #19 gave the image its intrinsic size and Lighthouse could compare the two. The fix is sized from the Blux capture (`navigation0logobox` 260px, the footer 280px) and shrinks at 320 px instead of pushing the menu button off-screen.
- **A single case-study photo's `sizes` was wrong at both ends** (#25, #6). It undersold the slot by 13% at 1440 and oversold it by 25% at 834.

**A defect in my own test, which the mutation caught.** #25's first smoke test made a one-photo strip by mutating the DOM after `load`. Svelte then hydrated, found DOM it had not rendered, re-mounted, and the test measured the original strip. Restoring the old `sizes` passed at 1440 on one run and failed on another. This is the same pre-hydration trap that made form-e2e report a "wipe" on 10-04 (reddoor-maintenance#1148). The test now measures the strip region, mutates nothing, passes 3 out of 3, and fails 3 out of 3 under the old value. One more mutation (X3, in #24) survived, so the class it tested, `min-w-0`, was removed rather than kept untested.

**One false alarm, avoided.** The live sitemap was empty. That is the mirror rule working (`isNetlifyMirrorHost`), and the non-mirror build lists all five pages.

## 2026-10-05 — Matching Phase 1 for `/`, in the cloud; the gate's first real run is blocked by the nav (#27)

The matching gate was believed to be laptop-only, because `matching/harness.json` points at `~/.claude/skills/matching-a-page`. The skill's source is the private `reddoorla/claude-skills` repo. Once that repo is attached to the session, its `install.sh` and one `npm ci` give a cloud container the same path. `page-diff --version` printed `report-schema 1`, which is what `harness.mjs` reads.

**The first "baseline" measured nothing.** Before Phase 1, I ran the gate with `SPEC_OPTIONAL=1` and read its FAIL ("ref 7 regions, cand 4") as a real comparison. Phase 0's candidate check then showed `/dev/match/home` answering **500**: the match twin passes the seed's photo filenames to `PrismicImage` as URLs (#27). The run had compared Blux against an error page. The skill's first Phase 0 step, curl the candidate and check it is this site, exists for exactly this. `home`'s candidate is now `/`, the published page, and the decision is in the LEDGER.

**Phase 0, measured on both pages:**

- Root font-size is 16px at 1440, 834 and 390, so there is no rem ladder.
- The reference reserves no scrollbar gutter, and the candidate does (1425 against 1440).
- The reference loads Nunito 300 and 700 only, so its computed 600 and 900 render with the 700 face.
- The live page's sha256 equals the 10-01 capture.

**Phase 1** (`matching/SPEC.md`, built from `spec-sections/home.md` and `_chrome.md`):

- a 13-row census;
- nine anchors that resolve once each, in the same order, on both pages at all three widths;
- the container and type ladders, and four button patterns with their hover and active colours, all from the inline CSS;
- a 17-entry interaction inventory and the reveal census, from the inline script.

The script settled things no screenshot could. The pillars become a carousel below 900px. The values become a 2-second autoplaying carousel below 600px, which is why that section is 612px tall at 390 against 1364px at 834. The nav is in flow at load and turns fixed after one pixel of scroll.

**The first real gate run (r0) is TRUNCATED and counts for nothing.** All nine anchors resolve, but the candidate's `top` region is empty: our nav is fixed from load and overlays the hero, which starts at y=0, while the reference's hero starts at y=70 below an in-flow nav. That is the first geometry item, and nothing was changed in this round.

**Three structural differences wait on the operator** (LEDGER, ACK-required):

- the projects carousel against our stacked list;
- the two responsive carousels against our grids;
- whether the 901–1200px band, which has its own CSS rules, joins the matrix.

## 2026-10-05 — Matching round 1 on `/`: the chrome, and the gate now counts

The operator answered the three Phase 1 asks: keep the projects list, match the two responsive carousels, and add 1024 to the matrix. This round was the chrome, because nothing else could be scored until the nav was in flow.

**Each change, with its source in `matching/spec/export/index.html`:**

- The nav is `sticky` and 70px tall: `.navigation0` is static at load, then fixed after `scrollTop > 1` (`checkYoScroll`), plus `padding:5px 4%` and a 60px `:before` strut. It has a 1280px inner container (`.navigation0h`).
- `scroll-padding-top: 70px`, because the script scrolls hash targets to `offsetTop - navH`.
- No scrollbar gutter: the reference's `body.clientWidth` equals the viewport.
- Nav links are 300 16px with `line-height: normal` and 10px padding.
- The footer box is `#ededed`, `40px 4%`, two columns, with 600 `#444d33` links and the Instagram link back. The columns path had never rendered socials.

The anchor-offset and gutter bullets above were wrong as written; the review paragraphs at the end of this entry say what shipped instead.

**Measured.** r1 was the first countable run, and `top` (the nav) passed at all four widths. After the link and footer work it reads 1.3/1.8/2.9/5.8%, and the style census fell from 111 to 105 mismatches. Every other region still fails; those are the next batches.

**Three instruments were wrong before they were right**, each caught by its mutation surviving:

- The anchor-offset test first sampled before the browser had scrolled.
- It then targeted `#newsletter`, which sits so close to the page end that it can never reach the top.
- It now inserts an anchor mid-page on `/`, and goes red (−70px) without `scroll-padding-top`.

**Two side effects caught by the gates, not by me.**

- Removing the gutter widened every slot by 15px, so #25's `sizes` formula (`100vw − 63px`, where the 63 was 48px of padding plus the 15px gutter) went red in two smoke tests. It is now `100vw − 48px`, re-measured.
- Tailwind v4's `leading-normal` is 1.5, not CSS `normal`, which made the nav 78px. `leading-[normal]` is the real value. The same debugging showed that "Contact Us" had always wrapped to two lines, hidden under the old 60px minimum height.

**A composite region got worse, and that is fine.** The flourish+footer region went from 40.3% to 45.8% at 1440 while its height delta improved. The footer is now grey like the reference's, but it sits under a band that is still 448px against 700, so the grey box covers the reference's photo. The skill's composite-region rule applies: verify at the element level (the smoke tests do), and let the number move when the band is matched.

**The adversarial review of #29 found one major defect and two wrong citations, all mine.** I first put the anchor offset on `html` as `scroll-padding-top: 70px`, citing the reference's `offsetTop - navH`. Chrome then treats the stuck nav as hidden under the scroll padding, so every `focus()` inside it scrolls the page: at 390, tapping Close on the mobile menu moved the page from 1500 to 1078, and tabbing through the nav at 1440 went 1500 → 1050 → 600. No test caught it. The citation was also wrong: `scrollPageToTarget` only sets `navH` when the nav's `data-type` contains "sticky", and this nav has no `data-type`, so the reference lands anchors under its nav. The offset is now `main [id] { scroll-margin-top: 70px }`, ledgered as an a11y deviation. The "no gutter" evidence was a headless artifact too, because headless Chromium hides scrollbars. With real 15px scrollbars at 1440 both builds read 1425 on `/`, so the change only matters on short pages, where it brings back a 15px sideways shift; it is ledgered as a trade-off. Four new behaviours had no guard. Removing the nav's `z-50` let slice images paint over the nav at 45–305 scroll positions per page, the footer could lose its one-column stack at 600px, and the Instagram box could shrink, all with every test passing. The old gutter test was also vacuous under headless. Each now has a smoke test, and the seven mutations named for this fix all went red.

**The second review found that the fix moved the problem.** `main [id]` covers targets inside `main`, but the site's only real in-page anchor is the skip link, and its target is `<main id="main-content">` itself. After the round-1 fix, Enter on the skip link left `scrollY=70` with main's top 70px and its focus ring under the nav, which was worse than round 1. The mid-page anchor test never exercised it. The rule is now `main, main [id]`, with a smoke test that follows the skip link. Under the two-dirty-rounds rule, the PR went to Operator decisions instead of a third review. The three bullets above about `scroll-padding-top` and the gutter are left as they were believed when written; this entry's later paragraphs correct them.

The operator then asked for a third review round (OD 80, answer (b)). It came back clean, with two nits: the skip-link test now also asserts that focus lands on `main`, and this entry points from its bullets to the corrections.

## 2026-10-06 — Home carousels and project galleries on the shared Slider (#30 `1150d1a`, #32 `9569aac`)

The operator asked for the home page's two responsive carousels to be matched, and then for the project pages' side-scrolling photo strips to become carousels "using the prebuilt component for logic". Both now run on `$lib/components/Slider`; nothing was hand-rolled.

**The breakpoint was not a viewport width.** SPEC had read the reference's "below 900px / 600px" as viewport widths. Its `sliderAt` compares the grid's own `offsetWidth` with the configured width (`calcWidth<=self.config.width`). Measured on the live reference, the pillars switch at a viewport of ≤978 and the values at ≤652, where the grid is 900 and 600 wide. The first draft used `max-[899px]:hidden` / `min-[900px]:hidden`. That draft switched on the wrong quantity, and it also showed the grid and the carousel together at exactly 899 and 599, because Tailwind v4's `max-[899px]` means `width < 899`. The build now uses `@container` on the content box with `[@container(width<=900px)]`. Our content box is `vw − 63` against the reference's 92% of vw, so today the candidate switches at ≤963/≤663. That gap closes when the section box is matched, and the LEDGER records it.

**Three review rounds on #30, each finding something real.**

- Round 1: Pause did not pause when the press landed on the button's padding. Focus set `userPaused`, and the click then flipped it back; tabbing onto the button flipped its label as well. The fix makes focus on the rotation button itself not count as a focus-pause.
- Round 1 also found that both carousels were named "Highlights" (axe `landmark-unique`), and that inactive dots on gold-deep were 2.53:1.
- Round 2: the colour fix had painted nothing. `bg-footer` is a token that #29 adds, and this branch was based on `main`, which did not have it yet, so Tailwind generated no class and the inactive dots were `rgba(0,0,0,0)`. The unit test only checked the class string, so it passed. The class is now `bg-[#ededed]`, confirmed in the built CSS and as a computed colour.
- Round 3 (the operator chose a third round over landing) was clean.

The home release (`asQ6NhIAAIoP2_HX`: pillars 900, values 600 with autoplay 2000) is staged and was presented for the operator to publish.

**Project galleries.** The reference gives each case study a slideshow (`columns 1, Fade, speed 500, autoplay 0`). We take its fade and timing, keep our 4:3 photos and put the controls in a row under the photo; we do not copy its square ratio or its overlay controls. On a production build with live content, every study on both project pages is a carousel (13 studies, 2–9 photos each), with CLS 0 and no blank flash. Lazy images in opacity-0 slides load early, which costs data: 5.6 MB against 3.1 MB after a full scroll at 1440. That was accepted.

The review's useful find was keyboard cost. Every dot was a tab stop, so edible-gardens went from 17 tab stops to 63. `Slider` dots now use a roving tabindex, and the arrow keys move focus along the dots. Measured at 1440: 63 → 33 on edible-gardens and 47 → 24 on water-wise-gardens. The home carousels get the same improvement. The `.scroll-strip` focus-ring CSS from #3 is gone along with the strip.

**Instruments that lied.**

- A mutation run whose baseline was already red (the dot test read the button's class, not the inner span's) counted D6 as red for the wrong reason.
- Twice a mutation silently failed to apply, because prettier had reflowed the text it searched for.

Both were caught by checking `git diff --shortstat` and the baseline before trusting a result.

Still open: the type scale on `/` (style census 105 rows), `/dev/match/home` returning 500 (#27), and a hidden autoplaying `Slider` that keeps rotating (#31).

## 2026-10-06 — Slideshow arrows float over the photo (#34, `f2cb9d3`)

The operator asked for the project slideshows' arrows to float over the images. `Slider` gained an `arrowPlacement` prop: `"row"`, the default, which the home carousels keep, or `"overlay"`. The two arrow buttons became snippets that both placements share, so each button is still written once.

Overlay arrows are 40px white chevrons on a `black/50` disc, vertically centred and 12px in from each edge. The disc is there because a bare white chevron disappears on a bright sky. The review sampled 132 real arrow positions; the lightest pixel under a disc was (255,255,253), which gives 3.95:1. That is the floor, and it passes the 3:1 non-text rule.

The review found what the chevron numbers hid: the focus ring. The site's white outline sits 2px _outside_ the button, directly on the photo, and fell below 3:1 against it at 112 of the 132 positions. Overlay arrows now add a 6px `rgb(0 0 0/0.6)` halo on `:focus-visible`, so the ring always sits on dark, at about 5.7:1 even over white. That was read back as the computed `box-shadow` in Chromium.

A mutation that removed the disc survived the first test. The assertion was a substring check, and `aria-disabled:hover:bg-black/50` satisfied it on its own; it now checks the class token. Another survivor showed that `arrowClass` had lost its only caller and its only test, so a test now covers both placements.

## 2026-10-06 — Slideshow dots over the photo, and photos run the card's full height (#38, `49355bc`)

The operator asked for the dots to float over the photo like the arrows, and for the image to be full bleed vertically. `Slider` gained `dotPlacement` (`"row"` default, or `"overlay"`: the dots on a dark pill 12px above the bottom of the slides) and `fill` (in fade mode the slides stretch to the parent). With nothing left in the controls row, the row no longer renders. The home carousels keep the defaults.

**Two layout defects, both found by measuring, not by looking.**

- **Grid row:** the fade grid's implicit row sized itself to the image's natural height, so a 497px card held an 883px photo; overflow hid the excess. The row is now `minmax(0,1fr)`.
- **Aspect ratio:** the photo column is `aspect-[4/3] self-stretch`, which gives 4:3 on phones and, from md up, the card's height. On a card whose text was taller than 4:3, the aspect ratio turned the stretched height back into width: at 834 one photo grew to 522px and ran under the text. `w-full` pins the width.

A production-build probe then checked every card on both project pages at five widths from 390 to 1440: flush top and bottom, column width, no overlap.

**What the review found.** At 320 the 9-dot pill (304px) was wider than the 272px photo and clipped its own ends; the overlay dots dropped their gap and the pill is capped at the photo width, giving 240px. The dots' focus ring fell off the 24px pill onto the photo, so the dots got the arrows' dark halo. The pill went to `black/70`: inactive dots are 4.28:1 and active ones 8.52:1 over a pure-white pixel.

**The smoke test lied twice before it was right.**

- It compared the photo with the card only from md up, so the grid-row bug was invisible at 390. It now compares the photo with its own column at every width.
- It loaded only edible-gardens, whose studies have at most 7 photos, so the 9-dot overflow could not appear. It now covers both pages and adds 320.

With the pill's width cap removed, water-wise at 320 goes red and the other seven cases stay green.

I pushed one commit before reading its `pnpm verify` result. It had failed on a svelte-check ordering error, and the next commit fixed it. Chaining commit after verify with `;` instead of `&&` is how that happened.

## 2026-10-12 — SvelteKit 3 and adapter-netlify 7 on `staging`, and the staging flow (#42, #43; promotion #44)

The second repo of the fleet's kit 3 migration and the feature → staging → main flow (reddoor-maintenance Operator decisions 113 and 116, #545), done after vida-legacy-foundation by the same runbook. `staging` was cut from `main` at `6e87f02`, Netlify builds branch deploys for `main` and `staging` (`staging--mantis-landscaping.netlify.app`), and `main-gate` (#42, byte-identical to vida's) and the migration (#43) landed on `staging`. Only the operator merges the promotion, #44.

**`main` here has no protection at all.** There is no ruleset, and `branches/main` reads `protected: false`; vida's reads `true` as the control. The fleet Renovate preset assumes a required check on every default branch, and its own description says Renovate attempts a merge before CI has started. So a routine group with no held package could reach production unbuilt. The fix is a ruleset, which is the operator's; #44 carries the command.

**The port was nearly the starter's.** `sveltekit.config.js` was generated from this repo's own `svelte.config.js` by the starter's transform. It differs from reddoor-starter#187's only where mantis already did: `slicemachine.config.json` and `inlineStyleThreshold`. robots and sitemap are per request here, so `Seo`'s `siteOrigin` is the only prerendered origin. What the starter's patch could not reach:

- the `contact-us/` action's `$env/dynamic/private` read, and four tests mocking `$env/dynamic/*`;
- `$app/environment` in three files;
- the `preview` matcher, which had no test. Under kit 3 a `false` return is a match, so `src/params.test.ts` now runs it through kit's validate path, and the boolean form goes red.

**Review round 1 was clean.** Its two nits, folded in: the remaining `error(404, { message })` calls, and `docs/security.md` and `docs/NEW-SITE.md` pointing CSP edits at a file that no longer exists.

**Smoke on staging matched production.** Run against `staging--…` and, as the control, `mantis-landscaping.netlify.app` (kit 2): 53 passed on each, and the same 2 failed on each. Those 2 load `/dev/a11y-fixtures`, which is never deployed.

**Left behind.** The head branches `claude/staging-flow` and `claude/kit-3` are still on GitHub. This repo does not auto-delete head branches, and the cloud proxy refuses the delete with a 403.

## 2026-10-27 — The fleet test audit's rewrite: design pins out, every real catch kept and proved (#62)

> Superseded in part by 2026-11-02 — Review round 8: a positioned pseudo is read unless proved clear, text properties paint no box, inset shadows measured from the padding (#62).

Why: the fleet test audit (reddoorla/reddoor-workspace `audits/2026-10-26-fleet-test-audit/report.md`, batch B, picked by the operator on 2026-10-27) found unit tests here that pin class names, pixel sizes and durations, so a designer's one-line change turns them red without a bug. This PR applies the audit's rewrite of 20 unit test files and 4 Playwright specs, minus every place where the rewrite would have let a real bug through.

The audit sorted the 40 removed or weakened assertions. 9 were design values (the slider's fade grid rows, the dot pill's gap, the inverse button's border, the display title's size, the footer's column split, the wait cursor, and three more). 13 guarded code no visitor reaches: Modal and ScreenWidthMedia mount only on `/dev` routes here, and the rest were restatements of the source. Those 22 went. The other 18 were real catches, and each is back as an assertion that measures a relation instead of naming a class. Each was then proved by the audit reviewer's own mutant, which re-creates the bug in the component: 18 of 18 went red (`mutate.mjs --in-place`).

The keeps, briefly:

- **Contrast is computed from the compiled stylesheet** (`src/test-utils/theme-colors.ts`, which runs Tailwind's real build and cascade over the rendered DOM, after vida-legacy-foundation's helper): the headline and the CTA's label (>= 4.5) and outline (>= 3) on every CtaBanner ground, at rest, hovered, keyboard-focused and visited; SplitHero's heading at every width the sheet's media queries distinguish; the overlay and CaseStudies dots on their pill over both a white and a black photo (>= 3). Every border colour a Field can take, in any state or at any width, is checked against the page at 3:1, and its forced-colors focus outline is read through the cascade. The sending Send button's label is measured in the DOM's own disabled and aria-busy state, with any opacity composited onto the page. Review round 1 found the first version of the helper read class names against `@theme` and silently skipped Tailwind's palette, alpha, arbitrary values and every variant. Review round 2 found the second version still dropped container queries (`@md:`), `dark:` and background images without an error, so a SplitHero `@md:text-gold` at about 2.7:1 passed; it now throws unless the caller passes the container size or the colour scheme, and `groundOf` throws on a gradient or image ground. Review round 3 found the same shape again, one level down: the sheet parser lost step on any quoted arbitrary class (`font-['Nunito']` anywhere in the document turned stone-300 on white, 1.49:1, into black at 21:1), pointer, hover-capability and reduced-motion queries were decided without being asked, `@supports not` was taken as supported, and `:visited` and `:target` never matched. So the helper became an allowlist: it models exactly the forms the site's own classes compile to, which a test checks against every class in `src/`, and throws, naming the rule, on everything else. Round 3 also found that `vite build` failed, because Tailwind scans test files and one probe class emitted a media query lightningcss rejects; `app.css` now has `@source not` entries for test files, `src/test-utils` and `docs`, so no probe class ships. Review round 4 found two more classes the allowlist let through, and the CTA passed 9 of 9 with its label dark on the dark band at about 1:1. A state on another element (`peer-hover:`, `group-focus-visible:`) was "modelled" because the selector parsed, but no state a caller could pass ever put a marker on a sibling, or focus on an ancestor, so the rule never applied. And `::first-line`, `brightness-0`, `invert`, `mix-blend-*` and `-webkit-text-fill-color` repaint the text with no colour class, which the helper never read. The fix is at the selector, not per variant: a state pseudo-class before a combinator is now another element's (`group` for an ancestor, `peer` for a sibling, which covers `in-*:` and arbitrary `[.card:focus_&]:` too), and it throws unless the caller passes that element's state. The element's own hover, active and focus imply its ancestors' hover, active and focus-within, so `{ hover: true }` still reads `group-hover:`. Every filter, backdrop filter, blend mode, text fill or stroke, `background-clip: text`, mask, and every animation whose keyframes set a colour now throws on the element or any ancestor. The pseudo-elements that restyle the element's own text throw too. The `unmodelled()` audit had a vacuity guard of more than 500 tokens, which junk satisfies. It now proves it read every slice the file glob finds, and that each slice writing a class attribute compiles to real rules. The Steps gold band now measures every element with text, step bodies included, not just the headings. Review round 5 found the same shape for fills: an `inset` box-shadow, or a `::before`/`::after` that sets a background or a box-shadow, paints the ground with no colour class, so the CTA's sliding hover fill (white label on a white fill) passed 9 of 9. `groundOf` now reads the resolved box-shadow, Tailwind's `--tw-*` chain included, and throws, naming the class, on an inset layer that paints (a colour with alpha, unless its spread, blur and offsets are all zero) on the element or an ancestor up to its ground; outer shadows stay unread. Review round 6 found that sentence claimed more than the check covered: a gradient, an image, a border or an outline on a `::before` or `::after` painted a white fill with no colour class and passed (the CTA's label was invisible in Chromium), an inward `outline` was never read, and Tailwind's `--tw-*` variables inherited from the parent refused a focus-ringed link inside `shadow-inner`; the check now refuses any pseudo-element that paints a box, reads the outline offset, resolves `--tw-*` from each element's own rules, and reads zero-alpha and zero-width forms as no fill.
- **Prismic options are checked for distinctness**: SplitHero's gold-deep tone, every Steps background, and TextBlock's gold-deep must paint a ground different from the default's. TextBlock's `image` option shares dark's ground under its photo on purpose, so only gold-deep is compared.
- **Relations stand in for values.** The overlay arrows float over the slides, Previous on the left edge and Next on the right. FeatureTrio's grid and carousel queries use complementary comparators and sit inside a `@container`. MediaText's imageLeft media sorts before the copy. A photo-less case study's text spans the card's whole column count. An overlay arrow's focus indicator, composited on white, clears 3:1.

**Belief corrected:** the audit's losses file proposed Playwright for seven of the keeps (trial clicks, forced colours). The reviewer's mutants run only under vitest, so a Playwright keep could not be proved red here. Every keep is a unit assertion instead, and "positioned out of flow" is read as `absolute` or `fixed` on the element, the closest jsdom gets to a layout fact.

Two of the Playwright reviewer's notes were cheap enough to fold in. The nav sticking after scroll is back, as a poll on `top == 0` with no height pin. The logo spec again requires a logo in both the nav and the footer, not just "more than zero". `src/lib/actions/animateIn.test.ts` is untouched, because it is an inherited starter copy handled separately (batch C). `docs/COMPONENTS.md` is regenerated, since its test counts moved.

**Checks.** At round 6's head: `vite build` exits 0, and the shipped CSS holds none of the round-4 probe classes. The full vitest suite passes, 810 of 810 in 94 files (round 4 gave 808; round 5 added the known-bad fills, and round 6 adds the known-bad and known-good pseudo-element, outline and transparent cases). prettier and eslint are clean. svelte-check reports 28 errors, all `./$types` or implicit-any, the same 28 a clean worktree of `main` gives with the same linked `node_modules`, so they come from the worktree setup, not this change. Playwright was last run in round 1, against a production build (`REDDOOR_GATE_SERVER=preview`): case-study-slideshow, chrome-geometry and logo, 43 passed, and `modal-centring` on the dev server, 3 passed. It was not re-run after `app.css` gained its `@source not` lines in round 3; the shipped-CSS comparison in round 4's review found no class a page uses was dropped.

**Review round 7 (round 8 of the fix, six majors and one minor).** Round 6's sidecar was right about its own mutants and wrong about what they covered, so each finding was reproduced with its concrete input before the fix. The length check now recognises a length by its shape, not a unit list, and reads px, rem and bare zeros; any other unit (`vmax`, `dvh`, `%`, `em`), `min()`, `max()` and `clamp()` throws naming the class, instead of reading as zero. An outline offset is evaluated, so `calc(0px-20rem)` and `min(-20rem,0px)` are read or refused rather than taken as positive. A `::before` or `::after` is read through an allowlist of layout, position, size, transform, opacity and transition properties, so `border-image` and `backdrop-filter` are refused and so is the next paint property (round 8 admits the text properties, which paint no box; see below). An inward ring or outline is refused only when its reach reaches the smallest border-plus-padding on the element, so a 2px focus ring inside 16px of padding passes; a pseudo with no content is not read, and a positioned one that covers only part of an axis (an underline, a bullet) was not read either in round 7, which round 8 corrects. The dots test ran in 427 ms and 691 ms in two runs, down from 5267 ms and 5957 ms at `8d29573` (761 ms at `f3e3c1e`): the class scan of the document had run once per property read, and now runs once per outermost call. **Corrected in round 8:** the "known limit" this paragraph recorded, that a half-width fill under the label was a false green, was wrong to accept; see the entry below. Full suite at this head: 811 of 811, twice. The tsc error in `winner()` (`style` possibly undefined) is already at `8d29573`.

## 2026-11-02 — Review round 8: a positioned pseudo is read unless proved clear, text properties paint no box, inset shadows measured from the padding (#62, review round 8)

> Superseded in part by 2026-11-02 — Review round 9: a positioned pseudo is refused by name unless plain, rings measured to their depth, and two stock decorations named rather than measured (#62, review round 9, on `claude/fleet-test-audit`).

Why: the adversarial review of round 7's fixes (`reddoor-workspace` `audits/2026-10-26-fleet-test-audit/rounds/mantis-landscaping.review8.md`) found four majors, each reproduced at `cab1794` on its own input, and the operator chose to fix all of them and then run a narrow round 9. The helper's own rule is that it throws where it cannot decide; the three false greens and the false reds were all places it decided without the proof.

The positioned pseudo was the largest. `mayLieUnderText` read a `::before` or `::after` as clear of the text only when it was exactly flush (`100%`, or both insets at or below zero), so any inset fill (`inset-1`, `inset-px`), a 101% sliding fill, or a half-height fill under the label passed. The four review mutants went green on the CTA's hovered skin, and the probe found the same in more forms (`inset-x-1 inset-y-0`, `w-[200%] h-[200%]`, `min-w-full min-h-full`, a scaled underline). The rule is now a proof, and anything it cannot prove is read. A positioned pseudo is clear of the content on an axis when its offset from its containing block's padding edge, plus its size in px and its own border and padding on both sides, stops short of where the content starts. The containing block of an absolutely positioned box is the padding box, so the offset is measured from the padding edge and the clearance is `paddingPx`, not border plus padding as the review's fix had it: a 3px box at `top: 0` of a 4px border with no padding reaches the label, and border-plus-padding would have called it clear (an added known-bad case). An underline (`-bottom-2 h-0.5`, which is `-8 + 2 <= 0`) and a bullet in the padding (`left-0 size-2` on `pl-4`, `0 + 8 <= 16`) are proved, and a `%` size, a transform, a min size, `fixed`, or a host that is not positioned is read. An auto size is proved only for an empty box whose far inset is also auto: such a box is its own border and padding tall (`after:border-b-2` alone is 2px), so the underline with no height is proved too. The first draft of this round read every auto size as unprovable and turned the review's own CtaBanner known-good `after-underline-border` (a border-only underline, no height) red: round 7's sidecar caught it as the one unexpected row, and the empty-content case is the fix. A box with text content and an auto height is still read, since its line height is not sized here (a known-bad case).

Text properties on a pseudo were refused as paints. `after:font-bold`, `after:text-sm`, the required-field asterisk's `after:text-red-500`, and an arrow's glyph set `font-weight`, `font-size` or `color`, which paint no box, so the gate went red on an arrow after a label. `PSEUDO_SAFE` now admits colour, font, line height, letter and word spacing, text alignment, transform, indent, wrap and overflow, white space, list style and quotes. `text-shadow`, `-webkit-text-*` and `text-decoration` stay out, since they paint.

An em focus offset was sized before its sign was read, so `outline-offset-[0.25em]` threw. The sign comes first: a literal with no leading minus is outward or zero and needs no size.

An inset shadow starts inside the padding edge (CSS Backgrounds 3, §7.1), so its reach into the content is measured against the padding, not border plus padding. Probe case F (`border-[24px]`, `inset 0 0 0 23px`, no padding) was a false green at `cab1794`; it is now refused. The outline check keeps border plus padding, since an outline starts at the border edge.

Two nits: the class-scan counter now increments inside the `try`, so a throw cannot leave it stuck, and an `initial` or `unset` inset reads as auto (not flush, which the proof would have trusted) and an `initial` outline width reads as medium, not zero. `pxOf` keeps zero for a padding, offset or shadow length, where zero is right. The review's third nit, that an inward outline's reach is counted one width too far, is not fixed: it is a conservative false red the review lists under nits but did not count, and round 9 can take it.

Measured at `cab1794`, before the fix, with a probe over the new inputs: of 12 known-bad pseudo inputs, 7 were false greens (the four review mutants, `inset-x-1 inset-y-0`, `left-0 w-1/2`, and the border-4 box), and the five controls (`inset-0`, `inset-[-0.5rem]`, `size-full`, `fixed inset-0`, `scale-y-[20]`) were refused, as they should be. The arrow, asterisk and em-offset known-goods threw (3 of 3 false reds), and the underline, bullet and padding-edge box passed. The helper's test file is 33 of 33 at this head (32 before), and the full suite is 812 of 812 in 94 files (811 before the new case). The new cases were run as a temporary probe file at `cab1794` and deleted before the commit.

## 2026-11-02 — Review round 9: a positioned pseudo is refused by name unless plain, rings measured to their depth, and two stock decorations named rather than measured (#62, review round 9, on `claude/fleet-test-audit`)

Why: round 9 (`reddoor-workspace` `audits/2026-10-26-fleet-test-audit/rounds/mantis-landscaping.review9.md`) found three majors and two nits in round 8's fix. The operator chose option 1 of `decisions/2026-11-02-1226-p1-84-mantis-62-round-nine-dirty.md`: refuse by name any positioned pseudo the helper cannot prove plain, fix the ring arithmetic, name the rest, and land. The site ships none of these patterns, so this is the contract for what the helper says when a designer adds one, not a change to shipped CSS.

**Major 1, the false green, closed by refusal.** The "proved clear" path measured only the border box at its offset, so ink past the box, a margin, an overconstrained inset, an aspect ratio and a translate beside `transform: none` all passed the CTA's hovered white-on-white check. The proof is now trusted only for a plain pseudo: no outer box-shadow layer that paints, no painting outline, no filter or backdrop filter, every margin zero, `aspect-ratio` auto, no logical or min size, each of `transform`, `translate`, `scale` and `rotate` read on its own, and no size with both insets on its axis set. Any other positioned pseudo that paints is refused, and the throw names the property that defeats the proof (`whyUnderText`). The review's six mutants are now known-bad cases, each red by name. Outer shadows are read by whether the layer paints, not by whether it is present: Tailwind's empty `--tw-inset-shadow` chain resolves to a zero layer, and the first draft called it an outer shadow.

**Major 3, the ring arithmetic.** An outline is drawn outward from its offset edge, so its deepest point is the offset itself: the reach is `-off`, not `-off` plus the width, and the comparison is `>`, not `>=`. The stock inset focus ring of a chip (`-outline-offset-2` inside `py-1`) now passes; it threw at `cab1794`. Tailwind's stock `inset-shadow-sm` on an input now passes too, but it did not throw at `cab1794`. It passed there, and threw only at `b740f06`, after round 8's inset-shadow change. An earlier draft of this paragraph said both threw at `cab1794`; the round-9 check measured the input and found that wrong. The boundary is pinned on both sides: a 16px clearance takes a ring at 16px and refuses one at 17px, and a 6px padding takes a 6px inset spread and refuses 7px.

**Two nits.** `outline-offset: inherit` is followed to the parent, and a parent's own `inherit` to its parent, so an inherited -20rem ring is refused and an inherited -2px one passes. A negative inset spread no longer adds its magnitude to the reach: the reach is floored at blur plus offsets. That is an upper bound on the ink, since a negative spread only pulls the edge in; it is not a reduction below the floor, which the review's wording could be read to ask for.

**Major 2, named and not fixed.** The stock grow-in underline (`after:scale-x-0 … hover:after:scale-x-100`, below the label) and the centred bullet (`before:top-1/2 before:-translate-y-1/2`) paint clear of the text, and both are now refused by name (#67), through `scale` and `translate`. The underline passed at `cab1794` and is a regression: a designer who adds it gets a named refusal that says the decoration is not measured, not a wrong number. The fix is a per-axis read (a `scale-x` leaves the vertical proof standing, a `translate-y` the horizontal), and it stays open. Both cases are recorded as tests expecting the throw, and the helper's header lists them with the observation that an `after:bottom-0` underline on a link with no bottom padding is a correct refusal: its box overlaps the descender zone.

**Correction.** The round-8 entry above says its third nit, the ring over-count, was left for round 9 to take. Round 9 took it, and the forward pointer under that entry's heading says so. The round-8 entry's test count (33 of 33) is superseded too.

**Checks.** The helper's suite is 34 of 34 (33 before), with the six mutants, the two named refusals, the boundary and nit cases, and the round-8 known-goods in the suite (the arrow, the small arrow, the asterisk) still passing. The review's probe cases G6, G8 and G10 are not in the suite; they pass too, and are recorded here only. The full suite is 813 of 813 in 94 files. prettier and eslint are clean on the two files. `tsc --noEmit` reports 10 errors, the same count as `b740f06`; the one in `theme-colors.ts` is in `winner()`, which this change does not touch.

**Round 9 check.** Review 9's check of these fixes (`reddoor-workspace` `audits/2026-10-26-fleet-test-audit/rounds/mantis-landscaping.review9.check.md`) found one major in the new lines, one major and one minor in the gaps, and two nits. The major in the new lines: the plain test read `filter` and `backdrop-filter` expanded, so Tailwind's `blur-none` and `drop-shadow-none` (an empty chain) were refused as a filter that "can paint past the box", a false red on a case that passed at `b740f06`. It now reads the raw winner through the same `neutral()` test `pseudoPaint` uses. The gaps: `zoom` other than 1 or normal, `offset-path` other than none, and `border-image-outset` other than 0 are each refused by name; the `[zoom:10]` dot, the motion-path dot and the border-image underline are the known-bad cases. A transparent outline's forced-colours demand now names the pseudo. The journal's `cab1794` claim is corrected above. The known-goods are the neutral filters and the initial values of the three new properties. Against `3fdabc7`'s helper the new test goes red, so it is not vacuous.

Usage: $32.69, 7272/627181 tokens, 86105670/3721599 cache, rate limit allowed (the session's cumulative reading from `get_session`, before this entry)

## 2026-11-02 — Batch C: the animateIn delay and ScreenWidthMedia cap become behaviour (hand port of reddoorla/reddoor-starter#225) (#68)

The fleet test audit (reddoorla/reddoor-workspace `audits/2026-10-26-fleet-test-audit`, batch C) found two pins here that reddoor-starter#225 had already rewritten in the starter. This is a hand port of that intent, modelled on vida-legacy-foundation#128, not a cherry-pick: mantis's copies are not byte-identical to the starter's pre-fix files, and #62 had already touched `ScreenWidthMedia.test.ts`.

`animateIn`'s "honors a custom delayMax" pinned `transitionDelay` at exactly `400ms` (`left: 500` of 1000, `delayMax: 800`). It now asserts three relations: `delayMax: 0` gives no delay, `delayMax: 100` keeps the delay at or under 100, and with `delayMax: 800` an element at `left: 800` gets a strictly later delay than one at `left: 200`. The first two hold even if the delay ignored position; the third closes that gap. It also checks the delay ends in `ms`, since `parseFloat` drops the unit (vida's review found a ms-to-s slip passing otherwise). The "sets transition-delay based on horizontal position" test (100ms at 25% of the default 400) and the stagger tests are untouched, as in the starter.

#62 had already removed the soft-cap test (it advanced exactly 1200ms) and loosened the hard-cap test to a 60,000ms bound "because the cap may be retuned". Both are kept in spirit and strengthened without a literal: `ScreenWidthMedia.svelte` now exports `VIDEO_REVEAL_HARD_CAP_MS = 6000` from a module script (trailing comment, not JSDoc, so `scripts/capability-index.mjs` does not take it as the component's summary) and uses it for the hard cap. A new soft-cap test advances to the constant minus one and asserts the iframe has revealed, which only the soft cap can have done because no `bufferend` is sent. The hard-cap test checks hidden at the constant minus one and shown at the constant, which proves the export is the delay the cap uses; the 60,000ms bound could not see a hard cap that was twice as long. Retuning 6000 changes no test. `docs/COMPONENTS.md` was regenerated: ScreenWidthMedia's test count went 10 to 11 and the total 393 to 394. `animateIn.marker.test.ts` is untouched: the starter fix did not cover it, and its timer advances follow `duration + delay + 300`, not a design pin the fix targeted. This repo does have `src/routes/dev/guard.test.ts`, so the guard part of #225 applies. The starter's change to that file is a comment only: the source-text shape check (`if (!dev)` must stay literal for `carriesGuard`) is marked `GUARD, kept on purpose despite "Never assert on source as text"`, with a pointer to `carriesGuard` at reddoor-maintenance `src/recipes/launch.ts:355`. This PR ports that comment verbatim. The test itself is unchanged, and no mutant is added, because #225 adds no guard mutant. `ScreenWidthMedia` mounts only on this repo's `/dev` a11y fixtures page (`src/routes/dev/a11y-fixtures/+page.svelte`), so the soft-cap and hard-cap tests guard a component no visitor page renders. They are kept for parity with the starter, which ships the component to future sites.

Mutation results, seven mutants named before the run (vida's batch C file, re-pointed) plus X1, run with `scripts/mutate.mjs` one at a time against the new tests: M1 (`delayMax` ignored) red; M2 (delay ignores position) red, on the delayMax test and also on the 100ms position test; M3 (`delayMax` above 400 clamped, a design value, timing only) survived as predicted; M4 (soft cap armed as `setInterval`) red, harness only, an equivalent mutant: this file's `toFake` covers `setTimeout` and `clearTimeout` but not `setInterval`, so the interval never fires on the test clock, while in a browser it reveals at 1.2s exactly as the timeout does (vida's review round 1), so the behaviour kills are five of eight, not six; M5 (soft cap removed) red; M6 (hard cap at twice the constant) red; M7 (soft cap not clearing the hard cap, invisible because `reveal()` is idempotent) survived as predicted; X1 (`ms` to `s`) red. Summary: `mutants=8 red=6 survived=2 unexpected=0`.

Checks: prettier and eslint clean on the three changed source files. svelte-check reports one error, `File '$app/tsconfig' not found` in `tsconfig.json`, from this checkout's generated kit config, not from the changed files. The first full `vitest run` failed one test, `scripts/capability-index.test.ts` ("is committed and current"), because the new test changed the generated counts; regenerating `docs/COMPONENTS.md` fixed it.

## 2026-11-03 — The rebuild gets the mobile overflow spec: five pages at ten widths (#70, `11c4ad2`, into `staging`)

Why: P1-90 (reddoorla/reddoor-maintenance#1876) found `/contact-us` 613px wide at 320 on Mantis's Blux production site, from its form embed. The rebuild did not scroll sideways at any width measured, so the operator chose to put the fleet's overflow spec into the rebuild now rather than at launch (workspace decision `2026-11-01-2027-p1-90c`). `tests/smoke/mobile-overflow.spec.ts` is composition-hospitality#47's file as of `2d70e53`. Nothing in the site changed.

Unlike Composition, whose Prismic pages all answered 404, Mantis's five published documents all answer 200 on the dev server, so the spec measures every visitor page: `/`, `/projects`, `/contact-us`, `/projects/water-wise-gardens` and `/projects/edible-gardens`. Those cover the four page templates. The census found `/contact-us` scrolling on Blux, not here.

The belief corrected on contact: "the widths where a layout changes columns" cannot be read off Tailwind's breakpoint prefixes. Round 1's widths (320, 390, 601, 640, 768, 820, 1024, 1280) came from a census of `sm:`/`md:`/`lg:`/`min-[601px]:` classes, and the review found the home page's two FeatureTrios switching on container queries in `IconRow.svelte` (`[@container(width<=600px)]`, `(width<=900px)`) over a content box of min(width, 1152) − 48. So the "600" trio's two-column grid shows only from 649 to 767, which none of the eight widths measured. The "900" trio's grid shows from 949, and round 1 measured it only at 1024 and 1280, never at its narrowest. Two mutations, each limited to one trio's grid (and, for the "900" trio, to widths below 1024) (`max-md:min-w-[800px]` on the "600" trio, `max-[1023px]:min-w-[1100px]` on the "900" trio) went red only at 649 and only at 949, twice each on dev and on a production build. At round 1's widths both would have passed 40 of 40.

The other mutations, each run twice on dev and twice on preview (`REDDOOR_GATE_SERVER=preview`; this repo's base config honours it, unlike Composition's, composition-hospitality#48):

- none: 50/50 green;
- `footer{min-width:1400px}`: 50/50 red;
- a root-layout `onMount` that renders a 1400px line: 50/50 red;
- the same with the hydration wait removed: **50/50 green on dev** (load fires before hydration there), 50/50 red on preview;
- a `min-width:400px` line in each of the four templates: red only on that template's routes, at 320 and 390.

The hydration signal is still `history.scrollRestoration === "manual"`. Kit 3.1.0 sets it in `_start_router()` after `await _hydrate()`. The wait is 30 s inside a 60 s test limit: P1-84's #69 constants for `@smoke`, which the spec is tagged with.

What the spec cannot see, filed rather than fixed: the contact form's Turnstile widget (#71). It renders only with `PUBLIC_TURNSTILE_SITE_KEY` set, and draws into a closed shadow root. Production has no key today: mantis-landscaping.netlify.app/contact-us serves no `cf-turnstile` mount. #70's deploy preview has one, but there the widget answered 400 and drew only a 1×1 challenge frame, so 320 measured 320 wide. A normal-size widget is 300px, and the column at 320 is 272px. The review's "major" on this was conditional on production having the key, and production does not, so it was a minor. It still has to be fixed before the key goes on. Also filed: #72 (move onto `hydrated()` and drop the two frames once #69 lands) and #74 (measure the 404 page; one route list instead of three).

Review: Opus, on the PR's own diff, `measure()` excluded by the operator's standing answer. Round 1 dirty (the container-query widths, plus two minors and a nit folded in); round 2 clean (minors only). `pnpm lint` clean and `pnpm check` 0 errors at `3af0475`; `pnpm test:unit` 814 passed at `3b0fb61` (later commits touched only the spec).

Honest accounting: the production-build half of every mutation needed `REDDOOR_GATE_SERVER=preview` and nothing else here. The Playwright browser needed `chromium_headless_shell-1248` symlinked to the preinstalled `-1243` in the cloud container. The journal entry missed #70 itself and lands in its own PR.

## 2026-11-03 — The test tiers: 45 Playwright specs are the gate, 2 run nightly, 20 are scaffold (#69, P1-84 batch A)

Why: the fleet test audit's batch A (reddoorla/reddoor-workspace `decisions/2026-10-27-0120-fleet-test-audit-batches.md`, option 1) adopts the tiers reddoor-starter#180 set up, so the merge gate stops waiting on geometry and timing specs that a designer's one-line change turns red. This follows gallerysonder#144 and vida-legacy-foundation#130, and takes the defects their reviews and the-tower-burbank#43's found before they can happen here.

**The counts.** `playwright test --list` gave 67 specs, all of them in the gate. It now gives 45 `@smoke`, 2 `@nightly` and 20 untagged (22 not `@smoke`, which is what `test:scaffold` runs). The `@smoke` set is 8 route-and-console checks (7 routes and the 404 page), 3 redirects, 2 axe scans, 3 logo checks (2 aspect ratios and the 320px nav), 8 case-study slideshow checks (2 pages at 4 widths), 17 of the nav and skip-link set in `chrome-geometry.spec.ts`, 2 landscape checks and the 2 no-JS reveal checks. The untagged 20 pin values: the scrollbar-gutter keyword, the logo's offset from the 1280px container edge, the footer's column split, the Instagram link's size, fonts, colours and paddings, the logo's 260/280px widths, the case-study `sizes` string against the laid-out slot, and the modal's centring. The `@nightly` two are the reveal's first-frame trace and the modal scroll lock.

**Why each went where it did.**

- A spec that compares two boxes is a contract: the nav stays on top and nothing covers it, the first section starts below the nav, a case-study photo does not overlap its text, a control is not clipped by its card, the skip link and an anchor land clear of the sticky nav, a focus or the mobile menu does not move the page, the logo keeps its file's aspect ratio. Those are `@smoke`.
- Anything that pins a pixel, a colour, a font or an exact size is geometry and stays untagged.
- The footer Instagram link's 24px floor (WCAG 2.5.8) is untagged because axe already enforces it in the gate. With the link cut to 16px, both axe scans go red.
- `case-study-sizes.spec.ts` is the one judgement call. It compares a `sizes` string in source with a laid-out width within 2px, so it is a relation, but it moves with every layout change to the card, so it is scaffold. If a reviewer reads it as a contract it can be tagged without edits.
- The reveal's two non-timing checks (the server ships `data-reveal`; with scripting off it paints at full opacity) are `@smoke`: neither depends on a clock. No shipped page uses `animateIn` yet (only `/dev/animate-in` does), so today they guard the mechanism, not a page. That is the second judgement call.

**Hydration.** CI's smoke step runs on `vite dev`, where `load` fires about 2s before hydration. The root layout now sets `html[data-hydrated]` in `onMount` (the starter's marker; a throw in any child's `onMount` stops it), and every `@smoke` spec that reads the page waits on it first via `tests/smoke/hydration.ts` (30s wait, 60s test limit). This repo had no marker, and the old specs worked around it with a retrying click or with nothing. The no-JS reveal tests cannot wait on it and say so. The console check used to read errors straight after the server-rendered footer was visible; it now reads after hydration.

**Changed beyond the tags**, each because it could not stay in the gate as written:

- `landscape.spec.ts` waited a fixed 8s for an overlay that never comes, on every passing run. It now waits for hydration, proves the page is operable with a bounded retrying click, and only then counts the overlay.
- `chrome-geometry.spec.ts`: "nothing paints over the nav" waited a frame between scroll steps and probed at a fixed `y=35`; it now probes the middle of the nav's own box with no frame wait. The focus and mobile-menu checks dropped their double `requestAnimationFrame` and read the scroll position straight after the event, which `toBeFocused` and a synchronous `focus()` settle.
- `case-study-slideshow.spec.ts` skipped the overlap check below 768px, a breakpoint pinned in the gate. It now fails when the photo's box and the text's box intersect on both axes, which names no width.
- `reveal-no-js.spec.ts`: the nightly trace first warms the dev server, because on a cold `vite dev` the first load took longer than the 4s the trace samples and "the reveal never completed" (seen on the first run of the tier).

**Mutants**, named before they ran, each against the `@smoke` set (45 pass unmutated):

| Mutant                                                       | Result                                                                                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `minWidth: 1100px` set in the root layout's `onMount`        | red: the 320px nav check                                                                                                            |
| an empty `<button>` added in `/dev/a11y-fixtures`' `onMount` | red: the axe scan of that page                                                                                                      |
| `<LandscapeModal />` mounted in the root layout              | red: landscape only (portrait control stays green)                                                                                  |
| the nav's `sticky` replaced by `relative`                    | red: 10 (nav sticks, nothing over nav, focus, mobile menu)                                                                          |
| the case-study dots moved to `-bottom-8`                     | red: all 8 slideshow cases                                                                                                          |
| the case-study text placed over the photo                    | red at 1440 and 834 (4); green at 390 and 320, where the card stacks                                                                |
| `/contact` redirected to `/contacts`                         | red: the redirect check                                                                                                             |
| the `<noscript>` reveal escape renamed in `app.html`         | red: scripting-off reveal                                                                                                           |
| a throw in the footer's `onMount`                            | red: 40 of 45, every spec that waits on hydration; only the 3 redirects and the 2 no-JS reveal tests stay green; about 10.8 minutes |
| the Instagram link cut to 16px                               | red: both axe scans                                                                                                                 |
| nav `z-50` removed (shipped fix #29)                         | red: 4 probes and the mobile menu (re-run in review round 1)                                                                        |

**Belief corrected:** the brief expected removing the dot pill's `max-w-[calc(100%-1.5rem)]` to turn water-wise at 320 red, as an earlier journal entry says. On this tree it stays green in both the old spec and the new one, so it is not a probe of that fix and was dropped. This repo also has no mobile-overflow spec: the only page-width check is the 320px nav's `scrollWidth`. The P1-90 overflow fix has not reached mantis, so no tier here covers it.

**Wiring.** `test:smoke` is `playwright install chromium && playwright test --grep @smoke`; `test:nightly` and `test:scaffold` carry `--pass-with-no-tests`; `test:e2e` runs everything. The shared `ci.yml` runs `pnpm test:smoke` because `test` contains it, so no workflow change was needed for the gate. A `nightly.yml` (the starter's) is added because the two `@nightly` specs would otherwise never run. `CLAUDE.md` gains the starter's "Tests build; they don't freeze" section, with the hydration rule added and its `boundingBox` line reworded: comparing two boxes is a relation, and only a read against a pixel value is out.

**Checks.** `vitest run` 814 of 814 in 94 files. prettier and eslint clean on the changed files; svelte-check 0 errors. Untagged set 20 of 20, `@nightly` 2 of 2 (twice, after the warm-up), `@smoke` 45 of 45, all on port 5291 with two workers.

**Review round 1** (adversarial review of 57cb73f: one major, two minors, two nits; fixed in this PR, not filed). The major was a title cut sideways at 320px that passed every tier, the gate included. Nothing measured text inside the case-study card: the slideshow spec walked the clipping ancestors only for the dots and arrows, and the only width check was the nav's. The fix is option (a): the slideshow spec now also checks each element in the card's text column that holds its own text, flagging it when its `scrollWidth` exceeds its `clientWidth` (with or without an ellipsis), or when its box leaves a clipping ancestor. Inline elements have no box to measure, so they are checked by rect only. Mutants, named before they ran: `whitespace-nowrap` on the title (M1) went red at 834, 390 and 320 px on edible-gardens and at 834 and 320 px on water-wise-gardens (5 of 8), green at 1440 px on both pages; the flagged element is the title, "Alma Backyard Farms" at 320px. `whitespace-nowrap` plus `text-ellipsis` (M1b) went red in the same 5 cases, so the ellipsis form is caught too. The sentence above that no tier covers this is superseded in part: the card's text column is now gated. A page-wide overflow spec is still absent, and its port stays with the P1-90f brief, item 2 (`reddoorla/reddoor-workspace` `journal/2026-11-02-0017-p1-90f-overflow-continuation.md`). The two minors: the nightly reveal trace now sets the 60s `HYDRATION_TEST_TIMEOUT_MS` limit, so its 30s warm-up no longer shares the default 30s; and the heading names this PR. Nit 1: the footer-throw row was understated, and is corrected above (40 of 45, about 10.8 minutes; with 2 retries on CI, about half an hour before the gate reports). Nit 2: the nav `z-50` removal, which undoes shipped fix #29, is now a row; it is red at 4 probes and the mobile menu. The dots at `-bottom-8` were re-run, still red in all 8 slideshow cases. The reviewer's other changed-logic mutants (scroll padding, the overlap rules, the landscape grace) were re-run in review and not again here. Round 1 checks: `@smoke` 45 of 45 twice unmutated, `@nightly` 2 of 2, `vitest run` 814 of 814, svelte-check 0 errors, prettier and eslint clean on the two changed specs, port 5291, two workers.

**Review round 2** (adversarial review of `a942cb9`: one major, one minor, two nits, one informational; all folded into this PR, not filed). The major (M1): a `min-w-96` on the case-study article makes the card 408 px wide on a 320 px page. `body { overflow-x: clip }` cuts it silently, so "Alma Backyard Farms" loses its end, and no horizontal scroll appears. The gate was green, 45 of 45. The cause was `clipped()` stopping at the card, so the ancestor that clipped it, `body`, was never read. The text check now walks to the page (`clipped(el, null)`); the dots and arrows still stop at their card, and their result is unchanged. The minor (m1): `line-clamp-1` on the title hid its second line and passed, because nothing measured height. The text check now also flags an element whose content is taller than its box by more than 4 px. Descenders alone give 1 px of excess, and a 0.5 px tolerance went red on every unmutated case, so the 4 px line is the one the probe supports. Mutants, each on the full `@smoke` at 320 px and wider, 2 workers, port 5291: `min-w-96` on the article red at 320 on both pages (2 of 8); `line-clamp-1` red in 5 of 8 cases (edible-gardens at 834, 390 and 320; water-wise-gardens at 834 and 320), not only the 320 px cases the probe had shown; `whitespace-nowrap` (round 1's M1) and `whitespace-nowrap` plus `text-ellipsis` both red in the same 5 cases; the dots moved to `-bottom-8` red in all 8; the nav's `z-50` removed red at four probes and the mobile menu. Two round-1 beliefs were wrong and are corrected in the PR body: at 320 px the first flagged title is "Sanam's Garden" on edible-gardens and "Simple and Sleek" on water-wise-gardens, not "Alma Backyard Farms"; and two of the five `whitespace-nowrap` reds, edible-gardens at 390 px and water-wise-gardens at 834 px, are text running into the card's padding rather than a visible cut. The round-1 checks ran prettier on the two changed specs only, which is how `a942cb9` went red on `docs/workJournal.md` in CI; this round ran `prettier --check .` and `eslint .` on the whole repo. Untested: no case study on either page has a label or body copy, so a cut paragraph has no live input; the check reaches it through the same code path as the title, which is all the gate can claim.

**Review round 3** (adversarial review of `bdc2e81`: one major, one minor, one nit; all folded into this PR, not filed). The major (M1): the text check failed two changes that cut nothing off. A visually-hidden label (`sr-only` on the heading, "Case study:") went red 8 of 8, because `sr-only` is a 1px `overflow: hidden` box. A horizontal carousel (the cards in an `overflow-x-auto` scroller) went red 8 of 8, because `clipped()` counted `auto` and `scroll` as cuts and walked past the scroller to `body`. The fix is three changes to `clipped()` and the text filter, proved on the review's probe before they went in: an ancestor counts only on an axis where its overflow is `hidden` or `clip`; a scroller (`auto` or `scroll`) stops the check on its axis, because its content is reachable there; and text whose `clipPath` is `inset(50%)` or whose `clip` is `rect(0px, 0px, 0px, 0px)` is skipped as visually hidden. Both inputs are green 8 of 8 as controls now. The first attempt, which counted only `hidden` or `clip` per axis with no scroller stop, left the carousel red, because `body` clips the off-screen card. `min-w-96` on the article still goes red at 320 px (2 of 8), so round 2's catch holds. Corrected belief (m1): the round-2 paragraph above says "no case study on either page has a label or body copy". That is false. Every card has an eyebrow `<p>`, its `H2` and a body `<p>`, the body 100 to 280 px tall at 320 px (the review's `probe-dom.log`). `[&_p]:truncate` on the body wrapper goes red 8 of 8 in this round's run, so the paragraph path is live, not untested. Corrected belief (n1): the round-2 paragraph and the spec comment say descenders "add about 1px". The measured excess is 1 px on a one-line title (39 against 38) and 2 px on a two-line title (77 against 75), so it is about 1px per line. The 4 px tolerance still holds, and the spec comment now says so. Mutants, named in the brief before they ran, on the slideshow spec at port 5291 with two workers: `whitespace-nowrap` on the title red 5 (834, 390 and 320 px on edible-gardens; 834 and 320 px on water-wise-gardens); `whitespace-nowrap` plus `text-ellipsis` red 5 in the same cases; `line-clamp-1` red 5; `w-max` red 3 (834 and 320 px on edible-gardens, 320 px on water-wise-gardens); `min-w-96` red 2 (320 px on both pages); `[&_p]:truncate` red 8; a text column capped at `max-h-48 overflow-hidden` red 8; dots at `-bottom-8` red 8. The brief also listed the nav's `z-50` removal under the slideshow spec, and it does not belong there: that spec checks cards, not the nav. On the slideshow spec both `z-50` removals stay green 8 of 8. On `chrome-geometry.spec.ts` the sticky nav's `z-50` removed is red 5 (four "nothing paints over the sticky nav" probes and the mobile menu). Checks: `@smoke` 45 of 45 twice unmutated; `@nightly` 2 of 2 on the second run. The first nightly run was 1 of 2: the first-frame trace on `/dev/animate-in` timed out at 10s on "the reveal never completed". I did not find the cause in this round, and the rerun passed both. Whole-repo `prettier --check .` and `eslint .` are clean, svelte-check reports 0 errors, and `vitest run` is 814 of 814 in 94 files.

**Review round 4** (adversarial review of `f71f0b4`: one major, one minor; both folded into this PR, not filed). The major (M1): a scroller on the text element itself failed the gate. Round 3 made an ancestor that scrolls reachable, but the element's own check still read any non-`visible` overflow. A body paragraph given `[&_p]:max-h-16 [&_p]:overflow-y-auto` (at 320 px its `scrollHeight` is 220 and its `clientHeight` 64, and the reader scrolls it) went red 8 of 8, and a title given `whitespace-nowrap overflow-x-auto` went red 5 of 8. The fix is in the element's own check: its `scrollWidth` counts only where `overflow-x` is not `auto` or `scroll`, and its height counts only where `overflow-y` is `hidden` or `clip`. The visible x-axis still counts, so text running into the card's padding still fails. Both inputs are green 8 of 8 now, as controls. The minor (m1): the PR body had not been updated for round 3; it is corrected in the round-4 commit (head line, a forward pointer under round 2 for its n2 and m1, the tier row, the slideshow test-change entry, the mutation rows, and round 3's and round 4's sections). A belief corrected on contact: the brief listed the nav's `z-50` removal as a must-be-red mutant on the slideshow spec. It is green 8 of 8 there, because that spec checks cards and not the nav; the removal is red 5 on `chrome-geometry.spec.ts`, where the nav is gated. Mutants, named before they ran, on the slideshow spec at port 5291 with two workers: `whitespace-nowrap` red 5, `whitespace-nowrap` plus `text-ellipsis` red 5, `min-w-96` on the article red 2 (320 px), `line-clamp-1` red 5, `w-max` red 3, `[&_p]:truncate` red 8, text column `max-h-48 overflow-hidden` red 8, dots at `-bottom-8` red 8. Controls green 8 of 8: `sr-only` label, carousel, the scrolling paragraph and the sideways-scrolling title. Checks: `@smoke` 45 of 45 twice unmutated, `@nightly` 2 of 2 twice; whole-repo `prettier --check .` and `eslint .` clean (prettier flagged the port's wrapped `&&`, and `prettier --write` on that one file is the only change after the port); `svelte-check` 0 errors and 0 warnings; `vitest run` 814 of 814 in 94 files.

**Review round 5** (adversarial review of `b52f082`: one major, one minor; both folded into this PR, not filed). The major (M1): a scroller that is itself cut off hid text, and the gate stayed green. Round 3's rule stopped the walk at any scroller, so an `overflow-y-auto` on the text column, or on a wrapper around it, switched the check off on both axes; in Tailwind it also computes `overflow-x` to `auto`. Three inputs, each measured on the shipped spec. A capped card (`max-h-[28rem]` on the article) with `overflow-y-auto` on the column is the classic missing `min-h-0` bug: the gate went red 2 of 8 and green on every 390 and 320 px case, while at 320 px on edible-gardens the bottom 127 px of the first card's text sat below the article's clip, and the column's `scrollHeight` equalled its `clientHeight` (372 each), so nothing reached it. A column `min-w-[480px] overflow-y-auto` went green 8 of 8 while 208 px of every card's text was cut at 320 px. Round 4's carousel-cut (cards `min-w-[480px]` in an `overflow-x-auto` scroller) went green 8 of 8, and round 4 cleared it by reading `scrollTo(10000, 0)` landing at `scrollX` 160 as reachability. That was the wrong instrument: `scrollTo` also moves a page the reader cannot scroll. `body` computes to `overflow-x: clip`; a 400 px sideways wheel moves the page 0, and the same wheel with `body` set to `overflow: visible` moves it 160, so the right 160 px of the carousel was never reachable. The fix carries the scroller's own box up the walk on its axis instead of dropping the axis, since that box is where the content can be seen. It is proved in `probe/fix5.probe.ts`, and the spec differs from the shipped one only inside `clipped()`. With it, the three inputs go red 6, red 8 and red 4 (390 and 320 px); the real scroller control (`max-h-48 overflow-y-auto` on the column) stays green 8 of 8. The minor (m1): a 16 px gold dash hung 24 px past a title's right edge, inside the column padding, went red 8 of 8, because `scrollWidth` counts out-of-flow pseudo-elements. No glyph is cut, so it is a false red, and it stays loud. The review's option to name it was taken: one sentence in the spec comment, no change to the check. Beliefs corrected on contact: round 4's "not a finding" on carousel-cut was wrong, and round 3's sentence that a scroller "stops the check on its axis" is wrong after this round; the body's round-3 section and test-change entry carry the correction, and this paragraph names it, so the earlier round-3 text above is left as it was written. Mutants, named before they ran, on the ported spec at port 5291 with two workers: article `max-h-[28rem]` alone red 6; article `max-h-[28rem]` with column `overflow-y-auto` red 6; column `min-w-[480px] overflow-y-auto` red 8; column `min-w-[480px]` without scroll red 8; carousel-cut red 4. Must stay red: title `whitespace-nowrap` red 5, with `text-ellipsis` red 5, `line-clamp-1` red 5, `w-max` red 3, article `min-w-96` red 2, `[&_p]:truncate` red 8, column `max-h-48 overflow-hidden` red 8, dots `-bottom-8` red 8. The brief listed the nav's `z-50` removal under the slideshow spec again; it is green 8 of 8 there, as round 4 recorded, and red 5 on `chrome-geometry.spec.ts` (26 green). Controls green 8 of 8: the column `max-h-48 overflow-y-auto`, the `sr-only` label, the carousel, the scrolling paragraph and the sideways-scrolling title. Checks: `@smoke` 45 of 45 twice unmutated; `@nightly` 2 of 2 (one run); whole-repo `prettier --check .` and `eslint .` clean, svelte-check 0 errors and 0 warnings, `vitest run` 814 of 814 in 94 files.

Review round 6 (narrow, on `b159d9d`; the round-6 commit folds it): one major, one minor, both folded, none filed. The major (M1) is the start edge that round 5 missed. Round 5's walk carried a scroller's own box up the tree, but it never checked where that box starts, and a scroller cannot scroll before its origin. A title pulled past the column's left or top edge (`-ml-12`, `-translate-x-12`, `-mt-28`) inside a column given `overflow-y-auto` lost the first 16px of every title at 320px, with `elementFromPoint` at the glyph returning the page, and the gate stayed green 8 of 8 on all three. The same title change without the scroller is red 4 of 8, so the column's `overflow-y-auto` was switching the check off. The belief that was wrong: round 5's line that a scroller on the way up no longer hides a cut was true only at the far edge. The fix is in the walk, and it was proved in `probe/fix6b.probe.ts` before porting: an element that starts before a scroller's scroll origin on an axis the scroller scrolls now fails, unless it is `position: fixed`. The `fixed` skip was learned the hard way. The first version, without it, turned a `fixed bottom-4 right-4 z-50` title red 8 of 8 in a capped scroller, and that title does paint at y=847 (its box is clear of the clip, and `elementFromPoint` hits it), so that red was a false one, and the skip is the honest answer. Mutants, each restored with `git checkout`, on port 5291 with two workers: the three new reds 8 of 8 each; the round-5 reds unchanged (article `max-h-[28rem]` with column scroll 6; column `min-w-[480px] overflow-y-auto` 8; carousel-cut 4; title `whitespace-nowrap` 5; with `text-ellipsis` 5; `line-clamp-1` 5; `w-max` 3; article `min-w-96` 2; `[&_p]:truncate` 8; text column `max-h-48 overflow-hidden` 8; dots `-bottom-8` 8); the nav `z-50` removal red 5 on `chrome-geometry.spec.ts`. Controls and legitimate inputs green 8 of 8 each: the column `max-h-48 overflow-y-auto`, the `sr-only` label, the carousel, the scrolling paragraph, the sideways-scrolling title, nested scrollers, a sticky title in a scroller, a scroller in a rounded card, an uncapped scroller flush with the card edge, the correct `min-h-0` design, and the `fixed` title. Checks: `@smoke` 45 of 45 twice unmutated; `@nightly` 2 of 2; whole-repo prettier and eslint clean, svelte-check 0 errors and 0 warnings, `vitest run` 814 of 814 in 94 files. The minor (m1) was a sentence in the PR body that claimed more than round 5 closed; the body now says round 6 closes the start edge too, and the round-5 body text is otherwise left as written.

Review round 7 (narrow, on `1337a34`; the round-7 commit folds it, with `origin/staging` merged in at `a782e7a`): one blocker, two majors, two minors and two nits. The blocker was not in the code at all. The PR conflicted with `staging` in `docs/workJournal.md`, because `staging` had taken #70 and #81 and both sides appended an entry. GitHub built no merge ref, so `ci / ci` had never run on `1337a34`: the review's check-runs read for that SHA came back empty, while `b159d9d` showed `ci / ci` green. An empty list there was the instrument answering "not run", not a pass. The merge keeps both journal entries and brings the 50-case overflow spec, so the `@smoke` tier is now 95 tests, and the round-7 runs are on that merged tree: 95 of 95 twice unmutated, and `@nightly` 2 of 2. Both majors came from round 6's start-edge rule, which assumed the origin is the top left and reads escape only from `position: fixed`. An absolute title whose containing block is the article, outside the scroller, went red 8 of 8 on the shipped spec ("Ann's Garden", "Roof Top Oasis") while fully visible. In an RTL column a `-mr-12` title was cut and the spec stayed green 8 of 8, while `-ml-12` and a `flex-col-reverse` column went red 8 of 8 on text that is reachable. The fix reads the containing block from `offsetParent`, and measures each scroller's scroll range with `span()`, which sets `scrollLeft` or `scrollTop` to plus or minus 1e9 and restores it. The belief round 6 got wrong is that the start edge is always the top left. The two limits the review names stand: a `transform`, `filter` or `contain` containing block is invisible to `offsetParent`, and the escape is read on the element itself, not a positioned wrapper. Mutants, each restored with `git checkout`: the five round-7 inputs (`rtl-mr-scroll` and `abs-cut-scroll` red 8 each; `rtl-ml-scroll`, `colrev-scroll` and `abs-title-scroll` green 8 each), the three round-6 reds at 8 each, the old reds and the controls as before, and the nav `z-50` removal red 5 on `chrome-geometry.spec.ts`. Whole-repo prettier and eslint are clean, svelte-check is 0 errors and 0 warnings, and `vitest run` is 814 of 814 in 94 files.

## 2026-11-03 — main brought into staging, lockfile merged by pnpm (this PR)

`main` (`0be6205`) and `staging` (`d9f2642`) conflicted in `pnpm-lock.yaml` and nowhere else, by `git merge-tree --write-tree --name-only`: Renovate's non-major group lands on `main` while lock-file maintenance and majors land on `staging`, and git merges a lockfile as text. That left the promotion #80 dirty. The branch was made with maintenance's `scripts/staging-bring-main.mjs` (reddoorla/reddoor-maintenance#1912): `main` merged into a branch cut from `staging`, `package.json` as git merged it, and the pinned pnpm 12.5.1 merging its own lockfile conflict. `pnpm install --frozen-lockfile` is clean on the result. It lands as a merge commit, never a squash, so `main` is a parent and the promotion has nothing left to merge; the promotion stays the operator's.

## 2026-11-09 — `@types/node` declared at `^24.19.2`, so Node's types stop hanging on slice-machine (reddoor-workspace P1-106)

Nothing here declared `@types/node`. svelte-check gets Node's types (`node:fs`, `process`) only because the lockfile resolves `@types/node` as the optional peer of vite, vitest and sharp, and pnpm resolves an optional peer only while some package in the graph depends on it outright. Here that is one package: `@types/http-proxy`, reached through slice-machine-ui → start-slicemachine → `http-proxy-middleware@2`. So a clean relock keeps it today, at 26.6.6: Node 26's types against the Node 24 this site runs (`.nvmrc`), and Node 26 is held fleet-wide. When that chain stops pulling `@types/http-proxy`, the next lock-file maintenance drops `@types/node`, and svelte-check fails. That happened on roalson-interests on 11-09 (its #344, 146 errors in 46 files; fixed by its #346) and on reddoor-starter-blux, where nothing held the peer and lock-file maintenance has been red since 11-03 (36 errors).

The fix is Roalson's: `pnpm add -D @types/node@^24.19.2`. In the lockfile, the peer resolutions under vite, vitest and sharp move from 26.6.6 to 24.19.2, and the direct entry joins them; no other package moves. `@types/node@26.6.6` stays in the lockfile as `@types/http-proxy`'s own dependency, where svelte-check no longer reads it. Belief corrected on the way: a relock does not reproduce the failure while `node_modules` is in place, because pnpm reuses the old resolution; the census had to move `node_modules` aside to see what Renovate sees.

## 2026-11-10 — main brought into staging again, lockfile kept as staging's (this PR, into `staging`)

The promotion #86 (opened 3:38pm PT 11-09, carrying P1-106's `@types/node ^24.19.2` from #85) went dirty overnight, and the operator saw it at about 9:15am PT on 11-10. Nothing new arrived after it opened. On 11-09, between 2:00pm and 2:15pm PT, Renovate's non-major group #83 merged to `main`, while lock-file maintenance #84 and P1-106 #85 merged to `staging`. All three rewrote `pnpm-lock.yaml`, and git merges a lockfile as text. `git merge-tree` names `pnpm-lock.yaml` as the only conflicting file. #83 also moved `nightly.yml` to `pnpm/action-setup` v6.1.1, which merged cleanly and is kept. This is the lockfile race of 11-03's entry again, not a fork. Mantis is parked until 11-11 (od-61), so this PR is the conflict fix and nothing else.

The branch is maintenance's `scripts/staging-bring-main.mjs` (`main` `77dfea7` into `staging` `c0d8b35`), with one change after it ran. pnpm 12.5.1 merged its own conflict, and compared package by package against both sides, it downgraded nothing `main` runs. But it put three of #84's versions back to `main`'s older ones: adapter-netlify's own `rolldown` 1.3.0 → 1.2.16 (with its bindings, `@emnapi/*` 2.0.0-beta.2 and `@oxc-project/types` 0.157.0), kit's `cookie` 2.0.2 → 2.0.1, and `@netlify/types` 3.3.1 → 3.3.0. Because `main` changed no `package.json`, the same comparison showed that `staging`'s lockfile is already at or above `main`'s for every package. The one exception is `cssesc`, which `postcss-selector-parser` 7.2.0 no longer depends on. So the merge commit's lockfile is `staging`'s, passed through `pnpm install --lockfile-only`, which left it unchanged. The merge differs from `staging` only in `nightly.yml`. It lands as a merge commit, so `main` is a parent and #86 has nothing left to merge. Locally, prettier, eslint, svelte-check (0 errors, 0 warnings), the build and vitest (814 of 814) are green. `test:a11y` and `@smoke` could not launch a browser in the cloud container, because Playwright 1.65 wants Chromium build 1254 and the container has 1243. Those two run in CI on this PR.

Belief corrected: "pnpm merged the lockfile" is not "nothing was lost". The script's own checks (no markers, no stray files) passed on a lockfile that had quietly dropped part of the other side.

## 2026-12-03 — Launch: GA4 tag, a DRAFT /privacy page and the Search Console meta (#94, into `staging`)

P1-30's cutover, launch runbook steps 6, 7 and 9 (reddoor-maintenance `docs/runbooks/site-launch.md`). The operator moved the domain to Netlify in Squarespace himself. This PR is the code half of what `launch-check` needs, and it must reach `main` through the operator's promotion before `ga-tag` and `privacy` can read `ok` on the live host.

**There was no Mantis analytics to carry over, though the live site loads a GA4 tag.** The Blux page sets `ga('create', 'UA-67566170-3')` with the Blux site id as `dimension1`, and a browser load also fetches `gtag/js?id=G-Z7C05MK418&cx=c&_slc=1`. That is Google's connected-site tag hung off the UA property. One UA property tagging every Blux site by id is Blux's own analytics, not Mantis's. The plan's P0 census said "no gtag", because it grepped static HTML and the G- tag is injected at runtime. So the session created property `567003669` (stream `G-4KRZ7DTBT7`, retention 14 months, `reports@` Viewer) in the Reddoor account, as the brief allowed.

**The tag recipe could not run here, twice over.** `analytics-tag` refuses SvelteKit 3 sites, because its CSP edit knows only `svelte.config.js`. Its printed hand-edit, and the template it writes, import `ClientInit` from `@sveltejs/kit`, which kit 3 moved to `@sveltejs/kit/hooks`, so `svelte-check` failed on the file as generated. `initAnalytics` also needed `@reddoorla/maintenance` 0.102 or later, and this site pinned ^0.97.0, so the PR takes the same ^0.122.0 that Renovate's held #61 offers `main`.

**The ported privacy page's `noindex` did nothing here (review round 1, a blocker all three lenses reproduced).** The starter's `/privacy` load returns `noindex: true` while the policy is a DRAFT (Operator decision 45). The starter's layout honours it through `isNoindexPage(pathname, page.data)`, but this site's layout predates that helper and read only the path. The ported `server.test.ts` asserted the load's return value, a field nothing read, so it stayed green while `vite preview` served `/privacy` with no robots meta. The fix ports the helper. `layout-noindex.test.ts` reads `<head>` as a crawler does: reverting the layout turns it red, and forcing noindex everywhere turns the control red. Round 1 also put `/privacy` on the axe gate's route list, which it had skipped. It added a sitemap guard for the draft. The GA hosts now come from the package's `ANALYTICS_CSP` instead of a copy, because a copy stale by a missing host makes the tag collect nothing with no error. Round 2 was clean, with two nits folded in: a readable failure message, and `gaHosts` throwing on a missing directive instead of spreading an empty list.

**The privacy contact is the one the operator named**, since Mantis publishes no email and the row's contact is not this repo's to publish. The owner reads "Mantis Landscaping"; whether that is the registered entity is for the lawyer's review of the draft. The footer link is a `site-config.json` column item under the phone number, with a `matching/LEDGER.md` deviation line, since the Blux reference has no such link.

Not done here: Search Console verify and its `reports@` owner, the header image and the row's schedule are row and API work after DNS, recorded in the home base's journal.

## 2026-12-04 — The privacy policy is approved: DRAFT off (this PR, into `staging`)

The operator marked Mantis's privacy policy approved at about 10:25am PT on 12-04, so `PRIVACY_POLICY_DRAFT` goes to `false`. The page drops its DRAFT notice, loses its `noindex`, and is listed in the sitemap. Three tests pinned the draft state and now pin the approved one: the load returns `draft: false` and `noindex: false`, the sitemap lists `/privacy`, and the production-domain sitemap's exact page list includes it. Mutation: setting the flag back to `true` turns all three red (3 of 24 in the two files); with it `false`, vitest passes 869 of 869 and svelte-check shows 0 errors. The note sits at the end of the line rather than above it, because `scripts/capability-index.mjs` reads a file's leading comment as the module's description in `docs/COMPONENTS.md`.

## 2026-12-07 — prettier-plugin-svelte ^4.2.0, and the reformat it asks for (this PR, into `staging`)

Renovate's non-major PR #90 went red at `prettier --check`, its first CI step, because its lockfile moved `prettier-plugin-svelte` 4.1.1 → 4.2.0 inside the old `^4.0` range. 4.2.0 stops hugging closing tags and puts an element's text on its own lines. This PR takes the plugin to `^4.2.0` here (only the plugin's own lockfile lines change) and reformats exactly the 3 files 4.2.0 flags, the same list CI named: `src/lib/components/Footer.svelte`, `src/lib/components/Nav.svelte`, `src/lib/slices/Steps/index.svelte`.

The reformat changes no output. Every reformatted file compiles byte-identical, client and server, under svelte 5.57.3 (this branch) and 5.60.2 (Renovate's); the comparer passed its control first, where a planted ` x` gives a difference. Restoring `src/lib/components/Footer.svelte` fails `--check` on that file alone, and the reformatted files also pass under Renovate's prettier 3.10.2. Renovate's #90 (`main`) and its lock-file maintenance PR on `staging` go green once this is on `staging` and then on `main` through the operator's promotion; Renovate's branch itself is not touched.

The same cause was fixed on about twenty fleet repos in November (reddoorla/reddoor-maintenance#2150 and reddoorla/reddoor-maintenance#2237); this repo was not in those sweeps. A lockfile census of every repo with an open Renovate PR on 12-07 found eight still on 4.1.1, and each got this same PR.

## 2026-12-10 — Post-launch cleanup: /privacy's description, jsdom 31's test reads, the red dependency PRs (#103, #105, #107; promotion #108 waits on the operator)

The cockpit's first morning on Mantis as `maintained` showed three `attention` reasons. Each was traced to its source before anything was changed.

**"Page titles or meta descriptions missing or duplicated."** The cockpit raises this from `site_health.titles_meta_ok = fail`. That stored row keeps only the verdict, not the pages. The pages are in the nightly browser audit's log (reddoor-maintenance `fleet-lighthouse` run 48486778214), which names one finding: `https://mantislandscaping.com/privacy: missing meta description`. No title is duplicated. The home title's 79 characters is a warning, not part of the alarm. `/privacy` is a code route, not a Prismic document, and `DEFAULT_DESCRIPTION` in `$lib/seo` is the empty string, so a code route that sets no description ships none. The fix is one `meta_description` in the privacy load, worded from the page's own summary line. Review round 1 caught that the first wording, "collects, uses and protects", claimed safeguards the page never describes. A new `@smoke` test applies the audit's rule to every 200 route in the manifest. It went red on the defect, on two pages given one title, and on a dropped description.

**"1 Renovate PR failing CI" was #92, jsdom 30 → 31.** jsdom 31 reads two things back the way Chromium does, which jsdom 30 did not. First, `translateY(0)` reads back as `translateY(0px)`. Second, a `transition` shorthand written with `var()` reads back as `""` once `transition-delay` is written after it, because the longhands are pending substitution. Chromium (Playwright, 12-10) printed the identical read-back, and its computed style still held 2.4s, the curve and the 12ms delay, so the reveal itself was never broken. The belief corrected: "jsdom 31 broke something" was backwards. jsdom 31 became faithful, and ten tests had been leaning on jsdom 30's leniency. Folding the delay into the shorthand was considered and dropped: the `transitionDelay` assertions would then read `""` for the same reason, and production code would change to suit a test runner. The tests now read the transition at the setter (`src/test-utils/inline-transition.ts`). Three mutations of `animateIn` each turn them red. The setter read still misses a later longhand override, which jsdom 30 also missed; that is filed as #106. #105 landed on `staging`, and #92's rebase box is ticked for Renovate's next run. #92 is a major, so its merge stays a human's.

**#98 (Dependabot, cross-spawn 7.0.6 → 7.1.2 into `main`)** could never pass `main-gate`, which admits only `staging` or a Renovate patch or minor. `staging` already had 7.1.2 from lock file maintenance #91, so #98 was closed with that note.

**"3 packages a major behind"** is `@prismicio/svelte@2`, `jsdom@30` and `vitest@4` (`site_health.deps_behind_packages`), which are #57, #92 and #56. All three are green or about to be, and all three wait on a human by the fleet's majors rule.

Before the promotion PR could merge, `main` had two commits that `staging` lacked (#101's merge commit and Renovate's #90). `staging-bring-main.mjs` merged them, with the lockfile merged by pnpm, and #107 landed it as a merge commit. Promotion #108 is open for the operator.

## 2026-12-14 — The privacy policy takes the lawyer's three wording edits (this PR, into `staging`; P1-157)

On 12-10 a lawyer read the generic policy and preferred three more general sentences. The privacy sessions applied them on the starter and eight sites that day, but skipped Mantis because promotion #108 was open and a site repo gets one session at a time. #108 merged at 1:42pm PT on 12-10, so this PR brings the same three edits here, word for word as on reddoorla/williamson-homes#80: the summary says the policy "generally explains" what the site collects and "some of the choices you have"; "We do not sell your personal information" gains ", nor do we knowingly provide it to anyone other than as described herein."; and where some services track across sites, the paragraph adds "We do not control these service providers but the following is what we understand about their policies and practices." The third sentence appears only in the branch where a service tracks across sites, as elsewhere.

**Belief corrected on contact.** The brief expected the live page to show the DRAFT banner and `noindex`, and asked for the flag to be cleared in this PR too. It was already cleared: the 2026-12-04 entry above set `PRIVACY_POLICY_DRAFT` to `false` on the operator's approval, and `mantislandscaping.com/privacy` served `draft:false`, no robots meta and no bracketed placeholder when curled at 9:34am PT on 12-14. The 12-10 census had counted Mantis among the sites still in draft without reading this repo, because #108 kept that session out. So this PR clears nothing; it carries the wording alone. The site-config values (`Mantis Landscaping`, the contact the operator named, 2026-12-03) are filled.

Two tests were added to `src/routes/privacy/page.test.ts`, the same two as on Williamson Homes: one pins all three sentences on a page where GA4 is on, and one pins that the "We do not control" sentence is absent where no service tracks across sites. Mutations: reverting any one of the three edits turns the wording test red (three runs, 1 failed of 17 each); setting the flag back to `true` turns the three existing tests that pin the approved state red (3 failed of 26 in the privacy and sitemap files).

## 2026-12-16 — A backslash or control character in a uid answers 404, not 500 (P1-145)

`https://mantis-landscaping.netlify.app/foo%5C` and `/projects/foo%5C` both answered 500, while a plain miss answered 404 (the P1-145 census measured the first; the second was measured in this session). `@prismicio/client` escapes `"` but not `\` when it builds a query, so uid `foo\` threw a ParsingError, and both loaders rethrow everything that is not a miss. `loadPage` and `loadProject` now answer 404 before they query when the uid holds a backslash or a `\p{Cc}` control character, the guard from reddoorla/reddoor-starter#262 (squash `17bd9a9`). The starter has no project route, so the second guard is this site's own.

Each loader has a new test, and each test went red on its own mutant (that loader's guard removed): 1 of 9 failed each time. `pnpm verify` passed: 873 unit tests and 97 Playwright tests. `docs/COMPONENTS.md` was regenerated for the new test counts.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-17 — zod GHSA-mrhx-c7xc-m3w5 cleared by overriding Slice Machine's agent SDK (#117, #118; promotion #119 waits on the operator)

The 12-16 audit's one high was zod, "Zod can exhaust memory while validating oversized constrained collections", vulnerable `<4.6.6`. It outlived the 12-14 lock-file window, so Renovate was never going to clear it. The reason: **the fix exists only in zod 4**. The last zod 3 release, 3.25.76 from July 2025, is the vulnerable copy Mantis had, and it came in through one path only, `slice-machine-ui 2.21.7 > @slicemachine/manager 0.27.7 > @anthropic-ai/claude-agent-sdk 0.1.37`. The manager pins that SDK exactly, the SDK peers `zod ^3.24.1`, and 2.21.7 is the newest slice-machine-ui. The brief's two mechanical paths were therefore closed: no parent release to bump to, and no patched zod within the major the parent accepts. Path (c) went to the operator (home base `decisions/2026-12-17-1704-mantis-zod-vuln-path-c.md`).

What opened it: SDK 0.1.77, the last 0.1.x, peers `zod ^3.25.0 || ^4.0.0`. With `"@anthropic-ai/claude-agent-sdk@<0.1.77": 0.1.77` in `pnpm-workspace.yaml`, the tree dedupes to the `zod@4.6.7` that `prismic-ts-codegen` already used. That leaves one zod, and `pnpm audit` reports 0 of every severity. The operator picked this over forcing zod 4 under SDK 0.1.37 (an undeclared pairing) or accepting the risk until Prismic acts. The lock diff is the SDK chain plus four musl-only optional `@img/sharp` 0.33.5 binaries the SDK declares.

Both mutations went red. Removing the override brought back the high on zod 3.25.76. Keeping the override but pinning zod to 4.6.5 brought back the high on 4.6.5. zod is build-time only: `build/`, `.svelte-kit/output/` and `.netlify/` hold 0 files matching `zod|ZodError`, while the control string `prismic` matches 12, 51 and 39 files in the same folders. So no browser check was needed.

The Opus review was clean in one round. It confirmed that every SDK option and result subtype the manager uses (one caller, `inferSlice`) exists in 0.1.77, that `require("@slicemachine/manager")` loads, and that `start-slicemachine` serves 200. A real `inferSlice` run needs Prismic auth and was not exercised. **Belief corrected on contact:** the override's exit, "drop it once slice-machine-ui ships a newer SDK", may never come. `start-slicemachine` prints that Slice Machine is deprecated and no longer updated, so the comment now names both exits: slice-machine-ui leaving the repo, or a manager release pinning SDK >=0.1.77. The same `slice-machine-ui 2.21.7` chain is likely in every starter-cut site. That was not checked here, because it is outside this session's charter.

`pnpm verify`'s a11y step could not run in the cloud container: its Playwright browser build is not installed there. Lint, svelte-check, build and 873 unit tests passed locally, and CI `ci / ci` passed on both heads. #118 brought `main`'s #116 merge commit into `staging` via `staging-bring-main.mjs`, with no file changes, so promotion #119 reads up to date.

## 2026-12-19 — The privacy page's Turnstile clause keeps its space ("your message and is used", not "messageand")

Ported from reddoorla/reddoor-starter#263. Svelte 5 trims whitespace at a block's edge, so the line break between `{#if s.turnstile}` and "and" vanished, and with Turnstile on a visitor read "goes to Reddoor with your messageand is used to confirm the form came from a real browser". "message" now sits inside both branches, so the space is inside a text node; the lawyer's wording is otherwise unchanged. The starter's test came with it: it asserts the full phrase with Turnstile on and off, and it fails on the old page (1 of 15 or 16).

## 2026-12-22 — Function-rendered responses carry the same HSTS and COOP as static ones (F03-74)

The Reddoor-wide review (slice F03, finding F03-74) measured two different answers from one site. `curl -sI https://mantislandscaping.com/` (a static file) returns `strict-transport-security: max-age=63072000; includeSubDomains; preload` and `cross-origin-opener-policy: same-origin`. `curl -sI https://mantislandscaping.com/contact-us` (rendered by a function) returns `strict-transport-security: max-age=31536000` and no COOP at all; both were measured again today before the change. `netlify.toml`'s `[[headers]]` reach only static files, and `src/hooks.server.ts` set four headers but not these two, while `docs/security.md` has said all along that the headers are set in both places.

The hook now sets both, at `netlify.toml`'s values. The new test in `src/hooks-building.test.ts` reads the two values out of `netlify.toml` and holds the hook's response to them, so the two places cannot drift apart silently. My first version of that test went red for the wrong reason: its stub event had no `request`, so the hook threw before reaching the headers, and the "red" proved nothing. With a `request` in the stub, three mutants each turned exactly one case red: the COOP line removed, the HSTS line removed, and HSTS set to Netlify's default `max-age=31536000`.

Not done here, on purpose: the hook's `Permissions-Policy` still lacks `interest-cohort=()`, which `netlify.toml` has, and CSP reports still end in a `console.warn`. Both are in the same finding and neither is this PR's two headers. Whether Netlify lets a function's own headers through is not something the unit test can see. The deploy preview proves it for COOP: `/contact-us` and a 404 there answer `cross-origin-opener-policy: same-origin`, once, and `staging` without this change answers none. It cannot prove it for HSTS, a belief review round 1 corrected: Netlify rewrites HSTS on every `netlify.app` response (staging's static `/` says `max-age=31536000; includeSubDomains; preload`, whatever `netlify.toml` says), so the preview's HSTS line is the same with or without this change. The real check is `curl -sI https://mantislandscaping.com/contact-us` after the next promotion; if Netlify overrides the value there too, nothing is worse than today.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-22 — The bare `/preview` route is noindex (F03-82, issue #12)

> Superseded in part by 2026-12-24 — The bare `/preview` answers 301 to `/` outside a preview session.

`https://mantislandscaping.com/preview` serves the home page a second time: the optional `[[preview=preview]]` segment matches with nothing after it. `NOINDEX_PREFIXES` holds `/preview/`, with its slash, so `/preview/about` was marked noindex and the bare route was not; measured today, it answers with no robots meta and a canonical of `/`. Issue #12 has said so since 2026-10-04, and the Reddoor-wide review found it still open (slice F03, finding F03-82).

`isNoindexPath` now also matches `/preview` exactly. Two choices in that line are deliberate. It is an exact match, not the prefix `/preview`, so a content page an editor might one day call `/preview-gardens` stays indexable. And it is not added to `NOINDEX_PREFIXES`, because that list also writes robots.txt's `Disallow` lines, and a crawler that may not fetch the page never reads the meta that takes it out of the index; the page already canonicalises to `/`, so there is nothing to hide from a fetch.

Tests: `isNoindexPath("/preview")` is true while `/preview-gardens` and `/previews` are false, and the layout test reads `noindex` out of the rendered `<head>` at `/preview`. Mutants: with the exact match removed, 2 of 39 go red (both new tests); with a prefix match instead, 1 of 39 goes red (the `/preview-gardens` line).

Not done: `/slice-simulator` is still public on production. It carries the meta and robots.txt also disallows it, which is the trade-off `seo.ts` describes; the finding left it and so does this.

Issue #12 asked for the opposite on one point: "in both `NOINDEX_PREFIXES` and robots". This PR keeps `/preview` out of robots.txt for the reason above, as the review's finding does. The issue also says the fix belongs in reddoorla/reddoor-starter first; that half is not done here and #12 stays open for it.

Missed on the first push: adding a test under `src/lib` makes `docs/COMPONENTS.md` stale, and `ci / ci` went red on `scripts/capability-index.test.ts` (the `seo.ts` row counts 28 tests, not 27). I had run the three touched test files and not `pnpm verify`. The claims review caught it; the index is regenerated in a second commit.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-22 — Three overrides that no longer do anything are gone (F03-76)

The Reddoor-wide review (slice F03, finding F03-76) removed the whole `overrides:` block in a scratch copy and re-resolved: `qs` stayed 6.16.3, `uuid` 11.1.1 and `cookie` 0.7.2. So the three pins of 2026-07-14 change nothing, while `sharp` and the agent-SDK pin still do (without them `sharp` 0.33.5 and `zod` 3.25.76 come back with four highs). Their comment also called `cookie` "the one runtime-scope alert"; 0.7.2 arrives through `slice-machine-ui`, a devDependency.

This removes the three lines and their comment, and leaves a note saying what was removed and to re-pin by range if an advisory returns. Proof that nothing moved, two ways. In place: `pnpm install --frozen-lockfile` refuses the old lockfile (`ERR_PNPM_LOCKFILE_CONFIG_MISMATCH`), `pnpm install --lockfile-only` then changes three lines of `pnpm-lock.yaml`, the three entries in its own `overrides:` list, and no resolved version; the frozen install passes after. From scratch, with no lockfile at all and the new `pnpm-workspace.yaml`: `qs` 6.16.3, `uuid` 11.1.1, `cookie` 0.7.2 (plus 1.1.1 and 2.0.2, which the pin never matched), `sharp` 0.35.6, `zod` 4.6.7.

`pnpm audit` is the same before and after, and it is not clean: 1 critical, new since the review measured "No known vulnerabilities" this morning. It is against pnpm itself, 12.5.1 from `packageManager` (GHSA-jg5c-8mvg-5wph, fixed in 12.10.0), and has nothing to do with these pins. Bumping the package manager is its own change and belongs to the fleet, since Espada pins the same version (Roalson is on pnpm 11.11.0); it is recorded for the review and not done here.

Kept: the `sharp` and agent-SDK overrides and their comments. `allowBuilds` is untouched: it names `@scarf/scarf`, `esbuild`, `protobufjs` and `sharp`; the finding did not cover them.

No runtime code, no rendered byte. Lands on `staging`.

## 2026-12-22 — Five doc lines and one code comment say what the repo is now (F03-78)

The Reddoor-wide review (slice F03, finding F03-78) checked the docs against the code. `docs/STARTER.md` said "Nine Slice Machine shared slices" and named nine; `src/lib/slices` holds seventeen folders, each with `model.json`, `mocks.json` and a test file. Its tree listed `src/params/`; the matcher is one file, `src/params.ts`. It, `.env.example` and `docs/NEW-SITE.md` each tied the fleet's record of a site to Airtable; the forms ingest has looked sites up in the fleet database alone since reddoorla/reddoor-maintenance#612, so the three lines now say "fleet row" or "fleet database" without naming a store that can change again. Review found the term defined nowhere in this repo, so two of the three say whose database it is (reddoorla/reddoor-maintenance's), and `.env.example` says where the slug comes from (`name` in `package.json`). `src/routes/health/+server.ts` said "under adapter-netlify v6"; 7.1.1 is installed, and the comment no longer carries a version.

`docs/NEW-SITE.md` was not in the finding. It has the same Airtable claim in one table cell, so it is corrected here rather than left to be found again.

Not done: `docs/STARTER.md`'s Getting Started and `docs/migration.md` describe standing up a new site and importing content, which a launched site never does again. The finding notes it and asks only for the corrections above; whether a launched site should carry the starter's docs at all is a fleet question.

Docs and one comment: no code path, test or rendered byte changes. Lands on `staging`.

## 2026-12-22 — The project list asks Prismic for the four fields it renders (F03-80)

The Reddoor-wide review (slice F03, finding F03-80) measured the home page at about 136 KB, about a quarter of it one object in the inline data: `context.projects`. `loadPage` fetched every `project` document whole, case study slices included, for a `ProjectList` that renders a title, a kicker and one image per project.

The query now passes `fetch` with `PROJECT_CARD_FIELDS`: `project.title`, `project.kicker`, `project.card_image`, `project.hero_image`. Measured on a production build against `staging`, same content: `/` 135,981 → 103,450 bytes (inline script 44,698 → 12,173) and `/projects` 97,538 → 65,007 (36,526 → 4,001). With every `<script>` body, the CSP meta, asset names and the origin normalised away, both pages' HTML is identical to staging's, so the rendered markup does not change.

The risk in a field list is the next field. If `ProjectList` starts to read `project.data.something` and nobody adds it here, it arrives undefined and the card silently loses it. Two guards. `SliceContext.projects` is now typed `ProjectCard[]`, a project whose `data` holds only the four fields, so reading a fifth is a svelte-check error. And `ProjectList.test.ts` renders the slice twice, once from a whole document carrying a marker in every field of the custom type and once from the same document cut down to `PROJECT_CARD_FIELDS`, and requires equal markup. Mutants: `project.data.intro` and `project["data"].order` added to the component each fail both the test and svelte-check; dropping `project.kicker` from the list fails the test.

The first version of the guard was wrong for this repo. It imported the component with `?raw` and matched `project.data.<field>` with a regex. Two review lenses flagged it on the same ground: `CLAUDE.md` says never to assert on source as text, and the scan missed a bracket read (`project["data"].order` left it green). It is gone; the render test above replaced it. Round 2 then found the render test blind to one field: with a card image present the hero image is never drawn, so dropping `project.hero_image` from the list (and from the test that pins the query) left everything green. The test now also renders a project with no card image, both ways. Left open and known: a read gated on `isFilled.image` of an unfetched image field passes the render test (the marker is a string) and is caught only by the type; and nothing fails when a field is fetched but never read.

The project pages are untouched: `loadProject` still fetches its one document whole. The sitemap's own query is separate and also untouched.

Not done: the other half of the finding, about 45 KB of inline CSS from `inlineStyleThreshold: 50_000`. Lowering it trades inline bytes for a render-blocking request; that is a measured decision, not a small safe fix. Filed as #131.

Lands on `staging`.

## 2026-12-22 — pnpm 12.30.1, past a critical advisory against pnpm itself

The Reddoor-wide review's F03 slice found the package manager itself on the audit list: `packageManager` pinned pnpm 12.5.1, and GHSA-jg5c-8mvg-5wph ("pnpm v12 global-virtual-store escape", critical, `>=12.0.0 <12.10.0`) lets a malicious dependency's version string write files outside the store. It needs `enable-global-virtual-store=true`, which is off by default and which this repo does not set, though the advisory says pnpm turns it on for its own package-manager installs and runtime shims. The exposure is to the machines that install (CI, Netlify, a laptop), not to a visitor. The operator said yes to the bump on 12-22.

The pin is now 12.30.1, the newest 12.x (published 12-17), not the 12.10.0 floor: the floor is eleven weeks old, and Renovate will not move the pin routinely, because the org preset disables pnpm minors and patches. Only a major or a security alert gets through, and one did while this was being written: Renovate's own security PRs, to 12.10.0, opened on Espada the same evening (reddoorla/espada#150 and #151); none was open here. `package.json` is the only place the version is written by hand; CI's `pnpm/action-setup` and Netlify take it from there (Netlify's own version was not read from a build log; its deploy preview built).

`pnpm-lock.yaml` has two YAML documents, and only the first one changed: the one pnpm keeps about itself. It moves from 12.5.1 to 12.30.1 and gains two platform builds (linux loong64, netbsd x64). The second document, the site's own dependencies, is byte-identical (207,746 bytes), so no package a build or a visitor gets has moved. The header has to move with the pin: with the old one, `pnpm install --frozen-lockfile` stops with `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE`. My first draft said the opposite, because I had run `pnpm -v` first and that alone rewrites the header; review caught it and a clean folder settled it.

`pnpm audit`: 1 critical before, "No known vulnerabilities found" after. From a clean tree on Node 24.24.0, every step of `pnpm verify` was run: lint, svelte-check, build, the axe audit (0 violations, 8 routes), 879 unit tests and 97 `@smoke` specs. `ERR_PNPM_IGNORED_BUILDS` did not appear; `allowBuilds` is unchanged.

One thing for the next promotion: a `pnpm-lock.yaml` conflict resolved by taking `main`'s side whole puts an older header under a 12.30.1 pin, and every frozen install (CI) then fails. Keep `staging`'s side of the header, or run a plain `pnpm install` and commit what it writes.

No runtime code, no rendered byte. Lands on `staging`.

## 2026-12-24 — The bare `/preview` answers 301 to `/` outside a preview session (F03-82, issue #12)

Two days ago #127 gave `/preview`, a second copy of the home page, a `noindex` beside its canonical of `/`. Google prefers one signal to two, and the operator chose the redirect (Q74 of the Reddoor-wide review, reddoorla/reddoor-workspace `decisions/2026-12-23-1643-reddoor-wide-review-answers.md`). So the `noindex` is gone and `src/hooks.server.ts` answers `/preview` with a 301 to `/`, query string kept, unless the request is part of a Prismic preview session.

What counts as a session is the cookie `/api/preview` sets, read with the test `@prismicio/svelte`'s `enableAutoPreviews` uses (it holds a `.prismic.io` address), so `/preview` is served exactly when that would use the cookie. The layout's own check is only that the cookie exists, which is looser: `enableAutoPreviews` documents an inactive cookie that holds a tracker id and no repository. My first draft said the toolbar leaves that behind when a session ends. Review read the toolbar Prismic serves today and it deletes the cookie; the claim had come from the library's comment. The behaviour is right for both. The layout is unchanged. `/api/preview?token=…`, where the token is exchanged for the cookie, is not touched.

The trap was the 301 itself. A browser may keep a 301 that does not say otherwise. An editor who had opened `/preview` with no session could then have every later preview of the home page (`/api/preview` → `/preview/` → `/preview`) sent to the live page without asking the server. So this one redirect carries `cache-control: no-store`. Netlify already sends `no-cache` on a function response that sets nothing, seen on the `/preview/` 308, so it may never have happened in production; the header says it here instead of resting on the host's default. The site's three older 301s are the same for everyone and do not need it.

It is in the hook and not in `netlify.toml` or `PERMANENT_REDIRECTS`, because a Netlify redirect can test that a cookie exists but not what it holds, and the test that holds those two lists equal would make it unconditional.

Measured on a production build: `/preview` 301 to `/`; `/preview?utm_source=x` 301 to `/?utm_source=x`; `/preview/` 308 (kit's own trailing-slash rule, before the hook) to `/preview`, then the 301; a cookie holding only a tracker id, 301; `/preview/projects` still 200. With a cookie shaped like a live session but a made-up ref, the request reaches Prismic, which refuses the ref (a 500, as before this change). A real session needs an editor's click, so that is a check for after the promotion.

Mutants, each red: 302 for 301 (6 tests), the redirect inside a session (2), a trailing slash still served (2), a query string still served (3), the `noindex` kept beside the redirect (2), no `no-store` (1), any cookie counted as a session (1), the redirect returned before the security headers are set (1). Two tests from #127 pinned the `noindex` and now pin its absence.

Not done: a percent-encoded spelling such as `/%70review` still serves the copy, as it did before, because the hook compares the raw path; nothing is known to link there, and it is filed as #135. `/slice-simulator` stays public, which the decision does not cover. Issue #12 stays open for its reddoor-starter half.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-24 — `main` into `staging` before the promotion: pnpm stays at 12.30.1

`main` held one change `staging` lacked, #133: Renovate's security PR moving pnpm from 12.5.1 to 12.10.0. `staging` had already gone to 12.30.1 for the same advisory (#132), so the two conflict in `package.json` and in pnpm's own header in `pnpm-lock.yaml`. `staging-bring-main.mjs` in reddoorla/reddoor-maintenance stops on a `package.json` conflict by design, so this merge was made by hand along its runbook. Both files are `staging`'s, as the 12-22 pnpm entry above says to do: 12.30.1 is past the fix that 12.10.0 brings, and #133 carries nothing else. The proof is a comparison with the point where the branches parted: `main` changed the `packageManager` line and the first of the lockfile's two YAML documents, the one pnpm keeps about itself; the second, the site's own dependencies, is byte-identical. A plain `pnpm install --lockfile-only` on the result changed nothing. The runbook's regression check printed `[]` too, but it prints `[]` for `main`'s older lockfile as well, so here it proves nothing.

The tree is `staging`'s plus this entry. The merge exists so that `main` is a parent and the promotion does not conflict. Lands on `staging` as a merge commit, never a squash.

## 2026-12-26 — Eighteen filed issues, in three PRs (#138, #139, and this one)

The issue cleanup (reddoorla/reddoor-workspace `briefs/2026-12-26-issue-cleanup/`) gave this repo's 18 open issues to one session. None was already fixed.

**What a visitor gets.** The Turnstile widget no longer sticks out of the contact form on a 320px phone (#71): Cloudflare's normal box is 300px wide and the column is 272, so under 300 the compact one is drawn. The room kept for it was wrong too. The iframe is 65px tall but sits on a text line, and with Cloudflare's own script the mount measured 73.6px, 148.6 compact, so the button below moved 8.6px when the widget arrived. Carousels nobody can see stop rotating (#31). At 390 the values carousel wrote to the DOM 0 times in 6s off screen and 49 on screen. My first check of that proved nothing, because it watched the pillars carousel, which never autoplays.

**What an editor gets.** Previewing the contact page shows its form (#16). Review found the cost of moving the route: the live page's outage fallback came with it, so a stale preview session would have shown a contact page with its copy silently gone. A preview now fails there, as it does on every other page. `/%70review` redirects like `/preview` (#135), and the noindex and canonical tags read the decoded path as well; they had the same hole for every page under it. A form sent from the preview is a real submission.

**The gate.** It draws the widget, with Cloudflare's test key and a stand-in for their script, and follows the projects linked from `/projects` instead of naming one an editor may rename (#23). `case-study-slideshow`, `titles-meta` and `mobile-overflow` got the waits and routes their issues asked for (#64, #72, #74, #104).

**Unit tests that froze the design** (#21, #22). A call to action's name no longer includes its " +", icons are counted per item, and the focus floor, the reduced-motion reset and the reveal's hidden state are read through the compiled stylesheet instead of matched as text. The check that the edits #21 names stay green was run: an arrow in place of " +" in all three slices, and `text-dark` for `text-primary` on Steps' gold ground, 136 tests pass. `theme-contrast` lost its own colour parser (#63), and the shared helper reads `translate` and `scale` per axis (#67), so a grow-in underline and a centred bullet are measured. `top-full`, which #67 calls optional, is still refused.

Reading an axis as "left alone" is where that helper can lie, and it took three review rounds. The first version called a box clear when its translate sat in a variable the pseudo-element set on itself (`after:[--lift:-2rem] after:translate-y-(--lift)` draws a line through the label). My fix read those variables, and was wrong again for `unset` and for inherited values that use them. So it was cut: the helper refuses any variable a pseudo-element sets itself. Nothing in `src` uses one. Two leftover nits are in #141.

**`animateIn` writes longhands** (#106). A `transition` shorthand holding a `var()` reads back as "" once the delay is written after it, which is why the tests had to record the setter, and why a later write to the duration passed them. With longhands the element says what it was left with, and `src/test-utils/inline-transition.ts` is gone. In Chromium all 15 reveals on `/dev/animate-in` have the same computed property, duration, curve and delay as before.

**`inlineStyleThreshold` stays at 50,000** (#131). Home page at 390 wide, slow 4G (150 ms, 1.6 Mbps), CPU slowed 4x, brotli, images served locally, median of 7, both builds interleaved:

|                    | first paint, inlined | first paint, separate file | LCP, inlined | LCP, separate file |
| ------------------ | -------------------- | -------------------------- | ------------ | ------------------ |
| first view of `/`  | 332 ms               | 648 ms                     | 1724 ms      | 1672 ms            |
| repeat view of `/` | 344 ms               | 332 ms                     | 344 ms       | 332 ms             |
| then `/projects`   | 352 ms               | 340 ms                     | 1204 ms      | 1204 ms            |

The separate file wins 52 ms of LCP and loses 316 ms of first paint. The home page is 19,246 bytes compressed inlined and 10,594 without. It was a local HTTP/1.1 server, not Netlify's CDN.

`/dev/match` is retired (#27): it had answered 500 since the photos moved to Prismic. The match-harness recipe in reddoorla/reddoor-maintenance still names it, so a recipe upgrade could bring its `.prettierignore` lines back. #53 and #54 are a test and a one-word fix to the capability index.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-30 — Maintenance tools 0.127.0, and a contact form that does not wait on a hung Prismic

The confirmation email's wording is read from Prismic while a visitor's form is being sent. If Prismic accepted the connection and then went quiet, that read had no time limit, so the visitor waited until the function was killed (reddoorla/hedloc#88). `@reddoorla/maintenance` 0.127.0 gives each read a limit and falls back to its own wording. `reply-copy.ts` now also passes the package's abort signal to Prismic's client. Without that the limit frees the form but not the request: the client shares one in-flight request per URL, so a hung one would hold up later page loads as well.

`reply-copy.test.ts` pins both reads passing the signal on. It fails on the old file, and dropping either argument fails one test.

With this version a stored enquiry or newsletter sign-up sends Google Analytics one `generate_lead` event, with the form's type and no visitor details. Submissions filed as spam count too.

`tests/smoke/mobile-overflow.spec.ts` uses the fleet's shared `measure()` instead of its own copy (reddoorla/reddoor-maintenance#1934).

`vitest` goes to 5 and `@prismicio/svelte` to 3 in the same change (reddoorla/reddoor-maintenance#1949), which supersedes Renovate's #56 and #57. Neither needed a code change. `sync-configs` calls `playwright.config.ts` drifted; its Turnstile test key is deliberate (#138), and reddoorla/reddoor-maintenance#2530 teaches the tool so.

The prerendered pages are the same HTML before and after.

`main-gate.yml` is the current template: a failure that is not the network's is reported at once instead of after 40 seconds (reddoorla/reddoor-maintenance#1897).

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-30 — The privacy page says Google Analytics counts sent forms

The site sends Google Analytics one `generate_lead` event for each stored form from 0.127.0. The privacy page now says so where it describes Google Analytics: "It also counts when a contact form is sent, but not what you write in it." It shows only while the site has a form. The effective date moves to today. The operator approved the sentence for every site that sends the event (reddoorla/reddoor-workspace `decisions/2026-12-29-2145-julia-privacy-lead-event.md`). The newsletter sign-up sends the event too, and the sentence does not name it; that wording is with the issue-cleanup lead.

## 2027-01-01: the privacy sentence names the newsletter sign-up too

A newsletter sign-up sends the same `generate_lead` event as a contact form, so the operator had the sentence name both. The effective date moves to January 1, 2027, the day of the merge.

## 2027-01-01: the privacy page is dated January 4

The operator merges on Monday, January 4, 2027, so the effective date moves from January 1 to that day. The policy promises a new effective date with each change, and the date has to be the day it goes live. If the promotion to `main` slips past January 4, the date moves again first.

## 2027-01-01: a send that gets no answer keeps what was typed (`fix/keep-message-on-dropped-send`, into `staging`)

When the connection drops while the form is sending, SvelteKit hands the form an
`error` result, and applying one swaps the whole page for "500 Internal Error".
The visitor lost the message and was told nothing useful. Reproduced in a
browser on this site's production build by cutting the POST: the form was gone
and nothing had been sent. The page now stays as it is, with everything typed
still in it, and says "We couldn't send that. Check your connection and try
again." Pressing send again with the connection back delivered the message once,
whole.

Focus moves to the error, which is the form's first row. Before, a refused send
moved nothing, so on a phone the reason was off screen above the button. Both
forms on the page have it, contact and newsletter, each with its own error. An
old error is taken away while a new send is running, so the same words are
announced again.

The fix came from reddoorla/reddoor-starter (#284). The unit test drives the
form's own submit callback; putting the old line back turns it red.
