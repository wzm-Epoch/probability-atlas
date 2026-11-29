import { useState } from 'react'
import type { FormEvent } from 'react'
import { examLabel, formatLabels, questionFormat } from './practice-bank.ts'
import type { BankEntry } from './practice-bank.ts'
import { formatDue, grade, parseAnswer, recordAnswer } from './study.ts'
import type { RecordEntry } from './study.ts'

export function Practice({ entry, record, now, save, title }: {
  entry: BankEntry; record?: RecordEntry; now: number; save: (id: string, entry: RecordEntry) => void; title: string
}) {
  const { id, question, source } = entry
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [invalid, setInvalid] = useState(false)
  const format = questionFormat(question)
  const options = 'options' in question ? question.options : undefined
  const savedCorrect = record && grade(question, record.answer)

  function editing(value: string) {
    setAnswer(value)
    setInvalid(false)
    setResult(null)
  }

  function submitAnswer(value: string) {
    save(id, recordAnswer(question, value, Date.now(), record))
    setResult(grade(question, value))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!answer || (!options && parseAnswer(answer) === undefined)) {
      setInvalid(true)
      return
    }
    submitAnswer(answer)
  }

  return <section className="panel practice">
    <div className="panel-title"><h2>{title}</h2><span className="pill">{formatLabels[format]}</span></div>
    {source && <p className="exam-origin"><a className="text-link" href={source.url} target="_blank" rel="noreferrer">{examLabel(source)} · 试卷来源 ↗</a>
      {format !== source.originalFormat && <span>原卷{formatLabels[source.originalFormat]}，站内改为{formatLabels[format]}</span>}</p>}
    {'parts' in question ? <>
      <p className="worked-prompt">{question.prompt}</p>
      <ol className="worked-steps">{question.parts.map((part) => <li key={part}>{part}</li>)}</ol>
      <label className="answer-label written-draft">演算草稿<textarea rows={4} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="可在纸上或这里演算。草稿仅在当前页面保留。" /></label>
      <details className="solution">
        <summary>查看分步解析并自评</summary>
        <ol className="worked-steps">{question.solution.map((step) => <li key={step}>{step}</li>)}</ol>
        <div className="actions"><button type="button" className="button primary" onClick={() => submitAnswer('mastered')}>已掌握</button>
          <button type="button" className="button outline" onClick={() => submitAnswer('review')}>需要复习</button></div>
      </details>
    </> : <form onSubmit={submit}>
      <fieldset><legend>{question.prompt}</legend>
        {options ? <div className="choices">{options.map((option, index) => <label className="choice" key={option}><input type="radio" name={id} checked={answer === String(index)} onChange={() => editing(String(index))} /><span>{String.fromCharCode(65 + index)}. {option}</span></label>)}</div>
          : <label className="answer-label">答案<input type="text" value={answer} onChange={(event) => editing(event.target.value)} placeholder="例如 0.5 或 1/2" autoComplete="off" /></label>}
      </fieldset>
      <button className="button primary" type="submit">提交答案</button>
    </form>}
    {record && <p className="attempt">{savedCorrect ? record.due == null ? '已完成' : record.due <= now ? '可以复习' : '下次复习 ' + formatDue(record.due) : '已加入错题复习'}</p>}
    {invalid && <p className="result wrong" role="alert">{options ? '请先选择一个答案。' : '请输入有效的整数、小数或分数。'}</p>}
    {result !== null && <div role="status" className={'result ' + (result ? 'correct' : 'wrong')}><strong>{format === 'written'
      ? result ? '已记录为掌握' : '已加入复习队列'
      : result ? '回答正确' : '回答有误，已加入复习队列'}</strong>{typeof question.solution === 'string' && <p>{question.solution}</p>}</div>}
    {result === null && typeof question.solution === 'string' && <details className="solution"><summary>查看答案与解析</summary><p>{question.solution}</p></details>}
  </section>
}
