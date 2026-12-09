import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, FileText, Target, WandSparkles, Sparkles,
  ChevronRight, Clock3, BrainCircuit, ShieldCheck,
  CircleDashed, ChartNoAxesCombined, Lightbulb, Zap
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const resume = localStorage.getItem('careerpilot_resume_name');
  const analyses = Number(localStorage.getItem('careerpilot_analysis_count') || 0);

  return (
    <div className="dashboard-page">

      <header className="dashboard-header">
        <div>
          <div className="dashboard-eyebrow">
            <span className="eyebrow-dot" /> CAREER INTELLIGENCE CENTER
          </div>
          <h1>Your next move <span>starts here.</span></h1>
          <p>Your career workspace. Everything you need to make smarter applications.</p>
        </div>
        <button className="dashboard-primary-btn" onClick={() => navigate('/app/analyze')}>
          <Sparkles size={16} /> Analyze a job <ArrowUpRight size={15} />
        </button>
      </header>

      <section className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-label"><Zap size={13} /> YOUR CAREER, WITH CLARITY</div>
          <h2>Don't just apply.<br /><span>Apply strategically.</span></h2>
          <p>Understand your strengths, identify skill gaps, and tailor your resume to opportunities that matter.</p>
          <button onClick={() => navigate(resume ? '/app/analyze' : '/app/resume')}>
            {resume ? 'Start job analysis' : 'Set up your resume'}
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="hero-visual">
          <div className="hero-glow" />
          <div className="hero-ring ring-one" />
          <div className="hero-ring ring-two" />
          <div className="hero-core"><BrainCircuit size={48} /></div>
          <div className="floating-chip chip-top"><Sparkles size={14} /> Career intelligence</div>
          <div className="floating-chip chip-bottom"><ShieldCheck size={14} /> Truthful insights</div>
        </div>
        <div className="hero-index">01 / CAREER PILOT</div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-kicker">AT A GLANCE</span>
            <h2>Your career overview</h2>
            <p>Your current workspace status.</p>
          </div>
        </div>

        <div className="career-stats-grid">
          <article className="career-stat-card">
            <div className="stat-topline">
              <div className="stat-icon cyan"><FileText size={19} /></div>
              <span className="stat-label">RESUME</span>
            </div>
            <strong>{resume ? 'Uploaded' : 'Not uploaded'}</strong>
            <p>{resume || 'Your resume is the starting point.'}</p>
            <button onClick={() => navigate('/app/resume')}>
              {resume ? 'Manage resume' : 'Upload resume'} <ArrowUpRight size={14} />
            </button>
          </article>

          <article className="career-stat-card">
            <div className="stat-topline">
              <div className="stat-icon purple"><Target size={19} /></div>
              <span className="stat-label">JOB ANALYSIS</span>
            </div>
            <strong>{analyses}<span className="stat-muted"> / 2</span></strong>
            <p>Free plan daily allowance</p>
            <button onClick={() => navigate('/app/analyze')}>
              Analyze a job <ArrowUpRight size={14} />
            </button>
          </article>

          <article className="career-stat-card">
            <div className="stat-topline">
              <div className="stat-icon electric"><WandSparkles size={19} /></div>
              <span className="stat-label">RESUME TAILORING</span>
            </div>
            <strong>Available</strong>
            <p>Included in Free and Premium</p>
            <button onClick={() => navigate('/app/tailor')}>
              Explore tailoring <ArrowUpRight size={14} />
            </button>
          </article>
        </div>
      </section>

      <div className="dashboard-main-grid">

        <section className="intelligence-panel">
          <div className="panel-top">
            <div>
              <span className="section-kicker">YOUR PROFILE</span>
              <h2>Resume intelligence</h2>
            </div>
            <div className="panel-symbol"><BrainCircuit size={19} /></div>
          </div>

          <div className="resume-intelligence-content">
            <div className="resume-file-visual">
              <div className="resume-file-icon"><FileText size={29} /></div>
              <div>
                <strong>{resume || 'No resume added yet'}</strong>
                <span>{resume ? 'File saved in this browser' : 'Your profile analysis starts here'}</span>
              </div>
              <CircleDashed size={19} className="pending-icon" />
            </div>

            <div className="intelligence-empty">
              <div className="empty-orbit"><Sparkles size={23} /></div>
              <h3>{resume ? 'Your resume needs analysis' : 'Build your career profile'}</h3>
              <p>
                {resume
                  ? 'Resume quality, section completeness and extracted skills will appear here after real resume analysis is integrated.'
                  : 'Upload your resume to begin building your career profile. No scores or insights will be fabricated.'}
              </p>
              <button onClick={() => navigate('/app/resume')}>
                {resume ? 'Review resume' : 'Add your resume'} <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <section className="insights-panel">
          <div className="panel-top">
            <div>
              <span className="section-kicker">YOUR NEXT STEPS</span>
              <h2>Career action center</h2>
            </div>
            <div className="panel-symbol purple-symbol"><Lightbulb size={19} /></div>
          </div>

          <div className="action-list">
            <button className="career-action" onClick={() => navigate('/app/resume')}>
              <div className="action-number">01</div>
              <div><strong>{resume ? 'Review your resume' : 'Upload your resume'}</strong><span>Start with your career foundation.</span></div>
              <ChevronRight size={17} />
            </button>
            <button className="career-action" onClick={() => navigate('/app/analyze')}>
              <div className="action-number">02</div>
              <div><strong>Analyze a job description</strong><span>Understand your fit for a role.</span></div>
              <ChevronRight size={17} />
            </button>
            <button className="career-action" onClick={() => navigate('/app/tailor')}>
              <div className="action-number">03</div>
              <div><strong>Explore resume tailoring</strong><span>Prepare a role-specific resume.</span></div>
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="action-note">
            <ShieldCheck size={16} />
            <span>Your experience and achievements should always remain truthful.</span>
          </div>
        </section>

      </div>

      <section className="dashboard-bottom-grid">

        <div className="activity-panel">
          <div className="panel-top">
            <div>
              <span className="section-kicker">YOUR WORKSPACE</span>
              <h2>Recent activity</h2>
            </div>
            <Clock3 size={18} className="muted-panel-icon" />
          </div>
          <div className="activity-empty">
            <div className="activity-empty-icon"><ChartNoAxesCombined size={22} /></div>
            <strong>No analysis history yet</strong>
            <p>Your completed job analyses will appear here.</p>
            <button onClick={() => navigate('/app/analyze')}>Create your first analysis <ArrowUpRight size={14} /></button>
          </div>
        </div>

        <div className="match-panel">
          <div className="panel-top">
            <div>
              <span className="section-kicker">JOB READINESS</span>
              <h2>Match insights</h2>
            </div>
            <div className="panel-symbol"><Target size={19} /></div>
          </div>
          <div className="match-empty">
            <div className="match-decoration"><Target size={27} /></div>
            <strong>Your next opportunity starts with a match.</strong>
            <p>Matching skills, missing qualifications and job readiness insights will appear after a real job analysis.</p>
            <button onClick={() => navigate('/app/analyze')}>Analyze a job description <ArrowUpRight size={14} /></button>
          </div>
        </div>

      </section>

      <footer className="dashboard-footer">
        <span>CAREERPILOT AI</span>
        <span>Build with clarity. Apply with confidence.</span>
      </footer>

    </div>
  );
}
