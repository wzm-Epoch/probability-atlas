import { lessons } from './course.ts'
import type { Question } from './course.ts'
import { examItems } from './exam-content.ts'
import type { ExamSource } from './exam-content.ts'
import { extraOriginals, fill, makeChoice, topicSets } from './practice-content.ts'
import { grade } from './study.ts'
import type { Progress } from './study.ts'

export const formatLabels = { choice: '单选题', fill: '填空题', written: '解答题' } as const
export const formats = Object.keys(formatLabels) as (keyof typeof formatLabels)[]

export function questionFormat(question: Question): keyof typeof formatLabels {
  if ('parts' in question) return 'written'
  return 'options' in question ? 'choice' : 'fill'
}

export type BankEntry = {
  id: string
  question: Question
  source?: ExamSource
} & (typeof lessons)[number]

export const originalEntries: BankEntry[] = lessons.flatMap((lesson, lessonIndex) => {
  const { topic } = lesson
  const [first, second, calculation, written] = topicSets[topic.id]
  const variant = 'options' in topic.question
    ? fill(calculation[0], calculation[1], calculation[5])
    : makeChoice(calculation, lessonIndex + 2)
  const additional = [makeChoice(first, lessonIndex), makeChoice(second, lessonIndex + 1), variant, written, ...(extraOriginals[topic.id] ?? [])]
  return [
    { ...lesson, id: topic.id, question: topic.question },
    ...additional.map((question, index) => ({ ...lesson, id: topic.id + '-practice-' + (index + 1), question })),
  ]
})

export const pastExamEntries: BankEntry[] = examItems.map(({ topicId, ...item }) => {
  const lesson = lessons.find(({ topic }) => topic.id === topicId)
  if (!lesson) throw new Error('Unknown exam topic: ' + topicId)
  return { ...lesson, ...item }
})

export const questionEntries = [...originalEntries, ...pastExamEntries]
export const questionsById = new Map(questionEntries.map((entry) => [entry.id, entry]))
export const examYears = [...new Set(pastExamEntries.map(({ source }) => source!.year))]

export function isQuestionComplete({ id, question }: BankEntry, progress: Progress) {
  const answer = progress[id]?.answer
  return answer !== undefined && grade(question, answer)
}

export function practiceProgress(entries: readonly BankEntry[], progress: Progress) {
  return {
    completed: entries.filter((entry) => isQuestionComplete(entry, progress)).length,
    total: entries.length,
  }
}

export function questionHref({ id, topic }: BankEntry) {
  return id === topic.id ? '#/lesson/' + id : '#/question/' + id
}

export function examLabel(source: ExamSource) {
  return source.year + ' 年 · 数学一 · 第 ' + source.number + ' 题'
}
