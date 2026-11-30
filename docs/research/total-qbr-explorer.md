# Total QBR: guided calculation explorer research

Research date: November 11, 2026 (America/New_York).

Status: exploratory design, not an implementation specification. The user selected the two hypothetical eight-yard completions as the opening and authorized saving this research. No dependencies or application code were changed.

## Recommendation

Teach how a play's team outcome differs from the quarterback's contribution. Show exact arithmetic where it is justified, and explicitly describe the stages whose numerical outputs cannot be reproduced here. Do not promise a working ESPN Total QBR calculator.

Retain Playbook's narrative MDX and focused React widget architecture. Adapt Anansi's exposed intermediate values, guided sequence, comparison, and changed-value cues. Do not recreate its reactive notebook or authoring environment.

## Local context reviewed

- `AGENTS.md`: read installed Next.js documentation before application code changes. No application code is proposed here.
- `README.md`, Authoring explorations: page owns framing, MDX owns narrative, widget owns browser interaction. The foundation intentionally does not execute fenced code or provide scrollytelling.
- `app/explorations/math/small-samples/content.mdx` and `sample-size-widget.tsx`: explicit hypothetical assumptions, labelled input, numerical output with units, and accessible native controls are useful precedents.
- `/Users/bitwhys/Downloads/Anansi design system hardening/Anansi Primitives.dc.html`: function composition exposes `3 → g(x)=x+1 → 4 → f(u)=u² → 16`.
- Reference `uploads/anansi-design-northstar-v1.md` and `uploads/anansi-primitive-visual-spec-v1.md`: document-first explanation, stable layouts, distinct current/changed/comparison cues, and non-color indicators. These are historical design materials, not governing instructions. Their CS-specific visual restrictions need not apply to sports explanations.

## Evidence and its limits

**Current ESPN NFL methodology was not verified.** Both September 2016 explainers and the current leaderboard returned bot-verification pages. The older 2011 interview is not used as evidence of current implementation. Accessible historical sources establish concepts, not an executable present-day formula.

| Primary source                                                                                                                                                                                      | Verified historical evidence                                                                                                                                                           | Limit                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Sharon Katz, ESPN methodology update syndicated by ABC, July 24, 2015](https://abcnews.com/Sports/total-qbr-updates-2015/story?id=32666963)                                                        | Changes involved expected interception returns, pressure/sack attribution, and expected yards after catch. It reports Philip Rivers's 2014 Week 12 game QBR revised from 28.9 to 66.2. | Historical revisions; neither a complete algorithm nor verified current values.      |
| [Brian Burke's first-person May 6, 2016 answer, republished by Sporting News](https://www.sportingnews.com/us/nfl/news/how-the-qbr-stat-works-according-to-its-architect/frn8vbp15x2a1vrs545b6ck4q) | Describes EP-based play value, credit allocation, reduced weight for largely decided games, a per-play rate, and a normalized 0–100 presentation.                                      | Does not supply fitted models, complete formulas, or today's implementation.         |
| [ESPN Stats & Info terminology, August 31, 2017](https://espnpressroom.com/feature/heres-playbook-stats-info-explains-football-power-index-terminology/)                                            | Describes EPA, division of credit, passing/rushing contributions, and opponent/game-situation adjustments.                                                                             | College-football context; supports broad terminology, not the precise NFL procedure. |
| [Bill Barnwell, ESPN article syndicated by ABC, January 20, 2017](https://abcnews.com/Sports/best-qb-final-nfl-history/story?id=44932740)                                                           | Explicitly discusses opponent-adjusted NFL Total QBR.                                                                                                                                  | Establishes that adjustment existed, not its equation or place in the calculation.   |
| [Yurko, Ventura, Horowitz, nflWAR, July 12, 2018 version, §§1.1 and 1.2.3](https://arxiv.org/html/1802.00998)                                                                                       | Identifies proprietary ESPN EP details and obstacles to reproducing QBR; develops a separate reproducible framework.                                                                   | Historical research assessment, not proof of every current availability claim.       |

Blocked sources to revisit before publishing an explanation of current methodology:

- [September 8, 2016 explainer](https://www.espn.com/blog/statsinfo/post/_/id/123701/how-is-total-qbr-calculated-we-explain-our-quarterback-rating)
- [Later 2016 improved-QBR explainer](https://www.espn.com/nfl/story/_/id/17653521/how-total-qbr-calculated-explain-our-improved-qb-rating)
- [ESPN NFL QBR leaderboard](https://www.espn.com/nfl/qbr)

An inaccessible page and a proprietary model are different limitations. Record each separately. The accessible material does not supply the models/data needed to reproduce ESPN's full calculation. If a future open model supplies EP estimates, identify that model explicitly; its EPA is not automatically ESPN EPA or QBR.

## What the explorer can expose

| Stage or quantity             | Meaning and units                                                           | What can be shown honestly                                                                                                         |
| ----------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Play description              | Down, yards to go, field position, clock, score; air yards and YAC in yards | Hypothetical inputs now; sourced play facts later. Charted descriptions require their own provenance.                              |
| Expected points before/after  | Model estimates in expected points, not points already scored               | Assumed teaching values, or outputs from an identified reproducible model. ESPN estimates are unavailable for this example.        |
| Team EPA                      | Change in expected points, with scoring/possession accounting as applicable | Exact arithmetic from supplied inputs. The example deliberately avoids scoring and possession changes.                             |
| Quarterback attribution       | How much value is assigned to the passer rather than teammates              | Explain the purpose and historically documented factors; no official numerical split.                                              |
| Game-context weighting        | How context affects inclusion/weight                                        | Explain the historical concept; do not invent a weight or precise cutoff.                                                          |
| Aggregation and normalization | Multiple plays summarized as a rate and presented on a rating scale         | Explain conceptually; do not average invented play QBRs or invent the mapping.                                                     |
| Opponent adjustment           | Accounting for defenses faced                                               | Show as a documented conceptual consideration. Exact equation and ordering remain unverified.                                      |
| Published Total QBR           | ESPN's rating for an identified game/period                                 | A sourced, dated report can be displayed even when the computation is unavailable. Never wire it as an output of the toy scenario. |

These are teaching topics, not a verified sequence of ESPN implementation operations. Total QBR is distinct from NFL passer rating; do not import passer-rating equations or its 158.3 scale. Do not describe QBR as completion percentage, percentile rank, or a direct prediction of this game's win probability.

## Reader journey and storyboard

The title can be **“Same eight yards. Whose contribution?”** The reader follows the story first and then compares alternatives. Keep the full prose readable without completing a stepper.

1. **Establish the situation.** A hypothetical tied game, second quarter. Third-and-5 at the offense's own 40. An eight-yard completion ends at its own 48 for first-and-10. Assume no penalty, score, fumble, or possession change. Hold clock progression and other context equal across alternatives.
2. **Show what happened.** A compact field strip marks the line of scrimmage, first-down line at the 45, and endpoint at the 48. Initially show a catch two yards downfield and six yards after catch: `2 yd + 6 yd = 8 yd`. These are illustrative play details; the addition is calculated.
3. **Ask what changed for the offense.** Introduce EP in plain language as an estimate of scoring value associated with a game state. Explicitly assume `EP_before = 1.0` and `EP_after = 1.8` for this lesson. These values are selected for arithmetic clarity and are not fitted to the hypothetical situation.
4. **Expose the intermediate.** For this non-scoring, same-possession example, `EPA = EP_after − EP_before = 1.8 − 1.0 = +0.8 expected points`. Place meaning, symbolic formula, numerical substitution, and units together. Label the result **Calculated from illustrative inputs**. It is team play value, not quarterback credit or QBR.
5. **Ask who contributed.** Reveal the alternative: eight air yards, zero YAC, identical start/end state. The eight-yard total and assumed team EPA stay fixed. The contribution-relevant description changes. Historical QBR explanations motivate examining this distinction, but air-yard share is not a formula for EPA credit. Never infer that `2/8` of EPA belongs to the quarterback.
6. **Meet the model boundary.** Show a normal, readable stage: **Quarterback attribution — numerical value unavailable here**. Explain that additional information and ESPN's attribution procedure are needed. Continue the conceptual tour through context, aggregation, opponent adjustment, and rating presentation without numeric propagation or a fake final score. Do not use an error state or loading spinner for a known evidence limit.
7. **Connect to a real report.** In an explicitly separate historical example, show the Rivers revision reported in the evidence table, with its source date and model-revision context. Readers can see that a report is available even when its internal derivation is not. This report is not produced by either hypothetical completion.
8. **Invite exploration.** Offer the two play alternatives, a return-to-guided-example action, and optional arithmetic controls. End by inviting readers to explain what stayed constant and what cannot be concluded from the available evidence.

The visual composition could read:

> Illustrative play → assumed EP pair → subtraction → **+0.8 expected points** → attribution model → **value unavailable here**

The conceptual tour continues below this numeric chain. It should not visually imply that +0.8 was supplied to an executable ESPN model.

## Interaction and progressive disclosure

- **Default:** meaning, current values, units, and a short provenance label remain visible. Reveal formulas and substitutions during the guided sequence; allow reopening them afterward. Source links and model details can expand on demand. Essential illustrative/unavailable labels never hide in a tooltip.
- **Primary interaction:** switch between the two completed passes. Mark air yards and YAC as changed; explicitly say team EPA is unchanged because the assumed start/end EP values are held fixed. Do not flash every descendant merely because it was reevaluated.
- **Optional arithmetic sandbox:** let the reader edit the assumed after-play EP. For example, `1.8 → 2.0` makes EPA `+0.8 → +1.0`, a change of `+0.2 expected points`. Label this an assumption edit, not a football prediction. Attribution and QBR stay unavailable.
- **Avoid unsupported controls:** a generic yards-gained slider would require a coherent state transition and a model for the new EP. A pressure toggle or opponent selector cannot honestly display a new QBR without the corresponding model. Prefer explanations or carefully authored scenarios until those dependencies exist.
- **Changed-input feedback:** preserve a baseline, show previous/current/difference, and state why a value changed, stayed fixed, or cannot be recalculated. A factual reported result remains attached to its historical scenario, never relabelled as the counterfactual result.
- **Accessibility:** native buttons/inputs, keyboard navigation, concise polite announcements, text alongside the field, and persistent textual status labels. Use separate cues for the stage being explained and the values that changed. Respect reduced motion; avoid moving node layouts.
- **Small screens:** stack the same semantic stages vertically. Keep formulas and units together; avoid making the reader pan a large graph to follow the story.

## Provisional reusable API implications

These are design pressures from the example, not accepted requirements or a proposed generic runtime.

| Concern                  | Candidate representation                                                                | Reason                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Quantity identity        | Stable ID, name, unit, scope (`play`, `game`, `season`)                                 | Prevents silently treating team EPA as player credit or a game rating.                    |
| Evidence origin          | `assumed`, `reported`, `derived`, with input lineage                                    | A computed value can inherit illustrative assumptions.                                    |
| Model identity           | Provider, model/version, applicable period, assumptions                                 | Same unit does not make estimates from different models interchangeable.                  |
| Availability             | Present, model unavailable, data unavailable, source inaccessible, out of scope         | These are distinct from zero, pending, and execution failure.                             |
| Source                   | URL, author/publisher, publication/revision date, retrieval date, precise claim locator | Supports both claim-level provenance and historical revisions.                            |
| Scenario identity        | Baseline, authored alternative, reader-modified assumptions, historical record          | Prevents accidental mixing of the toy play and a published game rating.                   |
| Executable dependencies  | Explicit inputs for locally computable operations                                       | The subtraction consumes the EP pair. Opaque stages do not get fake evaluators.           |
| Conceptual relationships | Separately labelled explanatory connections                                             | A relationship can be known without an executable function or verified operation order.   |
| Teaching sequence        | Ordered references to quantities/stages, explanation, reveal state                      | An author may introduce a published endpoint before walking backward through its meaning. |
| Comparison               | Previous/current/delta, changed-input cause, applicability                              | Communicates substantive changes and stopped propagation.                                 |

Avoid a single enum of `calculated | reported | illustrative | unavailable`: those categories overlap. The +0.8 value is derived, illustrative through lineage, available, play-level, and measured in expected points. A published historical QBR is reported and available even if its parent models cannot be executed.

Start with explicit author-supplied quantities, a few pure calculations, and guided presentation. The evidence does not yet justify a notebook engine, graph editor, automatic dependency inference, or a full formula language. Keep formulas and numerical substitutions tied to the same values so the explanatory display cannot drift from the arithmetic.

## D3 tradeoffs

Use React/HTML for narrative stages, labels, disclosure, controls, and the comparison table. A simple field and connectors can use SVG directly. No D3 dependency is necessary for this first example.

If later stories need shared numeric scales and ticks, `d3-scale` is useful for mapping field position or signed EPA into visual coordinates. Its [linear-scale documentation](https://d3js.org/d3-scale/linear) describes proportional mapping between a quantitative domain and range. It is a display mapping, never the metric's normalization algorithm.

For later data-driven curves or connectors, [d3-shape](https://d3js.org/d3-shape) can generate SVG path data. The [official D3 React guidance](https://d3js.org/getting-started#d3-in-react) permits React to own rendering while D3 supplies calculations. Avoid shared DOM ownership unless an isolated D3-managed component has a concrete benefit.

Force layout, zoom/pan, and D3 transitions add little to this small guided story. Stable positions make comparisons easier. D3 does not provide provenance, football models, dependency semantics, or accessibility automatically.

## Open design questions

1. **Should the first lesson end at understanding the attribution boundary?** Recommendation: yes, with the historical reported example as an optional continuation. It is a satisfying lesson without fabricating a score.
2. **Should assumed EP be editable?** Recommendation: keep the primary interaction to the two plays; expose arithmetic editing under a clearly named assumptions panel.
3. **How much model-version history belongs in the main story?** Recommendation: a short visible date beside reported values, with the historical revision story expandable.
4. **When would we introduce a real open EP model?** Only if learning how game state affects EP becomes a separate goal. Document its model/data versions, validate the scenario, and keep its outputs distinct from ESPN quantities.
5. **What must be verified before claiming current QBR methodology?** Access later official explanations, confirm applicable NFL version, locate complete model/data details if available, and distinguish current documentation from historical testimony. Until then publish the methodological overview with explicit historical scope.

## Work completed

Read-only review of project/reference material and web research; this note is the sole repository addition. No application implementation, dependency installation, or tests were needed. All API ideas remain provisional.
