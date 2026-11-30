'use client'

import { useId, useRef, useState } from 'react'
import {
  calculateOffense,
  constants,
  methodology,
  scenario,
} from './calculation'

const format = (value: number, digits = 0) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
const original = calculateOffense(scenario)
const buttonClass =
  'rounded-lg border border-line-strong px-4 py-2 text-sm font-medium hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-4'

export function WinSharesExplorer() {
  const id = useId()
  const experimentRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState<string[]>([])
  const [experiment, setExperiment] = useState(false)
  const [adjustment, setAdjustment] = useState(0)
  const pointsProduced = scenario.pointsProduced + adjustment
  const result = calculateOffense({ ...scenario, pointsProduced })
  const changed = adjustment !== 0
  const difference = result.ows - original.ows
  const delta = (value: number, digits = 0) =>
    `${value > 0 ? '+' : ''}${format(value, digits)}`

  // Teaching order is independent of the calculation's dependency order.
  const steps = [
    {
      key: 'produced',
      title: 'Start with estimated points produced',
      value: pointsProduced,
      digits: 0,
      unit: 'points produced',
      changed,
      provenance: changed
        ? 'Illustrative input · changed'
        : 'Illustrative input',
      meaning:
        'An estimate of offensive production, including contributions beyond a player’s own scoring. We begin with this estimate already supplied.',
      formula: 'Points produced = supplied estimate',
      substitution: `${format(pointsProduced)} points`,
      note: 'This is not a raw points-scored total. Rebuilding the estimate from a box score is outside this walkthrough.',
    },
    {
      key: 'baseline',
      title: `Subtract ${format(result.baseline)} baseline points`,
      value: result.marginalOffense,
      digits: 0,
      unit: 'marginal points',
      changed,
      provenance: 'Calculated here',
      meaning:
        'Allow a baseline amount of scoring for the possessions used. The amount above that baseline is marginal offense.',
      formula:
        'Baseline = 0.92 × league points per possession × offensive possessions',
      substitution: `${constants.offensiveBaseline} × ${format(scenario.leaguePointsPerPossession, 2)} × ${format(scenario.possessions)} = ${format(result.baseline)} baseline points`,
      note: `${format(pointsProduced)} − ${format(result.baseline)} = ${format(result.marginalOffense)} marginal points. The 0.92 multiplier is a method constant; it is not the league-average baseline itself.`,
    },
    {
      key: 'conversion',
      title: 'Find the points-to-wins conversion',
      value: result.pointsPerWin,
      digits: 1,
      unit: 'marginal points per win',
      changed: false,
      provenance: 'Calculated here · held fixed in this experiment',
      meaning:
        'League scoring sets the conversion scale. The team-to-league pace ratio adjusts it for the team’s pace.',
      formula:
        'Marginal points per win = 0.32 × league points per game × (team pace ÷ league pace)',
      substitution: `${constants.pointsPerWin} × ${scenario.leaguePointsPerGame} × (${scenario.teamPace} ÷ ${scenario.leaguePace}) = ${format(result.pointsPerWin, 1)} marginal points per win`,
      note: 'Both illustrative pace values are 100 possessions per 48 minutes, so their ratio is 1. The 0.32 multiplier is a method constant.',
    },
    {
      key: 'ows',
      title: `Divide marginal offense by ${format(result.pointsPerWin, 1)}`,
      value: result.ows,
      digits: 2,
      unit: 'offensive win shares',
      changed,
      provenance: 'Calculated here',
      meaning:
        'Divide marginal points by marginal points per win. The point units cancel, leaving an estimated contribution in wins.',
      formula:
        'Offensive win shares = marginal offense ÷ marginal points per win',
      substitution: `${format(result.marginalOffense)} ÷ ${format(result.pointsPerWin, 1)} = ${format(result.ows, 4)}…`,
      note: 'Only the display is rounded. The calculation keeps its full precision, including when comparing changes.',
    },
  ]

  function toggle(key: string) {
    setExpanded((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    )
  }

  function openExperiment() {
    setExperiment(true)
    // The target remains mounted so keyboard focus can move with this action.
    experimentRef.current?.focus()
  }

  return (
    <section
      aria-label="Offensive win shares worked example"
      className="my-8 rounded-xl border border-line bg-surface-raised p-5 sm:p-8"
    >
      <p className="text-sm text-ink-muted">
        Illustrative inputs · not an observed player season
      </p>
      <h2 className="mt-3 font-display text-3xl">
        One calculation, made visible.
      </h2>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            setExpanded(
              expanded.length === steps.length
                ? []
                : steps.map((step) => step.key)
            )
          }
        >
          {expanded.length === steps.length
            ? 'Collapse explanations'
            : 'Explain each step'}
        </button>
        <button type="button" className={buttonClass} onClick={openExperiment}>
          Try a change
        </button>
      </div>

      <ol className="mt-8 space-y-6">
        {steps.map((step, index) => (
          <li
            key={step.key}
            className="border-l-2 border-line-strong pl-5 sm:pl-6"
          >
            <p className="text-sm text-ink-muted">
              Step {index + 1} · {step.title}
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-3xl tabular-nums sm:text-4xl">
                {format(step.value, step.digits)}
              </span>
              <span>{step.unit}</span>
              {step.changed ? (
                <span className="rounded bg-surface-selected px-2 py-1 text-xs font-medium">
                  Changed
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs text-ink-muted">{step.provenance}</p>
            <button
              type="button"
              aria-expanded={expanded.includes(step.key)}
              aria-controls={`${id}-${step.key}`}
              onClick={() => toggle(step.key)}
              className="mt-3 rounded text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {expanded.includes(step.key)
                ? 'Hide explanation'
                : `Explain ${step.unit}`}
            </button>
            <div
              id={`${id}-${step.key}`}
              hidden={!expanded.includes(step.key)}
              className="mt-4 rounded-lg bg-surface-sunken p-4 text-sm leading-relaxed"
            >
              <p>{step.meaning}</p>
              <p className="mt-3 font-medium">{step.formula}</p>
              <p className="mt-2 font-mono wrap-break-word tabular-nums">
                {step.substitution}
              </p>
              <p className="mt-3 text-ink-muted">{step.note}</p>
              <a
                className="mt-3 inline-block underline underline-offset-4"
                href={methodology}
              >
                Method source: Basketball-Reference
              </a>
            </div>
          </li>
        ))}
      </ol>

      <details className="mt-8 border-t border-line pt-5 text-sm">
        <summary className="cursor-pointer font-medium">
          Inputs and provenance
        </summary>
        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['Points produced', `${format(pointsProduced)} points`],
            [
              'Offensive possessions',
              `${format(scenario.possessions)} possessions`,
            ],
            [
              'League scoring rate',
              `${format(scenario.leaguePointsPerPossession, 2)} points/possession`,
            ],
            [
              'League scoring average',
              `${scenario.leaguePointsPerGame} points/game`,
            ],
            ['Team pace', `${scenario.teamPace} possessions/48 minutes`],
            ['League pace', `${scenario.leaguePace} possessions/48 minutes`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-ink-muted">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 leading-relaxed">
          All six inputs are illustrative. The 0.92 and 0.32 constants come from
          the{' '}
          <a href={methodology} className="underline underline-offset-4">
            published methodology
          </a>
          . Calculated outputs are derived here, not imported season statistics.
        </p>
      </details>

      <div
        ref={experimentRef}
        tabIndex={-1}
        aria-label="Controlled sensitivity experiment"
        className="mt-8 rounded-lg border border-line p-4 focus-visible:outline-2 focus-visible:outline-offset-4 sm:p-5"
      >
        {experiment ? (
          <>
            <h3 className="font-display text-2xl">
              What if production changed?
            </h3>
            <p
              id={`${id}-constraint`}
              className="mt-3 text-sm leading-relaxed text-ink-muted"
            >
              Change estimated points produced. Possessions, league scoring, and
              both pace values stay fixed. This explores the formula, not a
              simulated player season.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className={buttonClass}
                onClick={() => setAdjustment(40)}
              >
                Add 40 produced points
              </button>
              <button
                type="button"
                className={buttonClass}
                onClick={() => setAdjustment(0)}
              >
                Reset example
              </button>
            </div>
            <label
              htmlFor={`${id}-input`}
              className="mt-6 block text-sm font-medium"
            >
              Change in points produced: {delta(adjustment)} points
            </label>
            <input
              id={`${id}-input`}
              type="range"
              min={-240}
              max={240}
              step={10}
              value={adjustment}
              onChange={(event) => setAdjustment(Number(event.target.value))}
              aria-describedby={`${id}-constraint`}
              className="my-4 block w-full accent-current"
            />
            <div className="flex justify-between text-xs text-ink-muted">
              <span>−240 points</span>
              <span>+240 points</span>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm tabular-nums">
                <caption className="sr-only">
                  Original calculation compared with the controlled experiment
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="py-3 pr-4">
                      Quantity
                    </th>
                    <th scope="col" className="px-2 py-3">
                      Original
                    </th>
                    <th scope="col" className="px-2 py-3">
                      Now
                    </th>
                    <th scope="col" className="py-3 pl-2">
                      Change
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      'Produced points',
                      format(scenario.pointsProduced),
                      format(pointsProduced),
                      delta(adjustment),
                    ],
                    [
                      'Baseline points',
                      format(original.baseline),
                      format(result.baseline),
                      'Held fixed',
                    ],
                    [
                      'Marginal points',
                      format(original.marginalOffense),
                      format(result.marginalOffense),
                      delta(adjustment),
                    ],
                    [
                      'Points per win',
                      format(original.pointsPerWin, 1),
                      format(result.pointsPerWin, 1),
                      'Held fixed',
                    ],
                    [
                      'Offensive win shares',
                      format(original.ows, 2),
                      format(result.ows, 2),
                      delta(difference, 2),
                    ],
                  ].map(([label, before, after, change]) => (
                    <tr key={label} className="border-b border-line">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        {label}
                      </th>
                      <td className="px-2 py-3">{before}</td>
                      <td className="px-2 py-3 font-medium">{after}</td>
                      <td className="py-3 pl-2">{change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="mt-5 text-sm leading-relaxed"
            >
              {changed
                ? `${delta(adjustment)} produced points changes offensive win shares by ${delta(difference, 2)}, from ${format(original.ows, 2)} to ${format(result.ows, 2)}.`
                : 'Original example restored: 5.34 offensive win shares.'}
              {result.marginalOffense < 0
                ? ' Production is now below the model’s baseline, so the offensive contribution is negative.'
                : ''}
            </p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-ink-muted">
            Ready to experiment? Choose “Try a change” above to adjust
            production while keeping the context fixed.
          </p>
        )}
      </div>
    </section>
  )
}
