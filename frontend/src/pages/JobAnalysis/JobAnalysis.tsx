import { useState } from 'react';
import { Target, Sparkles, FileText, ImagePlus, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './JobAnalysis.css';

export default function JobAnalysis() {
  const [title,setTitle] = useState('');
  const [company,setCompany] = useState('');
  const [jd,setJd] = useState('');
  const [error,setError] = useState('');
  const navigate = useNavigate();
  const count = Number(localStorage.getItem('careerpilot_analysis_count') || 0);
  const remaining = Math.max(0,2-count);

  const analyze = () => {
    if (!localStorage.getItem('careerpilot_resume_name')) { setError('Please upload your resume before analyzing a job description.'); return; }
    if (!jd.trim()) { setError('Please paste the job description first.'); return; }
    if (remaining <= 0) { setError('You have used both free analyses for today. Explore Premium for unlimited analyses.'); return; }
    localStorage.setItem('careerpilot_jd_title',title || 'Job opportunity');
    localStorage.setItem('careerpilot_jd_company',company || 'Company not specified');
    localStorage.setItem('careerpilot_jd_text',jd);
    localStorage.setItem('careerpilot_analysis_count',String(count+1));
    navigate('/app/results');
  };

  return <div className="jd-page">
    <div className="page-heading"><div><div className="eyebrow">JOB MATCHING</div><h1>Analyze a job description</h1><p>Understand how closely your resume aligns with a role.</p></div><div className="analysis-usage"><span>DAILY USAGE</span><strong>{remaining} <small>of 2 remaining</small></strong><div className="usage-track"><i style={{width:`${count*50}%`}}/></div></div></div>
    <div className="jd-layout">
      <section className="jd-form-card"><div className="jd-card-title"><div className="jd-title-icon"><Target/></div><div><h2>Job details</h2><p>Enter the role details and paste its job description.</p></div></div>
        <div className="jd-fields"><label>Job title <span>OPTIONAL</span><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Frontend Developer"/></label><label>Company name <span>OPTIONAL</span><input value={company} onChange={e=>setCompany(e.target.value)} placeholder="e.g. Acme Technologies"/></label></div>
        <label className="jd-description-label">Job description <span>REQUIRED</span></label>
        <textarea value={jd} onChange={e=>setJd(e.target.value)} placeholder="Paste the complete job description here...

Include responsibilities, required skills, qualifications, and experience."/>
        <div className="jd-text-footer"><span>{jd.trim().split(/\s+/).filter(Boolean).length} words</span><span>Paste the full job description for better results</span></div>
        {error && <div className="jd-error">{error}</div>}
        <button className="primary-btn jd-submit" onClick={analyze}><Sparkles size={16}/> Analyze my match <ArrowRight size={16}/></button>
        <div className="jd-privacy"><ShieldCheck size={14}/> Your job description is used only for your analysis.</div>
      </section>
      <aside className="jd-side">
        <div className="jd-side-card"><div className="jd-side-icon"><FileText/></div><h3>What you'll discover</h3><ul><li>Overall resume match score</li><li>Matching and missing skills</li><li>Keyword alignment</li><li>Experience and qualification fit</li><li>Areas to improve</li></ul></div>
        <div className="jd-side-card image-plan-card"><div className="jd-side-icon"><ImagePlus/></div><h3>Have a JD screenshot?</h3><p>Image-based job description extraction is available with Premium.</p><button onClick={()=>navigate('/app/pricing')}>Explore Premium <ArrowRight size={14}/></button></div>
      </aside>
    </div>
  </div>;
}
