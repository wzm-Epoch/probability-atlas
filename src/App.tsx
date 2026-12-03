import { lazy, Suspense, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { chapters, lessons } from './course.ts'
import type { Chapter } from './course.ts'
import { formulaEntries, kinds, normalizeSearch } from './formula-library.ts'
import { Practice } from './Practice.tsx'
import { QuestionBank } from './QuestionBank.tsx'
import { examLabel, examYears, isQuestionComplete, originalEntries, pastExamEntries, practiceProgress, questionEntries, questionHref, questionsById } from './practice-bank.ts'
import { HeroPlot, Lab, labInfo } from './Labs.tsx'
import { PathViews } from './LearningPath.tsx'
import { formatDue, readProgress, reasons, storageKey } from './study.ts'
import type { Progress, RecordEntry } from './study.ts'

type Lesson = typeof lessons[number]
const ids = questionEntries.map(({ id }) => id)
const LazyFormula = lazy(() => import('./Formula.tsx'))
const chapterHref = (id: string) => '#/chapter/' + id
const lessonHref = (id: string) => '#/lesson/' + id
const labHref = (id: string) => '#/lab/' + id
const chapterNumber = (chapter: Chapter) => String(chapters.indexOf(chapter) + 1).padStart(2, '0')
const getDue = (progress: Progress, now: number) => questionEntries.filter(({ id }) => {
  const due = progress[id]?.due
  return due != null && due <= now
})

const topicIcons: Record<string, ReactNode> = {
  events: <><circle cx="9" cy="12" r="6" /><circle cx="15" cy="12" r="6" /></>,
  normal: <path d="M3 18c5 0 5-12 9-12s4 12 9 12" />,
  joint: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M4 12h16M12 4v16" /></>,
  moments: <><path d="M5 19h14M6 16v-3M12 16V6M18 16v-6" /></>,
  limits: <path d="M4 12h15m-6-6 6 6-6 6" />,
  sampling: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h8M8 15h5" /></>,
  estimation: <><path d="M4 9v6m16-6v6M4 12h16" /><circle cx="12" cy="12" r="2" /></>,
  testing: <path d="M4 18h16m-5 0V5M4 17c4-1 4-10 8-10s4 9 8 10" />,
}

function Icon({ name }: { name: string }) {
  return <span className="topic-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">{topicIcons[name]}</svg>
  </span>
}

function Formula({ tex, display }: { tex: string; display: boolean }) {
  return <Suspense fallback={<p className="formula-block" role="status">正在载入公式…</p>}><LazyFormula tex={tex} display={display} /></Suspense>
}

function Header({ hash }: { hash: string }) {
  return <>
    <a className="skip" href="#main" onClick={(event) => {
      const main = document.getElementById('main')
      if (!main) return
      event.preventDefault()
      main.focus()
      main.scrollIntoView()
    }}>跳转到正文</a>
    <header className="site-header"><div className="container header-inner">
      <a className="brand" href="#/" aria-label="概率图谱首页"><span className="brand-symbol">Σ</span><span>概率图谱<small>Probability Atlas</small></span></a>
      <nav aria-label="主导航">
        <a aria-current={hash === '#course' || hash.startsWith('#/chapter/') || hash.startsWith('#/lesson/') ? 'page' : undefined} href="#course">课程地图</a>
        <a aria-current={hash === '#experiments' || hash.startsWith('#/lab/') ? 'page' : undefined} href="#experiments">交互实验</a>
        <a aria-current={hash.startsWith('#/practice') ? 'page' : undefined} href="#/practice">原创题库</a>
        <a aria-current={hash.startsWith('#/exams') ? 'page' : undefined} href="#/exams">历年真题</a>
        <a aria-current={hash.startsWith('#/reference') ? 'page' : undefined} href="#/reference">公式查询</a>
      </nav>
      <a className="header-review" aria-current={hash === '#/review' ? 'page' : undefined} href="#/review">错题复习 <span aria-hidden="true">↗</span></a>
    </div></header>
  </>
}

function Home({ progress, now }: { progress: Progress; now: number }) {
  const { completed } = practiceProgress(questionEntries, progress)
  const due = getDue(progress, now).length
  const next = lessons.find(({ topic }) => !isQuestionComplete(questionsById.get(topic.id)!, progress))
  const chapterStops = chapters.map((chapter) => ({
    id: chapter.id, href: chapterHref(chapter.id), title: chapter.title, label: '第 ' + chapterNumber(chapter) + ' 章',
    ...practiceProgress(originalEntries.filter((entry) => entry.chapter.id === chapter.id), progress),
  }))
  return <main id="main" className="container home" tabIndex={-1}>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-text">
        <div><h1 id="home-title">概率论与<br />数理统计</h1><p className="hero-description">考研数学一专题</p></div>
        <div className="actions"><a className="button primary" href={next ? lessonHref(next.topic.id) : '#course'}>{completed && next ? '继续学习' : completed ? '重温课程' : '开始学习'} <span aria-hidden="true">→</span></a>
          <a className="button plain" href="#course">浏览课程地图 <span aria-hidden="true">↓</span></a></div>
      </div>
      <HeroPlot />
    </section>

    <dl className="overview">
      <div><dd>{chapters.length}</dd><dt>课程章节</dt></div>
      <div><dd><a href="#/practice">{originalEntries.length}</a></dd><dt>原创练习</dt></div>
      <div><dd><a href="#/exams">{pastExamEntries.length}</a></dd><dt>历年真题</dt></div>
      <div className="overview-progress"><dd>{completed}<small> / {questionEntries.length}</small></dd><dt>已完成题目</dt><progress max={questionEntries.length} value={completed} aria-label="题目完成进度" /></div>
    </dl>

    <section id="course" className="home-section" aria-labelledby="course-heading">
      <div className="section-heading"><div><h2 id="course-heading">课程地图</h2><p>八章串起概率基础、随机变量和统计推断</p></div><a className="text-link" href="#/reference">跨章查公式 <span aria-hidden="true">↗</span></a></div>
      <PathViews label="课程地图" layout="course" stops={chapterStops} nextId={next?.chapter.id}>
        <ol className="chapter-grid">
          {chapters.map((chapter, index) => {
            const stop = chapterStops[index]
            return <li key={chapter.id}><a className="chapter-card" href={stop.href}>
              <div className="card-head"><Icon name={chapter.icon} /><span>{stop.label}</span></div>
              <div><h3>{chapter.title}</h3><p>{chapter.description}</p></div>
              <div className="card-foot"><span>{chapter.topics.length} 小节 · {stop.completed}/{stop.total} 道</span><span aria-hidden="true">↗</span></div>
            </a></li>
          })}
        </ol>
      </PathViews>
    </section>

    <section className="home-section study-bank" aria-label="练习与查询">
      <a className="lab-card" href="#/practice"><Icon name="sampling" /><div><h3>原创题库</h3><p>单选、填空和多问解答，按考点组练习。</p></div><span aria-hidden="true">↗</span></a>
      <a className="lab-card" href="#/exams"><Icon name="testing" /><div><h3>2007–2026 年数学一真题</h3><p>按年份、章节和题型筛选，逐题查看解析。</p></div><span aria-hidden="true">↗</span></a>
      <a className="lab-card" href="#/reference"><Icon name="estimation" /><div><h3>公式查询</h3><p>{formulaEntries.length} 条公式、判定和解题方法。</p></div><span aria-hidden="true">↗</span></a>
    </section>

    <section id="experiments" className="home-section" aria-labelledby="experiments-heading">
      <div className="section-heading"><div><h2 id="experiments-heading">交互实验</h2><p>改变参数，看概率、密度与拒绝域怎样变化</p></div></div>
      <div className="lab-grid">{labInfo.map((lab) => <a className="lab-card" key={lab.id} href={labHref(lab.id)}>
        <Icon name={lab.icon} /><div><h3>{lab.title}</h3><p>{lab.description}</p></div><span aria-hidden="true">↗</span>
      </a>)}</div>
    </section>

    <section className="home-section study-banner" aria-labelledby="review-heading">
      <div><h2 id="review-heading">错题与复习</h2><p>{due ? '有 ' + due + ' 道题可以复习' : '错题会自动加入复习队列，订正后按间隔再次出现。'}</p></div>
      <a className="button outline" href="#/review">打开复习队列 <span aria-hidden="true">→</span></a>
    </section>
  </main>
}

function Page({ title, detail, path, children }: { title: string; detail?: string; path?: { href: string; label: string }[]; children: ReactNode }) {
  return <main id="main" className="container page" tabIndex={-1}>
    <nav className="breadcrumbs" aria-label="当前位置"><a href="#/">首页</a>{path?.map(({ href, label }) => <span key={href}><b aria-hidden="true">/</b><a href={href}>{label}</a></span>)}<span><b aria-hidden="true">/</b><span aria-current="page">{title}</span></span></nav>
    <header className="page-heading"><h1>{title}</h1>{detail && <p>{detail}</p>}</header>
    {children}
  </main>
}

function ChapterPage({ chapter, progress }: { chapter: Chapter; progress: Progress }) {
  const first = chapter.topics[0]
  const lab = labInfo.find(({ chapterId }) => chapter.id === chapterId)
  const chapterQuestions = originalEntries.filter((entry) => entry.chapter.id === chapter.id)
  const lessonStops = lessons.filter((item) => item.chapter.id === chapter.id).map(({ topic, number }) => ({
    id: topic.id, href: lessonHref(topic.id), title: topic.title, label: number,
    ...practiceProgress(chapterQuestions.filter((entry) => entry.topic.id === topic.id), progress),
  }))
  const nextId = lessonStops.find(({ id }) => !isQuestionComplete(questionsById.get(id)!, progress))?.id
  const challenge = {
    id: chapter.id + '-challenge', href: '#/practice/' + chapter.id, title: '章末挑战', label: '全章原创题', challenge: true,
    ...practiceProgress(chapterQuestions, progress),
  }
  return <Page title={chapter.title} detail={chapter.description} path={[{ href: '#course', label: '课程地图' }]}>
    <div className="reading-grid">
      <PathViews key={chapter.id} label="本章学习路线" layout="chapter" stops={[...lessonStops, challenge]} nextId={nextId}>
        <section className="panel"><h2>本章小节</h2>
          <ol className="lesson-list">{lessonStops.map((stop) =>
            <li key={stop.id}><a href={stop.href}><span className="lesson-number">{stop.label}</span><strong>{stop.title}</strong>
              <small>{stop.completed}/{stop.total} 道</small><span aria-hidden="true">→</span></a></li>
          )}</ol>
          <a className="button outline lab-back" href={challenge.href}>章末挑战 →</a>
        </section>
      </PathViews>
      <aside className="panel chapter-aside path-map-aside"><Icon name={chapter.icon} /><h2>本章入口</h2><a className="button primary" href={lessonHref(first.id)}>从第一节开始 →</a>
        <a className="button outline" href={'#/reference/' + chapter.id}>本章公式 →</a>
        {lab && <a className="button outline" href={labHref(lab.id)}>{lab.title}实验 →</a>}
      </aside>
    </div>
  </Page>
}

function LessonPage({ lesson, progress, now, save }: { lesson: Lesson; progress: Progress; now: number; save: (id: string, entry: RecordEntry) => void }) {
  const { chapter, topic, number } = lesson
  const index = lessons.indexOf(lesson)
  const previous = lessons[index - 1]
  const next = lessons[index + 1]
  const lab = labInfo.find(({ chapterId }) => chapterId === chapter.id)
  return <Page title={topic.title} detail={'第 ' + number + ' 节 · ' + chapter.label} path={[{ href: '#course', label: '课程地图' }, { href: chapterHref(chapter.id), label: chapter.title }]}>
    <div className="reading-grid">
      <div className="lesson-body">
        <section className="panel"><h2>概念与公式</h2><p>{topic.rule}</p><Formula tex={topic.formula} display /></section>
        <section className="panel"><h2>例题与推导</h2><p className="worked-prompt">{topic.example}</p><ol className="worked-steps">{topic.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
        <Practice entry={questionsById.get(topic.id)!} record={progress[topic.id]} now={now} save={save} title="小节自测" />
        <a className="button outline more-practice" href={'#/practice/' + chapter.id + '/' + topic.id}>本节全部 {originalEntries.filter((entry) => entry.topic.id === topic.id).length} 道练习 →</a>
        <div className="lesson-pager">
          {previous && <a className="button outline" href={lessonHref(previous.topic.id)}>← 上一节</a>}
          {next && <a className="button outline" href={lessonHref(next.topic.id)}>下一节 →</a>}
        </div>
      </div>
      <aside className="panel on-page"><h2>本章小节</h2>
        <ol>{chapter.topics.map((current) => <li key={current.id}><a aria-current={current.id === topic.id ? 'page' : undefined} href={lessonHref(current.id)}>{current.title}</a></li>)}</ol>
        {lab && <a className="text-link" href={labHref(lab.id)}>{lab.title}实验 ↗</a>}
      </aside>
    </div>
  </Page>
}

function ReferencePage({ initialChapter }: { initialChapter: string }) {
  const [query, setQuery] = useState('')
  const [chapterId, setChapterId] = useState(initialChapter)
  const [kind, setKind] = useState('')
  const tokens = query.normalize('NFKC').trim().split(/\s+/).map(normalizeSearch).filter(Boolean)
  const matches = formulaEntries.filter((entry) => {
    if ((chapterId && entry.chapter.id !== chapterId) || (kind && entry.kind !== kind)) return false
    const content = normalizeSearch([entry.chapter.title, entry.topic.title, entry.title, entry.rule, entry.formula, entry.keywords].join(' '))
    return tokens.every((term) => content.includes(term))
  })
  return <Page title="公式查询" detail="按关键词、章节或条目类型检索，查看公式适用条件并跳转对应讲解。">
    <div className="panel filter-panel formula-filters"><label>关键词<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="例如 贝叶斯、极大似然、F 分布" /></label>
      <label>章节<select value={chapterId} onChange={(event) => setChapterId(event.target.value)}><option value="">全部章节</option>{chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}</select></label>
      <label>类型<select value={kind} onChange={(event) => setKind(event.target.value)}><option value="">全部类型</option>{kinds.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    <p className="search-count" role="status">{matches.length} 条结果</p>
    <div className="reference-grid">{matches.map(({ id, chapter, topic, number, title, kind, formula, rule }) => <article className="panel reference-card" key={id}>
      <div className="panel-title"><p className="eyebrow">{number} · {chapter.title}</p><span className="pill">{kind}</span></div><h2>{title}</h2><Formula tex={formula} display /><p>{rule}</p><a className="text-link" href={lessonHref(topic.id)}>查看讲解 →</a>
    </article>)}</div>
    {!matches.length && <p className="panel empty">没有匹配的公式。可以缩短关键词或调整筛选条件。</p>}
  </Page>
}

function ReviewPage({ progress, now, save }: { progress: Progress; now: number; save: (id: string, entry: RecordEntry) => void }) {
  const [onlyDue, setOnlyDue] = useState(true)
  const dueCount = getDue(progress, now).length
  const reviewed = questionEntries.filter(({ id }) => {
    const entry = progress[id]
    return entry && entry.due !== null && (!onlyDue || entry.due <= now)
  }).sort((a, b) => (progress[a.id]?.due ?? 0) - (progress[b.id]?.due ?? 0))
  return <Page title="错题与复习" detail="自测答错后立即可订正。每次按时答对后，下次复习间隔依次为 1、3、7、21 天。">
    <div className="panel filter-panel review-filter"><strong>待复习 {dueCount} 道</strong>
      <label>查看范围<select value={onlyDue ? 'due' : 'all'} onChange={(event) => setOnlyDue(event.target.value === 'due')}><option value="due">现在可复习</option><option value="all">包括计划中的题</option></select></label></div>
    {!reviewed.length ? <div className="panel empty"><h2>当前没有复习任务</h2><p>自测答错后会在这里出现。学习进度保存在当前浏览器中。</p><a className="button outline" href="#course">回到课程地图 →</a></div>
      : <div className="review-list">{reviewed.map((item) => {
        const { id, chapter, topic, number, question, source } = item
        const entry = progress[id]!
        return <article className="panel review-card" key={id}><div><p className="eyebrow">{source ? examLabel(source) : number + ' · ' + chapter.title}</p><h2>{topic.title}</h2><p>{question.prompt}</p>
          <p className="review-status">{(entry.due ?? Infinity) > now ? '计划复习 ' + formatDue(entry.due!) : '现在可以复习'}</p></div>
          <div><label>错因<select value={entry.reason ?? ''} onChange={(event) => save(id, { ...entry, reason: reasons.find((reason) => reason === event.target.value) })}>
            <option value="">未标记</option>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></label>
          <a className="button outline" href={questionHref(item)}>返回题目作答 →</a></div></article>
      })}</div>}
  </Page>
}

export function App() {
  const [hash, setHash] = useState(() => window.location.hash)
  const [progress, setProgress] = useState(() => readProgress(browserStorage, ids))
  const [now, setNow] = useState(Date.now)
  const [storageFailed, setStorageFailed] = useState(false)
  const save = (id: string, entry: RecordEntry) => {
    let failed = false
    try { window.localStorage.setItem(storageKey(id), JSON.stringify(entry)) } catch { failed = true }
    setStorageFailed(failed)
    setProgress((current) => ({ ...current, [id]: entry }))
    setNow(Date.now())
  }

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#main') return
      setHash(window.location.hash)
      setNow(Date.now())
    }
    const onStorage = () => setProgress(readProgress(browserStorage, ids))
    const onFocus = () => setNow(Date.now())
    window.addEventListener('hashchange', onHash)
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', onFocus)
    const timer = window.setInterval(onFocus, 60_000)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onFocus)
      window.clearInterval(timer)
    }
  }, [])

  const [, route = '', id = '', subId = ''] = hash.split('/')
  const chapter = route === 'chapter' ? chapters.find((item) => item.id === id) : undefined
  const lesson = route === 'lesson' ? lessons.find(({ topic }) => topic.id === id) : undefined
  const lab = route === 'lab' ? labInfo.find((item) => item.id === id) : undefined
  const item = route === 'question' ? questionsById.get(id) : undefined
  const bankChapter = chapters.find((chapter) => chapter.id === id)
  const home = !hash.startsWith('#/') || hash === '#/'
  const utilityTitles: Record<string, string> = { reference: '公式查询', review: '错题与复习', practice: '原创题库', exams: '历年真题' }
  const title = chapter?.title ?? lesson?.topic.title ?? lab?.title ?? (item ? item.source ? examLabel(item.source) : item.topic.title : utilityTitles[route] ?? '考研数学一')

  useEffect(() => {
    document.title = title + ' · 概率图谱'
    const target = hash === '#course' || hash === '#experiments' ? document.getElementById(hash.slice(1)) : undefined
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    if (!home) document.getElementById('main')?.focus({ preventScroll: true })
  }, [hash, home, title])

  let page
  if (home) page = <Home progress={progress} now={now} />
  else if (chapter) page = <ChapterPage chapter={chapter} progress={progress} />
  else if (lesson) page = <LessonPage key={lesson.topic.id} lesson={lesson} progress={progress} now={now} save={save} />
  else if (lab) {
    const labChapter = chapters.find((item) => item.id === lab.chapterId)!
    page = <Page title={lab.title} detail={lab.description} path={[{ href: '#experiments', label: '交互实验' }]}><section className="panel lab-panel" aria-label={lab.title}><Lab key={lab.id} id={lab.id} /></section>
      <a className="button outline lab-back" href={chapterHref(labChapter.id)}>进入课程 · {labChapter.title} →</a></Page>
  } else if (item) {
    const bankHref = item.source ? '#/exams/' + item.source.year : '#/practice/' + item.chapter.id + '/' + item.topic.id
    const bankLabel = item.source ? '历年真题' : '原创题库'
    page = <Page title={title} detail={item.source ? '真题改写 · ' + item.topic.title : item.chapter.title + ' · 原创练习'} path={[{ href: bankHref, label: bankLabel }]}>
      <Practice key={item.id} entry={item} record={progress[item.id]} now={now} save={save} title={item.source ? '真题训练' : '考点练习'} />
      <div className="actions lab-back"><a className="button outline" href={bankHref}>返回题库</a>
        <a className="button outline" href={lessonHref(item.topic.id)}>查看考点讲解 →</a></div>
    </Page>
  } else if (route === 'practice' || route === 'exams') {
    const exams = route === 'exams'
    const detail = exams
      ? examYears.at(-1) + '–' + examYears[0] + ' 年数学一概率统计真题，附原卷题号、出处和分步解析。'
      : originalEntries.length + ' 道原创练习，包含单选、填空和多问解答。'
    page = <Page title={title} detail={detail}>
      <QuestionBank key={hash} exams={exams} progress={progress} initialChapter={!exams ? bankChapter?.id : undefined}
        initialTopic={!exams && bankChapter?.topics.some((topic) => topic.id === subId) ? subId : undefined}
        initialYear={exams && examYears.includes(Number(id)) ? id : undefined} />
    </Page>
  } else if (route === 'reference') page = <ReferencePage key={hash} initialChapter={bankChapter?.id ?? ''} />
  else if (route === 'review' && !id) page = <ReviewPage progress={progress} now={now} save={save} />
  else page = <Page title="页面不存在"><a className="button outline" href="#course">返回课程地图 →</a></Page>

  return <><Header hash={hash} />
    {storageFailed && <p role="status" className="container storage-warning">浏览器未能写入本地存储，本次进度将在刷新后丢失。</p>}
    {page}</>
}

const browserStorage = { getItem: (key: string) => window.localStorage.getItem(key) }
