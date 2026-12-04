import { useMemo, useState } from 'react';
import RoleDashboard from './RoleViews.jsx';

const stages = [
  { id: 'open', title: 'Drives open', count: 18, owner: 'Recruiter' },
  { id: 'applied', title: 'Applications', count: 624, owner: 'Student' },
  { id: 'review', title: 'Recruiter review', count: 412, owner: 'Recruiter' },
  { id: 'interview', title: 'Interviews', count: 224, owner: 'Coordinator' },
  { id: 'offer', title: 'Offers', count: 146, owner: 'Recruiter' },
];
const initialDrives = [
  { company: 'Google', role: 'Software Engineer', mark: 'G', tone: 'google', applications: 142, selected: 18, stage: 'interview', updated: 'Today, 10:42 AM' },
  { company: 'Deloitte', role: 'Business Analyst', mark: 'D', tone: 'deloitte', applications: 88, selected: 14, stage: 'review', updated: 'Today, 9:18 AM' },
  { company: 'Atlassian', role: 'Product Associate', mark: 'A', tone: 'atlassian', applications: 61, selected: 9, stage: 'applied', updated: 'Yesterday' },
  { company: 'Microsoft', role: 'Cloud Support Engineer', mark: 'M', tone: 'microsoft', applications: 104, selected: 21, stage: 'offer', updated: 'Yesterday' },
  { company: 'Accenture', role: 'Associate Consultant', mark: 'A', tone: 'accenture', applications: 73, selected: 12, stage: 'open', updated: 'Nov 28, 2025' },
];
const handoffs = [
  { stage: 'review', subject: '88 applications', company: 'Deloitte · Business Analyst', from: 'Students', to: 'Recruiter', time: 'Waiting 2 days', tone: 'amber' },
  { stage: 'interview', subject: '8 interview slots', company: 'Google · Software Engineer', from: 'Recruiter', to: 'Coordinator', time: 'Needs scheduling', tone: 'violet' },
  { stage: 'offer', subject: '4 offer responses', company: 'Microsoft · Cloud Support', from: 'Recruiter', to: 'Students', time: 'Due today', tone: 'coral' },
];
const departments = [
  { name: 'Computer science', short: 'CS', placed: 62, rate: 86 },
  { name: 'Business', short: 'BU', placed: 34, rate: 76 },
  { name: 'Engineering', short: 'EN', placed: 29, rate: 67 },
  { name: 'Sciences', short: 'SC', placed: 21, rate: 62 },
];
const workspaceViews = [
  { id: 'overview', label: 'Overview', icon: 'grid', title: 'Placement operations', description: 'Follow each drive from application to offer, and see who owns the next step.' },
  { id: 'pathway', label: 'Placement pathway', icon: 'route', title: 'Placement pathway', description: 'Review each stage and focus the live queue on the next handoff.' },
  { id: 'drives', label: 'Placement drives', icon: 'drive', title: 'Placement drives', description: 'Search active company drives and review their current hiring stage.' },
  { id: 'roles', label: 'Role activity', icon: 'people', title: 'Role activity', description: 'See pending work across students, recruiters, and coordinators.' },
  { id: 'departments', label: 'Department outcomes', icon: 'chart', title: 'Department outcomes', description: 'Compare placement rates and hiring activity across departments.' },
];

function Icon({ name, size = 18 }) {
  const shapes = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    route: <><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h2a4 4 0 0 0 4-4v-4a4 4 0 0 1 4-4"/></>,
    drive: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></>,
    people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1"/></>,
    chart: <><path d="M4 19V5M4 19h16"/><path d="m7 15 3-4 3 2 5-7"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    trend: <><path d="m4 16 5-5 4 3 7-8"/><path d="M15 6h5v5"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    print: <><path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    up: <path d="m5 12 7-7 7 7M12 5v14"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>;
}
function AnalyticsCharts() {
  return <section className="charts-grid" aria-label="Illustrative placement analytics">
    <article className="chart-panel">
      <div className="chart-heading"><div><h2>Offer activity</h2><p>Offers extended each week · illustrative</p></div><span className="chart-period">Last 6 weeks</span></div>
      <svg className="trend-chart" viewBox="0 0 600 220" role="img" aria-label="Illustrative weekly offers trend rising from 11 to 32 over six weeks">
        <g className="chart-grid-lines"><path d="M48 30H580M48 70H580M48 110H580M48 150H580M48 190H580"/></g>
        <g className="chart-axis-labels"><text x="7" y="194">0</text><text x="2" y="154">10</text><text x="2" y="114">20</text><text x="2" y="74">30</text><text x="2" y="34">40</text><text x="58" y="214">Wk 1</text><text x="157" y="214">Wk 2</text><text x="256" y="214">Wk 3</text><text x="355" y="214">Wk 4</text><text x="454" y="214">Wk 5</text><text x="552" y="214">Wk 6</text></g>
        <path className="trend-line" d="M60 146L159 122L258 134L357 94L456 110L555 62"/>
        <g className="trend-points"><circle cx="60" cy="146" r="4"/><circle cx="159" cy="122" r="4"/><circle cx="258" cy="134" r="4"/><circle cx="357" cy="94" r="4"/><circle cx="456" cy="110" r="4"/><circle cx="555" cy="62" r="4"/></g>
      </svg>
    </article>
    <article className="chart-panel mix-panel">
      <div className="chart-heading"><div><h2>Drive mix</h2><p>Open drives by opportunity type</p></div><span className="chart-period">18 total</span></div>
      <div className="donut-layout"><svg className="drive-donut" viewBox="0 0 100 100" role="img" aria-label="Drive mix: 11 full-time, 5 internship, 2 co-op">
        <circle className="donut-track" cx="50" cy="50" r="36"/>
        <g transform="rotate(-90 50 50)"><circle className="donut-fulltime" cx="50" cy="50" r="36" pathLength="100" strokeDasharray="61 39"/><circle className="donut-internship" cx="50" cy="50" r="36" pathLength="100" strokeDasharray="28 72" strokeDashoffset="-63"/><circle className="donut-coop" cx="50" cy="50" r="36" pathLength="100" strokeDasharray="11 89" strokeDashoffset="-93"/></g>
        <text className="donut-total" x="50" y="48">18</text><text className="donut-caption" x="50" y="59">drives</text>
      </svg><ul className="donut-legend"><li><i className="legend-fulltime"/><span>Full time</span><strong>11</strong></li><li><i className="legend-internship"/><span>Internship</span><strong>5</strong></li><li><i className="legend-coop"/><span>Co-op</span><strong>2</strong></li></ul></div>
      <p className="chart-sample-note">Illustrative breakdown. Replace with verified drive data.</p>
    </article>
  </section>;
}
function App() {
  const [activeView, setActiveView] = useState('overview');
  const [activeStage, setActiveStage] = useState('all');
  const [activeRole, setActiveRole] = useState('All roles');
  const [search, setSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const activeViewInfo = workspaceViews.find((view) => view.id === activeView) || workspaceViews[0];
  const isOverview = activeView === 'overview';
  const showPathway = isOverview || activeView === 'pathway';
  const showDepartments = isOverview || activeView === 'departments';
  const showHandoffs = isOverview || activeView === 'roles';
  const showDrives = isOverview || activeView === 'pathway' || activeView === 'drives';
  const visibleDrives = useMemo(() => initialDrives.filter((drive) => {
    const matchesSearch = (drive.company + ' ' + drive.role).toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (activeStage === 'all' || drive.stage === activeStage);
  }), [activeStage, search]);
  const visibleHandoffs = useMemo(() => handoffs.filter((item) => (
    (activeStage === 'all' || item.stage === activeStage) &&
    (activeRole === 'All roles' || item.from === activeRole || item.to === activeRole)
  )), [activeStage, activeRole]);
  const reviewHandoffs = () => {
    setActiveStage('all');
    setActiveRole('All roles');
    setActiveView('roles');
    setMobileNavOpen(false);
  };
  const stageLabel = (id) => stages.find((stage) => stage.id === id)?.title;

  const rolePath = window.location.pathname.replace(/\/$/, '').slice(1);
  if (['student', 'recruiter', 'coordinator'].includes(rolePath)) return <RoleDashboard role={rolePath}/>;

  return (
    <div className="app-shell" id="top">
      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}
      <aside className={'sidebar ' + (mobileNavOpen ? 'sidebar-open' : '')}>
        <a className="brand" href="#top" aria-label="CareerForge overview"><span>CareerForge</span></a>
        <div className="workspace-picker"><span className="workspace-monogram">KR</span><span className="workspace-name"><strong>KR Mangalam University</strong><small>Admin workspace</small></span></div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          {workspaceViews.map((view) => <button key={view.id} type="button" className={'side-link ' + (activeView === view.id ? 'selected' : '')} aria-current={activeView === view.id ? 'page' : undefined} onClick={() => { setActiveView(view.id); setMobileNavOpen(false); }}><Icon name={view.icon}/><span>{view.label}</span>{view.id === 'drives' && <span className="side-count">18</span>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="system-status"><span className="status-signal"/><span><strong>Placement season active</strong><small>Fall semester · 2025</small></span></div>
          <div className="signed-in"><span className="user-monogram">KR</span><span><strong>Krish Raj</strong><small>Admin</small></span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Icon name="menu"/></button>
          <div className="breadcrumb"><span>KR Mangalam University</span><b>/</b><strong>{activeViewInfo.label}</strong></div>
          <div className="topbar-actions">
            <label className="search-field"><Icon name="search"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies or roles" aria-label="Search companies or roles"/></label>
            <div className="notification-wrap"><button className="notification-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications(!showNotifications)}><Icon name="bell"/><i/></button>{showNotifications && <div className="notification-popover" role="status"><strong>Placement updates</strong><p>8 interview slots need coordinator scheduling.</p><p>4 offer responses are due today.</p><button onClick={() => setShowNotifications(false)}>Close updates</button></div>}</div>
            <div className="role-switch-wrap"><button className="top-user role-switch-trigger" aria-label="Switch workspace role" aria-haspopup="menu" aria-expanded={showRoleMenu} onClick={() => setShowRoleMenu(!showRoleMenu)}>KR</button>{showRoleMenu && <div className="role-switch-menu" role="menu"><strong>Switch workspace</strong><a role="menuitem" href="/student">Student view</a><a role="menuitem" href="/recruiter">Recruiter view</a><a role="menuitem" href="/coordinator">Coordinator view</a></div>}</div>
          </div>
        </header>
        <div className="page-content">
          <div className="sample-notice"><span className="notice-mark"><Icon name="info" size={12}/></span><span><strong>Illustrative dashboard</strong> — Sample figures only. Connect verified placement data for live reporting.</span></div>
          <section className="page-heading">
            <div><h1>{activeViewInfo.title}</h1><p>{activeViewInfo.description}</p></div>
            <div className="heading-actions"><span className="term-select"><span className="term-indicator"/>Fall semester 2025</span><button className="print-button" onClick={() => window.print()}><Icon name="print" size={16}/><span>Print summary</span></button></div>
          </section>
          {isOverview && <section className="outcome-register" aria-label="Illustrative placement summary for Fall semester 2025">
            <div className="register-heading"><span>FALL SEMESTER</span><span>2025</span></div>
            <div className="register-value"><strong>194</strong><span>eligible students</span></div><div className="register-value"><strong>18</strong><span>active drives</span></div><div className="register-value"><strong>624</strong><span>applications</span></div><div className="register-value"><strong>146</strong><span>offers extended</span></div>
            <div className="register-foot"><span className="up-trend"><Icon name="trend" size={14}/>8.6%</span><span>offers vs. prior term</span></div>
          </section>}
          {showPathway && <section className="journey-section" id="pathway">
            <div className="section-heading journey-heading"><div><h2>Where each drive stands</h2><p>Select a stage to focus the drive list and handoff queue.</p></div><button className="reset-stage" onClick={() => setActiveStage('all')} aria-pressed={activeStage === 'all'}>All stages</button></div>
            <div className="journey-route" role="group" aria-label="Placement stages">
              {stages.map((stage, index) => <div className={'journey-node ' + stage.id + (activeStage === stage.id ? ' node-active' : '')} key={stage.id}>
                {index > 0 && <span className="route-connector" aria-hidden="true"/>}
                <button className="stage-button" onClick={() => setActiveStage(activeStage === stage.id ? 'all' : stage.id)} aria-pressed={activeStage === stage.id} aria-label={stage.title + ', ' + stage.count + ' records. ' + stage.owner + ' owns this step. Select to filter.'}>
                  <span className="stage-marker"><span>{String(index + 1).padStart(2, '0')}</span></span><span className="stage-copy"><strong>{stage.title}</strong><b>{stage.count.toLocaleString()}</b><small>{stage.owner} owns this step</small></span>
                </button>
              </div>)}
            </div>
            <div className="journey-foot"><span><i className="journey-key key-complete"/>Moving forward</span><span><i className="journey-key key-attention"/>Needs attention</span><button onClick={reviewHandoffs}>Review handoffs <Icon name="arrow" size={14}/></button></div>
          </section>}
          {(showDepartments || showHandoffs) && <div className={'analysis-grid ' + (isOverview ? '' : 'single-analysis-grid')}>
            {showDepartments && <section className="department-section" id="departments">
              <div className="section-heading compact-heading"><h2>Department placement rate</h2><button className="subtle-link" onClick={() => { setActiveStage('all'); setActiveRole('All roles'); setSearch(''); setActiveView('drives'); }}>Related drives <Icon name="arrow" size={13}/></button></div>
              <div className="department-table">{departments.map((department, index) => <div className={'department-row dept-row-' + (index + 1)} key={department.name}>
                <span className="department-mark">{department.short}</span><strong className="department-name">{department.name}</strong><span className="department-count">{department.placed} placed</span><div className="rate-track" role="img" aria-label={department.rate + '% placement rate'}><span style={{ width: department.rate + '%' }}/></div><strong className="rate-value">{department.rate}<small>%</small></strong>
              </div>)}</div>
              <div className="department-legend"><span><i/>Placement rate among eligible students</span><span>Illustrative</span></div>
            </section>}
            {showHandoffs && <section className="handoff-section" id="handoffs">
              <div className="section-heading compact-heading"><h2>Handoffs needing attention</h2><span className="attention-count">{visibleHandoffs.length} open</span></div>
              <div className="role-filters" id="roles" role="group" aria-label="Filter handoffs by role">
                {['All roles', 'Students', 'Recruiter', 'Coordinator'].map((role) => <button key={role} className={activeRole === role ? 'role-filter active-filter' : 'role-filter'} onClick={() => setActiveRole(role)} aria-pressed={activeRole === role}>{role}</button>)}
              </div>
              <div className="handoff-list" aria-live="polite">
                {visibleHandoffs.map((item) => <article className="handoff-row" key={item.subject}><span className={'handoff-icon ' + item.tone}><Icon name={item.tone === 'amber' ? 'clock' : item.tone === 'violet' ? 'route' : 'people'} size={16}/></span><div className="handoff-copy"><strong>{item.subject}</strong><span>{item.company}</span><div className="handoff-transfer"><span>{item.from}</span><i/><b>{item.to}</b></div></div><span className={'handoff-time ' + item.tone}>{item.time}</span></article>)}
                {visibleHandoffs.length === 0 && <div className="empty-state"><strong>No handoffs in this view</strong><span>Choose another role or pathway stage to see pending work.</span></div>}
              </div>
              <button className="all-handoffs" onClick={() => { setActiveRole('All roles'); setActiveStage('all'); }}>Show all handoffs <Icon name="arrow" size={14}/></button>
            </section>}
          </div>}
          {(isOverview || activeView === 'departments') && <AnalyticsCharts/>}
          {showDrives && <section className="drives-section" id="drives">
            <div className="section-heading drive-heading"><div><h2>{activeView === 'drives' ? 'Active placement drives' : 'Recent placement drives'}</h2><p>Applications, selections, and the latest update.</p></div><div className="drive-controls"><span className="filtered-label">{visibleDrives.length} drives</span><button className="clear-filter" onClick={() => { setActiveStage('all'); setActiveRole('All roles'); setSearch(''); }}>Clear filters</button></div></div>
            <div className="drive-table-wrap"><table className="drive-table"><thead><tr><th>COMPANY &amp; ROLE</th><th>APPLICATIONS</th><th>SELECTED</th><th>CURRENT STAGE</th><th>LAST UPDATED</th><th><span className="sr-only">Open drive</span></th></tr></thead><tbody>
              {visibleDrives.map((drive) => <tr key={drive.company}><td><span className={'company-initial ' + drive.tone}>{drive.mark}</span><span className="company-info"><strong>{drive.company}</strong><small>{drive.role}</small></span></td><td className="numeric-cell">{drive.applications}</td><td className="numeric-cell">{drive.selected}</td><td><span className={'stage-tag ' + drive.stage}><i/>{stageLabel(drive.stage)}</span></td><td className="updated-cell">{drive.updated}</td><td><button className="row-open" aria-label={'Filter to ' + drive.company + ' drive stage'} onClick={() => setActiveStage(drive.stage)}><Icon name="arrow" size={14}/></button></td></tr>)}
            </tbody></table>{visibleDrives.length === 0 && <div className="empty-state drive-empty"><strong>No drives match this view</strong><span>Clear the stage or search filter to see all placement drives.</span></div>}</div>
            <div className="mobile-drive-list">{visibleDrives.map((drive) => <article className="mobile-drive-row" key={drive.company}>
              <div className="mobile-drive-head"><span className={'company-initial ' + drive.tone}>{drive.mark}</span><span className="company-info"><strong>{drive.company}</strong><small>{drive.role}</small></span><button className="row-open" aria-label={'Filter to ' + drive.company + ' drive stage'} onClick={() => setActiveStage(drive.stage)}><Icon name="arrow" size={14}/></button></div>
              <div className="mobile-drive-meta"><span><b>{drive.applications}</b> applications</span><span><b>{drive.selected}</b> selected</span></div><span className={'stage-tag ' + drive.stage}><i/>{stageLabel(drive.stage)}</span>
            </article>)}{visibleDrives.length === 0 && <div className="empty-state"><strong>No drives match this view</strong><span>Clear the stage or search filter to see all placement drives.</span></div>}</div>
          </section>}
          <footer className="page-footer"><span>CareerForge · KR Mangalam University placement management</span><a className="back-to-top" href="#top" aria-label="Back to top" title="Back to top"><Icon name="up" size={17}/></a></footer>
        </div>
      </main>
    </div>
  );
}
export default App;
