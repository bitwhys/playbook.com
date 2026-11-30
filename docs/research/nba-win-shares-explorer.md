I’d make the central experience **“Follow the points into wins.”** Readers first see a complete worked calculation, open individual steps for explanation, then try one controlled change.

This fits Playbook’s [existing MDX-and-widget structure](/Users/bitwhys/Workspace/@statistics/playbook.com/README.md). Anansi’s useful contribution is the exposed intermediate value: here, **marginal offense** becomes the equivalent of the visible `4` in `3 → g → 4 → f → 16`.

**The mathematical foundation**

For the modern NBA method:

\[
\text{Marginal offense}
=\text{Points produced}
-0.92(\text{League points/possession})(\text{Player offensive possessions})
\]

\[
\text{Marginal points/win}
=0.32(\text{League points/game})
\frac{\text{Team pace}}{\text{League pace}}
\]

\[
OWS=\frac{\text{Marginal offense}}{\text{Marginal points/win}},
\qquad WS=OWS+DWS
\]

Points produced and offensive possessions are derived estimates using Dean Oliver’s methodology; points produced is not simply points scored. Marginal offense can be negative. Basketball-Reference’s published example gives LeBron James’s 2008–09 season approximately **13.73 OWS + 6.54 DWS = 20.27 WS**. These are estimated contributions, not individually observed wins. [Basketball-Reference methodology](https://www.basketball-reference.com/about/ws.html)

The pace adjustment matters: faster-paced teams require more marginal points per win in this model. [Basketball-Reference’s explanation of the adjustment](https://www.basketball-reference.com/blog/index7999.html?p=3600)

**Storyboard: an explicitly illustrative example**

For the first design pass, I recommend invented, clean inputs rather than attaching synthetic changes to LeBron. Label the entire example **“Illustrative inputs—not an observed player season.”**

| Input                           |                  Value |
| ------------------------------- | ---------------------: |
| Estimated points produced       |           1,200 points |
| Estimated offensive possessions |      1,000 possessions |
| League scoring rate             | 1.10 points/possession |
| League scoring average          |        110 points/game |
| Team pace / league pace         |              100 / 100 |

**1. Initial state: read the explanation**

Opening question: _“How does offensive production become a share of wins?”_

The centerpiece is a readable calculation strip:

```text
1,200 points produced
        ↓ subtract 1,012 baseline points
188 marginal points
        ↓ divide by 35.2 marginal points per win
5.34 offensive win shares
```

Each operation gets a short verb phrase. Each quantity retains its unit. The large result says **“5.34 offensive win shares”**, rather than an unexplained “5.34 wins.”

Two actions sit beneath it: **Explain each step** and **Try a change**. Guidance comes first, but experienced readers can skip ahead.

On mobile, this becomes a vertical sequence—not a shrunken dependency diagram.

**2. Expanded state: inspect why each number exists**

Selecting **1,012 baseline points** opens an explanation directly beneath that step:

> First calculate the baseline allowance for these possessions.

The panel contains three coordinated representations:

| Representation | Display                                              |
| -------------- | ---------------------------------------------------- |
| Meaning        | Baseline scoring rate × possessions                  |
| Formula        | \(0.92 \times L \times P\)                           |
| Substitution   | \(0.92 \times 1.10 \times 1{,}000 = 1{,}012\) points |

Then the reader advances to:

- **Marginal offense:** \(1,200-1,012=188\) points.
- **Conversion factor:** \(0.32\times110\times(100/100)=35.2\) marginal points/win.
- **Offensive win shares:** \(188/35.2=5.3409\ldots\), displayed as **5.34**.

I’d put provenance beside the value, with distinct labels: **Illustrative input**, **Method constant**, and **Calculated here**. A source drawer explains the methodology; it should never imply these invented inputs were sourced.

The upstream “How are points produced estimated?” disclosure should explain that this example starts from a derived input. A complete box-score derivation would be a separate, deeper lesson.

**3. Changed-input state: make the consequence visible**

Prompt:

> “Suppose estimated points produced increased by 40, with possessions and context held fixed.”

Use a preset **Add 40 produced points**, followed by an optional numeric control.

| Quantity             | Original | Experiment |     Change |
| -------------------- | -------: | ---------: | ---------: |
| Points produced      |    1,200 |      1,240 |        +40 |
| Baseline points      |    1,012 |      1,012 | Held fixed |
| Marginal offense     |      188 |        228 |        +40 |
| Marginal points/win  |     35.2 |       35.2 | Held fixed |
| Offensive win shares |     5.34 |       6.48 |      +1.14 |

The changed path receives a brief highlight and persistent textual deltas. Unchanged quantities remain visible. Include **Reset example**.

The accompanying interpretation is specific:

> “In this calculation, 40 additional produced points add about 1.14 OWS. This is a sensitivity experiment, not a simulated season.”

Avoid independently editable assists, attempts, makes, and turnovers in the first version. Those inputs have relationships that a collection of sliders would obscure.

**Where defense joins**

After the offensive walkthrough, reveal the broader structure:

```mermaid
flowchart LR
  O[Offensive estimates] --> MO[Marginal offense]
  D[Defensive estimates and team context] --> MD[Marginal defense]
  C[League scoring and pace] --> M[Marginal points per win]
  MO --> OWS[Offensive win shares]
  M --> OWS
  MD --> DWS[Defensive win shares]
  M --> DWS
  OWS --> WS[Win shares]
  DWS --> WS
```

The defensive branch has its own marginal calculation and shares the conversion factor. [Methodology](https://www.basketball-reference.com/about/ws.html)

Initially collapse defense into **“Explore the defensive contribution.”** Don’t invent a defensive total just to complete this offensive example. A subsequent sourced season example can demonstrate the numerical merge.

**A provisional reusable API**

Keep calculation dependencies separate from the author’s teaching sequence:

| Concept        | Proposed responsibility                                          |
| -------------- | ---------------------------------------------------------------- |
| `model`        | Stable quantity IDs, dependencies, pure calculations, units      |
| `scenario`     | Input values, provenance, season/context, precision              |
| `journey`      | Authored steps, explanations, focused quantities, disclosures    |
| `experiment`   | Allowed intervention, held-fixed quantities, comparison baseline |
| `presentation` | Labels, formula rendering, number formatting, responsive layout  |

For example, the model computes the baseline before OWS, while the journey can introduce the final OWS result first. Expanding a panel changes the explanation state; it should not change the calculation.

Keep full precision internally and round only for display. Don’t require authors to maintain formulas and numerical substitutions as unrelated strings.

**D3’s role**

I’d start with React, HTML, and simple SVG for this storyboard. Native controls, disclosure panels, and a stable calculation sequence do most of the work.

D3 becomes useful for a later sensitivity plot: [`d3-scale`](https://d3js.org/d3-scale) maps values to positions, and [`d3-shape`](https://d3js.org/d3-shape) generates line or connector paths. React can still render the elements. A force-directed layout would undermine the stable reading order this explanation needs.

The material choices to discuss next are:

- **Example:** clean illustrative arithmetic first, or a recognizable historical player first?
- **Disclosure:** open explanations inline, or use a persistent explanation panel beside the calculation?
- **Experiment:** one guided intervention at a time, or several named experiments after the walkthrough?

My preference is **illustrative first, inline explanations, and one intervention at a time**. No repository files were changed or dependencies installed.
