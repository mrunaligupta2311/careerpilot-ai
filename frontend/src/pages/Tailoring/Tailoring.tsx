import { useState } from 'react';
import { WandSparkles, FileText, Sparkles, ShieldCheck, Copy, Check, ArrowRight } from 'lucide-react';
import './Tailoring.css';

export default function Tailoring() {
  const [focus,setFocus]=useState('skills');
  const [result,setResult]=useState(false);
  const [copied,setCopied]=useState(false);
  const jd=localStorage.getItem('careerpilot_jd_text') || '';
  const resume=localStorage.getItem('careerpilot_resume_name') || '';

  const generate=()=>{
    if(!resume || !jd){setResult(false);return;}
    setResult(true);
  };

  const copy=async()=>{
    await navigator.clipboard?.writeText('Resume tailoring preview: Review your existing experience, emphasize relevant skills, and use accurate role-specific language. This demo preview does not generate or modify your actual resume.');
    setCopied(true);setTimeout(()=>setCopied(false),1800);
  };

  return <div className="tailoring-page">
    <div className="page-heading"><div><div className="eyebrow">AI-POWERED TOOL</div><h1>AI Resume Tailoring</h1><p>Adapt your resume to a role without changing the truth of your experience.</p></div><div className="tailoring-available"><Sparkles size={14}/> INCLUDED IN ALL PLANS</div></div>
    <div className="tailor-explainer"><div><WandSparkles size={21}/></div><p><strong>Your experience stays yours.</strong><br/>CareerPilot helps refine wording, prioritize relevant skills, and improve keyword alignment. It will never invent qualifications, projects, or achievements.</p></div>
    <div className="tailoring-grid">
      <section className="tailor-panel"><h2>Tailoring preferences</h2><p>Choose what you want to focus on.</p>
        <div className="tailor-source"><FileText/><div><strong>{resume || 'No resume uploaded'}</strong><span>{resume?'Current resume':'Upload a resume to continue'}</span></div></div>
        <label className="tailor-label">Optimization focus</label>
        <div className="focus-options">{[{id:'skills',title:'Skills & keywords',desc:'Improve relevant skill visibility'},{id:'experience',title:'Experience wording',desc:'Refine role descriptions'},{id:'overall',title:'Overall alignment',desc:'Review the complete resume'}].map(x=><button key={x.id} className={focus===x.id?'selected':''} onClick={()=>setFocus(x.id)}><span className="focus-radio"/><span><strong>{x.title}</strong><small>{x.desc}</small></span></button>)}</div>
        <div className="tailor-jd-status"><span>JOB DESCRIPTION</span><strong>{jd?'JD from your latest analysis':'No job description found'}</strong></div>
        <button className="primary-btn generate-btn" onClick={generate}><Sparkles size={16}/> Generate tailoring preview <ArrowRight size={15}/></button>
        {(!resume||!jd)&&<small className="tailor-requirement">Upload a resume and analyze a JD first to generate a preview.</small>}
      </section>
      <section className="tailor-panel tailor-preview"><div className="preview-heading"><div><h2>Tailoring preview</h2><p>Your suggested improvements will appear here.</p></div><span>PREVIEW</span></div>
        {!result?<div className="preview-placeholder"><div><WandSparkles size={27}/></div><strong>Ready when you are</strong><p>Complete your preferences and generate a preview to see suggested changes.</p></div>:<div className="preview-result"><div className="preview-success"><Check size={15}/> Preview generated</div><h3>Suggested improvements</h3><div className="suggestion"><strong>Skills & keywords</strong><p>Prioritize skills that are explicitly required by the target role and that you can genuinely demonstrate.</p></div><div className="suggestion"><strong>Experience wording</strong><p>Rewrite relevant bullet points with clear action verbs, context, and measurable outcomes where available.</p></div><div className="suggestion"><strong>Truthfulness check</strong><p>Verify every suggested skill and statement against your actual experience before using it.</p></div><button className="copy-preview" onClick={copy}>{copied?<Check size={15}/>:<Copy size={15}/>} {copied?'Copied':'Copy guidance'}</button></div>}
      </section>
    </div>
    <div className="tailor-safety"><ShieldCheck size={16}/> Always review AI suggestions before using them in an application. Your resume should accurately represent your background.</div>
  </div>;
}
