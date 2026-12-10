import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleHelp,
  CloudUpload,
  Command,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  WandSparkles,
  X,
  Zap,
  BrainCircuit,
  ChartNoAxesCombined,
  LockKeyhole,
  Upload,
  ArrowRight,
  AlertCircle,
  Trash2
} from "lucide-react";
import "./App.css";

type Page =
  | "overview" | "analysis"
  | "tailoring" | "library" | "insights" | "pricing" | "settings" | "help";

const API = (import.meta as any).env.VITE_API_URL || "http://localhost:5000";

const navigation = [
  { label: "WORKSPACE", items: [
    { id: "overview", name: "Command Center", icon: LayoutDashboard },
    { id: "analysis", name: "Job Analysis", icon: BriefcaseBusiness },
    { id: "tailoring", name: "AI Resume Studio", icon: WandSparkles },
  ]},
  { label: "MANAGEMENT", items: [
    { id: "library", name: "Resume Library", icon: FileText },
    { id: "insights", name: "Career Insights", icon: ChartNoAxesCombined },
  ]},
  { label: "PREFERENCES", items: [
    { id: "pricing", name: "Plans & Usage", icon: Zap },
    { id: "settings", name: "Settings", icon: Settings },
  ]}
];

const pageInfo: Record<Page, { title: string; subtitle: string; eyebrow: string }> = {
  overview: { title: "Command Center", subtitle: "Your career intelligence, in one place.", eyebrow: "YOUR WORKSPACE" },
  analysis: { title: "Job Analysis", subtitle: "Break down a role into the requirements that matter.", eyebrow: "ROLE INTELLIGENCE" },
  tailoring: { title: "AI Resume Studio", subtitle: "Refine your resume without changing your professional truth.", eyebrow: "RESUME OPTIMIZATION" },
  library: { title: "Resume Library", subtitle: "Upload and manage your resumes.", eyebrow: "YOUR DOCUMENTS" },
  insights: { title: "Career Insights", subtitle: "Turn your profile gaps into a practical improvement plan.", eyebrow: "CAREER DEVELOPMENT" },
  pricing: { title: "Plans & Usage", subtitle: "Understand your plan and analysis usage.", eyebrow: "SUBSCRIPTION" },
  settings: { title: "Settings", subtitle: "Manage your account and workspace preferences.", eyebrow: "PREFERENCES" },
  help: { title: "Help & Support", subtitle: "Learn how to use CareerPilot AI effectively.", eyebrow: "SUPPORT CENTER" },
};


function App() {
  type AuthStage = "login" | "register" | "verify" | "forgot" | "reset";

  const navigate = useNavigate();
  const location = useLocation();
  const stagePaths: Record<AuthStage, string> = {
    login: "/login",
    register: "/register",
    verify: "/verify-email",
    forgot: "/forgot-password",
    reset: "/reset-password"
  };

  const API = (import.meta as any).env.VITE_API_URL || "http://localhost:5000";

  const [page, setPage] = useState<Page>("overview");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [guideEnabled, setGuideEnabled] = useState(true);
  const [guideStep, setGuideStep] = useState(1);
  const [guideSaving, setGuideSaving] = useState(false);
  const [usage, setUsage] = useState<any>({
    plan: "FREE", limit: 2, used: 0, remaining: 2
  });

  async function toggleGuide() {
    if (guideSaving) return;
    setGuideSaving(true);

    try {
      const response = await fetch(`${API}/api/v1/auth/settings/guided-tour`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !guideEnabled })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to update guide");

      setGuideEnabled(data.user.guidedTourEnabled);
      setGuideStep(data.user.guidedTourEnabled ? 1 : 0);
      setToast(data.user.guidedTourEnabled ? "Guided Workspace enabled." : "Guided Workspace disabled.");
    } catch (error: any) {
      setToast(error.message || "Unable to update guide preference.", "error");
    } finally {
      setGuideSaving(false);
    }
  }

  async function refreshUsage() {
    try {
      const response = await fetch(`${API}/api/v1/jobs/usage`, {
        credentials: "include"
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.usage) setUsage(data.usage);
    } catch {}
  }
  const [authChecked, setAuthChecked] = useState(false);
  const [stage, setStage] = useState<AuthStage>(() => {
    const entry = Object.entries({
      "/login": "login",
      "/register": "register",
      "/verify-email": "verify",
      "/forgot-password": "forgot",
      "/reset-password": "reset"
    }).find(([path]) => path === window.location.pathname);
    return (entry?.[1] as AuthStage) || "login";
  });

  useEffect(() => {
    const routeStage = Object.entries(stagePaths)
      .find(([, path]) => path === location.pathname)?.[0] as AuthStage | undefined;

    if (routeStage && routeStage !== stage) {
      setStage(routeStage);
    } else if (!routeStage && !user) {
      navigate("/login", { replace: true });
    }
  }, [location.pathname]);

  useEffect(() => {
    const target = stagePaths[stage];
    if (location.pathname !== target) navigate(target);
  }, [stage]);

  const [fullName, setFullName] = useState(() => {
    try {
      const saved = sessionStorage.getItem("careerpilot_auth_flow");
      return saved ? JSON.parse(saved).fullName || "" : "";
    } catch {
      return "";
    }
  });
  const [email, setEmail] = useState(() => {
    try {
      const saved = sessionStorage.getItem("careerpilot_auth_flow");
      return saved ? JSON.parse(saved).email || "" : "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [authError, setAuthError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(() => {
    try {
      const saved = sessionStorage.getItem("careerpilot_auth_flow");
      const until = saved ? JSON.parse(saved).resendUntil || 0 : 0;
      return Math.max(0, Math.ceil((until - Date.now()) / 1000));
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if ((stage === "verify" || stage === "reset") && email.trim()) {
      try {
        const saved = sessionStorage.getItem("careerpilot_auth_flow");
        const previous = saved ? JSON.parse(saved) : {};
        sessionStorage.setItem("careerpilot_auth_flow", JSON.stringify({
          stage,
          email: email.trim().toLowerCase(),
          resendUntil: previous.stage === stage
            ? previous.resendUntil || 0
            : 0
        }));
      } catch {}
    } else if (stage !== "verify" && stage !== "reset") {
      sessionStorage.removeItem("careerpilot_auth_flow");
    }
  }, [stage, email]);

  useEffect(() => {
    if (stage !== "verify" && stage !== "reset") return;

    try {
      const saved = sessionStorage.getItem("careerpilot_auth_flow");
      const flow = saved ? JSON.parse(saved) : null;

      if (!flow?.email || flow.stage !== stage) {
        navigate("/login", { replace: true });
        setStage("login");
      }
    } catch {
      navigate("/login", { replace: true });
      setStage("login");
    }
  }, [stage]);
  const [toast, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  function setToast(message: string, type: "success" | "error" = "success") {
    setToastMessage(message);
    if (message) setToastType(type);
  }

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    fetch(`${API}/api/v1/auth/me`, {
      credentials: "include",
      signal: controller.signal
    })
      .then(async response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(data => {
        if (active && data) {
          const currentUser = data.user || data;
          setUser(currentUser);
          setGuideEnabled(currentUser.guidedTourEnabled ?? true);
          setGuideStep(currentUser.guidedTourEnabled ?? true ? 1 : 0);
        }
      })
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    refreshUsage();
    const timer = window.setInterval(refreshUsage, 60000);
    return () => window.clearInterval(timer);
  }, [user]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setResendSeconds(value => Math.max(0, value - 1)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function apiRequest(endpoint: string, body?: Record<string, unknown>) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(`${API}/api/v1/auth/${endpoint}`, {
        method: body ? "POST" : "GET",
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validation = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : "";
        throw new Error(validation || data.message || "Something went wrong. Please try again.");
      }

      return data;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error("Request timed out. Please check your connection and try again.");
      }
      if (error instanceof TypeError) {
        throw new Error("Unable to connect to CareerPilot. Please try again.");
      }
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function changeStage(next: AuthStage) {
    setStage(next);
    setFieldErrors({});
    setAuthError("");
    setAuthMessage("");
    setPassword("");
    setConfirmPassword("");
    setOtp("");
  }

  async function authenticate(event: React.FormEvent) {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");

    const errors: Record<string, string> = {};
    const normalizedEmail = email.trim().toLowerCase();

    if (["login", "register", "forgot"].includes(stage) &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      errors.email = "Enter a valid email address.";
    }

    if (stage === "register" && fullName.trim().length < 2) {
      errors.fullName = "Name must contain at least 2 characters.";
    }

    if (["login", "register", "reset"].includes(stage) &&
        (password.length < 8 || password.length > 72)) {
      errors.password = "Password must be between 8 and 72 characters.";
    }

    if (["register", "reset"].includes(stage) && password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (["verify", "reset"].includes(stage) && !/^\d{6}$/.test(otp.trim())) {
      errors.otp = "Enter the complete 6-digit code.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setAuthLoading(true);

    try {
      if (stage === "register") {
        const data = await apiRequest("register", {
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password
        });

        setEmail(email.trim().toLowerCase());
        setStage("verify");
        setResendSeconds(data.resendAfter || 30);
      try {
        sessionStorage.setItem("careerpilot_auth_flow", JSON.stringify({
          stage: "verify",
          email: email.trim().toLowerCase(),
          fullName: fullName.trim(),
          resendUntil: Date.now() + (data.resendAfter || 30) * 1000
        }));
      } catch {}
        setAuthMessage("Verification code sent. Please check your inbox.");
      }

      else if (stage === "verify") {
        await apiRequest("verify-email", {
          email: email.trim().toLowerCase(),
          otp: otp.trim()
        });

        changeStage("login");
        setAuthMessage("Email verified successfully. You can now sign in.");
      }

      else if (stage === "login") {
        const data = await apiRequest("login", {
          email: email.trim().toLowerCase(),
          password
        });

        const profile = await apiRequest("me");
        const currentUser = profile.user || profile || data.user;
        setUser(currentUser);
        setGuideEnabled(currentUser.guidedTourEnabled ?? true);
        setGuideStep(currentUser.guidedTourEnabled ?? true ? 1 : 0);
        setPage("overview");
        navigate("/", { replace: true });
        setToast("Welcome to CareerPilot AI.");
      }

      else if (stage === "forgot") {
        const data = await apiRequest("forgot-password", {
          email: email.trim().toLowerCase()
        });

        setStage("reset");
        setResendSeconds(data.resendAfter || 30);
      try {
        sessionStorage.setItem("careerpilot_auth_flow", JSON.stringify({
          stage: "reset",
          email: email.trim().toLowerCase(),
          resendUntil: Date.now() + (data.resendAfter || 30) * 1000
        }));
      } catch {}
        setAuthMessage("If your verified account exists, a reset code has been sent.");
      }

      else if (stage === "reset") {
        await apiRequest("reset-password", {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword: password
        });

        changeStage("login");
        setAuthMessage("Password changed successfully. Please sign in with your new password.");
      }
    } catch (error: any) {
      setAuthError(error.message || "Unable to connect to the server.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function resendCode() {
    if (resendSeconds > 0 || authLoading) return;

    setAuthError("");
    setAuthMessage("");
    setAuthLoading(true);

    try {
      const endpoint = stage === "verify"
        ? "resend-verification"
        : "forgot-password";

      const data = await apiRequest(endpoint, {
        email: email.trim().toLowerCase()
      });

      setResendSeconds(data.resendAfter || 30);
      try {
        sessionStorage.setItem("careerpilot_auth_flow", JSON.stringify({
          stage,
          email: email.trim().toLowerCase(),
          resendUntil: Date.now() + (data.resendAfter || 30) * 1000
        }));
      } catch {}
      setAuthMessage("If your account requires a code, a new one has been sent.");
    } catch (error: any) {
      setAuthError(error.message || "Unable to resend the code.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    setShowLogoutConfirm(false);

    try {
      await apiRequest("logout", {});
    } catch {}

    setUser(null);
    setPage("overview");
    changeStage("login");
    navigate("/login", { replace: true });
    setToast("You have been signed out.");
  }

  if (!authChecked) {
    return (
      <div className="boot-screen">
        <div className="boot-mark"><Sparkles /></div>
        <span>CAREERPILOT AI</span>
        <div className="boot-line" />
      </div>
    );
  }

  if (!user) {
    const isLogin = stage === "login";
    const isRegister = stage === "register";
    const isVerify = stage === "verify";
    const isForgot = stage === "forgot";
    const isReset = stage === "reset";

    const title = isLogin ? "Welcome back"
      : isRegister ? "Create your account"
      : isVerify ? "Verify your email"
      : isForgot ? "Reset your password"
      : "Create a new password";

    const subtitle = isLogin ? "Sign in to continue to your workspace."
      : isRegister ? "Start building a stronger job application strategy."
      : isVerify ? `Enter the six-digit code sent to ${email}.`
      : isForgot ? "Enter your registered email to receive a reset code."
      : "Enter the verification code and choose a new password.";

    return (
      <div className="auth-screen">
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />

        <div className="auth-top">
          <Brand />
          <span className="auth-top-label">CAREER INTELLIGENCE PLATFORM</span>
        </div>

        <div className="auth-content">
          <div className="auth-copy">
            <div className="eyebrow">
              <span className="live-dot" /> YOUR NEXT MOVE STARTS HERE
            </div>
            <h1>Make every<br />application <span>count.</span></h1>
            <p>
              Understand your professional profile, evaluate opportunities
              and present your experience with clarity.
            </p>
            <div className="auth-benefits">
              <div><BrainCircuit /><span>Resume intelligence</span></div>
              <div><Target /><span>Transparent job matching</span></div>
              <div><WandSparkles /><span>Truthful AI resume tailoring</span></div>
            </div>
          </div>

          <form className="auth-card" onSubmit={authenticate} noValidate>
            <div className="auth-card-icon"><LockKeyhole /></div>
            <div className="eyebrow">SECURE WORKSPACE ACCESS</div>
            <h2>{title}</h2>
            <p className="muted">{subtitle}</p>

            {isRegister && (
              <label>
                Full name
                <input
                  value={fullName}
                  onChange={e => { setFullName(e.target.value); setFieldErrors(v => ({ ...v, fullName: "" })); }}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  required
                  onBlur={() => setFieldErrors(v => ({
                    ...v,
                    fullName: fullName.trim().length < 2 ? "Name must contain at least 2 characters." : ""
                  }))}
                />
                {fieldErrors.fullName && <small className="auth-field-error">{fieldErrors.fullName}</small>}
              </label>
            )}

            {(isLogin || isRegister || isForgot) && (
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setFieldErrors(v => ({ ...v, email: "" })); }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  onBlur={() => setFieldErrors(v => ({
                    ...v,
                    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "" : "Enter a valid email address."
                  }))}
                />
                {fieldErrors.email && <small className="auth-field-error">{fieldErrors.email}</small>}
              </label>
            )}

            {(isVerify || isReset) && (
              <>
                <label>
                  Email address
                  <input value={email} readOnly />
                </label>
                <label>
                  Six-digit verification code
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={e => { setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); setFieldErrors(v => ({ ...v, otp: "" })); }}
                    placeholder="000000"
                    maxLength={6}
                    required
                    onBlur={() => setFieldErrors(v => ({
                      ...v,
                      otp: /^\d{6}$/.test(otp) ? "" : "Enter the complete 6-digit code."
                    }))}
                  />
                  {fieldErrors.otp && <small className="auth-field-error">{fieldErrors.otp}</small>}
                </label>
              </>
            )}

            {(isLogin || isRegister || isReset) && (
              <label>
                {isReset ? "New password" : "Password"}
                <input
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setFieldErrors(v => ({ ...v, password: "", confirmPassword: "" })); }}
                  placeholder={isReset ? "Enter new password" : "Minimum 8 characters"}
                  minLength={8}
                  maxLength={72}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  onBlur={() => setFieldErrors(v => ({
                    ...v,
                    password: password.length >= 8 && password.length <= 72 ? "" : "Password must be between 8 and 72 characters."
                  }))}
                />
                {fieldErrors.password && <small className="auth-field-error">{fieldErrors.password}</small>}
              </label>
            )}

            {(isRegister || isReset) && (
              <label>
                Confirm password
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); setFieldErrors(v => ({ ...v, confirmPassword: "" })); }}
                  placeholder="Re-enter your password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                  onBlur={() => setFieldErrors(v => ({
                    ...v,
                    confirmPassword: password === confirmPassword ? "" : "Passwords do not match."
                  }))}
                />
                {fieldErrors.confirmPassword && <small className="auth-field-error">{fieldErrors.confirmPassword}</small>}
              </label>
            )}

            {isLogin && (
              <div className="auth-forgot-link">
                <button type="button" onClick={() => { setFieldErrors({}); changeStage("forgot"); }}>
                  Forgot password?
                </button>
              </div>
            )}

            {authError && (
              <div className="auth-error">
                <AlertCircle size={16} /> <span>{authError}</span>
              </div>
            )}

            {authMessage && (
              <div className="auth-success-message">
                <Check size={15} /> <span>{authMessage}</span>
              </div>
            )}

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={authLoading || ((isVerify || isReset) && otp.length !== 6)}
            >
              {authLoading ? "Please wait..."
                : isLogin ? "Sign in to workspace"
                : isRegister ? "Create account"
                : isVerify ? "Verify email"
                : isForgot ? "Send reset code"
                : "Update password"}
              <ArrowRight size={17} />
            </button>

            {(isVerify || isReset) && (
              <div className="auth-resend">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  onClick={resendCode}
                  disabled={resendSeconds > 0 || authLoading}
                >
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
                </button>
              </div>
            )}

            <div className="auth-switch">
              {isLogin ? (
                <>New to CareerPilot? <button type="button" onClick={() => changeStage("register")}>Create account</button></>
              ) : isRegister ? (
                <>Already have an account? <button type="button" onClick={() => changeStage("login")}>Sign in</button></>
              ) : (
                <button type="button" onClick={() => changeStage("login")}>Back to sign in</button>
              )}
            </div>

            <div className="auth-secure">
              <ShieldCheck size={14} /> Protected with secure authentication
            </div>
          </form>
        </div>

        <div className="auth-footer">
          <span>© 2026 CareerPilot AI</span>
          <span>BUILT FOR BETTER CAREER DECISIONS</span>
        </div>
      </div>
    );
  }

  const current = pageInfo[page];
  const displayName = user.name || user.fullName || user.email?.split("@")[0] || "Your account";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button className="mobile-close icon-button" onClick={() => setSidebarOpen(false)}><X /></button>
        </div>

        <div className={`plan-mini workspace-plan ${usage.plan === "PREMIUM" ? "workspace-plan-premium" : ""}`}>
          <div className="plan-mini-top">
            <span><Zap size={14} /> {usage.plan} PLAN</span><span>ACTIVE</span>
          </div>
          <strong>
            {usage.plan === "PREMIUM"
              ? "Unlimited job analyses"
              : `${usage.remaining ?? 2} of 2 analyses remaining`}
          </strong>
          {usage.plan !== "PREMIUM" && (
            <div className="usage-track">
              <i style={{ width: `${Math.min(100, (usage.used / 2) * 100)}%` }} />
            </div>
          )}
          <small>Usage resets at 12:00 AM IST</small>
        </div>

        <nav className="side-nav">
          {navigation.map(group => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${page === item.id ? "active" : ""}`}
                    onClick={() => { setPage(item.id as Page); setSidebarOpen(false); }}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.name}</span>
                    {page === item.id && <span className="nav-active-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className={`nav-item ${page === "help" ? "active" : ""}`} onClick={() => { setPage("help"); setSidebarOpen(false); }}>
            <CircleHelp size={18} /><span>Help & Support</span>
          </button>

          <div className="profile-row">
            <div className="profile-avatar">{displayName.charAt(0).toUpperCase()}</div>
            <div className="profile-info"><strong>{displayName}</strong><span>{user.email}</span></div>
            <button className="icon-button" title="Sign out" onClick={() => setShowLogoutConfirm(true)}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)}><Menu /></button>
          </div>
          <button
            className={`guide-toggle ${guideEnabled ? "active" : ""}`}
            onClick={toggleGuide}
            disabled={guideSaving}
            aria-pressed={guideEnabled}
            title="Toggle step-by-step workspace guidance"
          >
            <span className="guide-toggle-dot" />
            Guided Workspace <strong>{guideEnabled ? "ON" : "OFF"}</strong>
          </button>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">{current.eyebrow}</div>
              <h1>{current.title}</h1>
              <p>{current.subtitle}</p>
            </div>
            <div className="heading-date">
              <span>YOUR CAREER WORKSPACE</span>
              <strong><Activity size={15} /> Intelligence overview</strong>
            </div>
          </div>

          {guideEnabled && guideStep > 0 && (
            <GuidedTour
              step={guideStep}
              page={page}
              setPage={setPage}
              setStep={setGuideStep}
            />
          )}

          {page === "overview" && <Overview user={user} setPage={setPage} />}
          {page === "analysis" && <AnalysisPage setToast={setToast} refreshUsage={refreshUsage} guideEnabled={guideEnabled} guideStep={guideStep} setGuideStep={setGuideStep} />}
          {page === "tailoring" && <AIResumeStudio setPage={setPage} />}
          {page === "library" && <ResumeLibraryPage setToast={setToast} setPage={setPage} guideEnabled={guideEnabled} guideStep={guideStep} setGuideStep={setGuideStep} />}
          {page === "insights" && <CareerInsightsPage setPage={setPage} />}
          {page === "pricing" && <PricingPage user={user} setToast={setToast} />}
          {page === "settings" && <SettingsPage user={user} setUser={setUser} setToast={setToast} />}
          {page === "help" && <HelpSupportPage setPage={setPage} />}
        </div>

        <footer className="workspace-footer">
          <span>CAREERPILOT AI <span className="footer-separator">/</span> CAREER INTELLIGENCE</span>
          <span>YOUR EXPERIENCE. YOUR NEXT MOVE.</span>
        </footer>
      </main>

      {showLogoutConfirm && (
        <div className="logout-modal-backdrop" onClick={() => setShowLogoutConfirm(false)}>
          <section className="logout-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title" onClick={e => e.stopPropagation()}>
            <div className="logout-modal-icon"><LogOut size={22} /></div>
            <h2 id="logout-title">Sign out?</h2>
            <p>Are you sure you want to log out of your CareerPilot AI workspace?</p>
            <div className="logout-modal-actions">
              <button className="logout-cancel" onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
              <button className="logout-confirm" onClick={logout}>Confirm Logout</button>
            </div>
          </section>
        </div>
      )}

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      {toast && <div className={`toast ${toastType}`} role="status">{toastType === "error" ? <AlertCircle size={17} /> : <Check size={17} />}{toast}<button onClick={() => setToast("")}><X size={15} /></button></div>}
    </div>
  );
}

function Brand() {
  return <div className="brand"><div className="brand-symbol"><Command size={19} /></div><div><strong>career<span>pilot</span><i>AI</i></strong><small>CAREER INTELLIGENCE</small></div></div>;
}

function SectionTitle({ label, title, action }: { label: string; title: string; action?: React.ReactNode }) {
  return <div className="section-title"><div><span>{label}</span><h2>{title}</h2></div>{action}</div>;
}

function Overview({ user, setPage }: any) {
  const [resumes, setResumes] = useState<any[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [tailoredCount, setTailoredCount] = useState(0);
  const [insightCount, setInsightCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const name = user.name || user.fullName || user.email?.split("@")[0] || "there";

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [resumeResponse, analysisResponse, insightResponse] = await Promise.all([
          fetch(`${API}/api/v1/resumes`, { credentials: "include" }),
          fetch(`${API}/api/v1/jobs/history`, { credentials: "include" }),
          fetch(`${API}/api/v1/jobs/insights`, { credentials: "include" })
        ]);

        const [resumeData, analysisData, insightData] = await Promise.all([
          resumeResponse.json(),
          analysisResponse.json(),
          insightResponse.json()
        ]);

        if (!resumeResponse.ok) throw new Error(resumeData.message || "Unable to load resumes.");
        if (!analysisResponse.ok) throw new Error(analysisData.message || "Unable to load job analyses.");

        const resumeItems = resumeData.resumes || [];
        const analysisItems = analysisData.analyses || [];

        const versionResults = await Promise.all(
          resumeItems.map(async (resume: any) => {
            const response = await fetch(
              `${API}/api/v1/resumes/${resume.id}/tailored`,
              { credentials: "include" }
            );
            if (!response.ok) return 0;
            const data = await response.json();
            return (data.versions || []).length;
          })
        );

        if (!active) return;

        setResumes(resumeItems);
        setAnalyses(analysisItems);
        setTailoredCount(versionResults.reduce((total, count) => total + count, 0));
        setInsightCount(insightResponse.ok ? (insightData.insights?.topMissingSkills || []).length : 0);
      } catch (e: any) {
        if (active) setError(e.message || "Unable to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => { active = false; };
  }, []);

  const recentAnalyses = analyses.slice(0, 4);
  const recentResumes = resumes.slice(0, 4);

  return <div className="overview">
    <section className="welcome-panel">
      <div className="welcome-copy">
        <div className="eyebrow"><Sparkles size={14} /> CAREER WORKSPACE</div>
        <h2>Your career.<br /><span>Under your control.</span></h2>
        <p>Hi {name}. Monitor your progress, manage your documents and take action on your job applications.</p>
        <button className="button button-primary" onClick={() => setPage("analysis")}>Analyze a job <ArrowRight size={17} /></button>
      </div>
      <div className="welcome-art">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="orbit-core"><BrainCircuit size={43} /></div>
        <div className="orbit-tag orbit-tag-one"><FileText size={15} /> PROFILE</div>
        <div className="orbit-tag orbit-tag-two"><Target size={15} /> MATCH</div>
        <div className="orbit-tag orbit-tag-three"><Sparkles size={15} /> AI STUDIO</div>
      </div>
      <div className="welcome-index">CP / 001</div>
    </section>

    {error && <div className="panel" style={{ padding: 16, marginBottom: 18 }}>{error}</div>}

    <div className="metric-grid">
      <button className="metric-card" onClick={() => setPage("library")}>
        <div className="metric-top"><div className="metric-icon"><FileText size={18} /></div><span>RESUME PROFILES</span></div>
        <strong>{loading ? "—" : resumes.length}</strong><small>View and manage resumes</small>
      </button>
      <button className="metric-card" onClick={() => setPage("analysis")}>
        <div className="metric-top"><div className="metric-icon"><Target size={18} /></div><span>JOB ANALYSES</span></div>
        <strong>{loading ? "—" : analyses.length}</strong><small>Review saved job analyses</small>
      </button>
      <button className="metric-card" onClick={() => setPage("tailoring")}>
        <div className="metric-top"><div className="metric-icon"><WandSparkles size={18} /></div><span>TAILORED VERSIONS</span></div>
        <strong>{loading ? "—" : tailoredCount}</strong><small>Manage tailored resumes</small>
      </button>
      <button className="metric-card" onClick={() => setPage("insights")}>
        <div className="metric-top"><div className="metric-icon"><Activity size={18} /></div><span>SKILL GAPS</span></div>
        <strong>{loading ? "—" : insightCount}</strong><small>View career insights</small>
      </button>
    </div>

    <div className="overview-columns">
      <section className="panel workflow-panel">
        <SectionTitle label="YOUR ASSETS" title="Resume management" />
        {loading ? <p>Loading your resumes...</p> : recentResumes.length ? recentResumes.map(resume => (
          <button className="workflow-item" key={resume.id} onClick={() => setPage("library")}>
            <span className="workflow-icon"><FileText size={18} /></span>
            <span className="workflow-text"><strong>{resume.fileName}</strong><small>{resume.fileType || "Resume document"}</small></span>
            <span className="workflow-status">MANAGE</span><ChevronRight size={17} />
          </button>
        )) : <p>No resumes uploaded yet.</p>}

      </section>

      <section className="panel intelligence-panel">
        <SectionTitle label="RECENT ACTIVITY" title="Job analyses" />
        {loading ? <p>Loading your analyses...</p> : recentAnalyses.length ? recentAnalyses.map(item => (
          <button className="workflow-item" key={item.id} onClick={() => setPage("analysis")}>
            <span className="workflow-icon"><BriefcaseBusiness size={18} /></span>
            <span className="workflow-text">
              <strong>{item.job?.title || "Untitled role"}</strong>
              <small>{item.job?.company || "Company not specified"} · {item.matchScore ?? item.score ?? "—"}% match</small>
            </span>
            <span className="workflow-status">VIEW</span><ChevronRight size={17} />
          </button>
        )) : <p>No job analyses yet.</p>}

      </section>
    </div>

    <div className="bottom-banner">
      <div className="banner-icon"><Zap /></div>
      <div><strong>Take the next step in your career.</strong><span>Analyze a role or improve an existing application.</span></div>
      <button className="button button-secondary" onClick={() => setPage("tailoring")}>Open AI Studio <ArrowUpRight size={16} /></button>
    </div>
  </div>;
}

function Metric({ icon: Icon, label, value, note }: any) {
  return <div className="metric-card"><div className="metric-top"><div className="metric-icon"><Icon size={18} /></div><span>{label}</span></div><strong>{value}</strong><small>{note}</small></div>;
}



function CareerInsightsPage({ setPage }: any) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dismissing, setDismissing] = useState("");

  async function dismissInsight(itemType: string, itemValue: string) {
    const key = `${itemType}:${itemValue}`;
    setDismissing(key);

    try {
      const response = await fetch(`${API}/api/v1/jobs/insights/dismiss`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType, itemValue })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to dismiss insight.");

      const refresh = await fetch(`${API}/api/v1/jobs/insights`, {
        credentials: "include"
      });
      const refreshed = await refresh.json();
      if (!refresh.ok) throw new Error(refreshed.message || "Unable to refresh insights.");

      setData(refreshed.insights);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setDismissing("");
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInsights() {
      try {
        const response = await fetch(`${API}/api/v1/jobs/insights`, {
          credentials: "include"
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load career insights.");
        if (active) setData(result.insights);
      } catch (e: any) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInsights();
    return () => { active = false; };
  }, []);

  if (loading) return <div className="panel" style={{ padding: 30 }}>Generating your career insights...</div>;

  if (error) return (
    <div className="panel" style={{ padding: 28 }}>
      <h2>Insights unavailable</h2>
      <p>{error}</p>
      <button className="button button-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  if (!data?.hasData) return (
    <div className="module-empty panel">
      <div className="empty-visual"><div className="empty-ring"><ChartNoAxesCombined size={30} /></div></div>
      <div className="eyebrow">YOUR CAREER DATA</div>
      <h2>Your insights start with a job analysis</h2>
      <p>Upload your resume and analyze a job description. Career Insights will then identify recurring skill gaps, matching strengths and practical recommendations from your actual results.</p>
      <button className="button button-primary" onClick={() => setPage("analysis")}>Start Job Analysis <ArrowRight size={16} /></button>
      <div className="empty-foot"><ShieldCheck size={14} /> No estimated or fabricated scores are displayed.</div>
    </div>
  );

  return (
    <div className="overview">
      <div className="metric-grid">
        <Metric icon={Target} label="AVERAGE MATCH" value={`${data.averageMatchScore}%`} note="Across all job analyses" />
        <Metric icon={BriefcaseBusiness} label="JOBS ANALYZED" value={data.analysisCount} note="Your saved analysis history" />
        <Metric icon={Activity} label="LATEST MATCH" value={`${data.latestMatchScore}%`} note="Most recent job analysis" />
        <Metric icon={BrainCircuit} label="SKILL GAPS" value={data.topMissingSkills.length} note="Recurring missing skills" />
      </div>

      <div className="overview-columns">
        <section className="panel workflow-panel">
          <SectionTitle label="DEVELOPMENT PRIORITIES" title="Skills to strengthen" />
          {data.topMissingSkills.length ? data.topMissingSkills.map((skill: any) => (
            <div key={skill.name} className="format-row">
              <div className="metric-icon"><Target size={17} /></div>
              <div style={{ flex: 1 }}><strong>{skill.name}</strong><span>Missing in {skill.count} job {skill.count === 1 ? "analysis" : "analyses"}</span></div>
              <span className="workflow-status">{skill.count}×</span>
              <button className="button button-secondary" disabled={dismissing === `SKILL:${skill.name}`} onClick={() => dismissInsight("SKILL", skill.name)}> {dismissing === `SKILL:${skill.name}` ? "..." : "Dismiss"} </button>
            </div>
          )) : <p>No recurring skill gaps found in your analyses.</p>}
        </section>

        <section className="panel intelligence-panel">
          <SectionTitle label="YOUR ADVANTAGES" title="Strong matching skills" />
          {data.topMatchingSkills.length ? data.topMatchingSkills.map((skill: any) => (
            <div className="format-row" key={skill.name}>
              <div className="metric-icon"><Check size={17} /></div>
              <div style={{ flex: 1 }}><strong>{skill.name}</strong><span>Matched in {skill.count} job {skill.count === 1 ? "analysis" : "analyses"}</span></div>
            </div>
          )) : <p>No matching skill data available.</p>}
        </section>
      </div>

      <section className="panel workflow-panel">
        <SectionTitle label="PERSONALIZED ACTION PLAN" title="Recommended improvements" />
        {data.recommendations.length ? data.recommendations.map((item: any, index: number) => (
          <div className="workflow-item" key={`${item.text}-${index}`}>
            <span className="workflow-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="workflow-icon"><Sparkles size={18} /></span>
            <span className="workflow-text"><strong>{item.text}</strong><small>Based on {item.frequency} analysis {item.frequency === 1 ? "result" : "results"}</small></span>
            <button className="button button-secondary" disabled={dismissing === `RECOMMENDATION:${item.text}`} onClick={() => dismissInsight("RECOMMENDATION", item.text)}> {dismissing === `RECOMMENDATION:${item.text}` ? "..." : "Dismiss"} </button>
          </div>
        )) : <p>No recommendations available yet.</p>}
      </section>

      <section className="panel workflow-panel">
        <SectionTitle label="ANALYSIS HISTORY" title="Recent opportunities" />
        {data.recentAnalyses.map((item: any) => (
          <div className="workflow-item" key={item.id}>
            <span className="workflow-icon"><BriefcaseBusiness size={18} /></span>
            <span className="workflow-text">
              <strong>{item.title}{item.company ? ` · ${item.company}` : ""}</strong>
              <small>{item.resumeName} · {new Date(item.createdAt).toLocaleDateString()}</small>
            </span>
            <span className="workflow-status">{item.matchScore}% MATCH</span>
          </div>
        ))}
      </section>

      <div className="bottom-banner">
        <div className="banner-icon"><ArrowUpRight /></div>
        <div><strong>Evaluate another opportunity</strong><span>New job analyses automatically update these insights.</span></div>
        <button className="button button-secondary" onClick={() => setPage("analysis")}>Analyze a job <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

function ResumeLibraryPage({ setToast, setPage, guideEnabled, guideStep, setGuideStep }: any) {
  const [file, setFile] = useState<File | null>(null);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const [previewResume, setPreviewResume] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  async function openResumePreview(resume: any) {
    setPreviewResume(resume);
    setPreviewUrl("");
    setPreviewText("");
    setPreviewLoading(true);

    try {
      if (resume.fileType === "application/pdf") {
        const response = await fetch(
          `${API}/api/v1/resumes/${resume.id}/file`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Unable to preview resume.");
        const blob = await response.blob();
        setPreviewUrl(URL.createObjectURL(blob));
      } else {
        const response = await fetch(
          `${API}/api/v1/resumes/${resume.id}/source`,
          { credentials: "include" }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to preview resume.");
        setPreviewText(data.resume?.extractedText || "No preview text available.");
      }
    } catch (e: any) {
      setError(e.message);
      setPreviewResume(null);
    } finally {
      setPreviewLoading(false);
    }
  }

  function closeResumePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setPreviewText("");
    setPreviewResume(null);
  }

  const [error, setError] = useState("");

  async function loadResumes() {
    try {
      const response = await fetch(`${API}/api/v1/resumes`, {
        credentials: "include"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load resumes.");

      setResumes(data.resumes || []);
      setSelectedId(current =>
        current && data.resumes?.some((r: any) => r.id === current)
          ? current
          : data.resumes?.[0]?.id || ""
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError("");

    try {
      const form = new FormData();
      form.append("resume", file);

      const response = await fetch(`${API}/api/v1/resumes`, {
        method: "POST",
        credentials: "include",
        body: form
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Resume upload failed.");

      setFile(null);
      await loadResumes();
      if (data.resume?.id) setSelectedId(data.resume.id);
      setToast("Resume uploaded successfully.");

      if (guideEnabled && guideStep === 2) {
        setGuideStep(3);
        setPage("analysis");
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeResume(id: string) {
    if (!id || !window.confirm("Delete this resume and its analysis history?")) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/v1/resumes/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to delete resume.");

      await loadResumes();
      setToast("Resume deleted.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="module-layout">
    <div className="module-main">
      <section className="panel upload-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">SOURCE DOCUMENT</span>
            <h2>Upload your resume</h2>
            <p>Your resume will only be used when you submit a job description for analysis.</p>
          </div>
          <div className="panel-heading-icon"><CloudUpload /></div>
        </div>

        <label className="drop-zone">
          <input
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={e => setFile(e.target.files?.[0] || null)}
          />
          <div className="drop-icon"><Upload size={24} /></div>
          <strong>{file ? file.name : "Drop your resume here"}</strong>
          <span>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB · Selected` : "or browse files from your device"}</span>
          <small>PDF or DOCX · Maximum 10 MB</small>
          <div className="button button-secondary">{file ? "Choose another file" : "Browse files"}</div>
        </label>

        {error && <div className="auth-error"><AlertCircle size={16} />{error}</div>}

        <button
          className="button button-primary upload-submit"
          disabled={!file || busy}
          onClick={upload}
        >
          {busy ? "Please wait..." : "Upload resume"}<ArrowRight size={16} />
        </button>
      </section>

      <section className="panel" style={{ padding: 24 }}>
        <SectionTitle label="YOUR DOCUMENTS" title="Uploaded resumes" />

        {loading ? <p>Loading your resumes...</p> : resumes.length === 0 ? (
          <p>No resumes uploaded yet. Upload your first resume to get started.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {resumes.map((resume: any) => (
              <div
                key={resume.id}
                className="workflow-item"
                style={{
                  width: "100%",
                  border: selectedId === resume.id ? "1px solid var(--accent)" : undefined
                }}
              >
                <button
                  type="button"
                  onClick={() => openResumePreview(resume)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flex: 1,
                    minWidth: 0,
                    textAlign: "left",
                    background: "transparent",
                    border: 0,
                    color: "inherit",
                    cursor: "pointer"
                  }}
                >
                  <span className="workflow-icon"><FileText size={19} /></span>
                  <span className="workflow-text">
                    <strong>{resume.fileName}</strong>
                    <small>
                      {new Date(resume.createdAt).toLocaleDateString()} ·
                      {" "}{(resume.fileSize / 1024 / 1024).toFixed(2)} MB
                    </small>
                  </span>
                  <ChevronRight size={17} />
                </button>

                <button
                  type="button"
                  className="button button-secondary"
                  disabled={busy}
                  onClick={() => removeResume(resume.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="integrity-note" style={{ marginTop: 20 }}>
          <ShieldCheck size={18} />
          <span>
            <strong>No automatic analysis.</strong> Your resume is analyzed only
            when you submit a valid job description in Job Analysis.
          </span>
        </div>
      </section>
    </div>

    <aside className="module-aside">
      <div className="panel aside-card">
        <div className="eyebrow">SUPPORTED FORMATS</div>
        <div className="format-row">
          <div className="format-icon pdf">PDF</div>
          <div><strong>PDF document</strong><span>Portable document format</span></div>
          <Check size={17} />
        </div>
        <div className="format-row">
          <div className="format-icon doc">DOC</div>
          <div><strong>Word document</strong><span>DOCX format supported</span></div>
          <Check size={17} />
        </div>
      </div>
    </aside>

    {previewResume && (
      <div
        onClick={closeResumePreview}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "#02050bdc", backdropFilter: "blur(8px)",
          display: "grid", placeItems: "center", padding: 20
        }}
      >
        <section
          className="panel"
          onClick={e => e.stopPropagation()}
          style={{
            width: "min(1000px, 96vw)", height: "min(850px, 92vh)",
            display: "flex", flexDirection: "column",
            overflow: "hidden", borderColor: "var(--cyan)"
          }}
        >
          <header style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 15, padding: "16px 20px", borderBottom: "1px solid var(--border)"
          }}>
            <div style={{ minWidth: 0 }}>
              <span className="eyebrow">DOCUMENT PREVIEW</span>
              <strong style={{
                display: "block", marginTop: 5, fontSize: 13,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
              }}>{previewResume.fileName}</strong>
            </div>
            <button className="button button-secondary" onClick={closeResumePreview}>
              Close <X size={16} />
            </button>
          </header>

          <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "var(--surface2)" }}>
            {previewLoading ? (
              <p style={{ padding: 25, color: "var(--muted)" }}>Loading preview...</p>
            ) : previewResume.fileType === "application/pdf" && previewUrl ? (
              <iframe
                title="Resume PDF preview"
                src={previewUrl}
                style={{ width: "100%", height: "100%", minHeight: 600, border: 0 }}
              />
            ) : (
              <pre style={{
                margin: 0, padding: 28, color: "var(--text)",
                font: "12px/1.9 'DM Sans', sans-serif",
                whiteSpace: "pre-wrap", overflowWrap: "anywhere"
              }}>{previewText}</pre>
            )}
          </div>
        </section>
      </div>
    )}
  </div>;
}

function AnalysisPage({ setToast, refreshUsage }: any) {
  const [resumes, setResumes] = useState<any[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  async function loadData(selectedId?: string) {
    try {
      const response = await fetch(`${API}/api/v1/resumes`, { credentials: "include" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load resumes.");
      const items = data.resumes || [];
      setResumes(items);
      const id = selectedId || resumeId || items[0]?.id || "";
      setResumeId(id);
      if (id) await loadHistory(id);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory(id: string) {
    try {
      const response = await fetch(`${API}/api/v1/jobs/history?resumeId=${encodeURIComponent(id)}`, {
        credentials: "include"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load analysis history.");
      setHistory(data.analyses || []);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function selectResume(id: string) {
    setResumeId(id);
    setResult(null);
    setError("");
    if (id) {
      await loadHistory(id);
    } else setHistory([]);
  }

  async function deleteAnalysis(item: any) {
    const role = item.job?.title || "this job analysis";
    if (!window.confirm(`Permanently delete "${role}" and all its analysis records?`)) return;

    try {
      setError("");
      const response = await fetch(
        `${API}/api/v1/jobs/history/${encodeURIComponent(item.id)}`,
        { method: "DELETE", credentials: "include" }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to delete analysis.");

      setHistory(current => current.filter(entry => entry.id !== item.id));
      if (result?.id === item.id) setResult(null);
      setToast?.("Job analysis deleted successfully.");
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function analyze() {
    if (!resumeId) { setError("Please upload and select a resume first."); return; }
    if (description.trim().length < 100) {
      setError("Please enter a complete job description (at least 100 characters).");
      return;
    }

    setBusy(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}/api/v1/jobs/analyze`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, title, company, description })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Job analysis failed.");
      setResult(data.analysis || data.match || data);
      await loadHistory(resumeId);
      await refreshUsage();
      setToast("Job analysis completed.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const keyword = result?.keywordAnalysis || {};

  return <div className="module-layout">
    <div className="module-main">
      <section className="panel jd-panel">
        <div className="panel-heading">
          <div><span className="eyebrow">OPPORTUNITY INPUT</span><h2>Define your target role</h2><p>Select a resume and paste the job description to evaluate your match.</p></div>
          <div className="panel-heading-icon"><BriefcaseBusiness /></div>
        </div>
        <label className="field-label">SELECT RESUME
          <select value={resumeId} onChange={e => selectResume(e.target.value)} disabled={loading || !resumes.length}>
            <option value="">{loading ? "Loading resumes..." : "Select a resume"}</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.fileName}</option>)}
          </select>
        </label>
        {!loading && !resumes.length && <p>Upload a resume in Resume Library before analyzing a job.</p>}
        <div className="form-grid">
          <label>Job title<input value={title} onChange={e => { setTitle(e.target.value);  }} placeholder="e.g. Frontend Developer" /></label>
          <label>Company name<input value={company} onChange={e => { setCompany(e.target.value);  }} placeholder="e.g. Company name" /></label>
        </div>
        <label className="field-label">JOB DESCRIPTION
          <textarea value={description} onChange={e => { setDescription(e.target.value);  }} placeholder="Paste the complete job description here. Include responsibilities, required skills, qualifications and experience..." rows={12} />
        </label>
        <div className="textarea-footer"><span>{description.length} characters</span><span>Minimum 100 characters</span></div>
        {error && <div className="auth-error"><AlertCircle size={16} />{error}</div>}
        <div className="jd-actions">
          <span><ShieldCheck size={15} /> Analysis uses only your selected resume.</span>
          <button className="button button-primary" disabled={busy || !resumeId || description.trim().length < 100} onClick={analyze}>
            {busy ? "Analyzing..." : "Analyze job description"}<ArrowRight size={16} />
          </button>
        </div>
      </section>

      {result && <section className="panel" style={{ padding: 24 }}>
        <SectionTitle label="JOB MATCH INTELLIGENCE" title="Your match results" />
        <div className="metric-card" style={{ marginBottom: 20 }}>
          <div className="metric-top"><div className="metric-icon"><Gauge size={18} /></div><span>JOB MATCH SCORE</span></div>
          <strong>{result.matchScore ?? 0}<small> / 100</small></strong>
          <small>{result.analysisProvider === "gemini" ? "Gemini AI analysis" : "Deterministic analysis · AI result unavailable"}</small>
        </div>
        <h3>Matching skills</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(result.matchingSkills || []).map((v: string) => <span className="workflow-status" key={v}>{v}</span>)}
          {!result.matchingSkills?.length && <p>No matching skills identified.</p>}
        </div>
        <h3 style={{ marginTop: 22 }}>Missing skills</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(result.missingSkills || []).map((v: string) => <span className="workflow-status" key={v}>{v}</span>)}
          {!result.missingSkills?.length && <p>No missing skills identified.</p>}
        </div>
        <h3 style={{ marginTop: 22 }}>Keyword analysis</h3>
        <p>Coverage: {keyword.coverage ?? 0}%</p>
        <p>Experience relevance: {keyword.experienceRelevance || "Not available"}</p>
        <p>Education relevance: {keyword.educationRelevance || "Not available"}</p>
        <h3 style={{ marginTop: 22 }}>Improvement suggestions</h3>
        <ul style={{ paddingLeft: 22, lineHeight: 1.9 }}>
          {(result.recommendations || []).map((v: string, i: number) => <li key={i}>{v}</li>)}
        </ul>
        {!result.recommendations?.length && <p>No suggestions available.</p>}
      </section>}

      <section className="panel" style={{ padding: 24, marginTop: 20 }}>
        <SectionTitle label="PREVIOUS RESULTS" title="Job analysis history" />
        {!resumeId ? <p>Select a resume to view its analysis history.</p> : history.length === 0 ? <p>No job analyses found for this resume yet.</p> :
          <div style={{ display: "grid", gap: 10 }}>
            {history.map((item: any) => (
              <div key={item.id} className="workflow-item">
                <span className="workflow-icon"><BriefcaseBusiness size={18} /></span>
                <span className="workflow-text">
                  <strong>{item.job?.title || "Untitled role"}{item.job?.company ? ` · ${item.job.company}` : ""}</strong>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </span>
                <span className="workflow-status">{item.matchScore}/100</span>
                <button
                  type="button"
                  className="button button-secondary"
                  title="Delete job analysis"
                  aria-label={`Delete ${item.job?.title || "job analysis"}`}
                  onClick={() => deleteAnalysis(item)}
                  style={{ padding: "8px 10px", color: "var(--danger, #ef4444)" }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>}
      </section>
    </div>
    <aside className="module-aside">
      <div className="panel aside-card">
        <div className="eyebrow">ANALYSIS FRAMEWORK</div><h3>What gets evaluated?</h3>
        <div className="framework-item"><span>01</span><div><strong>Core skills</strong><small>Required and preferred competencies</small></div></div>
        <div className="framework-item"><span>02</span><div><strong>Experience fit</strong><small>Role level and experience alignment</small></div></div>
        <div className="framework-item"><span>03</span><div><strong>Qualifications</strong><small>Education and domain requirements</small></div></div>
        <div className="framework-item"><span>04</span><div><strong>Keywords</strong><small>Relevant terminology and coverage</small></div></div>
      </div>
      <div className="integrity-note"><AlertCircle size={18} /><span><strong>Transparent by design.</strong> Results are grounded in your uploaded resume and the supplied job description.</span></div>
    </aside>
  </div>;
}


function AIResumeStudio({ setPage }: any) {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [original, setOriginal] = useState("");
  const [versions, setVersions] = useState<any[]>([]);
  const [tailored, setTailored] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function api(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers
      }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  }

  async function load() {
    try {
      const data = await api("/api/v1/jobs/history");
      setAnalyses(data.analyses || []);
      setSelected(data.analyses?.[0] || null);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selected) return;
    let active = true;
    setTailored(null);
    setVersions([]);
    setOriginal("");

    Promise.all([
      api(`/api/v1/resumes/${selected.resume.id}/source`),
      api(`/api/v1/resumes/${selected.resume.id}/tailored`)
    ]).then(([source, history]) => {
      if (!active) return;
      setOriginal(source.resume.extractedText || "");
      const items = (history.versions || []).filter(
        (v: any) => v.jobId === selected.job.id
      );
      setVersions(items);
      setTailored(items[0] || null);
    }).catch((e: any) => {
      if (active) setError(e.message);
    });

    return () => { active = false; };
  }, [selected?.id]);

  async function generate() {
    try {
      setBusy(true);
      setError("");
      const data = await api(
        `/api/v1/resumes/${selected.resume.id}/tailor`,
        {
          method: "POST",
          body: JSON.stringify({ jobId: selected.job.id })
        }
      );
      setTailored(data.tailoredResume);
      setVersions(v => [data.tailoredResume, ...v]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function approve() {
    try {
      setBusy(true);
      const data = await api(
        `/api/v1/resumes/${selected.resume.id}/tailored/${tailored.id}/approve`,
        { method: "PATCH" }
      );
      setTailored(data.tailoredResume);
      setVersions(v => v.map(x =>
        x.id === tailored.id ? data.tailoredResume : x
      ));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }


  function downloadPDF() {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 18;
    const usableWidth = pageWidth - margin * 2;
    let y = 20;

    const ensureSpace = (height: number) => {
      if (y + height > pageHeight - 18) {
        doc.addPage();
        y = 20;
      }
    };

    const line = () => {
      doc.setDrawColor(210, 220, 230);
      doc.line(margin, y, pageWidth - margin, y);
      y += 7;
    };

    const text = (value: any, size = 10, bold = false) => {
      if (!value) return;
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(String(value), usableWidth);
      const height = lines.length * (size * 0.48);
      ensureSpace(height + 2);
      doc.text(lines, margin, y);
      y += height + 2;
    };

    const heading = (value: string) => {
      ensureSpace(13);
      y += 4;
      doc.setTextColor(20, 65, 100);
      text(value.toUpperCase(), 11, true);
      doc.setTextColor(35, 45, 55);
      line();
    };

    const bullet = (value: string) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(value, usableWidth - 5);
      ensureSpace(lines.length * 4.8 + 3);
      doc.text("•", margin, y);
      doc.text(lines, margin + 5, y);
      y += lines.length * 4.8 + 3;
    };

    doc.setTextColor(20, 35, 55);
    text(content.fullName || "Resume", 22, true);
    if (content.headline) text(content.headline, 12, true);

    const contact = [
      content.email,
      content.phone,
      content.location,
      content.linkedin,
      content.portfolio
    ].filter(Boolean).join("  |  ");

    if (contact) text(contact, 8.5);
    y += 3;

    if (content.summary) {
      heading("Professional Summary");
      text(content.summary, 9.5);
    }

    if (content.skills?.length) {
      heading("Technical Skills");
      text(content.skills.join("  •  "), 9.5);
    }

    if (content.experience?.length) {
      heading("Experience");
      content.experience.forEach((item: any) => {
        text([item.role, item.company].filter(Boolean).join(" | "), 10, true);
        if (item.duration) text(item.duration, 8.5);
        (item.bullets || []).forEach(bullet);
      });
    }

    if (content.projects?.length) {
      heading("Projects");
      content.projects.forEach((item: any) => {
        text(item.name || "Project", 10, true);
        if (item.techStack) text(item.techStack, 8.5);
        (item.bullets || []).forEach(bullet);
      });
    }

    if (content.education?.length) {
      heading("Education");
      content.education.forEach((item: any) => {
        text(item.qualification || "Education", 10, true);
        text([item.institution, item.year].filter(Boolean).join(" | "), 9);
      });
    }

    if (content.certifications?.length) {
      heading("Certifications");
      content.certifications.forEach((item: string) => bullet(item));
    }

    const totalPages = doc.getNumberOfPages();
    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);
      doc.setFontSize(8);
      doc.setTextColor(120, 130, 140);
      doc.text(
        `CareerPilot AI  |  ${page} / ${totalPages}`,
        pageWidth / 2,
        pageHeight - 9,
        { align: "center" }
      );
    }

    const safeName = String(content.fullName || "Resume")
      .replace(/[^a-z0-9]+/gi, "_")
      .replace(/^_|_$/g, "");

    doc.save(`${safeName || "Resume"}_Tailored_Resume.pdf`);
  }

  const content = tailored?.content || {};
  const changeLog = tailored?.changeLog || {};

  return <div className="module-layout">
    <div className="module-main" style={{ display: "grid", gap: 17 }}>
      <section className="panel" style={{ padding: 23 }}>
        <span className="eyebrow">AI RESUME STUDIO</span>
        <h2>Select an analyzed job</h2>
        {analyses.length === 0 ?
          <div className="module-empty">
            <h3>No analyzed jobs found</h3>
            <button className="button button-primary" onClick={() => setPage("analysis")}>
              Go to Job Analysis
            </button>
          </div> :
          analyses.map((item: any) =>
            <button key={item.id} className="workflow-item"
              onClick={() => setSelected(item)}
              style={{
                width: "100%", textAlign: "left", marginTop: 9,
                border: selected?.id === item.id ? "1px solid var(--cyan)" : undefined
              }}>
              <span className="workflow-icon"><BriefcaseBusiness size={18} /></span>
              <span className="workflow-text">
                <strong>{item.job.title}</strong>
                <small>{item.job.company || "Company not specified"} · {item.resume.fileName}</small>
              </span>
              <span className="workflow-status">{item.matchScore}/100</span>
            </button>
          )}
      </section>

      {selected && <>
        <section className="panel" style={{ padding: 23 }}>
          <span className="eyebrow">GAP REVIEW</span>
          <h2>{selected.job.title}</h2>
          <p>Matching skills: {(selected.matchingSkills || []).join(", ") || "None identified"}</p>
          <p>Missing requirements: {(selected.missingSkills || []).join(", ") || "None identified"}</p>
          <p>Keyword coverage: {selected.keywordAnalysis?.coverage ?? 0}%</p>
          <h3>Recommendations</h3>
          {(selected.recommendations || []).map((x: string, i: number) =>
            <p key={i}>• {x}</p>
          )}
        </section>

        <section className="panel" style={{ padding: 23 }}>
          <span className="eyebrow">AI TAILORING</span>
          <h2>Create a targeted resume</h2>
          <p>AI will use only facts found in your uploaded resume.</p>
          <button className="button button-primary" disabled={busy} onClick={generate}>
            {busy ? "Generating..." : "Generate tailored resume"}
            <WandSparkles size={16} />
          </button>
          {versions.length > 0 && <div style={{ marginTop: 18 }}>
            <strong>Saved versions</strong>
            {versions.map((v: any, i: number) =>
              <button className="button button-secondary" key={v.id}
                style={{ margin: 6 }} onClick={() => setTailored(v)}>
                Version {versions.length - i}{v.approved ? " · Approved" : ""}
              </button>
            )}
          </div>}
        </section>

        {tailored && <>
          <section className="panel" style={{ padding: 23 }}>
            <span className="eyebrow">ORIGINAL VS TAILORED</span>
            <h2>Review your resume</h2>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              gap: 15
            }}>
              <div>
                <h3>Original</h3>
                <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 500, overflow: "auto", fontSize: 11 }}>
                  {original}
                </pre>
              </div>
              <div id="tailored-resume-preview">
                <h3>{content.fullName || "Resume"}</h3>
                {content.headline && <h4>{content.headline}</h4>}
                <h3>Summary</h3>
                <p>{content.summary}</p>
                <h3>Skills</h3>
                <p>{(content.skills || []).join(" · ")}</p>
                {(content.experience || []).map((x: any, i: number) =>
                  <div key={i}>
                    <h3>{x.role} · {x.company}</h3>
                    <p>{x.duration}</p>
                    {(x.bullets || []).map((b: string, j: number) => <p key={j}>• {b}</p>)}
                  </div>
                )}
                {(content.projects || []).map((x: any, i: number) =>
                  <div key={i}><h3>{x.name}</h3>{(x.bullets || []).map((b: string, j: number) => <p key={j}>• {b}</p>)}</div>
                )}
                {(content.education || []).map((x: any, i: number) =>
                  <div key={i}><h3>{x.qualification}</h3><p>{x.institution} {x.year}</p></div>
                )}
                {(content.certifications || []).map((x: string, i: number) => <p key={i}>{x}</p>)}
              </div>
            </div>
          </section>

          <section className="panel" style={{ padding: 23 }}>
            <span className="eyebrow">CHANGE LOG</span>
            <h2>What AI changed</h2>
            {(changeLog.changes || []).map((x: string, i: number) => <p key={i}>• {x}</p>)}
            <h3>Integrity notes</h3>
            {(changeLog.integrityNotes || []).map((x: string, i: number) => <p key={i}>• {x}</p>)}
            <div className="integrity-note">
              <ShieldCheck size={18} />
              <span>Verify all details. No invented qualifications, skills or achievements should be accepted.</span>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <button className="button button-primary" disabled={busy || tailored.approved} onClick={approve}>
                {tailored.approved ? "Approved" : "Approve resume"}
              </button>
              <button className="button button-secondary"
                disabled={!tailored.approved}
                onClick={downloadPDF}>
                Download PDF
              </button>
            </div>
          </section>
        </>}
      </>}
      {error && <div className="auth-error">{error}</div>}
    </div>
    <aside className="module-aside">
      <div className="panel aside-card">
        <span className="eyebrow">STUDIO WORKFLOW</span>
        <h3>Analysis to application</h3>
        <div className="framework-item"><span>01</span><div><strong>Select a job</strong></div></div>
        <div className="framework-item"><span>02</span><div><strong>Review gaps</strong></div></div>
        <div className="framework-item"><span>03</span><div><strong>Tailor resume</strong></div></div>
        <div className="framework-item"><span>04</span><div><strong>Approve & download</strong></div></div>
      </div>
    </aside>
  </div>;
}

function PricingPage({ user, setToast }: any) {
  const [loading, setLoading] = useState(false);

  async function subscribe() {
    if (loading) return;

    const key = (import.meta as any).env.VITE_RAZORPAY_KEY_ID;
    if (!key) {
      setToast("Payment configuration is missing. Please try again later.", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/v1/subscriptions/create`, {
        method: "POST",
        credentials: "include",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to start subscription.");
      }

      const subscriptionId = result.data?.subscriptionId;
      if (!subscriptionId) throw new Error("Invalid subscription response.");

      const loadCheckout = () => new Promise<void>((resolve, reject) => {
        if ((window as any).Razorpay) return resolve();

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
        document.body.appendChild(script);
      });

      await loadCheckout();

      const checkout = new (window as any).Razorpay({
        key,
        subscription_id: subscriptionId,
        name: "CareerPilot AI",
        description: "Premium subscription - ₹9/month",
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#7667ff" },
        handler: async (payment: any) => {
          try {
            const verification = await fetch(`${API}/api/v1/subscriptions/verify`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_subscription_id: payment.razorpay_subscription_id,
                razorpay_signature: payment.razorpay_signature,
              }),
            });

            const verified = await verification.json();
            if (!verification.ok) {
              throw new Error(verified.message || "Payment verification failed.");
            }

            setToast("Payment verified. Premium access will activate after Razorpay confirms your subscription.");
          } catch (error: any) {
            setToast(error.message || "Payment verification failed.", "error");
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      checkout.on("payment.failed", (event: any) => {
        setToast(event.error?.description || "Payment could not be completed.", "error");
        setLoading(false);
      });

      checkout.open();
    } catch (error: any) {
      setToast(error.message || "Unable to start checkout.", "error");
      setLoading(false);
    }
  }

  const premium = user?.plan === "PREMIUM";

  return <div className="pricing-grid">
    <div className="panel pricing-card">
      <div className="eyebrow">{premium ? "FREE TIER" : "CURRENT PLAN"}</div>
      <div className="pricing-name">Free</div>
      <div className="pricing-price">₹0 <span>/ forever</span></div>
      <p>Essential tools to improve your job applications.</p>
      <div className="pricing-rule"><Check /> Resume uploads without plan-based limits</div>
      <div className="pricing-rule"><Check /> AI resume tailoring</div>
      <div className="pricing-rule"><Check /> 2 job description analyses per day</div>
      {!premium ? (
        <div className="free-active-state" role="status">
          <span className="free-active-icon"><Check size={18} /></span>
          <span className="free-active-copy">
            <strong>Free plan is active</strong>
            <small>2 daily job analyses · Resets at 12:00 AM IST</small>
          </span>
          <span className="free-active-badge">ACTIVE</span>
        </div>
      ) : (
        <div className="current-plan-label">AVAILABLE PLAN</div>
      )}
    </div>
    <div className="panel pricing-card premium-card">
      <div className="premium-glow" />
      <div className="eyebrow">CAREERPILOT PREMIUM</div>
      <div className="pricing-name">Premium</div>
      <div className="pricing-price">₹9 <span>/ month</span></div>
      <p>More freedom to analyze opportunities and prepare applications.</p>
      <div className="pricing-rule"><Check /> Unlimited job description analyses</div>
      <div className="pricing-rule"><Check /> All core resume capabilities</div>
      <div className="pricing-rule"><Check /> AI resume tailoring</div>
      <div className="pricing-rule"><Check /> No daily analysis limit</div>
      {premium ? (
        <div className="premium-active-state" role="status">
          <span className="premium-active-icon"><Check size={18} /></span>
          <span className="premium-active-copy">
            <strong>Premium is active</strong>
            <small>Unlimited job analyses are unlocked.</small>
          </span>
          <span className="premium-active-badge">ACTIVE</span>
        </div>
      ) : (
        <>
          <button
            className="premium-upgrade-btn"
            disabled={loading}
            onClick={subscribe}
          >
            <Zap size={15} />
            {loading ? "Opening secure checkout..." : "Upgrade to Premium"}
          </button>
          <div className="current-plan-label premium-label">
            ₹9 MONTHLY · RAZORPAY SECURE CHECKOUT
          </div>
        </>
      )}
    </div>
  </div>;
}

function SettingsPage({ user, setUser, setToast }: any) {
  const [subscription, setSubscription] = useState<any>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [cancellationLoading, setCancellationLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    fetch(`${API}/api/v1/subscriptions/status`, { credentials: "include" })
      .then(response => response.json())
      .then(data => {
        if (mounted && data.success) setSubscription(data.data || null);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setSubscriptionLoading(false);
      });

    return () => { mounted = false; };
  }, []);

  async function cancelPlan() {
    if (!window.confirm("Cancel your Premium subscription? Your Premium access will continue until the current billing period ends.")) return;

    setCancellationLoading(true);
    try {
      const response = await fetch(`${API}/api/v1/subscriptions/cancel`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to cancel subscription.");

      setSubscription((old: any) => ({
        ...old,
        ...data.data,
        cancellationScheduled: data.data?.cancellationScheduled ?? true,
        cancellationEffectiveAt: data.data?.effectiveAt ?? old?.currentEnd,
      }));

      setToast(data.message || "Cancellation scheduled successfully.");
    } catch (error: any) {
      setToast(error.message || "Cancellation failed.", "error");
    } finally {
      setCancellationLoading(false);
    }
  }

  const [name, setName] = useState(user.name || "");
  const [nameLoading, setNameLoading] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function request(path: string, body: Record<string, string>) {
    const response = await fetch(`${API}/api/v1/auth/settings/${path}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Something went wrong");
    return data;
  }

  async function saveName(event: React.FormEvent) {
    event.preventDefault();
    setNameLoading(true);
    try {
      const data = await request("name", { name });
      setUser((old: any) => ({ ...old, ...data.user }));
      setToast("Name updated successfully.");
    } catch (error: any) {
      setToast(error.message, "error");
    } finally {
      setNameLoading(false);
    }
  }

  async function saveEmail(event: React.FormEvent) {
    event.preventDefault();
    setEmailLoading(true);
    try {
      const data = await request("email", {
        email: newEmail.trim().toLowerCase(),
        currentPassword: emailPassword,
      });
      setPendingEmail(data.email);
      setEmailOtp("");
      setToast("Verification code sent to your new email.");
    } catch (error: any) {
      setToast(error.message, "error");
    } finally {
      setEmailLoading(false);
    }
  }

  async function verifyNewEmail(event: React.FormEvent) {
    event.preventDefault();
    setEmailLoading(true);
    try {
      const response = await fetch(`${API}/api/v1/auth/verify-email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, otp: emailOtp.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Email verification failed");
      const profileResponse = await fetch(`${API}/api/v1/auth/me`, { credentials: "include" });
      const profile = await profileResponse.json();
      setUser(profile.user || profile);
      setPendingEmail("");
      setNewEmail("");
      setEmailPassword("");
      setEmailOtp("");
      setToast("Email updated and verified successfully.");
    } catch (error: any) {
      setToast(error.message, "error");
    } finally {
      setEmailLoading(false);
    }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setToast("New passwords do not match.", "error");
      return;
    }
    setPasswordLoading(true);
    try {
      const data = await request("password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setToast(data.message || "Password updated successfully.");
    } catch (error: any) {
      setToast(error.message, "error");
    } finally {
      setPasswordLoading(false);
    }
  }

  return <div className="settings-grid">
    <section className="panel settings-card">
      <div className="eyebrow">SUBSCRIPTION MANAGEMENT</div>
      <h2>CareerPilot Premium</h2>
      {subscriptionLoading ? (
        <p>Loading subscription details...</p>
      ) : subscription ? (
        <>
          <p>Subscription status: <strong>{subscription.status}</strong></p>
          {subscription.currentEnd && (
            <p>Current billing period ends: <strong>{new Date(subscription.currentEnd).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong></p>
          )}
          {subscription.cancellationScheduled ? (
            <p>Your cancellation is scheduled. Premium access continues until the current billing period ends.</p>
          ) : subscription.status === "active" ? (
            <>
              <p>Your Premium subscription renews according to your monthly billing cycle.</p>
              <button
                type="button"
                className="button button-primary"
                disabled={cancellationLoading}
                onClick={cancelPlan}
              >
                {cancellationLoading ? "Scheduling cancellation..." : "Cancel subscription"}
              </button>
            </>
          ) : (
            <p>No active Premium subscription to cancel.</p>
          )}
        </>
      ) : (
        <p>You are currently using the Free plan. Upgrade to Premium to unlock unlimited job analyses.</p>
      )}
    </section>
    <section className="panel settings-card">
      <div className="eyebrow">ACCOUNT SETTINGS</div>
      <h2>Name</h2>
      <form className="settings-form" onSubmit={saveName}>
        <label>Full name<input value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={80} required /></label>
        <button className="button button-primary" disabled={nameLoading || name.trim() === user.name}>
          {nameLoading ? "Saving..." : "Save name"}
        </button>
      </form>
    </section>

    <section className="panel settings-card">
      <div className="eyebrow">ACCOUNT SETTINGS</div>
      <h2>Email</h2>
      <p>Current email: <strong>{user.email}</strong></p>
      {!pendingEmail ? <form className="settings-form" onSubmit={saveEmail}>
        <label>New email address<input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required /></label>
        <label>Current password<input type="password" value={emailPassword} onChange={e => setEmailPassword(e.target.value)} required /></label>
        <button className="button button-primary" disabled={emailLoading}>{emailLoading ? "Sending..." : "Update email"}</button>
      </form> : <form className="settings-form" onSubmit={verifyNewEmail}>
        <p>Enter the 6-digit verification code sent to <strong>{pendingEmail}</strong>.</p>
        <label>Verification code<input inputMode="numeric" maxLength={6} value={emailOtp} onChange={e => setEmailOtp(e.target.value.replace(/\D/g, ""))} required /></label>
        <button className="button button-primary" disabled={emailLoading || emailOtp.length !== 6}>{emailLoading ? "Verifying..." : "Verify new email"}</button>
      </form>}
    </section>

    <section className="panel settings-card">
      <div className="eyebrow">ACCOUNT SETTINGS</div>
      <h2>Password</h2>
      <form className="settings-form" onSubmit={savePassword}>
        <label>Current password<input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required /></label>
        <label>New password<input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} maxLength={72} required /></label>
        <label>Confirm new password<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={8} maxLength={72} required /></label>
        <button className="button button-primary" disabled={passwordLoading}>{passwordLoading ? "Updating..." : "Change password"}</button>
      </form>
    </section>
  </div>;
}


export default App;


function HelpSupportPage({ setPage }: { setPage: (page: Page) => void }) {
  const guides = [
    { title: "Job Analysis", text: "Select a resume, enter the role details, paste the job description (minimum 100 characters), and run your analysis.", action: "Open Job Analysis", page: "analysis" as Page },
    { title: "Resume Library", text: "Upload and manage your PDF or DOCX resumes. You can preview or delete individual documents.", action: "Open Resume Library", page: "library" as Page },
    { title: "AI Resume Studio", text: "Use a completed job analysis to tailor your resume while keeping your professional experience accurate.", action: "Open Resume Studio", page: "tailoring" as Page },
    { title: "Plans & Usage", text: "The Free plan includes 2 job description analyses per day. Premium adds unlimited analyses and job description image upload.", action: "View Plans & Usage", page: "pricing" as Page },
    { title: "Account & Security", text: "Update your name, email address, or password from your account settings.", action: "Open Settings", page: "settings" as Page },
  ];

  const faqs = [
    ["Why do I need to select a resume?", "CareerPilot compares the selected resume with the job description to calculate your match and identify skill gaps."],
    ["What job descriptions can I analyze?", "You can paste job description text directly. It must contain at least 100 characters."],
    ["What happens when I reach my daily limit?", "Free plan analysis access resets daily. Premium provides unlimited job description analyses."],
    ["Can AI change my actual experience?", "Resume tailoring is intended to improve relevance and wording, not invent qualifications or experience."],
  ];

  return (
    <div className="help-page">
      <section className="panel help-contact">
        <div>
          <span className="eyebrow">NEED MORE HELP?</span>
          <h2>Contact Support</h2>
          <p>Having an issue or need assistance? Send us an email and we'll help you.</p>
          <strong>mrunaligupta2311@gmail.com</strong>
        </div>
        <a
          className="text-action"
          href="mailto:mrunaligupta2311@gmail.com?subject=CareerPilot%20AI%20Support%20Request"
        >
          Email Support <ArrowRight size={15} />
        </a>
      </section>

      <div className="help-grid">
        {guides.map(guide => (
          <article className="help-card" key={guide.title}>
            <h3>{guide.title}</h3>
            <p>{guide.text}</p>
            <button className="text-action" onClick={() => setPage(guide.page)}>{guide.action} <ArrowRight size={15} /></button>
          </article>
        ))}
      </div>
      <section className="panel help-faq">
        <div className="section-heading">
          <div><span className="eyebrow">QUICK ANSWERS</span><h2>Frequently asked questions</h2></div>
        </div>
        {faqs.map(([question, answer]) => (
          <details className="help-faq-item" key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
    </div>
  );
}



function GuidedTour({ step, page, setPage, setStep }: any) {
  const [position, setPosition] = useState<any>(null);

  useEffect(() => {
    if (step !== 6) return;

    const finishTour = (event: MouseEvent) => {
      const button = (event.target as HTMLElement)?.closest("button");
      if (button?.textContent?.toLowerCase().includes("analyze job description")) {
        setStep(0);
      }
    };

    document.addEventListener("click", finishTour);
    return () => document.removeEventListener("click", finishTour);
  }, [step, setStep]);


  useEffect(() => {
    let target: HTMLElement | null = null;

    const findButton = (text: string) =>
      [...document.querySelectorAll<HTMLElement>("button, a")]
        .find(el => el.innerText?.trim().includes(text)) || null;

    const selectors: Record<number, () => HTMLElement | null> = {
      1: () => findButton("Job Analysis"),
      2: () => document.querySelector<HTMLElement>('select[name="resumeId"], select'),
      3: () => document.querySelector<HTMLElement>('input[placeholder*="Frontend Developer"]'),
      4: () => document.querySelector<HTMLElement>('input[placeholder*="Company name"]'),
      5: () => document.querySelector<HTMLElement>('textarea[placeholder^="Paste the complete job description"]'),
      6: () => findButton("Analyze job description")
    };

    const timer = window.setTimeout(() => {
      target = selectors[step]?.() || null;
      if (!target) return;

      target.scrollIntoView({ behavior: "smooth", block: "center" });

      requestAnimationFrame(() => {
        if (!target) return;
        target.classList.add("tour-spotlight");
        const rect = target.getBoundingClientRect();

        setPosition({
          top: rect.bottom + 14 + 170 > window.innerHeight
            ? Math.max(12, rect.top - 175)
            : rect.bottom + 14,
          left: Math.max(12, Math.min(rect.left, window.innerWidth - 370))
        });
      });
    }, 250);

    return () => {
      clearTimeout(timer);
      target?.classList.remove("tour-spotlight");
      setPosition(null);
    };
  }, [step, page]);

  const titles = [
    "Open Job Analysis",
    "Select your resume",
    "Enter your job position",
    "Enter the company name",
    "Add the job description",
    "Run your AI analysis"
  ];

  const descriptions = [
    "Start by opening the Job Analysis page.",
    "Select the resume you want to compare with this job.",
    "Enter the position you want to apply for.",
    "Enter the company offering this position.",
    "Paste the complete job description. At least 100 characters are required.",
    "Your details are ready. Run the analysis to see your job match."
  ];

  const progress = Math.round(((step - 1) / 6) * 100);

  return (
    <>
      <div className="tour-backdrop" />
      {position && (
        <div className="tour-tooltip" style={position}>
          <div className="tour-tooltip-top">
            <span>GUIDED WORKSPACE</span>
            <strong>STEP {step} OF 6</strong>
          </div>
          <h3>{titles[step - 1]}</h3>
          <p>{descriptions[step - 1]}</p>
          <div className="tour-tooltip-footer">
            <span>{progress}% complete</span>
            <div>
              {step > 1 && (
                <button onClick={() => setStep(step - 1)}>← Back</button>
              )}
              {step < 6 && (
                <button
                  className="tour-next"
                  onClick={() => {
                    if (step === 1) setPage("analysis");
                    setStep(step + 1);
                  }}
                >
                  Next →
                </button>
              )}
            </div>
          </div>
          <div className="tour-progress">
            <i style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
    </>
  );
}
