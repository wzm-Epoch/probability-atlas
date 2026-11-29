import type { Question } from './course.ts'

const day = 86_400_000
export const intervals = [1, 3, 7, 21] as const
export const reasons = ['条件遗漏', '概念混淆', '公式选择', '计算失误', '审题偏差'] as const
const dueFormatter = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
export const formatDue = (due: number) => dueFormatter.format(new Date(due))

export type RecordEntry = { answer: string; stage: number; due: number | null; reason?: typeof reasons[number] }
export type Progress = Record<string, RecordEntry | undefined>

const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i

export function parseAnswer(raw: string) {
  const parts = raw.normalize('NFKC').replaceAll('−', '-').replaceAll('⁄', '/').trim().split('/').map((part) => part.trim())
  if (parts.length > 2 || parts.some((part) => !numberPattern.test(part))) return undefined
  const [numerator, denominator = 1] = parts.map(Number)
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return undefined
  const value = numerator / denominator
  return Number.isFinite(value) ? value : undefined
}

export function grade(question: Question, answer: string) {
  if ('parts' in question) return answer === 'mastered'
  if ('options' in question) return answer === String(question.correct)
  const submitted = parseAnswer(answer)
  const expected = parseAnswer(question.answer)
  return submitted !== undefined && expected !== undefined && Math.abs(submitted - expected) <= 1e-9 * Math.max(1, Math.abs(expected))
}

export function recordAnswer(question: Question, answer: string, now: number, previous?: RecordEntry): RecordEntry {
  const reason = previous?.reason
  if (!grade(question, answer)) return { answer, stage: -1, due: now, reason }
  if (previous?.due == null) return { answer, stage: intervals.length, due: null, reason }
  if (previous.due > now) return { ...previous, answer }
  const stage = previous.stage + 1
  const delay = intervals[stage]
  return { answer, stage, due: delay === undefined ? null : now + delay * day, reason }
}

export const storageKey = (id: string) => 'probability-atlas:lesson:v1:' + id

export function readProgress(storage: Pick<Storage, 'getItem'>, ids: string[]): Progress {
  const progress: Progress = {}
  for (const id of ids) {
    try {
      const value = JSON.parse(storage.getItem(storageKey(id)) ?? 'null')
      if (value && typeof value.answer === 'string' && Number.isInteger(value.stage) && value.stage >= -1 &&
          value.stage <= intervals.length && (value.due === null || Number.isFinite(value.due))) {
        progress[id] = { answer: value.answer, stage: value.stage, due: value.due, reason: reasons.find((reason) => reason === value.reason) }
      }
    } catch { /* Recover other lessons when a stored record is unreadable. */ }
  }
  return progress
}
