import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Check, FileText, Target, Sparkles,
  BrainCircuit, ShieldCheck, CheckCircle2, ChevronRight,
  Zap, LockKeyhole, CircleCheck, WandSparkles, ScanSearch,
} from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import './Landing.css';

const features = [
  {
    icon: <FileText />,
    number: '01',
    title: 'Understand your resume',
    description: 'Get a structured view of your skills, education, experience and projects — all in one place.',
    tag: 'RESUME ANALYSIS'
  },
  {
    icon: <Target />,
    number: '02',
    title: 'Measure your job fit',
    description: 'Compare your resume with a job description. Understand matching skills and identify gaps.',
    tag: 'JOB MATCHING'
  },
  {
    icon: <WandSparkles />,
    number: '03',
    title: 'Tailor with confidence',
    description: 'Adapt your resume to a target role while keeping your real experience and achievements intact.',
    tag: 'AI RESUME TAILORING'
  },
  {
    icon: <BrainCircuit />,
    number: '04',
    title: 'Find what needs work',
    description: 'See which requirements you already meet and which skills deserve more attention.',
    tag: 'SKILLS GAP INSIGHTS'
  }
];

const steps = [
  {
    number: '01',
    title: 'Upload your resume',
    description: 'Start with the resume you already have. No need to create a new one.'
  },
  {
    number: '02',
    title: 'Add a job description',
    description: 'Paste the role you are targeting and let CareerPilot compare the requirements.'
  },
  {
    number: '03',
    title: 'Understand and improve',
    description: 'Explore your insights, identify gaps and tailor your resume for the opportunity.'
  }
];

function Landing() {
  return (
    <div className="landing-page">
      <Navbar />

      <main>
        <section className="hero-section">
          <div className="hero-grid-bg" />
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="hero-container">
            <div className="hero-content">
              <div className="hero-badge">
                <span className="hero-badge-icon"><Sparkles size={13} /></span>
                CAREER CLARITY, POWERED BY AI
                <span className="badge-version">AI</span>
              </div>

              <h1>
                Make your next
                <br />
                <span>move count.</span>
              </h1>

              <p className="hero-description">
                Understand your resume. Measure how well you fit a role.
                Present your experience with clarity — without losing what makes it yours.
              </p>

              <div className="hero-actions">
                <Link to="/register" className="primary-button">
                  Get started free <ArrowUpRight size={17} />
                </Link>
                <a href="#how-it-works" className="secondary-button">
                  See how it works <ArrowRight size={16} />
                </a>
              </div>

              <div className="hero-assurance">
                <span><ShieldCheck size={15} /> Your experience stays authentic</span>
                <i />
                <span>Free to get started</span>
              </div>

              <div className="hero-mini-stats">
                <div>
                  <strong>01</strong>
                  <span>Your resume</span>
                </div>
                <div>
                  <strong>02</strong>
                  <span>Your target role</span>
                </div>
                <div>
                  <strong>03</strong>
                  <span>Your next move</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-orbit orbit-one" />
              <div className="visual-orbit orbit-two" />

              <div className="hero-product-card">
                <div className="product-topbar">
                  <div className="product-brand">
                    <span className="product-brand-icon">C</span>
                    <span>careerpilot<span className="brand-blue">.</span></span>
                  </div>
                  <span className="product-live"><i /> PRODUCT PREVIEW</span>
                  <div className="product-menu"><span /><span /><span /></div>
                </div>

                <div className="product-content">
                  <div className="product-welcome">
                    <div>
                      <span className="product-kicker">YOUR CAREER WORKSPACE</span>
                      <h3>Know where you stand.</h3>
                      <p>Your professional profile, in perspective.</p>
                    </div>
                    <div className="product-avatar">CP</div>
                  </div>

                  <div className="product-overview">
                    <div className="overview-card resume-overview">
                      <div className="overview-icon"><FileText size={16} /></div>
                      <span>RESUME PROFILE</span>
                      <strong>Skills <b>identified</b></strong>
                      <small><CheckCircle2 size={12} /> Structured insights</small>
                    </div>
                    <div className="overview-card skills-overview">
                      <div className="overview-icon purple"><ScanSearch size={16} /></div>
                      <span>JOB REQUIREMENTS</span>
                      <strong>Role <b>mapped</b></strong>
                      <small><CheckCircle2 size={12} /> Requirement analysis</small>
                    </div>
                  </div>

                  <div className="product-match">
                    <div className="match-heading">
                      <div>
                        <span className="product-kicker">TARGET ROLE</span>
                        <h4>Frontend Developer</h4>
                      </div>
                      <span className="match-status">PREVIEW</span>
                    </div>

                    <div className="match-body">
                      <div className="match-visual-ring">
                        <div className="match-ring-inner">
                          <strong>--<span>%</span></strong>
                          <small>Match score</small>
                        </div>
                      </div>
                      <div className="match-breakdown">
                        <div><span><i className="dot-blue" /> Matching skills</span><b>Insights</b></div>
                        <div><span><i className="dot-purple" /> Skill gaps</span><b>Insights</b></div>
                        <div><span><i className="dot-cyan" /> Experience fit</span><b>Review</b></div>
                      </div>
                    </div>
                    <div className="match-footnote">Illustrative interface · Not an actual analysis</div>
                  </div>

                  <div className="product-insight">
                    <span className="insight-spark"><Sparkles size={15} /></span>
                    <div>
                      <b>Your experience. Presented better.</b>
                      <small>Clear insights. More informed decisions.</small>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>
                </div>
              </div>

              <div className="floating-note floating-note-top">
                <div className="floating-note-icon"><ShieldCheck size={18} /></div>
                <div><b>Built around your truth</b><span>No fabricated experience</span></div>
              </div>
              <div className="floating-note floating-note-bottom">
                <div className="floating-note-icon violet"><Sparkles size={18} /></div>
                <div><b>Clarity over guesswork</b><span>Know what to improve</span></div>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>UNDERSTAND YOUR PROFILE</span><i />
            <span>ANALYZE YOUR JOB FIT</span><i />
            <span>REFINE YOUR RESUME</span>
          </div>
        </section>

        <section className="principles-strip">
          <div className="principles-inner">
            <span className="principles-label">BUILT ON THREE PRINCIPLES</span>
            <div><CheckCircle2 /> Clear, understandable insights</div>
            <div><CheckCircle2 /> Relevant job comparisons</div>
            <div><CheckCircle2 /> Authentic representation</div>
          </div>
        </section>

        <section className="features-section section-padding" id="features">
          <div className="section-heading">
            <span className="section-label">THE CAREERPILOT TOOLKIT</span>
            <h2>Your job search deserves<br /><span>more than guesswork.</span></h2>
            <p>Everything you need to understand your professional profile and prepare your resume for the roles you want.</p>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <div className="feature-card-top">
                  <div className="feature-icon">{feature.icon}</div>
                  <span>{feature.number}</span>
                </div>
                <span className="feature-tag">{feature.tag}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <div className="feature-card-line" />
              </article>
            ))}
          </div>
        </section>

        <section className="how-section section-padding" id="how-it-works">
          <div className="how-container">
            <div className="how-intro">
              <span className="section-label">A CLEARER PROCESS</span>
              <h2>Three steps.<br /><span>A better starting point.</span></h2>
              <p>No complicated process. Just a clearer way to understand your experience against the opportunities you are targeting.</p>
              <Link to="/register" className="text-link">Explore CareerPilot <ArrowUpRight size={17} /></Link>
            </div>

            <div className="steps-list">
              {steps.map((step) => (
                <div className="step-item" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <div className="step-copy">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                  <ChevronRight className="step-arrow" size={19} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="difference-section section-padding" id="about">
          <div className="difference-card">
            <div className="difference-content">
              <span className="section-label">AI WITH INTEGRITY</span>
              <h2>Your story.<br /><span>Never invented.</span></h2>
              <p>
                Your resume should communicate your real capabilities.
                CareerPilot helps you improve how your experience is presented,
                without adding qualifications or achievements you never had.
              </p>
              <div className="difference-points">
                <div><CircleCheck /> No invented skills or achievements</div>
                <div><CircleCheck /> Suggestions grounded in your resume</div>
                <div><CircleCheck /> You stay in control of every change</div>
              </div>
            </div>

            <div className="authentic-visual">
              <div className="authentic-card">
                <div className="authentic-top">
                  <span><LockKeyhole size={15} /> YOUR PROFILE</span>
                  <span className="authentic-label">AUTHENTIC</span>
                </div>
                <div className="authentic-profile">
                  <div className="profile-avatar">CP</div>
                  <div><b>Your experience</b><span>Your professional profile</span></div>
                </div>
                <div className="authentic-divider" />
                <span className="authentic-caption">YOUR SKILLS, YOUR STORY</span>
                <div className="skill-chips">
                  <span>React</span><span>TypeScript</span><span>CSS</span><span>REST APIs</span>
                </div>
                <div className="authentic-confirmation"><CheckCircle2 size={17} /> Your real experience stays at the center.</div>
              </div>
              <div className="authentic-decoration" />
            </div>
          </div>
        </section>

        <section className="pricing-section section-padding" id="pricing">
          <div className="section-heading">
            <span className="section-label">SIMPLE, TRANSPARENT PLANS</span>
            <h2>Start free.<br /><span>Grow at your pace.</span></h2>
            <p>Your essential career tools are available from day one. Upgrade when you need more analysis capacity.</p>
          </div>

          <div className="pricing-grid">
            <article className="price-card">
              <div className="price-card-header">
                <span className="price-plan">FREE</span>
                <span className="price-plan-icon"><Zap size={17} /></span>
              </div>
              <h3>A strong place to start.</h3>
              <p className="price-description">Understand your resume and start evaluating the roles that interest you.</p>
              <div className="price-amount">$0 <span>/ forever</span></div>
              <Link to="/register" className="price-button price-button-light">Get started free <ArrowRight size={16} /></Link>
              <div className="price-divider" />
              <span className="price-includes">INCLUDED IN FREE</span>
              <ul>
                <li><Check /> Resume upload and management</li>
                <li><Check /> Resume analysis</li>
                <li><Check /> 2 JD analyses per day</li>
                <li><Check /> Text-based JD input</li>
                <li><Check /> Job match insights</li>
                <li><Check /> AI Resume Tailoring</li>
              </ul>
            </article>

            <article className="price-card price-card-featured">
              <div className="popular-badge"><Sparkles size={13} /> MORE ROOM TO GROW</div>
              <div className="price-card-header">
                <span className="price-plan">PREMIUM</span>
                <span className="price-plan-icon premium-icon"><Sparkles size={17} /></span>
              </div>
              <h3>More room to explore.</h3>
              <p className="price-description">For users who want to analyze more roles without daily limits.</p>
              <div className="price-amount premium-coming">Coming soon</div>
              <Link to="/register" className="price-button price-button-primary">Get early access <ArrowRight size={16} /></Link>
              <div className="price-divider" />
              <span className="price-includes">EVERYTHING IN FREE, PLUS</span>
              <ul>
                <li><Check /> Unlimited JD analyses</li>
                <li><Check /> Image-based JD upload and extraction</li>
              </ul>
              <div className="premium-note"><ShieldCheck size={15} /> Resume upload and AI Resume Tailoring remain available on both plans.</div>
            </article>
          </div>
        </section>

        <section className="final-cta-section">
          <div className="cta-glow" />
          <div className="final-cta-content">
            <span className="section-label">YOUR NEXT MOVE STARTS HERE</span>
            <h2>Know your strengths.<br /><span>Show them with clarity.</span></h2>
            <p>Start with your resume. Discover what your next opportunity needs.</p>
            <Link to="/register" className="final-cta-button">Create your free account <ArrowUpRight size={17} /></Link>
            <span className="final-cta-footnote"><ShieldCheck size={13} /> Free to get started. No credit card required.</span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
