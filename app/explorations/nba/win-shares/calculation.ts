/** Illustrative inputs, not an observed player season. */
export const scenario = {
  pointsProduced: 1200,
  possessions: 1000,
  leaguePointsPerPossession: 1.1,
  leaguePointsPerGame: 110,
  teamPace: 100,
  leaguePace: 100,
} as const

// Basketball-Reference's modern NBA method (1977–78 onward).
export const methodology = 'https://www.basketball-reference.com/about/ws.html'
export const constants = {
  offensiveBaseline: 0.92,
  pointsPerWin: 0.32,
} as const

export function calculateOffense(input: {
  pointsProduced: number
  possessions: number
  leaguePointsPerPossession: number
  leaguePointsPerGame: number
  teamPace: number
  leaguePace: number
}) {
  if (
    Object.values(input).some(
      (value) => !Number.isFinite(value) || value < 0
    ) ||
    input.leaguePace === 0 ||
    input.teamPace === 0 ||
    input.leaguePointsPerGame === 0
  ) {
    throw new RangeError(
      'Use finite nonnegative inputs and positive pace and league points per game.'
    )
  }
  const baseline =
    constants.offensiveBaseline *
    input.leaguePointsPerPossession *
    input.possessions
  const marginalOffense = input.pointsProduced - baseline
  const pointsPerWin =
    constants.pointsPerWin *
    input.leaguePointsPerGame *
    (input.teamPace / input.leaguePace)
  return {
    baseline,
    marginalOffense,
    pointsPerWin,
    ows: marginalOffense / pointsPerWin,
  }
}
