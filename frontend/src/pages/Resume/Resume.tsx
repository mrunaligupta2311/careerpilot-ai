import { useRef, useState } from 'react';
import { FileText, UploadCloud, CheckCircle2, FileCheck2, Trash2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Resume.css';

export default function Resume() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState(localStorage.getItem('careerpilot_resume_name') || '');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const upload = (selected?: File) => {
    if (!selected) return;
    if (!/\.(pdf|doc|docx)$/i.test(selected.name)) { setError('Please upload a PDF, DOC, or DOCX file.'); return; }
    if (selected.size > 5 * 1024 * 1024) { setError('File size must be 5 MB or less.'); return; }
    localStorage.setItem('careerpilot_resume_name', selected.name);
    setFile(selected.name);
    setError('');
  };

  const remove = () => {
    localStorage.removeItem('careerpilot_resume_name');
    setFile('');
  };

  return <div className="resume-page">
    <div className="page-heading"><div><div className="eyebrow">YOUR PROFILE</div><h1>My Resume</h1><p>Keep your professional profile ready for every opportunity.</p></div></div>
    <div className="resume-info-banner"><Sparkles size={19}/><p><strong>Upload once, use across your analyses.</strong><br/>Your resume is the foundation for job matching and AI tailoring. You can replace it whenever your experience changes.</p></div>
    <div className="resume-content-grid">
      <section className="resume-panel"><div className="resume-panel-heading"><div><h2>Resume document</h2><p>Upload your latest resume to get started.</p></div><span className="secure-label">PRIVATE & SECURE</span></div>
        {!file ? <div className="resume-dropzone" onClick={() => input.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault();upload(e.dataTransfer.files[0]);}}>
          <input ref={input} type="file" accept=".pdf,.doc,.docx" hidden onChange={e => upload(e.target.files?.[0])}/>
          <div className="upload-cloud"><UploadCloud size={27}/></div><h3>Drop your resume here</h3><p>or <button onClick={e => {e.stopPropagation();input.current?.click();}}>browse files</button> from your device</p><small>PDF, DOC or DOCX · Maximum 5 MB</small>
        </div> : <div className="uploaded-resume"><div className="file-icon"><FileText size={25}/></div><div className="file-details"><strong>{file}</strong><span><CheckCircle2 size={13}/> Saved in this demo session</span></div><button onClick={remove} title="Remove resume"><Trash2 size={17}/></button></div>}
        {error && <p className="resume-error">{error}</p>}
        <div className="resume-footnote"><FileCheck2 size={15}/> Your resume is used to generate analysis and tailored content.</div>
      </section>
      <section className="resume-panel resume-tips"><h2>What happens next?</h2><div className="resume-tip"><span>01</span><div><strong>Resume analysis</strong><p>Review your skills, experience, education, and projects.</p></div></div><div className="resume-tip"><span>02</span><div><strong>Job matching</strong><p>Compare your profile against a job description.</p></div></div><div className="resume-tip"><span>03</span><div><strong>AI resume tailoring</strong><p>Adapt your resume wording to a target role without inventing facts.</p></div></div><button className="primary-btn resume-next" disabled={!file} onClick={() => navigate('/app/analyze')}>Continue to JD analysis</button></section>
    </div>
  </div>;
}
