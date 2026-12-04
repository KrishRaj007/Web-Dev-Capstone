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
  { company: 'Google', role: 'Software Engineer', type: 'Full time', match: '92%', deadline: 'Dec 08', tone: 'google', location: 'Bengaluru · Hybrid', compensation: '₹18–24 LPA', summary: 'Build and maintain software that helps people find and organize information. Work with product and engineering teams on scalable services.', eligibility: 'B.E./B.Tech in Computer Science or IT, 7.0+ CGPA, no active backlogs.' },
  { company: 'Deloitte', role: 'Business Analyst', type: 'Full time', match: '86%', deadline: 'Dec 10', tone: 'deloitte', location: 'Gurugram · On-site', compensation: '₹9–12 LPA', summary: 'Help client teams solve business problems through research, process analysis, and clear recommendations.', eligibility: 'Bachelor’s degree in Business, Engineering, or related field; 6.5+ CGPA.' },
  { company: 'Atlassian', role: 'Product Associate', type: 'Internship', match: '81%', deadline: 'Dec 12', tone: 'atlassian', location: 'Remote · India', compensation: '₹65,000 / month', summary: 'Partner with product managers and designers to improve collaboration tools used by distributed teams.', eligibility: 'Pre-final year student in Computer Science, Design, or Business; portfolio or project work preferred.' },
  { company: 'Amazon', role: 'SDE Intern', type: 'Internship', match: '78%', deadline: 'Dec 14', tone: 'google', location: 'Bengaluru · Hybrid', compensation: '₹80,000 / month', summary: 'Join a small engineering team to build and test customer-facing features during a twelve-week internship.', eligibility: 'Pre-final year B.E./B.Tech in Computer Science or IT; data structures fundamentals.' },
  { company: 'Infosys', role: 'Systems Engineer', type: 'Full time', match: '74%', deadline: 'Dec 16', tone: 'deloitte', location: 'Pune · On-site', compensation: '₹6.5–8 LPA', summary: 'Develop, test, and support software solutions for enterprise clients across multiple industries.', eligibility: 'B.E./B.Tech or MCA; 6.0+ CGPA and no active backlogs.' },
];

const initialRecruiterDrives = driveRows.slice(0, 3).map((drive, index) => ({
  ...drive,
  id: `drive-${index + 1}`,
  deadlineDate: `2025-12-${String(8 + index * 2).padStart(2, '0')}`,
  applicationWindow: '2 weeks',
}));

const emptyDriveForm = {
  company: '', role: '', compensation: '', summary: '', location: '',
  applicationWindow: '2 weeks', deadlineDate: '', eligibility: '', type: 'Full time',
};

const initialApplications = [
  { company: 'Google', role: 'Software Engineer', stage: 'Interview', tone: 'interview', date: 'Dec 04, 10:30 AM' },
  { company: 'Deloitte', role: 'Business Analyst', stage: 'In review', tone: 'review', date: 'Submitted Nov 26' },
  { company: 'Atlassian', role: 'Product Associate', stage: 'Applied', tone: 'applied', date: 'Submitted Nov 24' },
  { company: 'Google', role: 'Data Engineer', stage: 'In review', tone: 'review', date: 'Submitted Nov 21' },
];

const candidateRows = [
  { id: 'student-maya', name: 'Maya Patel', initials: 'MP', branch: 'Computer Science', score: '9.1', status: 'New applicant', tone: 'applied', driveId: 'drive-1' },
  { id: 'student-rohan', name: 'Rohan Shah', initials: 'RS', branch: 'Information Systems', score: '8.8', status: 'New applicant', tone: 'applied', driveId: 'drive-1' },
  { id: 'student-zara', name: 'Zara Thomas', initials: 'ZT', branch: 'Computer Science', score: '8.6', status: 'Shortlisted', tone: 'interview', driveId: 'drive-2' },
];

const scheduleRows = [
  { time: '10:00 AM', student: 'Maya Patel', company: 'Google', role: 'Software Engineer', room: 'Panel room 2', tone: 'interview' },
  { time: '10:30 AM', student: 'Rohan Shah', company: 'Deloitte', role: 'Business Analyst', room: 'Room pending', tone: 'review' },
  { time: '11:00 AM', student: 'Zara Thomas', company: 'Atlassian', role: 'Product Associate', room: 'Virtual · Link ready', tone: 'applied' },
  { time: '11:30 AM', student: 'Arjun Mehta', company: 'Google', role: 'Software Engineer', room: 'Panel room 1', tone: 'interview' },
  { time: '01:00 PM', student: 'Nisha Kapoor', company: 'Deloitte', role: 'Business Analyst', room: 'Room pending', tone: 'review' },
  { time: '02:00 PM', student: 'Kabir Singh', company: 'Atlassian', role: 'Product Associate', room: 'Virtual · Link ready', tone: 'applied' },
  { time: '02:30 PM', student: 'Anaya Rao', company: 'Google', role: 'Software Engineer', room: 'Panel room 2', tone: 'interview' },
  { time: '03:30 PM', student: 'Dev Malhotra', company: 'Deloitte', role: 'Business Analyst', room: 'Panel room 1', tone: 'review' },
];

const handoffRows = [
  { direction: 'Recruiter → Coordinator', company: 'Google', subject: 'Interview panel', detail: 'Confirm 2 panel members for Dec 4.', action: 'Assign panel', tone: 'review' },
  { direction: 'Coordinator → Student', company: 'Deloitte', subject: 'Candidate briefing', detail: 'Share location with 4 shortlisted students.', action: 'Send briefing', tone: 'applied' },
  { direction: 'Student → Coordinator', company: 'Atlassian', subject: 'Availability', detail: '1 student has not confirmed their slot.', action: 'Follow up', tone: 'interview' },
  { direction: 'Recruiter → Coordinator', company: 'Deloitte', subject: 'Room assignment', detail: 'Two panels need a room for tomorrow.', action: 'Find a room', tone: 'review' },
  { direction: 'Coordinator → Recruiter', company: 'Google', subject: 'Shortlist update', detail: 'Review 3 candidates before the panel.', action: 'Share update', tone: 'applied' },
];

function Badge({ children, tone = 'applied' }) {
  return <span className={'role-badge ' + tone}><i />{children}</span>;
}

function RoleDashboard({ role }) {
  const config = roles[role];
  const [applied, setApplied] = useState([]);
  const [applications, setApplications] = useState(initialApplications);
  const [studentDialog, setStudentDialog] = useState(null);
  const [recruiterDialog, setRecruiterDialog] = useState(null);
  const [recruiterDrives, setRecruiterDrives] = useState(initialRecruiterDrives);
  const [driveForm, setDriveForm] = useState(emptyDriveForm);
  const [coordinatorDialog, setCoordinatorDialog] = useState(null);
  useEffect(() => { document.title = `CareerForge · ${config.title}`; }, [config.title]);
  useEffect(() => {
    if (!studentDialog) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setStudentDialog(null); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [studentDialog]);
  useEffect(() => {
    if (!recruiterDialog) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setRecruiterDialog(null); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', closeOnEscape); };
  }, [recruiterDialog]);
  useEffect(() => {
    if (!coordinatorDialog) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setCoordinatorDialog(null); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', closeOnEscape); };
  }, [coordinatorDialog]);
  const openCreateDrive = () => { setDriveForm(emptyDriveForm); setRecruiterDialog({ type: 'drive-form' }); };
  const openEditDrive = (drive) => {
    setDriveForm({ company: drive.company, role: drive.role, compensation: drive.compensation, summary: drive.summary, location: drive.location, applicationWindow: drive.applicationWindow || '2 weeks', deadlineDate: drive.deadlineDate || '', eligibility: drive.eligibility, type: drive.type });
    setRecruiterDialog({ type: 'drive-form', driveId: drive.id });
  };
  const saveDrive = (event) => {
    event.preventDefault();
    const deadline = driveForm.deadlineDate ? new Date(`${driveForm.deadlineDate}T12:00:00`).toLocaleDateString('en-IN', { month: 'short', day: '2-digit' }) : 'Not set';
    const nextDrive = { ...driveForm, deadline, match: '—', tone: 'google' };
    if (recruiterDialog.driveId) setRecruiterDrives((current) => current.map((drive) => drive.id === recruiterDialog.driveId ? { ...drive, ...nextDrive } : drive));
    else setRecruiterDrives((current) => [...current, { ...nextDrive, id: `drive-${Date.now()}` }]);
    setRecruiterDialog(null);
  };
  const handleAlertAction = () => role === 'recruiter'
    ? setRecruiterDialog({ type: 'applicants', driveId: recruiterDrives[0]?.id })
    : role === 'coordinator' ? setCoordinatorDialog({ type: 'schedule' })
      : document.getElementById('role-primary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const applyToDrive = (drive) => {
    const driveId = `${drive.company}:${drive.role}`;
    if (applied.includes(driveId)) return;
    setApplied((current) => [...current, driveId]);
    setApplications((current) => [...current, { company: drive.company, role: drive.role, stage: 'Applied', tone: 'applied', date: 'Submitted just now' }]);
    setStudentDialog(null);
  };
  return <div className="role-shell">
    <aside className="role-sidebar">
      <a className="brand" href="/" aria-label="CareerForge admin overview"><span>CareerForge</span></a>
      <div className="role-workspace"><span>{config.initials}</span><div><strong>KR Mangalam University</strong><small>{role[0].toUpperCase() + role.slice(1)} portal</small></div></div>
      <div className="role-nav-label">YOUR WORKSPACE</div>
      <nav className="role-nav" aria-label={config.title}>{config.nav.map((label, i) => <a key={label} className={i === 0 ? 'active' : ''} href="#role-main"><span className="role-nav-dot">{String(i + 1).padStart(2, '0')}</span>{label}</a>)}</nav>
      <div className="role-side-foot"><span className="status-signal"/><div><strong>Fall semester 2025</strong><small>Placement season active</small></div></div>
    </aside>
    <main className="role-main" id="role-main">
      <header className="role-topbar"><div className="role-breadcrumb">KR Mangalam University <b>/</b> <strong>{config.title}</strong></div><div className="role-user"><span>{config.initials}</span><div><strong>{config.person}</strong><small>{role[0].toUpperCase() + role.slice(1)}</small></div></div></header>
      <div className="role-content">
        <div className="sample-notice"><span className="notice-mark">i</span><span><strong>Preview workspace</strong> — Sample records shown for the {role} experience.</span></div>
        <section className="role-heading"><div><p className="role-date">MONDAY, DECEMBER 1</p><h1>{config.title}</h1><p>{config.subtitle}</p></div><span className="role-term">Fall semester 2025</span></section>
        <div className="role-alert"><span className="role-alert-mark">!</span><p>{config.notice}</p><button onClick={handleAlertAction}>{config.action}<b> →</b></button></div>
        {role === 'student' && <StudentContent applied={applied} applications={applications} onApply={applyToDrive} onOpenDialog={setStudentDialog}/>}
        {role === 'recruiter' && <RecruiterContent drives={recruiterDrives} onCreateDrive={openCreateDrive} onReviewApplicants={(driveId) => setRecruiterDialog({ type: 'applicants', driveId })} onManagePipeline={() => setRecruiterDialog({ type: 'pipeline' })} onViewDrive={(drive) => setRecruiterDialog({ type: 'drive-details', drive })}/>}
        {role === 'coordinator' && <CoordinatorContent onOpenDialog={setCoordinatorDialog}/>}
        <footer className="role-footer"><span>CareerForge · KR Mangalam University placement management</span></footer>
      </div>
    </main>
    {role === 'student' && <StudentDialog dialog={studentDialog} applications={applications} applied={applied} onClose={() => setStudentDialog(null)} onViewDrive={(drive) => setStudentDialog({ type: 'drive', drive })} onApply={applyToDrive}/>}
    {role === 'recruiter' && <RecruiterDialog dialog={recruiterDialog} drives={recruiterDrives} form={driveForm} setForm={setDriveForm} onClose={() => setRecruiterDialog(null)} onSave={saveDrive} onEdit={openEditDrive} onView={(drive) => setRecruiterDialog({ type: 'drive-details', drive })} onDelete={(id) => setRecruiterDialog({ type: 'delete-drive', driveId: id })} onConfirmDelete={() => { setRecruiterDrives((current) => current.filter((drive) => drive.id !== recruiterDialog.driveId)); setRecruiterDialog(null); }} onReview={(driveId) => setRecruiterDialog({ type: 'applicants', driveId })}/>}
    {role === 'coordinator' && <CoordinatorDialog dialog={coordinatorDialog} onClose={() => setCoordinatorDialog(null)}/>}
  </div>;
}

function StudentContent({ applied, applications, onApply, onOpenDialog }) {
  const companyCount = new Set(applications.map((application) => application.company)).size;
  const inProgress = applications.filter((application) => application.stage !== 'Applied').length;
  const interviewCount = applications.filter((application) => application.stage === 'Interview').length;
  const reviewCount = applications.filter((application) => application.stage === 'In review').length;
  return <>
    <section className="role-metric-strip"><div><span>Applications sent</span><strong>{String(applications.length).padStart(2, '0')}</strong><small>Across {companyCount} companies</small></div><div><span>In progress</span><strong>{String(inProgress).padStart(2, '0')}</strong><small>{interviewCount} interview · {reviewCount} in review</small></div><div><span>Upcoming</span><strong>01</strong><small>Interview this week</small></div></section>
    <section className="role-panel role-drive-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Drives that match your profile</h2><p>Based on your branch, skills, and academic profile.</p></div><button className="role-panel-link" onClick={() => onOpenDialog({ type: 'drives' })}>View all drives <b>→</b></button></div><div className="role-drive-list">{driveRows.slice(0, 3).map((drive) => <article className="role-drive-row" key={`${drive.company}-${drive.role}`}><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div className="role-row-main"><strong>{drive.company}</strong><span>{drive.role}</span></div><span className="role-drive-type">{drive.type}</span><span className="role-match"><b>{drive.match}</b><small>profile match</small></span><span className="role-deadline">Apply by <b>{drive.deadline}</b></span><button className="role-action-button" onClick={() => onOpenDialog({ type: 'drive', drive })}>View details</button></article>)}</div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>My application progress</h2><p>Track your submitted applications and next steps.</p></div><button className="role-panel-link" onClick={() => onOpenDialog({ type: 'applications' })}>All applications <b>→</b></button></div><div className="role-application-list">{applications.slice(0, 3).map((app, index) => <div className="role-application-row" key={`${app.company}-${app.role}-${index}`}><span className={'role-company-mark ' + app.company.toLowerCase()}>{app.company[0]}</span><div className="role-row-main"><strong>{app.company}</strong><span>{app.role}</span></div><Badge tone={app.tone}>{app.stage}</Badge><span className="role-row-date">{app.date}</span><button className="role-arrow" aria-label={'Open ' + app.company + ' application'} onClick={() => onOpenDialog({ type: 'application', application: app })}>→</button></div>)}</div></section>
  </>;
}

function StudentDialog({ dialog, applications, applied, onClose, onViewDrive, onApply }) {
  if (!dialog) return null;
  const driveId = dialog.type === 'drive' ? `${dialog.drive.company}:${dialog.drive.role}` : '';
  const alreadyApplied = driveId && applied.includes(driveId);
  const title = dialog.type === 'drives' ? 'All matching drives'
    : dialog.type === 'applications' ? 'All applications'
      : dialog.type === 'application' ? 'Application details'
        : dialog.drive.role;
  return <div className="role-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="role-modal" role="dialog" aria-modal="true" aria-labelledby="student-dialog-title" tabIndex={-1}>
      <header className="role-modal-header"><div><p>STUDENT WORKSPACE</p><h2 id="student-dialog-title">{title}</h2><span>{dialog.type === 'drive' ? `${dialog.drive.company} · ${dialog.drive.type}` : dialog.type === 'application' ? `${dialog.application.company} · ${dialog.application.role}` : 'Sample placement records'}</span></div><button className="role-modal-close" onClick={onClose} aria-label="Close dialog" autoFocus>×</button></header>
      {dialog.type === 'drives' && <div className="role-modal-body"><p className="role-modal-intro">Explore all open opportunities matched to your student profile.</p><div className="role-dialog-drive-list">{driveRows.map((drive) => <article className="role-dialog-drive" key={`${drive.company}-${drive.role}`}><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div className="role-row-main"><strong>{drive.company}</strong><span>{drive.role} · {drive.type}</span></div><span className="role-match"><b>{drive.match}</b><small>profile match</small></span><span className="role-deadline">Apply by <b>{drive.deadline}</b></span><button className="role-action-button" onClick={() => onViewDrive(drive)}>View details</button></article>)}</div></div>}
      {dialog.type === 'applications' && <div className="role-modal-body"><p className="role-modal-intro">Your applications and their latest status.</p><div className="role-dialog-application-list">{applications.map((application, index) => <article className="role-dialog-application" key={`${application.company}-${application.role}-${index}`}><span className={'role-company-mark ' + application.company.toLowerCase()}>{application.company[0]}</span><div className="role-row-main"><strong>{application.company}</strong><span>{application.role}</span></div><Badge tone={application.tone}>{application.stage}</Badge><span className="role-row-date">{application.date}</span></article>)}</div></div>}
      {dialog.type === 'drive' && <div className="role-modal-body"><div className="role-drive-summary"><span className={'role-company-mark ' + dialog.drive.tone}>{dialog.drive.company[0]}</span><div><strong>{dialog.drive.company}</strong><span>{dialog.drive.role}</span></div><Badge tone="applied">{dialog.drive.type}</Badge></div><p className="role-modal-intro">{dialog.drive.summary}</p><dl className="role-drive-facts"><div><dt>Location</dt><dd>{dialog.drive.location}</dd></div><div><dt>Compensation</dt><dd>{dialog.drive.compensation}</dd></div><div><dt>Apply by</dt><dd>{dialog.drive.deadline}</dd></div><div><dt>Profile match</dt><dd>{dialog.drive.match}</dd></div></dl><div className="role-eligibility"><h3>Eligibility</h3><p>{dialog.drive.eligibility}</p></div><div className="role-modal-actions"><button className="role-action-button secondary-action" onClick={onClose}>Close</button><button className="role-action-button" disabled={alreadyApplied} onClick={() => onApply(dialog.drive)}>{alreadyApplied ? 'Application submitted' : 'Apply to this drive'}</button></div></div>}
      {dialog.type === 'application' && <div className="role-modal-body"><div className="role-drive-summary"><span className={'role-company-mark ' + dialog.application.company.toLowerCase()}>{dialog.application.company[0]}</span><div><strong>{dialog.application.company}</strong><span>{dialog.application.role}</span></div><Badge tone={dialog.application.tone}>{dialog.application.stage}</Badge></div><dl className="role-drive-facts"><div><dt>Latest update</dt><dd>{dialog.application.date}</dd></div><div><dt>Next step</dt><dd>{dialog.application.stage === 'Interview' ? 'Attend your scheduled interview.' : dialog.application.stage === 'In review' ? 'The recruiter is reviewing your application.' : 'Your application has been received.'}</dd></div></dl><div className="role-modal-actions"><button className="role-action-button" onClick={onClose}>Done</button></div></div>}
    </section>
  </div>;
}

function RecruiterContent({ drives, onCreateDrive, onReviewApplicants, onManagePipeline, onViewDrive }) {
  return <>
    <section className="role-metric-strip"><div><span>Active drives</span><strong>{String(drives.length).padStart(2, '0')}</strong><small>Across campus</small></div><div><span>Applications</span><strong>186</strong><small>+24 this week</small></div><div><span>Need review</span><strong>12</strong><small>Oldest received 2 days ago</small></div></section>
    <section className="role-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Applicant review queue</h2><p>Eligible applicants waiting for your review.</p></div><button className="role-panel-link" onClick={onManagePipeline}>Manage pipeline <b>→</b></button></div><div className="role-table-wrap"><table className="role-table"><thead><tr><th>STUDENT</th><th>BRANCH</th><th>CGPA</th><th>STATUS</th><th>NEXT STEP</th></tr></thead><tbody>{candidateRows.map((candidate) => <tr key={candidate.name}><td><span className="candidate-cell"><i>{candidate.initials}</i><strong>{candidate.name}</strong></span></td><td>{candidate.branch}</td><td>{candidate.score}</td><td><Badge tone={candidate.tone}>{candidate.status}</Badge></td><td><button className="role-text-action" onClick={() => onReviewApplicants(candidate.driveId)}>Review profile →</button></td></tr>)}</tbody></table></div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>Your placement drives</h2><p>Applications and hiring progress at a glance.</p></div><button className="role-action-button" onClick={onCreateDrive}>+ Create drive</button></div><div className="role-drive-list">{drives.slice(0, 3).map((drive, i) => <article className="role-drive-row" key={drive.id}><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div className="role-row-main"><strong>{drive.company}</strong><span>{drive.role}</span></div><span className="role-drive-type">{[86, 62, 38][i] || 0} applicants</span><span className="role-match"><b>{[21, 14, 8][i] || 0}</b><small>shortlisted</small></span><span className="role-deadline">Closes <b>{drive.deadline}</b></span><button className="role-arrow" aria-label={'View ' + drive.company + ' drive details'} onClick={() => onViewDrive(drive)}>→</button></article>)}{!drives.length && <p className="role-modal-intro">No placement drives yet. Create the first drive to get started.</p>}</div></section>
  </>;
}

function RecruiterDialog({ dialog, drives, form, setForm, onClose, onSave, onEdit, onView, onDelete, onConfirmDelete, onReview }) {
  if (!dialog) return null;
  const selectedDrive = drives.find((drive) => drive.id === dialog.driveId) || drives[0];
  const applicants = candidateRows.filter((candidate) => candidate.driveId === dialog.driveId);
  const title = dialog.type === 'applicants' ? 'Review applicants'
    : dialog.type === 'pipeline' ? 'Manage pipeline'
      : dialog.type === 'drive-form' ? (dialog.driveId ? 'Update placement drive' : 'Create placement drive')
        : dialog.type === 'delete-drive' ? 'Delete placement drive'
          : dialog.drive?.role || 'Drive details';
  return <div className="role-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="role-modal recruiter-modal" role="dialog" aria-modal="true" aria-labelledby="recruiter-dialog-title" tabIndex={-1}>
      <header className="role-modal-header"><div><p>RECRUITER WORKSPACE</p><h2 id="recruiter-dialog-title">{title}</h2><span>{dialog.type === 'applicants' ? 'Applicants grouped by placement drive' : dialog.type === 'pipeline' ? 'View and update every active job drive' : 'Sample workspace records'}</span></div><button className="role-modal-close" onClick={onClose} aria-label="Close dialog" autoFocus>×</button></header>
      {dialog.type === 'applicants' && <div className="role-modal-body"><label className="recruiter-field">Select job role<select value={dialog.driveId || ''} onChange={(event) => onReview(event.target.value)}>{drives.map((drive) => <option value={drive.id} key={drive.id}>{drive.company} · {drive.role}</option>)}</select></label><p className="role-modal-intro">{applicants.length} applicants are shown for {selectedDrive ? `${selectedDrive.company} · ${selectedDrive.role}` : 'this drive'}.</p><div className="recruiter-applicant-list">{applicants.length ? applicants.map((candidate) => <article key={candidate.id}><span className="candidate-cell"><i>{candidate.initials}</i><strong>{candidate.name}</strong></span><span>{candidate.branch}</span><span>{candidate.score} CGPA</span><Badge tone={candidate.tone}>{candidate.status}</Badge></article>) : <p className="role-modal-intro">No sample applicants are attached to this drive yet.</p>}</div></div>}
      {dialog.type === 'pipeline' && <div className="role-modal-body"><p className="role-modal-intro">Open a drive to inspect all job fields, update details, or remove it from the pipeline.</p><div className="pipeline-list">{drives.map((drive) => <article key={drive.id}><div className="pipeline-drive-title"><span className={'role-company-mark ' + drive.tone}>{drive.company[0]}</span><div><strong>{drive.company}</strong><span>{drive.role}</span></div></div><div className="pipeline-meta"><span>{drive.compensation || 'CTC not set'}</span><span>{drive.type}</span><span>{drive.location || 'Location not set'}</span><span>Closes {drive.deadline}</span></div><div className="pipeline-actions"><button className="role-text-action" onClick={() => onView(drive)}>Details</button><button className="role-text-action" onClick={() => onReview(drive.id)}>Applicants</button><button className="role-action-button secondary-action" onClick={() => onEdit(drive)}>Edit</button><button className="role-text-action danger-action" onClick={() => onDelete(drive.id)}>Delete</button></div></article>)}{!drives.length && <p className="role-modal-intro">No drives in the pipeline.</p>}</div><div className="role-modal-actions"><button className="role-action-button" onClick={onClose}>Done</button></div></div>}
      {dialog.type === 'drive-form' && <form className="role-modal-body recruiter-form" onSubmit={onSave}><p className="role-modal-intro">Add the job details students will use to decide whether to apply.</p><div className="recruiter-form-grid">
        <label className="recruiter-field">Company name<input required value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="e.g. Google" /></label>
        <label className="recruiter-field">Job role<input required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="e.g. Software Engineer" /></label>
        <label className="recruiter-field">CTC / compensation<input required value={form.compensation} onChange={(event) => setForm({ ...form, compensation: event.target.value })} placeholder="e.g. ₹12 LPA" /></label>
        <label className="recruiter-field">Location<input required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="City or remote" /></label>
        <label className="recruiter-field">Application duration<select value={form.applicationWindow} onChange={(event) => setForm({ ...form, applicationWindow: event.target.value })}><option>1 week</option><option>2 weeks</option><option>3 weeks</option><option>1 month</option><option>Custom</option></select></label>
        <label className="recruiter-field">Application deadline<input required type="date" value={form.deadlineDate} onChange={(event) => setForm({ ...form, deadlineDate: event.target.value })} /></label>
        <label className="recruiter-field">Employment type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>Full time</option><option>Part time</option><option>Internship</option></select></label>
        <label className="recruiter-field recruiter-field-wide">Eligibility criteria<textarea required rows="3" value={form.eligibility} onChange={(event) => setForm({ ...form, eligibility: event.target.value })} placeholder="Degree, branch, CGPA, backlog or other requirements" /></label>
        <label className="recruiter-field recruiter-field-wide">Job description<textarea required rows="4" value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} placeholder="Describe responsibilities, team, and opportunity" /></label>
      </div><div className="role-modal-actions"><button type="button" className="role-action-button secondary-action" onClick={onClose}>Cancel</button><button className="role-action-button" type="submit">{dialog.driveId ? 'Save changes' : 'Create drive'}</button></div></form>}
      {dialog.type === 'drive-details' && dialog.drive && <div className="role-modal-body"><dl className="role-drive-facts"><div><dt>Company</dt><dd>{dialog.drive.company}</dd></div><div><dt>Job role</dt><dd>{dialog.drive.role}</dd></div><div><dt>CTC / compensation</dt><dd>{dialog.drive.compensation || 'Not set'}</dd></div><div><dt>Employment type</dt><dd>{dialog.drive.type}</dd></div><div><dt>Location</dt><dd>{dialog.drive.location || 'Not set'}</dd></div><div><dt>Application duration</dt><dd>{dialog.drive.applicationWindow || 'Not set'}</dd></div><div><dt>Application deadline</dt><dd>{dialog.drive.deadline}</dd></div><div><dt>Eligibility criteria</dt><dd>{dialog.drive.eligibility || 'Not set'}</dd></div><div className="recruiter-fact-wide"><dt>Job description</dt><dd>{dialog.drive.summary || 'Not set'}</dd></div></dl><div className="role-modal-actions"><button className="role-action-button secondary-action" onClick={() => onEdit(dialog.drive)}>Edit drive</button><button className="role-action-button" onClick={() => onReview(dialog.drive.id)}>Review applicants</button></div></div>}
      {dialog.type === 'delete-drive' && <div className="role-modal-body"><p className="role-modal-intro">Remove this drive from the recruiter preview pipeline? This will also remove its details from the current workspace session.</p><div className="role-modal-actions"><button className="role-action-button secondary-action" onClick={onClose}>Cancel</button><button className="role-action-button danger-button" onClick={onConfirmDelete}>Delete drive</button></div></div>}
    </section>
  </div>;
}

function CoordinatorContent({ onOpenDialog }) {
  return <>
    <section className="role-metric-strip"><div><span>Scheduled today</span><strong>08</strong><small>Across 3 companies</small></div><div><span>Need a room</span><strong>02</strong><small>Tomorrow's interview panels</small></div><div><span>Open handoffs</span><strong>05</strong><small>2 waiting over one day</small></div></section>
    <section className="role-panel" id="role-primary"><div className="role-panel-heading"><div><h2>Today's interview schedule</h2><p>Make sure each candidate and hiring team knows where to meet.</p></div><button className="role-panel-link" onClick={() => onOpenDialog({ type: 'schedule' })}>Full schedule <b>→</b></button></div><div className="role-schedule-list">{scheduleRows.slice(0, 3).map((item) => <article className="role-schedule-row" key={item.time}><time>{item.time}</time><div className="role-schedule-rule"/><div className="role-schedule-info"><strong>{item.student}</strong><span>{item.company} · {item.role}</span></div><span className="role-schedule-room">{item.room}</span><Badge tone={item.tone}>{item.room === 'Room pending' ? 'Needs room' : 'Confirmed'}</Badge><button className="role-arrow" aria-label={'Manage interview at ' + item.time} onClick={() => onOpenDialog({ type: 'schedule' })}>→</button></article>)}</div></section>
    <section className="role-panel role-lower-panel"><div className="role-panel-heading"><div><h2>Handoffs to coordinate</h2><p>Follow up where student, recruiter, or placement-office action is needed.</p></div><button className="role-panel-link" onClick={() => onOpenDialog({ type: 'handoffs' })}>All handoffs <b>→</b></button></div><div className="role-handoff-grid">{handoffRows.slice(0, 3).map((handoff) => <article key={handoff.subject}><Badge tone={handoff.tone}>{handoff.direction}</Badge><strong>{handoff.company} · {handoff.subject}</strong><span>{handoff.detail}</span><button className="role-text-action" onClick={() => onOpenDialog({ type: 'handoffs' })}>{handoff.action} →</button></article>)}</div></section>
  </>;
}

function CoordinatorDialog({ dialog, onClose }) {
  if (!dialog) return null;
  const isSchedule = dialog.type === 'schedule';
  const pendingRooms = scheduleRows.filter((item) => item.room === 'Room pending').length;
  const title = isSchedule ? 'Interview schedule' : 'Full handoffs';
  return <div className="role-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="role-modal coordinator-modal" role="dialog" aria-modal="true" aria-labelledby="coordinator-dialog-title" tabIndex={-1}>
      <header className="role-modal-header"><div><p>COORDINATOR WORKSPACE</p><h2 id="coordinator-dialog-title">{title}</h2><span>{isSchedule ? 'Thursday, December 4 · Fall semester 2025' : 'All placement handoffs needing coordination'}</span></div><button className="role-modal-close" onClick={onClose} aria-label="Close dialog" autoFocus>×</button></header>
      {isSchedule && <div className="role-modal-body"><div className="coordinator-summary"><div><span>Interviews today</span><strong>08</strong><small>Across 3 companies</small></div><div><span>Rooms to assign</span><strong>{String(pendingRooms).padStart(2, '0')}</strong><small>Need coordinator action</small></div><div><span>Rooms available</span><strong>04</strong><small>Panel rooms 1–4</small></div></div><p className="coordinator-attention"><strong>Coordinator attention:</strong> room assignments are needed at 10:30 AM and 1:00 PM.</p><p className="role-modal-intro">Room availability is sample campus data. Assign a room to the interviews marked “Room pending”.</p><div className="coordinator-schedule-list">{scheduleRows.map((item) => <article className="coordinator-schedule-row" key={item.time}><time>{item.time}</time><div><strong>{item.student}</strong><span>{item.company} · {item.role}</span></div><span className={'coordinator-room ' + (item.room === 'Room pending' ? 'room-needed' : '')}>{item.room}</span><Badge tone={item.tone}>{item.room === 'Room pending' ? 'Needs room' : 'Confirmed'}</Badge></article>)}</div></div>}
      {!isSchedule && <div className="role-modal-body"><p className="role-modal-intro">Five active handoffs are in the sample queue, including two waiting for more than one day.</p><div className="coordinator-handoff-list">{handoffRows.map((item, index) => <article key={item.subject + item.company}><Badge tone={item.tone}>{item.direction}</Badge><div><strong>{item.company} · {item.subject}</strong><span>{item.detail}</span></div><span className="handoff-age">{index < 2 ? 'Waiting 2 days' : 'Today'}</span><span className="handoff-action-label">{item.action}</span></article>)}</div></div>}
    </section>
  </div>;
}

export default RoleDashboard;
