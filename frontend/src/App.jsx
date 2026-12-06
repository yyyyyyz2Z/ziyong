import React, {useEffect, useState} from 'react';
import {ArrowRight, Books, CalendarDots, ChatCircleText, Cube, House,
  MusicNotes, PianoKeys, UploadSimple} from '@phosphor-icons/react';
import {AnalysisWorkspace} from './AnalysisWorkspace';
import {BackgroundMusic} from './BackgroundMusic';
import {SegmentCoach} from './SegmentCoach';
import {GraphRules} from './TechniqueEvidence';
import {AccountDrawer, AuthPage, LibraryPage, PracticePage} from './WorkspacePages';
import {api, post, Panel, ErrorText, FrameCorners} from './workspace-ui';

const pages = [
  ['home','首页',House], ['analysis','演奏分析',MusicNotes], ['coach','AI 教练',ChatCircleText],
  ['practice','练习计划',CalendarDots], ['library','曲库管理',Books], ['model','模型与数据',Cube],
];
const descriptions = {
  analysis: '上传俯拍视频与对应乐谱，获得全曲评价，再逐段向 AI 追问。',
  coach: '选择真实演奏片段，回看证据、提问或安排练习。',
  practice: '选择每周练习次数，在日历上安排和记录每次练习。',
  library: '保存曲目 MIDI，随时用于弹奏分析。',
  model: '查看分析方法、数据来源和当前识别范围。',
};
const artwork = [
  ['theatre','65%'],
  ['spiral','56%'],
  ['clouds','47%'],
  ['record','63%'],
  ['rose','50%'],
  ['stage','50%'],
];
const artForPage = {analysis: 'theatre', coach: 'spiral', practice: 'clouds', library: 'record', model: 'rose'};
const engravingForPage = {analysis: 'studio', coach: 'muse', practice: 'garden', library: 'archive', model: 'model'};
const salonArt = name => `/assets/salon/${name}.webp`;
const rotationDelay = 4000;

function currentPage() {
  const key = window.location.hash.slice(1);
  if (key === 'admin') return 'account';
  return ['account','auth'].includes(key) || pages.some(([id]) => id === key) ? key : 'home';
}

function Home({open,onVideo}) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (!motion.matches && !document.hidden) setSlide(index => (index + 1) % artwork.length);
    }, rotationDelay);
    return () => window.clearInterval(timer);
  }, []);

  return <main className="home-workflow">
    <div className="hero" aria-hidden="true">
      <div className="gallery-plate salon-frame">
        <div className="hero-art">
          {artwork.map(([file,position], index) => <img key={file} src={salonArt(file)} alt="" style={{'--mobile-focus': position}}
            className={index === slide ? 'is-current' : undefined} fetchPriority={index === 0 ? 'high' : 'low'}/>)}
        </div>
        <FrameCorners/>
      </div>
    </div>
    <section className="hero-copy" aria-labelledby="home-title">
      <div className="home-intro-inner">
        <div>
          <h1 id="home-title">钢琴弹奏 <span>AI 分析</span></h1>
          <div className="engraved-rule" aria-hidden="true"><span/></div>
          <p>上传演奏与乐谱，查看全曲评价，或选一个片段向 AI 教练提问。</p>
        </div>
        <div className="hero-actions">
          <label className="primary workflow-file-button"><UploadSimple size={18}/>上传演奏视频
            <input aria-label="上传演奏视频" type="file" accept="video/*" onChange={e => {
              if (e.target.files[0]) onVideo(e.target.files[0]);
            }}/>
          </label>
          <button className="glass-button" onClick={() => open('coach')}><ChatCircleText size={18}/>打开 AI 教练</button>
        </div>
      </div>
    </section>
    <section className="home-directory" aria-label="钢琴教练功能">
      <div className="directory-inner salon-frame">
        <FrameCorners/>
        <div className="home-next">
          <article className="home-article salon-frame">
            <img src={salonArt('plaster-lyre')} alt="抱着里拉琴的缪斯石膏像" loading="lazy"/>
            <FrameCorners/>
            <div><h2>上传演奏与曲目</h2><p>准备一段带琴声的俯拍视频，以及对应五线谱或 MIDI。系统结合琴键、手指动作和谱面生成分析。</p>
              <button className="text-button" onClick={() => open('analysis')}>创建或打开分析 <ArrowRight/></button></div>
          </article>
          <article className="home-article salon-frame">
            <img src={salonArt('plaster-beethoven')} alt="贝多芬石膏胸像" loading="lazy"/>
            <FrameCorners/>
            <div><h2>把片段留到下一次练习</h2><p>在分析结果里打开教练，选一段视频，保存问题或添加到练习清单。</p>
              <button className="text-button" onClick={() => open('practice')}>查看练习清单 <ArrowRight/></button></div>
          </article>
        </div>
      </div>
    </section>
  </main>;
}

function ModelStatus() {
  const [catalog, setCatalog] = useState(null);
  const [exercise, setExercise] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    api('/technique/exercises').then(data => {
      if (!live) return;
      setCatalog(data);
      setExercise(data.exercises[0]?.id || '');
    }).catch(e => {if (live) setError(e.message);});
    return () => {live = false;};
  }, []);
  const selected = catalog?.exercises.find(item => item.id === exercise);
  return <div className="model-gallery">
    <section className="model-exhibit graph-catalog salon-frame" aria-labelledby="scale-exhibit-title">
      <FrameCorners/>
      <div className="model-exhibit-heading">
        <h2 id="scale-exhibit-title">基础音阶知识图谱</h2>
        {catalog && <span className="model-version">版本 {catalog.version}</span>}
      </div>
      {!catalog && !error && <p role="status">正在读取图谱…</p>}
      <ErrorText error={error}/>
      {selected && <>
        <label className="model-exercise">练习<select value={exercise} onChange={e => setExercise(e.target.value)}>
          {catalog.exercises.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        <div className="model-score">
          <ol className="graph-notes" aria-label="音符及参考指法">
            {selected.note_names.map((note, index) => <li key={note}
              className={index === selected.step || index === selected.step + 1 ? 'graph-transition-note' : ''}>
              <strong>{note}</strong><span>{selected.fingers[index]} 指</span>
            </li>)}
          </ol>
          <p className="graph-transition">{selected.transition}</p>
        </div>
        <GraphRules rules={selected.rules} references={selected.references}/>
      </>}
    </section>
    <div className="model-guide">
      <section className="model-methods salon-frame" aria-labelledby="analysis-methods-title">
        <FrameCorners/>
        <h2 id="analysis-methods-title">演奏是怎么分析的</h2>
        <ul>
          {[
            [MusicNotes,'乐谱转换','Audiveris 识别 PDF 和印刷谱图片，保留 MusicXML 的小节和音符。已有 MIDI 可直接用于分析。'],
            [PianoKeys,'手指与琴键','MediaPipe 跟踪手指动作，pianoCV 定位每个琴键，将动作关联到曲目音符。'],
            [Cube,'演奏知识图谱','音轨起音与谱面自适应对齐，关联音符、时间、手指、琴键和练习规则。'],
            [ChatCircleText,'评价与追问','AI 先结合全曲数据给出弹奏评价，再围绕选定段落或音符提供练习建议。'],
          ].map(([Icon,title,detail]) => <li key={title}>
            <Icon size={21} aria-hidden="true"/><div><h3>{title}</h3><p>{detail}</p></div>
          </li>)}
        </ul>
      </section>
      <aside className="model-verification"><h2>验收与配置</h2>
        <p>指法准确率需要人工标注验证。页面提供候选覆盖率和片段观察，不计算能力评分。</p>
      </aside>
    </div>
  </div>;
}

export function App() {
  const [page,setPage] = useState(currentPage);
  const [pendingVideo,setPendingVideo] = useState(null);
  const [reference,setReference] = useState(null);
  const [coachContext,setCoachContext] = useState(null);
  const [account,setAccount] = useState(null);
  const [drawerOpen,setDrawerOpen] = useState(() => currentPage() === 'account');
  const [historyRequested,setHistoryRequested] = useState(false);
  const [practiceNotice,setPracticeNotice] = useState(null);
  const [checking,setChecking] = useState(true);
  const [authError,setAuthError] = useState('');

  useEffect(() => {
    const update = () => {
      const next = currentPage();
      setPage(next);
      setDrawerOpen(next === 'account');
    };
    window.addEventListener('hashchange',update);
    window.addEventListener('popstate',update);
    return () => {
      window.removeEventListener('hashchange',update);
      window.removeEventListener('popstate',update);
    };
  }, []);
  useEffect(() => {
    api('/auth/me').then(value => setAccount(value.account))
      .catch(e => setAuthError(e.message))
      .finally(() => setChecking(false));
  }, []);

  function open(key) {
    setDrawerOpen(false);
    setPage(key);
    if (currentPage() !== key) window.history.pushState(null,'','#' + key);
    window.scrollTo(0,0);
  }
  function closeDrawer() {
    setDrawerOpen(false);
    if (page === 'account') {
      window.history.replaceState(null,'','#home');
      setPage('home');
    }
  }
  function openCoach(job,result,start,end,noteIds = []) {
    setCoachContext({job,result,start,end,noteIds});
    open('coach');
  }
  async function openClip(task) {
    const path = '/jobs/' + task.job_id;
    const [job,result] = await Promise.all([api(path),api(path + '/result')]);
    openCoach(job,result,task.start_seconds,task.end_seconds);
  }
  async function logout() {
    await post('/auth/logout',{});
    setCoachContext(null); setReference(null); setPendingVideo(null);
    setPracticeNotice(null);
    setAccount(null); open('home');
  }
  const screen = page === 'home' || (account && ['account','auth'].includes(page)) ? 'home' : !account ? 'auth' : page;
  const title = pages.find(([key]) => key === screen)?.[1];
  const engravingName = engravingForPage[screen];
  const engraving = engravingName && salonArt(`engraved-${engravingName}`);

  return <div className={`app screen-${screen} ${screen === 'home' ? 'home' : 'inside'}`}
    style={engraving ? {'--engraved-art': `url(${engraving})`} : undefined}>
    <header className="app-header">
      <button className="brand" onClick={() => open('home')}><span className="brand-mark" aria-hidden="true"><PianoKeys size={26} weight="duotone"/></span><span>钢琴 AI 教练<small>Piano AI Coach</small></span></button>
      <div className="header-actions">
        <BackgroundMusic/>
        <div className="account"><button aria-label={account ? '个人中心' : '登录或注册'} aria-haspopup={account ? 'dialog' : undefined}
          onClick={() => account ? setDrawerOpen(true) : open('auth')}>{account ? '个人中心' : '登录 / 注册'}</button></div>
      </div>
    </header>
    {screen === 'home' ? <Home open={open} onVideo={file => {setPendingVideo(file); open('analysis');}}/>
      : <main className={'workspace' + (screen === 'auth' ? ' auth-workspace' : ' salon-workspace')}>
        {engraving && <div className="editorial-rail salon-frame" aria-hidden="true">
          <div className="rail-gallery">
            <img className="rail-image rail-opening" src={engraving} alt=""/>
            <span className="rail-divider"/>
            <img className="rail-image rail-detail" src={salonArt(`engraved-${engravingName}-detail`)} alt="" loading="lazy"/>
          </div>
          <FrameCorners/>
        </div>}
        {screen !== 'auth' && <header key={screen} className="page-title salon-frame">
          <img className="page-art" src={salonArt(artForPage[screen])} alt=""/>
          <FrameCorners/>
          <div className="page-title-copy"><h1>{title}</h1><div className="engraved-rule baroque-rule" aria-hidden="true"><span/></div><p>{descriptions[screen]}</p></div>
        </header>}
        {checking ? <Panel title="正在检查登录状态"/> : <>
          <ErrorText error={authError}/>
          {screen === 'auth' && <AuthPage onAccount={value => {setAccount(value); setAuthError('');}}/>}
          {screen === 'analysis' && <AnalysisWorkspace initialVideo={pendingVideo} onInitialUpload={() => setPendingVideo(null)}
            initialReference={reference} onCoach={openCoach} historyRequested={historyRequested} onHistoryShown={() => setHistoryRequested(false)}/>}
          {screen === 'coach' && <SegmentCoach initial={coachContext} openAnalysis={() => open('analysis')} onPractice={notice => {setPracticeNotice(notice); open('practice');}}/>}
          {screen === 'practice' && <PracticePage onOpenClip={openClip} notice={practiceNotice} onDismissNotice={() => setPracticeNotice(null)}/>}
          {screen === 'library' && <LibraryPage onReference={asset => {setReference(asset); open('analysis');}}/>}
          {screen === 'model' && <ModelStatus/>}
        </>}
      </main>}
    <footer className="app-footer">
      <span>Piano AI Coach</span>
      <nav aria-label="主导航">{pages.map(([key,label,Icon]) => <button className={screen === key ? 'active' : ''}
        aria-current={screen === key ? 'page' : undefined} key={key} onClick={() => open(key)}><Icon size={15}/>{label}</button>)}</nav>
    </footer>
    {account && drawerOpen && <AccountDrawer account={account} logout={logout} onClose={closeDrawer} onNavigate={open}
      onHistory={() => {open('analysis'); setHistoryRequested(true);}}/>}
  </div>;
}
