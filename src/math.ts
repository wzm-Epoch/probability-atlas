export function normalDensity(x: number, mean = 0, sd = 1) {
  const standardized = (x - mean) / sd
  return Math.exp(-(standardized ** 2) / 2) / (Math.sqrt(2 * Math.PI) * sd)
}

export function normalCdf(x: number) {
  if (x === 0) return 0.5
  if (!Number.isFinite(x)) return x === Infinity ? 1 : x === -Infinity ? 0 : NaN
  const z = Math.abs(x)
  const t = 1 / (1 + 0.2316419 * z)
  const tail = normalDensity(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x > 0 ? 1 - tail : tail
}

export function upperNormalQuantile(tail: number) {
  let low = -10
  let high = 10
  for (let step = 0; step < 45; step++) {
    const middle = (low + high) / 2
    if (normalCdf(-middle) > tail) low = middle
    else high = middle
  }
  return (low + high) / 2
}

export function bayes(prevalence: number, sensitivity: number, falseRate: number) {
  const truePositive = prevalence * sensitivity
  const falsePositive = (1 - prevalence) * falseRate
  const positive = truePositive + falsePositive
  return { truePositive, falsePositive, positive, posterior: positive ? truePositive / positive : null }
}

export function sampleMeans(n: number, repetitions: number, seed: number) {
  let state = seed >>> 0
  function uniform() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return (state + 0.5) / 4294967296
  }
  // Exponential(1) has mean 1 and variance 1.
  return Array.from({ length: repetitions }, () => {
    let sum = 0
    for (let i = 0; i < n; i++) sum -= Math.log(uniform())
    return (sum - n) / Math.sqrt(n)
  })
}
