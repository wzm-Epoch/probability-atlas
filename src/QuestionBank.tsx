import { useState } from 'react'
import { chapters } from './course.ts'
import { examLabel, examYears, formatLabels, formats, originalEntries, pastExamEntries, questionFormat, questionHref } from './practice-bank.ts'
import { grade } from './study.ts'
import type { Progress } from './study.ts'

const perPage = 12

export function QuestionBank({ exams, progress, initialChapter = '', initialTopic = '', initialYear = '' }: {
  exams: boolean; progress: Progress; initialChapter?: string; initialTopic?: string; initialYear?: string
}) {
  const [chapterId, setChapterId] = useState(initialChapter)
  const [topicId, setTopicId] = useState(initialTopic)
  const [format, setFormat] = useState('')
  const [year, setYear] = useState(initialYear)
  const [page, setPage] = useState(0)
  const selectedChapter = chapters.find(({ id }) => id === chapterId)
  const entries = exams ? pastExamEntries : originalEntries
  const matches = entries.filter(({ chapter, topic, question, source }) =>
    (!chapterId || chapter.id === chapterId) &&
    (!topicId || topic.id === topicId) &&
    (!format || (source?.originalFormat ?? questionFormat(question)) === format) &&
    (!year || String(source?.year) === year))
  const done = matches.filter(({ id, question }) => {
    const answer = progress[id]?.answer
    return answer !== undefined && grade(question, answer)
  }).length
  const pageCount = Math.ceil(matches.length / perPage)

  return <>
    <div className="panel filter-panel bank-filters">
      {exams && <label>年份<select value={year} onChange={(event) => { setYear(event.target.value); setPage(0) }}><option value="">全部年份</option>{examYears.map((year) => <option key={year} value={year}>{year} 年</option>)}</select></label>}
      <label>章节<select value={chapterId} onChange={(event) => { setChapterId(event.target.value); setTopicId(''); setPage(0) }}><option value="">全部章节</option>{chapters.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></label>
      {selectedChapter && <label>考点<select value={topicId} onChange={(event) => { setTopicId(event.target.value); setPage(0) }}><option value="">全部考点</option>{selectedChapter.topics.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></label>}
      <label>{exams ? '原卷题型' : '题型'}<select value={format} onChange={(event) => { setFormat(event.target.value); setPage(0) }}><option value="">全部题型</option>{formats.map((key) => <option key={key} value={key}>{formatLabels[key]}</option>)}</select></label>
    </div>
    <p className="search-count" role="status">共 {matches.length} 道 · 已完成 {done} 道</p>
    {!matches.length && <p className="panel empty">没有匹配的题目。可调整年份、章节或题型。</p>}
    {matches.length > 0 && <ol className="panel bank-list">{matches.slice(page * perPage, (page + 1) * perPage).map((entry) => {
      const { id, topic, number, question, source } = entry
      const attempt = progress[id]
      const practiceFormat = questionFormat(question)
      return <li key={id}><a href={questionHref(entry)}>
        <div><p className="eyebrow">{source ? examLabel(source) : number + ' · ' + topic.title}</p><p className="bank-prompt">{question.prompt}</p></div>
        <div className="bank-meta"><span className="pill">{formatLabels[source?.originalFormat ?? practiceFormat]}</span>
          {source && source.originalFormat !== practiceFormat && <small>站内{formatLabels[practiceFormat]}</small>}
          {attempt && <small>{grade(question, attempt.answer) ? '已完成' : '待复习'}</small>}<span aria-hidden="true">→</span></div>
      </a></li>
    })}</ol>}
    {pageCount > 1 && <nav className="bank-pagination" aria-label="题库分页">
      <button type="button" className="button outline" disabled={page === 0} onClick={() => setPage(page - 1)}>上一页</button>
      <span aria-live="polite">第 {page + 1} / {pageCount} 页</span>
      <button type="button" className="button outline" disabled={page + 1 === pageCount} onClick={() => setPage(page + 1)}>下一页</button>
    </nav>}
  </>
}
