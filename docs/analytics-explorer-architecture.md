# Building analytics explorers in Playbook

**Architecture reference · Evidence checked November 29, 2026**

For the first RAS and draft explorer, keep the joined Parquet snapshot in the data project, use DuckDB to publish a compact table, and filter that table in the browser. Playbook can serve the article, a default result, and the table as static content. Bring DuckDB-Wasm into a particular explorer when readers gain enough from repeated SQL queries to justify its startup cost. Use native DuckDB on a server when the application needs to control access to the underlying rows or run substantial queries centrally.

## 1. Choose where the calculation runs

Start with a question a reader can ask. “What happens to Win Shares if I change points produced?” needs a formula and a handful of inputs. “Which 2024 wide receivers scored at least 8?” needs a small searchable table. “How does a quarterback's efficiency change across seasons, opponents, and downs?” may need a query engine.

| Reader experience                                                  | Execute the calculation in                                 | What the reader pays                                         | What the publisher takes on                                                          |
| ------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Guided calculation with known inputs                               | A small React widget with a pure calculation function      | Widget JavaScript and immediate local recalculation          | Keep the formula and worked example in agreement                                     |
| Search, filter, and sort a compact public snapshot                 | DuckDB at publish time, JavaScript for interactive filters | One projected table download and local processing            | Regenerate and version the published table                                           |
| Repeated groupings or joins over public data                       | DuckDB-Wasm in a browser worker loaded by the explorer     | Worker and engine startup, data reads, device memory         | Serve compatible assets and operate the explorer across browsers                     |
| Large joins, shared expensive queries, or controlled source access | Native DuckDB in the Next.js Node.js runtime               | A request for each uncached interaction and a bounded result | Package native dependencies, provision compute, manage concurrency and cache results |

Read-only access makes publishing snapshots attractive. The choice of runtime depends on where the bytes must travel, how often the reader changes the question, and who may see the source rows. A public Parquet file exposes every column it contains, including columns omitted from the interface.

## 2. Follow the data from source to reader

```mermaid
flowchart TD
    A[RAS and nflverse inputs] --> B[Offline identity matching and validation]
    B --> C[Versioned joined Parquet snapshot]
    C --> D[Publish compact rows and default summary]
    D --> E[Next.js page and MDX article]
    D --> F[Browser table and filters]
    E --> F
    C --> G[Optional public Parquet projection]
    G --> H[On-demand DuckDB-Wasm explorer]
    C --> I[Optional native DuckDB server query]
    I --> J[Filtered rows and cohort totals]
```

The data build owns player identity, source dates, units, and stable metric definitions. Calculate values that depend on the reader's choices, such as a percentile within the selected draft classes, after applying those choices. Document the population used for each statistic. Publishing a rank calculated over all players and labeling it a rank within the current selection changes the meaning of the result.

Playbook's page component owns metadata and framing, MDX owns the explanation, and individual widgets own interaction. Place the explorer in the article where the reader needs it. The existing Next.js configuration combines MDX, Code Hike, Cache Components, and Turbopack rules. Extend that configuration only for features a route actually uses. [Authoring conventions](../README.md#authoring-explorations) · [Small-samples page](../app/explorations/math/small-samples/page.tsx) · [Win Shares calculation](../app/explorations/nba/win-shares/calculation.ts) · [Next.js configuration](../next.config.ts)

## 3. Size the RAS explorer using its actual columns

The reference measurement used the November 24 local build of `statistics-slam-dunk/data/processed/draft_ras.parquet`. Its grain is one row per draft pick. The separate RAS/combine workshop starts with one row per RAS record and therefore has a different denominator. Use the draft-pick snapshot for questions about drafted players. A question about the probability of being drafted also needs prospects who went undrafted and an explicit treatment of unknown outcomes. [RAS/combine workshop](ras-combine-data-wrangling-workshop.md)

| Local measurement                                     |                         Result |
| ----------------------------------------------------- | -----------------------------: |
| Rows / distinct pick IDs                              |                12,927 / 12,927 |
| Draft years                                           |                      1980–2026 |
| Picks with a recorded RAS                             |                  7,978 (61.7%) |
| Joined Parquet file                                   | 1,272,854 bytes, one row group |
| Eight-column table as gzip-compressed DuckDB CLI JSON |                  269,154 bytes |
| Playground's 1.32.0 EH Wasm binary, gzip-compressed   |                7,695,325 bytes |

The Wasm engine alone was about 29 times the size of the projected table. The worker, application library, extensions, and query data have their own costs. One row group means a matching year filter cannot discard that group as a unit. DuckDB can still read only the required columns. A view avoids materializing an extra copy of the source table, while joins, aggregation, and result conversion still use memory. [DuckDB Parquet partial reads](https://duckdb.org/docs/2.0/data/parquet/overview#partial-reading)

To repeat the size comparison, run the following in the directory containing the snapshot. Set `DUCKDB_EH_WASM` to the playground's `public/duckdb/duckdb-eh.wasm` path. Byte counts can vary with serializer and compression settings. Measure actual transfer and elapsed time on the deployed host separately.

```sh
wc -c < draft_ras.parquet
duckdb -csv -c "SELECT count(DISTINCT row_group_id) AS row_groups
  FROM parquet_metadata('draft_ras.parquet')"
duckdb -json -c "SELECT pick_id, pfr_player_name, season::INT AS year,
  pick::INT AS pick, round::INT AS round, team, position, ras
  FROM 'draft_ras.parquet'" | gzip -c | wc -c
gzip -c < "$DUCKDB_EH_WASM" | wc -c
```

## 4. Publish a snapshot readers can interpret

1. Freeze the input and record its source versions or acquisition dates, row definition, join rules, and reuse terms. Preserve source IDs and match evidence in the analytical dataset. The public table needs only the fields used by this exploration. Confirm redistribution terms before publishing source-derived rows. [Workshop source review](ras-combine-data-wrangling-workshop.md) · [nflverse draft fields](https://nflreadr.nflverse.com/articles/dictionary_draft_picks.html)
2. Run the SQL below in the snapshot directory. Use a fresh release directory for each publication. Keep missing scores as JSON null. The draft team's abbreviation and player name are labels. Use the pick ID to identify rows across filters and sort changes.
3. Publish the table, an initial summary, and the dataset version together. Give releases immutable names and point the page at a complete release. A URL that needs to reproduce a published result must resolve to the same data and metric definition later. A URL that follows refreshed data should display its active release.

```sql
CREATE TEMP VIEW draft_explorer AS
SELECT pick_id, pfr_player_name, season::INT AS year, pick::INT AS pick,
       round::INT AS round, team, position, ras
FROM read_parquet('draft_ras.parquet');

SELECT count(*) AS picks, count(DISTINCT pick_id) AS distinct_pick_ids,
       count(ras) AS scored_picks, min(year) AS first_year, max(year) AS last_year
FROM draft_explorer;

COPY (SELECT * FROM draft_explorer ORDER BY year, pick, pick_id)
TO 'draft-explorer.json' (FORMAT JSON, ARRAY true);
```

Fail the release if the pick ID is missing or duplicated. Compare coverage and row counts against the previous release and explain material changes. A new draft class should change the totals. The numbers in section 3 are checks for the named snapshot. The exported JSON here uses a stable row order and DuckDB's file writer, so its compressed size may differ from the CLI measurement.

## 5. Build a shareable exploration page

Consider a proposed link such as `/explorations/nfl/draft-ras?year=2024&position=WR&minRas=8`. A reader opening it should get the article immediately and the specified cohort as soon as the table is ready.

1. **First render.** Publish a small default chart or coverage summary with the MDX. Label its population, for example “All draft picks, 1980–2026.” Keep this label visible while the filtered explorer loads. A skeleton alone leaves the core finding unavailable if JavaScript or the data request fails.
2. **Read the URL.** Give the interactive widget a narrow Suspense boundary when it calls `useSearchParams` on a prerendered route. Parse years and scores as bounded numbers and validate categorical choices against the dataset. Serialize the same defaults you parse. For browser-only filters, Next.js integrates native `history.replaceState` with its search-parameter hooks. Use a new history entry for a deliberate navigation the reader should be able to undo with Back. [Next.js search parameters](https://nextjs.org/docs/app/api-reference/functions/use-search-params) · [Native History API](https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api)
3. **Calculate the cohort.** Apply year, position, and team first. Count all eligible picks and all scored picks. Apply a minimum score only to scored rows, then sort with a stable tie-breaker and paginate. Calculate chart aggregates across the full matching population before slicing a page. Label the coverage denominator even when displaying only high-scoring players.
4. **Render the result.** The example should read “35 receivers drafted · 33 with a score · 24 scored at least 8.” Changing pages preserves those totals. Distinguish an empty cohort, an existing cohort with zero recorded scores, and a scored cohort with zero players meeting the threshold. A failed download should offer retry while keeping the filters in the URL.

## 6. Add DuckDB-Wasm to an explorer

A promising trial is multi-season passing analysis where a reader repeatedly changes team, down, week, and minimum opportunities. Use a public projection containing the necessary dimensions, identifiers, and metric inputs. Keep the worker local to the exploration feature so a reader opening an unrelated article incurs none of its startup cost.

### Pick a release and serve a matching set of assets

The inspected `stats.bitwhys.co` playground had `@duckdb/duckdb-wasm` 1.32.0 locally installed, Arrow `^17.0.0` in that package's dependencies, and matching EH and MVP binaries under `public/duckdb`. Its app manifest and lockfile did not declare DuckDB-Wasm, and its routes did not demonstrate an end-to-end integration. Treat those files as measurements from a prototype. Declare and lock the chosen package in the project that actually builds the explorer.

| Concern          | Playground pin (1.32.0)                                                                                                            | DuckDB 2.0 documentation                                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Bundle selection | Select an `eh` or `mvp` module paired with its matching browser worker for the single-threaded setup.                              | Use `base` for single-threaded operation. The optional `threads` bundle also needs a pthread worker and cross-origin isolation.    |
| Extensions       | Verify the extensions used by the trial against the pinned runtime. The installed `DuckDBConfig` type omits `extensionRepository`. | The documented config includes `extensionRepository`. Threaded extensions require builds for the matching `wasm_threads` platform. |
| Arrow            | Let the pinned client resolve its compatible Arrow dependency. Match that dependency if importing Arrow directly.                  | Check the chosen package's manifest and test conversions with the actual column types.                                             |

Deploy worker and module files under a release-specific URL. Have the build fail if a required pair is missing. Retain older assets while cached pages can reference them. Same-origin assets simplify worker loading. Self-hosting the worker still leaves extension delivery to account for. Check the actual requests made by a cold Parquet query, the deployment's content security policy, and extension availability before relying on offline use or third-party hosting. [DuckDB 2.0 bundle selection and threading](https://duckdb.org/docs/2.0/clients/wasm/instantiation) · [DuckDB Wasm deployment](https://duckdb.org/docs/2.0/clients/wasm/deploying_duckdb_wasm)

### Run the first and subsequent queries

1. Start initialization when the reader opens the explorer. Import the library, select a compatible bundle, start one worker, and open a connection. Share the in-flight initialization promise across simultaneous callers.
2. Register a versioned Parquet URL or use a remote read supported by the pinned client. Define a view that exposes the columns and grain for that metric. Use distinct names for each dataset and release in a shared database. Registration and view creation alone do not preload the filtered result. [DuckDB Wasm ingestion](https://duckdb.org/docs/2.0/clients/wasm/data_ingestion)
3. Check remote hosting from a real browser. A partial GET should return HTTP 206 and a valid Content-Range. Verify cross-origin access when using object storage and inspect transferred bytes for the actual SQL query. Misconfigured or unsupported range reads can trigger a full transfer or failure. [DuckDB Wasm HTTP troubleshooting](https://duckdb.org/docs/2.0/clients/wasm/troubleshoot)
4. Bind values as parameters and choose SQL identifiers or metric expressions from an explicit map of supported keys. Aggregate in the worker, return a bounded result, and preserve identifiers as strings. Close prepared statements after use. Choose conversions for decimals and large integers deliberately. [DuckDB Wasm queries](https://duckdb.org/docs/2.0/clients/wasm/query) · [Result conversion settings](https://duckdb.org/docs/2.0/clients/wasm/instantiation)
5. While one query runs, keep the latest pending selection. Discard obsolete results, then execute the newest pending selection. This bounds the work queued by a slider. On failure, show a retry action, clear rejected engine, connection, or dataset promises as appropriate, and release partially initialized resources. On disposal, close connections and release the worker according to its owner’s lifetime.

## 7. Serve a query with native DuckDB

Move execution to the server if the reader should receive only approved results, mobile startup is unacceptable, or a join repeatedly exceeds the browser's practical memory budget. Preserve the page URL, filter parser, and metric definitions. A change in execution location should produce the same cohort.

- Run the official Node.js client in a compatible Node runtime. Verify that a clean production build includes its native binary for the target OS and architecture. Execute a real query on the deployment and confirm the snapshot path or object-storage credentials resolve there. [DuckDB Node.js client](https://duckdb.org/docs/2.0/clients/node_neo/overview) · [Next.js server package handling](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages)
- Give the server a query function that accepts validated filters and returns paginated rows, chart aggregates, coverage counts, and the dataset version. Apply any access restrictions before aggregation. Call the function directly from a Server Component. Add an HTTP endpoint when there is a separate consumer, such as an export or independent chart request. [Next.js backend guidance](https://nextjs.org/docs/app/guides/backend-for-frontend#server-components)
- Bind values, allowlist sorts, cap page size, and add a stable ordering key. Cache shareable results by release, metric definition, and normalized filters, including sort and page where relevant. Keep authorization scopes separate for restricted results. Test overlapping requests under the host’s memory and execution limits.

## 8. Verify the result before choosing the runtime

Use the same frozen snapshot and SQL reference result for the compact-table, Wasm, and server implementations you evaluate. A trial only needs the alternatives relevant to its workload.

```sql
SELECT count(*) AS drafted, count(ras) AS scored,
       count(*) FILTER (WHERE ras >= 8) AS at_least_eight
FROM read_parquet('draft_ras.parquet')
WHERE season = 2024 AND position = 'WR';
```

| Check                        | What to observe                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Metric correctness           | On the reference snapshot the query returns **35 / 33 / 24**. Test zero matches, missing scores, ties, and a page change. Compare identities as well as counts.                                                                                                                                                                                                                |
| Passing explorer correctness | Group by player ID and specify whether each row represents a player or player-team stint. Count official attempts for completion percentage. Define the eligible play set separately for EPA. A count of filtered play rows is insufficient to establish either denominator. [nflverse passing definitions](https://nflreadr.nflverse.com/articles/dictionary_team_stats.html) |
| Cold first visit             | On a representative phone with an empty cache, record time to readable article, first usable filtered result, and bytes transferred for app, worker, engine, extensions, and dataset. Check that other articles load independently.                                                                                                                                            |
| Repeated interaction         | With the same data loaded, exercise several filters and a burst of slider updates. Record time until the final correct chart appears. Check peak memory where available and repeat after switching explorers.                                                                                                                                                                  |
| Delivery and recovery        | Open a shared URL in a fresh tab, check history navigation, interrupt the dataset or extension download, and retry. Confirm a new deployment can still serve assets referenced by an older open tab.                                                                                                                                                                           |
| Server deployment            | If using native DuckDB, compare cold and warm requests under overlapping load. Verify that cache entries follow dataset releases and access scope.                                                                                                                                                                                                                             |

Record the snapshot, engine version, browser and device, hosting configuration, and observed timings alongside the decision. The RAS byte measurements support starting with a compact table. For a larger exploration, the reason to adopt Wasm is measured improvement for the reader who asks several questions in one visit.
