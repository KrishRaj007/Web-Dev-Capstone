import { useEffect, useState } from 'react';

const roles = {
  student: {
    title: 'Student workspace', person: 'Maya Patel', initials: 'MP',
    subtitle: 'Your next opportunity is one clear step away.',
    nav: ['Overview', 'Find drives', 'My applications', 'Interviews', 'Offers'],
    notice: 'Your profile is 85% complete. Add your latest project to help recruiters get to know you.',
    action: 'Complete profile',
  },
  recruiter: {
    title: 'Recruiter workspace', person: 'Jordan Lee', initials: 'JL',
    subtitle: 'Keep every candidate moving through your hiring drive.',
    nav: ['Overview', 'My drives', 'Applicants', 'Interview plan', 'Shortlist'],
    notice: 'Google Software Engineer drive closes in 5 days. 12 eligible applicants have not been reviewed.',
    action: 'Review applicants',
  },
  coordinator: {
    title: 'Coordinator workspace', person: 'Avery Kim', initials: 'AK',
    subtitle: 'Bring students and recruiters together for the next step.',
    nav: ['Overview', 'Interview schedule', 'Handoffs', 'Students', 'Recruiters'],
    notice: 'Two interview panels still need a room assignment for tomorrow.',
    action: 'Open schedule',
  },
};

const driveRows = [
  { company: 'Google', role: 'Software Engineer', type: 'Full time', match: '92%', deadline: 'Dec 08', tone: 'google' },
  { company: 'Deloitte', role: 'Business Analyst', type: 'Full time', match: '86%', deadline: 'Dec 10', tone: 'deloitte' },
  { company: 'Atlassian', role: 'Product Associate', type: 'Internship', match: '81%', deadline: 'Dec 12', tone: 'atlassian' },
];

const initialApplications = [
  { company: 'Google', role: 'Software Engineer', stage: 'Interview', tone: 'interview', date: 'Dec 04, 10:30 AM' },
  { company: 'Deloitte', role: 'Business Analyst', stage: 'In review', tone: 'review', date: 'Submitted Nov 26' },
  { company: 'Atlassian', role: 'Product Associate', stage: 'Applied', tone: 'applied', date: 'Submitted Nov 24' },
];

const candidateRows = [
  { name: 'Maya Patel', initials: 'MP', branch: 'Computer Science', score: '9.1', status: 'New applicant', tone: 'applied' },
  { name: 'Rohan Shah', initials: 'RS', branch: 'Information Systems', score: '8.8', status: 'New applicant', tone: 'applied' },
  { name: 'Zara Thomas', initials: 'ZT', branch: 'Computer Science', score: '8.6', status: 'Shortlisted', tone: 'interview' },
];

const scheduleRows = [
  { time: '10:00 AM', student: 'Maya Patel', company: 'Google', role: 'Software Engineer', room: 'Panel room 2', tone: 'interview' },
  { time: '11:30 AM', student: 'Rohan Shah', company: 'Deloitte', role: 'Business Analyst', room: 'Room pending', tone: 'review' },
  { time: '02:00 PM', student: 'Zara Thomas', company: 'Atlassian', role: 'Product Associate', room: 'Virtual · Link ready', tone: 'applied' },
];

function Badge({ children, tone = 'applied' }) {
  return <span className={'role-badge ' + tone}><i />{children}</span>;
}

function RoleDashboard({ role }) {
  const config = roles[role];
  const [applied, setApplied] = useState([]);
  useEffect(() => { document.title = `CareerForge · ${config.title}`; }, [config.title]);
  return <div className="role-shell">
    <aside className="role-sidebar">
      <a className="brand" href="/" aria-label="CareerForge admin overview"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 25V8h7l8 10V8h7v17h-7l-8-10v10H5Z" fill="currentColor"/><path d="M20 8h7" stroke="#E9B45E" strokeWidth="2.5"/></svg></span><span>careerforge</span></a>
      <div className="role-workspace"><span>{config.initials}</span><div><strong>Northstar University</strong><small>{role[0].toUpperCase() + role.slice(1)} portal</small></div></div>
      <div className="role-nav-label">YOUR WORKSPACE</div>
      <nav className="role-nav" aria-label={config.title}>{config.nav.map((label, i) => <a key={label} className={i === 0 ? 'active' : ''} href="#role-main"><span className="role-nav-dot">{String(i + 1).padStart(2, '0')}</span>{label}</a>)}</nav>
      <div className="role-side-foot"><span className="status-signal"/><div><strong>Fall semester 2025</strong><small>Placement season active</small></div></div>
    </aside>
    <main className="role-main" id="role-main">
      <header className="role-topbar"><div className="role-breadcrumb">Northstar University <b>/</b> <strong>{config.title}</strong></div><div className="role-user"><span>{config.initials}</span><div><strong>{config.person}</strong><small>{role[0].toUpperCase() + role.slice(1)}</small></div></div></header>
      <div className="role-content">
        <div className="sample-notice"><span className="notice-mark">i</span><span><strong>Preview workspace</strong> — Sample records shown for the {role} experience.</span></div>
        <section className="role-heading"><div><p className="role-date">MONDAY, DECEMBER 1</p><h1>{config.title}</h1><p>{config.subtitle}</p></div><span className="role-term">Fall semester 2025</span></section>
        <div className="role-alert"><span className="role-alert-mark">!</span><p>{config.notice}</p><button onClick={() => document.getElementById('role-primary')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{config.action}<b> →</b></button></div>
        {role === 'student' && <StudentContent applied={applied} onApply={(company) => setApplied((list) => [...list, company])}/>}
        {role === 'recruiter' && <RecruiterContent/>}
        {role === 'coordinator' && <CoordinatorContent/>}
        <footer className="role-footer"><span>CareerForge · University placement management</span><a href="/">Placement office overview →</a></footer>
      </div>
    </main>
  </div>;
}

function StudentContent({ applied, onApply }) {
  return <>
    <section className="role-metric-strip"><div><span>Applications sent</span><strong>04</strong><small>Across 3 companies</small></div><div><span>In progress</span><strong>03</strong><small>1 interview · 2 in review</small></div><div><span>Upcoming</span><strong>01</strong><small>Interview this week</small></div></section>
    <section className="role-panel role-drive-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Drives that match your profile</h2><p>Based on your branch, skills, and academic profile.</p></div><a href="#role-primary">View all drives →</a></div><div className="role-drive-list">{driveRows.map((drive) => <article className="role-drive-row" key={drive.company}><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div className="role-row-main"><strong>{drive.company}</strong><span>{drive.role}</span></div><span className="role-drive-type">{drive.type}</span><span className="role-match"><b>{drive.match}</b><small>profile match</small></span><span className="role-deadline">Apply by <b>{drive.deadline}</b></span><button className="role-action-button" disabled={applied.includes(drive.company)} onClick={() => onApply(drive.company)}>{applied.includes(drive.company) ? 'Applied' : 'View drive'}</button></article>)}</div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>My application progress</h2><p>Track your submitted applications and next steps.</p></div><a href="#role-primary">All applications →</a></div><div className="role-application-list">{initialApplications.map((app) => <div className="role-application-row" key={app.company}><span className={'role-company-mark ' + app.company.toLowerCase()}>{app.company[0]}</span><div className="role-row-main"><strong>{app.company}</strong><span>{app.role}</span></div><Badge tone={app.tone}>{app.stage}</Badge><span className="role-row-date">{app.date}</span><button className="role-arrow" aria-label={'Open ' + app.company + ' application'}>→</button></div>)}</div></section>
  </>;
}

function RecruiterContent() {
  return <>
    <section className="role-metric-strip"><div><span>Active drives</span><strong>03</strong><small>Across campus</small></div><div><span>Applications</span><strong>186</strong><small>+24 this week</small></div><div><span>Need review</span><strong>12</strong><small>Oldest received 2 days ago</small></div></section>
    <section className="role-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Applicant review queue</h2><p>Eligible applicants waiting for your review.</p></div><a href="#role-primary">Manage pipeline →</a></div><div className="role-table-wrap"><table className="role-table"><thead><tr><th>STUDENT</th><th>BRANCH</th><th>CGPA</th><th>STATUS</th><th>NEXT STEP</th></tr></thead><tbody>{candidateRows.map((candidate) => <tr key={candidate.name}><td><span className="candidate-cell"><i>{candidate.initials}</i><strong>{candidate.name}</strong></span></td><td>{candidate.branch}</td><td>{candidate.score}</td><td><Badge tone={candidate.tone}>{candidate.status}</Badge></td><td><button className="role-text-action">Review profile →</button></td></tr>)}</tbody></table></div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>Your placement drives</h2><p>Applications and hiring progress at a glance.</p></div><button className="role-action-button">+ Create drive</button></div><div className="role-drive-list">{driveRows.slice(0, 2).map((drive, i) => <article className="role-drive-row" key={drive.company}><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div className="role-row-main"><strong>{drive.company}</strong><span>{drive.role}</span></div><span className="role-drive-type">{i ? '62' : '86'} applicants</span><span className="role-match"><b>{i ? '14' : '21'}</b><small>shortlisted</small></span><span className="role-deadline">Closes <b>{drive.deadline}</b></span><button className="role-arrow" aria-label={'Open ' + drive.company + ' drive'}>→</button></article>)}</div></section>
  </>;
}

function CoordinatorContent() {
  return <>
    <section className="role-metric-strip"><div><span>Scheduled today</span><strong>08</strong><small>Across 3 companies</small></div><div><span>Need a room</span><strong>02</strong><small>Tomorrow's interview panels</small></div><div><span>Open handoffs</span><strong>05</strong><small>2 waiting over one day</small></div></section>
    <section className="role-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Today's interview schedule</h2><p>Make sure each candidate and hiring team knows where to meet.</p></div><a href="#role-primary">Full schedule →</a></div><div className="role-schedule-list">{scheduleRows.map((item) => <article className="role-schedule-row" key={item.time}><time>{item.time}</time><div className="role-schedule-rule"/><div className="role-schedule-info"><strong>{item.student}</strong><span>{item.company} · {item.role}</span></div><span className="role-schedule-room">{item.room}</span><Badge tone={item.tone}>{item.room === 'Room pending' ? 'Needs room' : 'Confirmed'}</Badge><button className="role-arrow" aria-label={'Manage interview at ' + item.time}>→</button></article>)}</div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>Handoffs to coordinate</h2><p>Follow up where student, recruiter, or placement-office action is needed.</p></div><a href="#role-primary">All handoffs →</a></div><div className="role-handoff-grid"><article><Badge tone="review">Recruiter → Coordinator</Badge><strong>Google · Interview panel</strong><span>Confirm 2 panel members for Dec 4.</span><button className="role-text-action">Assign panel →</button></article><article><Badge tone="applied">Coordinator → Student</Badge><strong>Deloitte · Candidate briefing</strong><span>Share location with 4 shortlisted students.</span><button className="role-text-action">Send briefing →</button></article><article><Badge tone="interview">Student → Coordinator</Badge><strong>Atlassian · Availability</strong><span>1 student has not confirmed their slot.</span><button className="role-text-action">Follow up →</button></article></div></section>
  </>;
}

export default RoleDashboard;
