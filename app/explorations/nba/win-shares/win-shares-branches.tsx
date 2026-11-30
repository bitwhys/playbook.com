export function WinSharesBranches() {
  return (
    <>
      <div className="my-6 rounded-xl border border-line p-5 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="font-medium">Offensive branch</p>
            <p className="mt-2 text-sm leading-relaxed">
              Marginal offense ÷ marginal points per win
            </p>
            <p className="mt-3 font-medium">↓ Offensive win shares</p>
          </div>
          <div>
            <p className="font-medium">Defensive branch</p>
            <p className="mt-2 text-sm leading-relaxed">
              Marginal defense ÷ marginal points per win
            </p>
            <p className="mt-3 font-medium">↓ Defensive win shares</p>
          </div>
        </div>
        <p className="mt-6 border-t border-line pt-5 text-lg font-medium">
          Offensive win shares + defensive win shares = win shares
        </p>
      </div>

      <details className="my-6 rounded-lg border border-line p-5">
        <summary className="cursor-pointer font-medium">
          Explore the defensive contribution
        </summary>
        <p className="mt-4 leading-relaxed">
          The modern method uses player minutes, team defensive possessions,
          league scoring, and individual defensive rating to estimate marginal
          defense. It is a separate calculation, not the leftover part of the
          offensive result. This illustrative example supplies no defensive
          inputs, so it has no numerical total win shares.
        </p>
      </details>
    </>
  )
}
