import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Eye, EyeOff,
  LockKeyhole, Mail, UserRound, Sparkles,
  ShieldCheck, CheckCircle2
} from 'lucide-react';
import './AuthPage.css';

interface AuthPageProps {
  mode: 'login' | 'register';
}

function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Backend authentication integration will be connected in a later part.
    if (isRegister) {
      navigate('/login');
    } else {
      navigate('/');
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual-panel">
        <Link to="/" className="auth-brand">
          <span className="brand-icon">C</span>
          <span>career<span>pilot</span></span>
          <small>AI</small>
        </Link>

        <div className="auth-visual-content">
          <div className="auth-visual-badge">
            <Sparkles size={14} /> YOUR CAREER, YOUR DIRECTION
          </div>
          <h1>
            Make your next
            <span> move count.</span>
          </h1>
          <p>
            Understand your strengths, find opportunities
            to improve, and move forward with confidence.
          </p>

          <div className="auth-benefit-list">
            <div><CheckCircle2 size={18} /> Understand your professional profile</div>
            <div><CheckCircle2 size={18} /> Get meaningful resume insights</div>
            <div><CheckCircle2 size={18} /> Improve your fit for target roles</div>
          </div>
        </div>

        <div className="auth-visual-bottom">
          <ShieldCheck size={16} />
          Your career information deserves to stay protected.
        </div>
      </section>

      <section className="auth-form-panel">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="auth-form-wrapper">
          <div className="auth-form-heading">
            <span className="auth-form-label">
              {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
            </span>
            <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p>
              {isRegister
                ? 'Start building a clearer picture of your career.'
                : 'Sign in to continue your career journey.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="auth-field">
                <span>Full name</span>
                <div className="auth-input-wrap">
                  <UserRound size={17} />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <div className="auth-input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <LockKeyhole size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isRegister ? 'Create a password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {isRegister && <small className="auth-field-hint">Use at least 8 characters.</small>}
            </label>

            {!isRegister && (
              <div className="auth-forgot-row">
                <label className="auth-remember">
                  <input type="checkbox" /> Remember me
                </label>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            )}

            <button type="submit" className="auth-submit-button">
              {isRegister ? 'Create account' : 'Sign in'}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            {' '}
            <Link to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Create account'}
            </Link>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={15} />
            Your information is handled securely.
          </div>
        </div>

        <div className="auth-legal">
          By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
