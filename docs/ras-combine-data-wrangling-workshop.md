# A self-guided workshop on joining RAS and NFL Combine data

You have a CSV of Relative Athletic Scores (RAS) and want to bring in NFL Combine measurements. The files do not share a player ID. Some players have no draft pick, names and schools vary across sites, and a workout result can come from either the combine or a pro day. Your job is to build a dataset you can explain, check, and rebuild.

Work through the guide in three sittings of roughly 45–60 minutes each. Start with a handful of rows and move to the full export after your rules work on examples you understand. You can do the first two exercises in a spreadsheet. The rest use Python and pandas terminology, with enough detail to translate the steps to SQL or R. Basic familiarity with filters, tables, and simple Python expressions is enough to start.

By the end, you should be able to explain who matched, why you trust each match, which tests were recorded, and what happened to the records you could not resolve. Keep a short notebook as you work. For each exercise, write down your prediction before opening the hints, then record what surprised you.

## Session 1. Inspect the data and choose a source

### 1. Gather the inputs and trace their origins

Make a practice folder and put copies of each input in a `raw` subfolder. Keep those copies as downloaded. Record the download date and URL in your notes. If you refresh a file later, save it as a new snapshot so you can compare the two.

| Input                                 | What to look for                                                                           | Where to get it                                                                                                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RAS export                            | `Player`, `Year`, `College`, `Pos`, `RAS`, `Rd`, `Pick`, and workout columns               | Your `ras-main-table.csv`                                                                                                                                                                                   |
| nflverse draft picks                  | Draft `season`, overall `pick`, player name, PFR ID, and GSIS ID                           | [Download draft picks CSV](https://github.com/nflverse/nflverse-data/releases/download/draft_picks/draft_picks.csv) · [Data dictionary](https://nflreadr.nflverse.com/articles/dictionary_draft_picks.html) |
| nflverse combine                      | Combine `season`, `pfr_id`, `cfb_id`, and measurements from Pro Football Reference         | [Download combine CSV](https://github.com/nflverse/nflverse-data/releases/download/combine/combine.csv) · [Data dictionary](https://nflreadr.nflverse.com/articles/dictionary_combine.html)                 |
| nflverse player registry, optional    | `pfr_id` and `gsis_id` for looking up additional IDs                                       | [Players release](https://github.com/nflverse/nflverse-data/releases/tag/players) · [Registry documentation](https://nflreadr.nflverse.com/reference/load_players.html)                                     |
| Combine and pro-day dataset, optional | Separate official and combined files, with measurements beyond the nflverse combine schema | [Project and datasets](https://github.com/array-carpenter/nfl-draft-data) · [Column descriptions](https://github.com/array-carpenter/nfl-draft-data/blob/master/docs/SCHEMAS.md)                            |

**Exercise.** Compare MockDraftable to nflverse. For each, try to identify the original source, the code that collects or serves the data, a downloadable snapshot, and any published reuse terms. Record which of those you can verify. Decide which source you can rebuild from next month.

<details>
<summary>Hint 1 · Trace one measurement</summary>

Start with the 40-yard dash. In MockDraftable, look for the point where a value enters the app. In nflverse, follow the documentation to the actual download. Ask whether each link points to a web page, code, or data.

</details>

<details>
<summary>Hint 2 · Look at the importers</summary>

The older MockDraftable code reads NFL.com’s combine JSON and parses NFL Draft Scout profiles that include pro-day results. Its database connection points to PostgreSQL, and the repo contains a test dump. Use those clues to distinguish what you can establish about the archived code from what you can establish about the live site. [NFL.com importer](https://github.com/marcusdarmstrong/mockdraftable-web/blob/3db1106cdd53cac26f439975abbcbfa2c47c30f4/src/import/import-measurable.js#L77) · [NFL Draft Scout importer](https://github.com/marcusdarmstrong/mockdraftable-web/blob/3db1106cdd53cac26f439975abbcbfa2c47c30f4/src/import/import-nflds-player.js#L188) · [Database connection](https://github.com/marcusdarmstrong/mockdraftable-web/blob/master/src/connection.js) · [Test dump](https://github.com/marcusdarmstrong/mockdraftable-web/blob/master/test-data.dump)

</details>

> **Why this matters.** A web app can show you a value while offering no documented way to download the underlying table. Open code, downloadable data, and published reuse terms answer three different questions. For a local exercise, record the source of each file. Before sharing a combined dataset, check reuse terms for each input. [nflverse licensing guidance](https://github.com/nflverse) · [RAS site and methodology](https://www.ras.football/about)

**Checkpoint.** You can tell another learner where to download the baseline inputs and identify which source still has unverified production data access or reuse terms.

### 2. Profile each table before joining

If you’re using Python, open a notebook in your practice folder, install pandas in the notebook’s environment if needed, and import it with `import pandas as pd`. Start by loading just the RAS file with `pd.read_csv("raw/ras-main-table.csv")`. Display the first few rows and confirm that the `Pos` field containing a comma and the `Height` field containing fractions each appear in a single column. [pandas CSV reference](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html)

**Exercise.** For each file, write one sentence describing what a row represents. Count the rows, list the years and position labels, and count missing values in likely join columns. Test whether candidate keys are unique among rows where the key is complete. Start with `(Year, Pick)` in RAS and `(season, pfr_id)` in combine. Inspect a few duplicated keys if you find any, including the underlying measurements.

In pandas, useful starting points are `df.shape`, `df.dtypes`, `df.isna().sum()`, `value_counts(dropna=False)`, and `duplicated(subset=..., keep=False)`. Read source IDs as strings. Inspect numeric-looking columns before converting them and use nullable integers for year or pick if they contain blanks. Treat CSV parsing as its own step. A blank field and a string like `NA` may arrive in the same missing-value representation depending on your reader settings. [pandas CSV reference](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html)

<details>
<summary>Hint 1 · Check what the file represents</summary>

Make a frequency table for `Pos`. Count blank `RAS` independently of blank `Pick`. Read the definitions of combine `season` and `draft_year`, then check some rows where `draft_year` is blank. Which field describes the workout year? [Combine data dictionary](https://nflreadr.nflverse.com/articles/dictionary_combine.html)

</details>

<details>
<summary>Hint 2 · Check your RAS counts</summary>

The supplied snapshot has 3,990 rows spanning 1987–2026. Every `Pos` is `LB, DF`. There are 517 blank `RAS` values, 2,703 blank `Pick` values, and 1,287 populated year-and-pick pairs. The populated pairs are unique in this export. A blank pick tells you what this export contains. Whether the player went undrafted is a separate fact to verify.

</details>

> **Why this matters.** The _grain_ of a table is what one row represents. Use one output row per input RAS row for the workshop. That choice gives you an easy check after each join and leaves room to add other positions in a later export, even if the same player appears more than once. Give every input row an ID within its snapshot so you can count and trace it. A row number works within a frozen snapshot. A source player key or a reviewed crosswalk is more useful across refreshes.

**Checkpoint.** Write down the grain of your output, a tested candidate key for drafted RAS records, and one reason that key cannot cover the whole file.

## Session 2. Resolve player identities

### 3. Use draft slots for the first pass

**Exercise.** Filter the RAS rows to those with a populated pick. Find `2018, 66` on both sides by hand. Then join RAS `Year` and `Pick` to draft `season` and `pick`. Compare the names of the joined candidates and keep the draft `pfr_player_id` and `gsis_id` for accepted matches. Check round or college when names differ. Record draft slots with missing, conflicting, or multiple candidates for review.

Before you join, predict the row count. In pandas, `how="left"` keeps the rows on the left, `indicator=True` reports which rows found a partner, and `validate="one_to_one"` checks key uniqueness on both sides. Apply this validation to the draft-slot inputs only after confirming both keys should be unique. Filter missing join keys out of the draft-slot pass. Pandas can match null keys to each other, which can multiply rows. Retain the omitted RAS rows for the next pass. [pandas merge reference](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html)

<details>
<summary>Hint 1 · Find the exact match and the alias</summary>

The 2018 pick is Lorenzo Carter. Now inspect 2019 pick 7. RAS calls him Josh Allen and the draft source calls him Josh Hines-Allen. Compare the rest of the evidence. What would be risky about applying that name change to every row named Josh Allen?

</details>

<details>
<summary>Hint 2 · Compare a conservative first pass</summary>

On the snapshots used to prepare this guide, a unique draft slot plus a name check that ignored case, diacritics, and punctuation confirmed 1,266 of the 1,287 populated slots. Of those, 1,134 had a `gsis_id`. Treat these as reference counts for that specific rule and snapshot. Check a few actual rows before investigating any count difference.

</details>

> **Why this approach works.** An overall pick identifies a slot within a draft year. It anchors the match when names differ. Checking another field can catch typos and shifted year or pick values. PFR IDs link to the combine table, while GSIS IDs link to NFL data in nflverse. One person may have either ID, both, or neither in your inputs. Store each ID in its own field. [Draft picks data dictionary](https://nflreadr.nflverse.com/articles/dictionary_draft_picks.html) · [nflverse player registry](https://nflreadr.nflverse.com/reference/load_players.html)

**Quick check.** Imagine two RAS rows with picks `12` and `15` in one year. Your draft table has two rows for pick `12` and no entry for `15`. Predict what a plain left join would return before opening the answer.

<details>
<summary>Answer · Count the rows a join emits</summary>

It returns three rows. Pick `12` appears twice, once for each candidate. Pick `15` appears once with empty draft fields. With `validate="one_to_one"`, pandas raises an error because the right-hand key is duplicated. The error tells you where to investigate before trusting the join.

</details>

**Checkpoint.** You can point to one accepted match and one row you would review, and explain the evidence for each. Your draft-slot pass accounts for all rows it attempted.

### 4. Match the remaining names and build a crosswalk

A _crosswalk_ records links between identifiers used by different sources. For this exercise, it also records how you decided to link a row.

**Exercise.** For rows still unresolved, look for a combine candidate with the same year, normalized full name, and normalized school. Normalize into new columns and leave original values visible. Try trimming whitespace, case-folding, and standardizing punctuation before adding any aliases. Count the candidates for each row. Accept a unique, plausible result. If an existing accepted ID conflicts, keep the row for review. Save the method and source for accepted matches and a short reason for unresolved ones.

Keep two small lookup tables as needed. A **school alias table** maps distinct spellings such as `Texas Christian` and `TCU`. A **reviewed player match table** records an individual decision with identifying context such as year, school, or draft slot. In a review queue, keep the original name, candidate names, schools, positions, and any draft evidence so you can pick up where you left off.

<details>
<summary>Hint 1 · Decide which changes are safe to automate</summary>

Compare `Ohio St.` with `Ohio State`, and `Devin Bush` with `Devin Bush Jr.`. Which transformation helps many rows? Which might collapse two people into the same key? Add one alias at a time and check how many new candidates appear.

</details>

<details>
<summary>Hint 2 · Decide what to do when rules run out</summary>

Give a record one of three outcomes for this pass. One credible candidate can be accepted, several candidates require review, and zero candidates can stay unresolved. If you try fuzzy matching, first restrict the search to a plausible year and use similarity scores to suggest candidates. Inspect school, draft slot, and position before accepting one. Try this on several known draft matches first and see which wrong candidates rise near the top.

</details>

> **Why this approach works.** More aggressive normalization usually finds more candidates. It also removes clues that distinguish people. A unique hit within the candidates you searched is evidence, and a review rule tells you how much evidence you require. Requiring the same school is a reasonable starting point. Transfers and different school naming conventions can make it too strict.

**Checkpoint.** Prepare a crosswalk with fields such as `ras_row_id`, `pfr_id`, `gsis_id`, `match_method`, `review_status`, and `review_note`. Try rebuilding after adding just one reviewed alias. Verify which rows changed and why.

## Session 3. Attach workouts and validate the results

### 5. Join measurements with their original context

**Exercise.** Use your crosswalk to attach nflverse combine rows by PFR ID and workout season where the season aligns with the RAS year. Check season mismatches before falling back to an ID-only lookup. For accepted name-and-school matches with no PFR ID, save the specific combine row you accepted in your input snapshot. Keep RAS values and combine measurements side by side. For example, pair `40yd` with `forty` and `Vert` with `vertical`. Before comparing heights, confirm the representation and convert both to the same unit. The RAS export contains values like `6'4⅞"`, and the nflverse CSV uses values like `6-4`. Log the format and precision you observe.

If you want fields such as hand size, arm length, or a split time, inspect the optional dataset. Try the official file and the combined file on the same small sample. Keep track of which file supplied each value. If the combined file does not tell you the origin of an individual value, mark its event as unknown unless you can confirm it independently. [Combine field definitions](https://nflreadr.nflverse.com/articles/dictionary_combine.html) · [Supplemental dataset and sources](https://github.com/array-carpenter/nfl-draft-data)

<details>
<summary>Hint 1 · Investigate a disagreement</summary>

Find a player with two different 40 times. Inspect the raw values and the source descriptions. List what would let you distinguish a rounding difference, a different test event, and a bad player match. If the evidence is incomplete, keep both observations and record what you can establish.

</details>

<details>
<summary>Hint 2 · Handle two workout rows for one key</summary>

Inspect the duplicated ID-and-season keys from the profiling exercise. If the rows are identical for the fields you need, document that before collapsing them. If the drill values differ, keep the candidates for review or store multiple observations in a separate workout table. Check that the one-row-per-RAS-row output still has the expected row count.

</details>

> **Why this matters.** An ID answers who. A measurement needs its own context, including event, units, and source. A missing drill can reflect missing source data or a player skipping the test. Zero is a meaningful bench result if the source reports it. Preserve blanks and zeroes distinctly. A disagreement between two sources can carry information worth keeping.

**Checkpoint.** You can trace one output measurement to its source record and show one correctly linked player whose drill is unavailable. If you kept an ambiguous workout outside the main table, your notes explain how to find it.

### 6. Audit the join and practice a refresh

**Exercise.** Produce a small table of coverage counts by year and match method. Use all RAS rows as the denominator for overall coverage, then recompute combine coverage for years within the source’s date range. Count draft matches, rows with each ID, combine rows attached, and rows with at least one populated drill. Include unmatched and ambiguous counts. Predict where coverage will be weakest and inspect rows from that group.

The supplied export has 695 rows before 2000, the start of nflverse combine coverage. The preparation run attached 880 combine rows using a same-year PFR ID or a unique same-year name-and-school match, of which 835 had at least one of the six documented drills. Use these as orientation for the conservative baseline. Work through a few unmatched players before assuming a low rate means your code is broken. [nflverse combine documentation](https://nflreadr.nflverse.com/reference/load_combine.html)

| Check                                 | How to tell if it passes                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| Every RAS row is represented          | Output row count equals input row count, and every snapshot row ID appears once.          |
| Missing IDs stay missing              | Rows with blank join keys never gain a match merely because the other side is blank.      |
| Accepted matches make sense           | Spot-check a few from each matching method, including a common name and a changed school. |
| Failures are diagnosable              | A review row includes the reason and the evidence needed to revisit it.                   |
| Workout coverage is measured directly | Rows with an attached record and rows with a populated drill are counted independently.   |
| The work can be rerun                 | The same frozen inputs and review decisions yield the same counts and records.            |

<details>
<summary>Hint · Diagnose a surprising count</summary>

If rows multiplied, inspect duplicate and blank keys on both sides. If far fewer rows matched than expected, check whether years and picks are stored in comparable types, whether you joined workout year to draft year, and which school spellings are causing near misses. If the newest class drops off, compare source coverage for that year with the number of RAS rows that have usable keys. Change one rule and compare the result before changing another.

</details>

> **Why this matters.** An inner join would make a dataset of matched rows look more complete by leaving out the people you could not link. Keeping the RAS rows and reporting coverage lets you see whether an analysis disproportionately represents drafted players, recent classes, or prospects who took certain tests.

**Checkpoint.** Rerun on the same inputs, then try a small refresh by introducing one newly reviewed alias or using a newer source snapshot if available. Compare counts and inspect changed mappings. Save your notebook or script, source notes, reviewed mappings, and coverage report together so you can explain changes on your next run.

## Close the workshop

From memory, answer these questions. Then check them against your notes.

1. What does a row mean in your output? What would it mean if the same player had two measured workouts?
2. Which piece of evidence would help you distinguish two prospects with identical normalized names?
3. When is a blank GSIS ID compatible with a useful combine match?
4. How could filling a missing combine result with a pro-day result change an analysis?
5. If matching coverage rises after adding a fuzzy rule, how would you check whether accuracy also improved?

For extra practice, hold out one draft class while you develop your rules. Run those rules on the held-out class, review a sample of accepted and rejected candidates, and write down which changes would generalize. If you get stuck, bring one original row, its candidate rows, and your attempted rule to a follow-up conversation. That is enough to reason through most join problems one case at a time.
