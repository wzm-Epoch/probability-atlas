import assert from 'node:assert/strict'
import test from 'node:test'
import katex from 'katex'
import { chapters, lessons } from '../src/course.ts'
import { formulaEntries, normalizeSearch } from '../src/formula-library.ts'
import { bayes, normalCdf, normalDensity, sampleMeans, upperNormalQuantile } from '../src/math.ts'
import { examYears, originalEntries, pastExamEntries, practiceProgress, questionEntries, questionFormat } from '../src/practice-bank.ts'
import { grade, intervals, parseAnswer, readProgress, recordAnswer, storageKey } from '../src/study.ts'

test('course IDs are unique and all lessons have renderable formulas and gradeable exercises', () => {
  assert.equal(chapters.length, 8)
  assert.equal(lessons.length, 32)
  assert.equal(new Set(lessons.map(({ topic }) => topic.id)).size, lessons.length)
  for (const { topic } of lessons) {
    assert.match(katex.renderToString(topic.formula, { strict: 'ignore' }), /<math/)
    assert.ok(topic.steps.length >= 2)
    const question = topic.question
    if ('options' in question) {
      assert.ok(question.options[question.correct])
      assert.equal(question.options.filter((_, index) => grade(question, String(index))).length, 1)
    } else {
      assert.ok(grade(question, question.answer))
      assert.equal(grade(question, ''), false)
    }
  }
})

test('numeric answers accept equivalent fractions and reject undefined values and expressions', () => {
  assert.equal(parseAnswer(' ３ ／ ８ '), 0.375)
  assert.equal(parseAnswer('−０.５'), -0.5)
  for (const input of ['', '1/0', '0/0', '1+1', '1/2/3', 'NaN', '1e309', '3 8']) {
    assert.equal(parseAnswer(input), undefined, input)
  }
  const question = lessons.find(({ topic }) => topic.id === 'independent-trials')!.topic.question
  assert.equal(grade(question, '0.375'), true)
  assert.equal(grade(question, '0.37'), false)
})

test('the original bank preserves lesson IDs and matches the reference type totals', () => {
  const grouped = Object.groupBy(originalEntries, ({ question }) => questionFormat(question))
  assert.deepEqual(
    { choice: grouped.choice?.length, fill: grouped.fill?.length, written: grouped.written?.length },
    { choice: 96, fill: 41, written: 37 },
  )
  for (const { topic } of lessons) {
    const questions = originalEntries.filter((item) => item.topic.id === topic.id)
    assert.equal(questions[0].id, topic.id)
    assert.equal(questions[0].question, topic.question)
    assert.ok(questions.length >= 5 && questions.length <= 6)
  }
})

test('every exam year has the five expected probability and statistics question numbers', () => {
  assert.deepEqual(examYears, Array.from({ length: 20 }, (_, index) => 2026 - index))
  for (const year of examYears) {
    const items = pastExamEntries.filter(({ source }) => source?.year === year)
    const expected = year === 2007 ? [9, 10, 16, 23, 24] : year <= 2020 ? [7, 8, 14, 22, 23] : [8, 9, 10, 16, 22]
    assert.deepEqual(items.map(({ source }) => source?.number), expected)
    assert.ok(items.every(({ source }) => source?.url.startsWith('https://')))
  }
})

test('route completion counts correct answers and mastered written work within the selected entries', () => {
  const questions = originalEntries.filter(({ topic }) => topic.id === 'event-rules')
  const written = questions.find(({ question }) => 'parts' in question)!
  const otherChapter = pastExamEntries.find(({ id }) => id === 'exam-2026-16')!
  const now = Date.UTC(2026, 10, 29)
  const progress = {
    [questions[0].id]: recordAnswer(questions[0].question, '3/10', now),
    [questions[1].id]: recordAnswer(questions[1].question, '', now),
    [written.id]: recordAnswer(written.question, 'mastered', now),
    [otherChapter.id]: recordAnswer(otherChapter.question, '4', now),
  }
  assert.deepEqual(practiceProgress(questions, progress), { completed: 2, total: 6 })
  assert.deepEqual(practiceProgress(questionEntries, progress), { completed: 3, total: 274 })
})

test('all questions have unique IDs, distinct options or valid numeric answers, and self-assessed written answers', () => {
  assert.equal(new Set(questionEntries.map(({ id }) => id)).size, questionEntries.length)
  for (const { id, question } of questionEntries) {
    if ('parts' in question) {
      assert.equal(question.parts.length, question.solution.length, id)
      assert.ok(grade(question, 'mastered'), id)
      assert.equal(grade(question, 'review'), false, id)
    } else if ('options' in question) {
      assert.equal(new Set(question.options).size, question.options.length, id)
      assert.ok(question.options[question.correct], id)
      assert.equal(question.options.filter((_, index) => grade(question, String(index))).length, 1, id)
    } else {
      assert.ok(grade(question, question.answer), id)
    }
  }
  const question = pastExamEntries.find(({ source }) => source?.year === 2026 && source.number === 22)!.question
  const now = Date.UTC(2026, 10, 29)
  const needsReview = recordAnswer(question, 'review', now)
  assert.equal(needsReview.due, now)
  assert.equal(recordAnswer(question, 'mastered', now, needsReview).due, now + 86_400_000)
})

test('the 66 formula entries render and map back to existing lessons', () => {
  assert.equal(formulaEntries.length, 66)
  assert.equal(new Set(formulaEntries.map(({ id }) => id)).size, 66)
  for (const { formula, rule, topic } of formulaEntries) {
    assert.ok(katex.renderToString(formula, { strict: 'ignore' }))
    assert.ok(rule.length > 0)
    assert.ok(lessons.some((lesson) => lesson.topic.id === topic.id))
  }
  assert.equal(normalizeSearch(' Ｆ 分布 '), 'f分布')
  assert.equal(normalizeSearch('\\operatorname{MSE}'), 'operatornamemse')
})

test('wrong answers reset the schedule and early practice preserves the next due time', () => {
  const question = lessons[0].topic.question
  const start = Date.UTC(2026, 10, 29)
  let entry = recordAnswer(question, '0.2', start)
  assert.equal(entry.due, start)
  for (const interval of intervals) {
    const due = entry.due!
    entry = recordAnswer(question, '3/10', due, entry)
    assert.equal(entry.due, due + interval * 86_400_000)
    assert.equal(recordAnswer(question, '0.3', due + 1, entry).due, entry.due)
  }
  entry = recordAnswer(question, '0.3', entry.due!, entry)
  assert.equal(entry.due, null)
  assert.equal(recordAnswer(question, '0.1', start, entry).stage, -1)
})

test('storage loads valid records independently of malformed or inaccessible ones', () => {
  const stored = new Map([
    [storageKey('first'), '{"answer":"0.3","stage":0,"due":100,"reason":"计算失误"}'],
    [storageKey('second'), 'invalid'],
  ])
  const progress = readProgress({ getItem: (key) => stored.get(key) ?? null }, ['first', 'second'])
  assert.equal(progress.first?.reason, '计算失误')
  assert.equal(progress.second, undefined)
  assert.deepEqual(readProgress({ getItem: () => { throw Error('blocked') } }, ['first']), {})
})

test('Bayesian update handles impossible evidence', () => {
  assert.ok(Math.abs(bayes(0.01, 0.95, 0.05).posterior! - 0.0095 / 0.059) < 1e-12)
  assert.equal(bayes(0.25, 1, 0).posterior, 1)
  assert.equal(bayes(0, 1, 0).posterior, null)
})

test('normal density, probabilities and critical values match standard reference values', () => {
  assert.ok(Math.abs(normalDensity(0) - 0.39894228) < 1e-8)
  assert.ok(Math.abs(normalCdf(1) - normalCdf(-1) - 0.682689492) < 2e-7)
  assert.ok(Math.abs(upperNormalQuantile(0.05) - 1.644853627) < 1e-6)
  assert.equal(normalCdf(Infinity), 1)
  assert.equal(normalCdf(-Infinity), 0)
})

test('CLT sampling is reproducible and standardized means retain the intended moments', () => {
  const samples = sampleMeans(40, 4000, 24345)
  assert.deepEqual(samples, sampleMeans(40, 4000, 24345))
  const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length
  const variance = samples.reduce((sum, value) => sum + (value - mean) ** 2, 0) / samples.length
  assert.ok(Math.abs(mean) < 0.08)
  assert.ok(Math.abs(variance - 1) < 0.1)
})
