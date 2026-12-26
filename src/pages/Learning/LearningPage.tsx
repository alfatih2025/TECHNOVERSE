import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Clock3, RotateCcw, Search, X } from 'lucide-react';
import { learningCategories, learningTopics, lessons } from '../../features/learning/data';
import { useLearningProgress } from '../../features/learning/hooks/useLearningProgress';
import type { LessonDifficulty } from '../../features/learning/types';
import { Quiz } from '../../features/learning/components/Quiz';

export function LearningRoutes() {
  const progressApi = useLearningProgress();
  return <Routes>
    <Route index element={<LearningOverview progressApi={progressApi}/>} />
    <Route path=":categorySlug" element={<CategoryPage progressApi={progressApi}/>} />
    <Route path=":categorySlug/:lessonSlug" element={<LessonPage progressApi={progressApi}/>} />
  </Routes>;
}

type ProgressApi = ReturnType<typeof useLearningProgress>;

function LearningOverview({ progressApi }: { progressApi: ProgressApi }) {
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const [difficulty,setDifficulty]=useState<'all'|LessonDifficulty>('all');
  const [status,setStatus]=useState<'all'|'not-started'|'in-progress'|'completed'>('all');
  const completed=lessons.filter(l=>progressApi.progress.lessons[l.id]?.status==='completed').length;
  const percent=lessons.length ? Math.round(completed/lessons.length*100) : 0;
  const continueId=progressApi.progress.lastOpenedLessonId;
  const continueLesson=continueId ? lessons.find(l=>l.id===continueId && progressApi.progress.lessons[l.id]?.status!=='completed') : undefined;

  const filtered=useMemo(()=>lessons.filter(lesson=>{
    const categoryName=learningCategories.find(c=>c.id===lesson.categoryId)?.title ?? '';
    const haystack=`${lesson.title} ${lesson.summary} ${lesson.tags.join(' ')} ${categoryName}`.toLowerCase();
    const matchesQuery=!query.trim() || haystack.includes(query.trim().toLowerCase());
    const matchesCategory=category==='all'||lesson.categoryId===category;
    const matchesDifficulty=difficulty==='all'||lesson.difficulty===difficulty;
    const matchesStatus=status==='all'||(progressApi.progress.lessons[lesson.id]?.status ?? 'not-started')===status;
    return matchesQuery&&matchesCategory&&matchesDifficulty&&matchesStatus;
  }),[query,category,difficulty,status,progressApi.progress]);

  const reset=()=>{setQuery('');setCategory('all');setDifficulty('all');setStatus('all')};

  return <div className="learning-page">
    <header className="learning-header"><div><span className="eyebrow">LEARNING CENTER</span><h1>Belajar melalui pemahaman.</h1><p>Pelajari fondasi teknik, dari rangkaian pertama hingga arsitektur robot dan sistem IoT.</p></div><div className="progress-ring" style={{'--progress':`${percent*3.6}deg`} as CSSProperties}><div><strong>{percent}%</strong><span>{completed}/{lessons.length} selesai</span></div></div></header>
    <p className={`progress-sync-status sync-${progressApi.cloudSyncStatus}`} role="status">{progressApi.cloudSyncStatus==='syncing'?'Menyinkronkan progres cloud…':progressApi.cloudSyncStatus==='synced'?'Progres lokal tersinkron ke cloud.':progressApi.cloudSyncStatus==='error'?'Sinkronisasi cloud gagal; progres lokal tetap tersimpan.':'Progres tersimpan lokal di perangkat ini.'}</p>
    <div className="learning-search"><Search size={18} aria-hidden="true"/><label><span>Telusuri pelajaran</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Judul, tag, atau kategori"/></label>{query&&<button type="button" aria-label="Hapus pencarian" onClick={()=>setQuery('')}><X size={16}/></button>}</div>
    {continueLesson ? <Link className="continue-card" to={`/learn/${learningCategories.find(c=>c.id===continueLesson.categoryId)?.slug}/${continueLesson.slug}`}><div><span>LANJUTKAN BELAJAR</span><h2>{continueLesson.title}</h2><p>{continueLesson.summary}</p></div><ArrowRight size={20}/></Link> :
      <div className="starting-card"><div><span>RECOMMENDED STARTING POINT</span><h2>Pengenalan Elektronika</h2><p>Mulai dengan konsep sumber, beban, konduktor, dan kendali.</p></div><Link to="/learn/electronics/intro-electronics" className="button button-primary">Mulai pelajaran <ArrowRight size={16}/></Link></div>}
    <section><div className="learning-section-heading"><div><span className="eyebrow">DOMAIN PEMBELAJARAN</span><h2>Pilih jalur belajar.</h2></div></div><div className="category-grid">{learningCategories.map(categoryItem=>{
      const categoryLessons=lessons.filter(l=>l.categoryId===categoryItem.id); const done=categoryLessons.filter(l=>progressApi.progress.lessons[l.id]?.status==='completed').length;
      return <Link className="learning-category-card" to={`/learn/${categoryItem.slug}`} key={categoryItem.id}><div className="category-card-top"><BookOpen size={19}/><span>{done}/{categoryLessons.length}</span></div><h3>{categoryItem.title}</h3><p>{categoryItem.description}</p><div className="category-card-foot"><span>{categoryItem.difficultyRange}</span><ArrowUpRight size={14}/></div></Link>;
    })}</div></section>
    <section className="catalog-section"><div className="learning-section-heading"><div><span className="eyebrow">KATALOG LENGKAP</span><h2>{filtered.length} pelajaran ditemukan</h2></div>{completed>0&&<button type="button" className="reset-progress" onClick={()=>{if(window.confirm('Hapus seluruh progres pembelajaran yang tersimpan di perangkat ini?')) progressApi.resetProgress();}}><RotateCcw size={14}/> Reset progres</button>}</div>
      <div className="learning-filters"><label>Kesulitan<select value={difficulty} onChange={e=>setDifficulty(e.target.value as 'all'|LessonDifficulty)}><option value="all">Semua</option><option value="Beginner">Pemula</option><option value="Intermediate">Menengah</option><option value="Advanced">Lanjutan</option></select></label><label>Kategori<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Semua kategori</option>{learningCategories.map(c=><option value={c.id} key={c.id}>{c.title}</option>)}</select></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option value="all">Semua status</option><option value="not-started">Belum dimulai</option><option value="in-progress">Sedang dipelajari</option><option value="completed">Selesai</option></select></label>{(query||category!=='all'||difficulty!=='all'||status!=='all')&&<button type="button" onClick={reset}>Hapus filter</button>}</div>
      {filtered.length ? <div className="lesson-grid">{filtered.map(lesson=>{const statusValue=progressApi.progress.lessons[lesson.id]?.status??'not-started';const categoryItem=learningCategories.find(c=>c.id===lesson.categoryId)!;return <Link className="lesson-card" to={`/learn/${categoryItem.slug}/${lesson.slug}`} key={lesson.id}><div className="lesson-card-top"><span>{categoryItem.title}</span>{statusValue==='completed'?<CheckCircle2 size={16}/>:<span className="lesson-status">{statusValue==='in-progress'?'Sedang dipelajari':'Belum dimulai'}</span>}</div><h3>{lesson.title}</h3><p>{lesson.summary}</p><div className="lesson-card-foot"><span>{lesson.difficulty}</span><span><Clock3 size={13}/>{lesson.estimatedMinutes} menit</span></div></Link>;})}</div>:<div className="empty-state"><h3>Tidak ada pelajaran cocok</h3><p>Coba kata pencarian atau filter yang lebih luas.</p><button type="button" className="button button-outline" onClick={reset}>Reset pencarian dan filter</button></div>}
    </section>
  </div>;
}

function CategoryPage({ progressApi }: { progressApi: ProgressApi }) {
  const { categorySlug } = useParams();
  const category = learningCategories.find(item => item.slug === categorySlug);
  if (!category) return <Navigate to="/learn" replace />;
  const topicIds = category.topicIds;
  const topics = learningTopics.filter(topic => topicIds.includes(topic.id));
  const categoryLessons = lessons.filter(lesson => lesson.categoryId === category.id);
  const done = categoryLessons.filter(lesson => progressApi.progress.lessons[lesson.id]?.status === 'completed').length;

  return <div className="learning-page category-page">
    <Link className="back-link" to="/learn">← Learning Center</Link>
    <header className="category-header"><div><span className="eyebrow">{category.difficultyRange}</span><h1>{category.title}</h1><p>{category.description}</p></div><div className="category-progress"><strong>{done}/{categoryLessons.length}</strong><span>pelajaran selesai</span></div></header>
    <section className="learning-outcomes"><span className="eyebrow">CAPAIAN BELAJAR</span><div>{category.outcomes.map(outcome => <span key={outcome}>✓ {outcome}</span>)}</div></section>
    {topics.map(topic => <section className="topic-section" key={topic.id}><div className="topic-heading"><h2>{topic.title}</h2><p>{topic.description}</p></div><div className="topic-lessons">{topic.lessonIds.map((lessonId, index) => {
      const lesson = lessons.find(item => item.id === lessonId);
      if (!lesson) return null;
      const statusValue = progressApi.progress.lessons[lesson.id]?.status ?? 'not-started';
      return <Link className="topic-lesson" to={`/learn/${category.slug}/${lesson.slug}`} key={lesson.id}><span className="topic-number">{String(index + 1).padStart(2,'0')}</span><div><h3>{lesson.title}</h3><p>{lesson.summary}</p></div><div className="topic-meta"><span>{lesson.difficulty}</span><span><Clock3 size={13}/>{lesson.estimatedMinutes} menit</span><strong className={`lesson-state state-${statusValue}`}>{statusValue === 'completed' ? 'Selesai' : statusValue === 'in-progress' ? 'Dipelajari' : 'Belum mulai'}</strong></div><ArrowRight size={17}/></Link>;
    })}</div></section>)}
  </div>;
}

function LessonPage({ progressApi }: { progressApi: ProgressApi }) {
  const { categorySlug, lessonSlug } = useParams();
  const category = learningCategories.find(item => item.slug === categorySlug);
  const lesson = lessons.find(item => item.slug === lessonSlug && item.categoryId === category?.id);
  useEffect(() => { if (lesson) progressApi.openLesson(lesson.id); }, [lesson?.id]);
  if (!category || !lesson) return <Navigate to="/learn" replace />;

  const allInCategory = lessons.filter(item => item.categoryId === category.id);
  const index = allInCategory.findIndex(item => item.id === lesson.id);
  const previous = allInCategory[index - 1];
  const next = allInCategory[index + 1];
  const statusValue = progressApi.progress.lessons[lesson.id]?.status ?? 'not-started';

  const scoreQuiz = (score: number) => progressApi.setStatus(lesson.id, statusValue === 'completed' ? 'completed' : 'in-progress', score);

  return <div className="lesson-page">
    <nav className="lesson-breadcrumb" aria-label="Breadcrumb"><Link to="/learn">Learning Center</Link><span>/</span><Link to={`/learn/${category.slug}`}>{category.title}</Link><span>/</span><span>{lesson.title}</span></nav>
    <div className="lesson-layout">
      <article className="lesson-content">
        <header className="lesson-header"><span className="eyebrow">{category.title} · {lesson.difficulty}</span><h1>{lesson.title}</h1><p>{lesson.description}</p><div className="lesson-facts"><span><Clock3 size={14}/>{lesson.estimatedMinutes} menit</span><span>{lesson.tags.slice(0,3).join(' · ')}</span></div></header>
        <section className="lesson-objectives"><h2>Tujuan pembelajaran</h2><ul>{lesson.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></section>
        {lesson.sections.map((section, sectionIndex) => <section id={`lesson-section-${sectionIndex}`} className={`lesson-section lesson-section-${section.type}`} key={`${lesson.id}-${sectionIndex}`}>
          <h2>{section.heading}</h2>
          {section.body && <p>{section.body}</p>}
          {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
          {section.rows && <div className="lesson-table"><table><thead>{section.rows.slice(0,1).map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,cellIndex)=><th key={cellIndex}>{cell}</th>)}</tr>)}</thead><tbody>{section.rows.slice(1).map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}
          {section.code && <pre><code>{section.code}</code></pre>}
        </section>)}
        {lesson.exercises.map(exercise => <section className="practice-box" key={exercise.id}><span className="eyebrow">PRACTICE EXERCISE</span><h2>{exercise.prompt}</h2><details><summary>Lihat solusi</summary><p>{exercise.solution}</p>{exercise.hint&&<small>Petunjuk: {exercise.hint}</small>}</details></section>)}
        <Quiz questions={lesson.quizQuestions} onScore={scoreQuiz}/>
        <div className="lesson-complete"><div><strong>{statusValue === 'completed' ? 'Pelajaran selesai' : 'Tandai pelajaran selesai?'}</strong><p>{statusValue === 'completed' ? 'Progres ini tersimpan di perangkat Anda.' : 'Tindakan ini mengubah progres lokal secara langsung.'}</p></div><button type="button" className="button button-primary" disabled={statusValue === 'completed'} onClick={() => progressApi.setStatus(lesson.id,'completed',progressApi.progress.lessons[lesson.id]?.quizScore)}>{statusValue === 'completed' ? 'Sudah selesai' : 'Tandai selesai'}<CheckCircle2 size={16}/></button></div>
        <nav className="lesson-pagination" aria-label="Navigasi pelajaran"><div>{previous ? <Link to={`/learn/${category.slug}/${previous.slug}`}><span>SEBELUMNYA</span><strong>{previous.title}</strong></Link> : <Link to={`/learn/${category.slug}`}><span>KATEGORI</span><strong>Kembali ke {category.title}</strong></Link>}</div><div>{next ? <Link to={`/learn/${category.slug}/${next.slug}`}><span>BERIKUTNYA</span><strong>{next.title}</strong></Link> : <Link to="/learn"><span>SELESAI</span><strong>Kembali ke Learning Center</strong></Link>}</div></nav>
      </article>
      <aside className="lesson-outline" aria-label="Daftar isi pelajaran"><strong>DAFTAR ISI</strong>{lesson.sections.map((section,index)=><a href={`#lesson-section-${index}`} key={section.heading}>{String(index+1).padStart(2,'0')} {section.heading}</a>)}</aside>
    </div>
  </div>;
}
