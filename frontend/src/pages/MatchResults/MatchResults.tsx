import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle, Lightbulb, Target, WandSparkles, FileText } from 'lucide-react';
import './MatchResults.css';

export default function MatchResults() {
  const navigate=useNavigate();
  const title=localStorage.getItem('careerpilot_jd_title') || 'Frontend Developer';
  const company=localStorage.getItem('careerpilot_jd_company') || 'Your target company';
  const jd=localStorage.getItem('careerpilot_jd_text') || '';
  const skills=['React','TypeScript','JavaScript','HTML & CSS','Git'];
  const missing=['Automated testing','Accessibility','Performance optimization'];
  const score=jd ? Math.min(94,Math.max(48,62+Math.min(30,Math.floor(jd.length/90)))) : 0;

  if(!jd) return <div className="results-empty"><div><Target size={30}/></div><h2>No analysis yet</h2><p>Analyze a job description to see your match results here.</p><button className="primary-btn" onClick={()=>navigate('/app/analyze')}>Start JD analysis <ArrowRight size={15}/></button></div>;

  return <div className="results-page">
    <div className="page-heading"><div><div className="eyebrow">YOUR ANALYSIS</div><h1>Match results</h1><p>Here's your resume alignment for this opportunity.</p></div><button className="primary-btn" onClick={()=>navigate('/app/analyze')}>New analysis</button></div>
    <div className="result-role-card"><div className="role-file"><FileText/></div><div><span>ANALYZED ROLE</span><h2>{title}</h2><p>{company}</p></div><div className="demo-label">DEMO PREVIEW</div></div>
    <div className="score-layout">
      <section className="score-card"><span className="score-label">OVERALL MATCH SCORE</span><div className="score-ring" style={{'--score':`${score}%`} as React.CSSProperties}><div><strong>{score}%</strong><small>Match</small></div></div><h3>{score>=80?'Strong alignment':score>=65?'Good starting point':'Room to improve'}</h3><p>This is a sample score based on the current demo interface. Live AI scoring will be connected in a later integration phase.</p></section>
      <section className="result-detail-card"><h3>Skills alignment</h3><p>Compare the role requirements with your profile.</p><div className="skill-columns"><div><h4><CheckCircle2/> Matching skills</h4>{skills.map(s=><span className="skill-chip matched" key={s}>{s}</span>)}</div><div><h4><XCircle/> Skills to review</h4>{missing.map(s=><span className="skill-chip missing" key={s}>{s}</span>)}</div></div></section>
    </div>
    <div className="result-bottom-grid"><section className="result-detail-card"><div className="result-card-heading"><Lightbulb/><h3>Recommended next steps</h3></div><ul><li>Review the skills listed as missing or not clearly demonstrated.</li><li>Highlight relevant projects and measurable outcomes.</li><li>Use role-specific language where it accurately reflects your experience.</li></ul></section><section className="tailor-cta"><div><WandSparkles size={22}/></div><h3>Ready to improve your resume?</h3><p>Tailor your resume to this job description while keeping every detail truthful.</p><button onClick={()=>navigate('/app/tailor')}>Tailor my resume <ArrowRight size={15}/></button></section></div>
  </div>;
}
