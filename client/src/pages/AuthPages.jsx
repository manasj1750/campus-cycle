import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  Recycle,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Sparkles,
  UserCheck,
  Shield,
  KeyRound,
  CheckCircle,
  Zap,
  Send,
  Info,
  Briefcase
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export const COLLEGE_DEPARTMENTS = [
  { value: "BCA", label: "BCA" },
  { value: "BCOM", label: "BCOM" },
  { value: "BBA", label: "BBA" },
  { value: "MBA", label: "MBA" }
];

export const STAFF_DEPARTMENTS = [
  { value: "BCA", label: "BCA Department" },
  { value: "BCOM", label: "BCOM Department" },
  { value: "BBA", label: "BBA Department" },
  { value: "MBA", label: "MBA Department" },
  { value: "Administration", label: "Administration & Office" },
  { value: "Library", label: "Library" },
  { value: "IT & Labs", label: "IT & Computer Labs" },
  { value: "Campus Operations", label: "Campus Operations" }
];

export const STAFF_DESIGNATIONS = [
  { value: "Faculty / Lecturer", label: "Faculty / Lecturer" },
  { value: "Lab Instructor", label: "Lab Instructor" },
  { value: "Administrative Staff", label: "Administrative Staff" },
  { value: "Library Staff", label: "Library Staff" },
  { value: "Campus Staff", label: "Other Campus Staff" }
];

export function Login({ defaultAdmin = false, defaultMode = "" }) {
  const [searchParams] = useSearchParams();
  const modeParam = (searchParams.get("mode") || "").toLowerCase();
  const resolvedInitialMode =
    defaultAdmin || modeParam === "admin"
      ? "admin"
      : defaultMode === "staff" || modeParam === "staff"
      ? "staff"
      : "student";

  const [portalMode, setPortalMode] = useState(resolvedInitialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (defaultAdmin || modeParam === "admin") {
      setPortalMode("admin");
    } else if (defaultMode === "staff" || modeParam === "staff") {
      setPortalMode("staff");
    }
  }, [defaultAdmin, defaultMode, modeParam]);

  // If already logged in, redirect away from login page automatically
  useEffect(() => {
    if (!loading && isAuthenticated) {
      if (isAdmin) {
        navigate("/admin", { replace: true });
      } else {
        navigate(location.state?.from || "/", { replace: true });
      }
    }
  }, [loading, isAuthenticated, isAdmin, navigate, location.state]);

  // Display info message from navigation state if redirected (e.g. account deletion)
  useEffect(() => {
    if (location.state?.info) {
      setInfo(location.state.info);
    }
  }, [location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    try {
      setSubmitting(true);
      const res = await login(email, password);
      const userRole = res?.user?.role;

      if (portalMode === "admin") {
        if (userRole === "ADMIN") {
          navigate("/admin", { replace: true });
        } else {
          setInfo("Logged in successfully. Redirecting to your dashboard...");
          setTimeout(() => {
            navigate(location.state?.from || "/dashboard", { replace: true });
          }, 1200);
        }
      } else {
        if (userRole === "ADMIN") {
          navigate("/admin", { replace: true });
        } else {
          navigate(location.state?.from || "/dashboard", { replace: true });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password. Please verify credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xl space-y-6">
        
        {/* Tab Switcher: Student vs Staff vs Admin */}
        <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl text-xs font-bold gap-1">
          <button
            type="button"
            onClick={() => {
              setPortalMode("student");
              setError("");
              setInfo("");
            }}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              portalMode === "student"
                ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Recycle className="w-3.5 h-3.5" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalMode("staff");
              setError("");
              setInfo("");
            }}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              portalMode === "staff"
                ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Staff</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalMode("admin");
              setError("");
              setInfo("");
            }}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              portalMode === "admin"
                ? "bg-slate-900 dark:bg-slate-950 text-purple-300 shadow-sm border border-transparent dark:border-purple-800/50"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-purple-400" />
            <span>Admin</span>
          </button>
        </div>

        {/* Brand / Header */}
        {portalMode === "admin" ? (
          <div className="text-center space-y-2 bg-gradient-to-b from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 text-white p-5 rounded-2xl shadow-inner border border-slate-700 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center mx-auto shadow-md shadow-purple-600/30">
              <Shield className="w-6 h-6 text-purple-100" />
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-800">
                Club Moderation Access
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Admin Moderation Portal
            </h2>
            <p className="text-xs text-slate-300">
              Access platform data, verify campus listings, and manage activity.
            </p>
          </div>
        ) : portalMode === "staff" ? (
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-600/30">
              <Briefcase className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-center">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800/60">
                Faculty & Campus Staff
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Staff & Faculty Login
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign in with your staff account to buy, sell, and connect on campus
            </p>
          </div>
        ) : (
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-600/30">
              <Recycle className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Welcome to CampusCycle
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Log in to buy, sell, message peers, and manage campus listings
            </p>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              {portalMode === "admin"
                ? "Admin Email Address"
                : portalMode === "staff"
                ? "Staff Email Address"
                : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Password
              </label>
              {portalMode !== "admin" && (
                <Link to="/forgot-password" className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
                  Forgot?
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 text-white font-bold text-sm rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-md ${
              portalMode === "admin"
                ? "bg-slate-900 dark:bg-purple-600 hover:bg-slate-800 dark:hover:bg-purple-500 shadow-slate-900/30 dark:shadow-purple-600/30"
                : portalMode === "staff"
                ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
            }`}
          >
            {submitting ? (
              <span>Authenticating...</span>
            ) : portalMode === "admin" ? (
              <>
                <Shield className="w-4 h-4 text-purple-300 dark:text-purple-100" />
                <span>Log In to Admin Console</span>
              </>
            ) : portalMode === "staff" ? (
              <>
                <Briefcase className="w-4 h-4" />
                <span>Log In as Staff</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Log In to CampusCycle</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {portalMode === "student" ? (
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
            <p className="text-slate-500 dark:text-slate-400">
              New to CampusCycle?{" "}
              <Link to="/register" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                Create an Account
              </Link>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => {
                  setPortalMode("staff");
                  setError("");
                  setInfo("");
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Faculty / Staff Login →</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPortalMode("admin");
                  setError("");
                  setInfo("");
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-purple-700 dark:text-purple-400 hover:underline transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Portal →</span>
              </button>
            </div>
          </div>
        ) : portalMode === "staff" ? (
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
            <p className="text-slate-500 dark:text-slate-400">
              New staff or faculty member?{" "}
              <Link to="/register?type=staff" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                Create Staff Account
              </Link>
            </p>
            <button
              type="button"
              onClick={() => {
                setPortalMode("student");
                setError("");
                setInfo("");
              }}
              className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Switch to Student Login
            </button>
          </div>
        ) : (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            <p>
              Looking for student or staff shopping?{" "}
              <button
                type="button"
                onClick={() => {
                  setPortalMode("student");
                  setError("");
                  setInfo("");
                }}
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Switch to Student Login
              </button>
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export function Register({ defaultType = "" }) {
  const [searchParams] = useSearchParams();
  const typeParam = (searchParams.get("type") || "").toLowerCase();
  const initialAccountType = defaultType === "staff" || typeParam === "staff" ? "STAFF" : "STUDENT";

  const [accountType, setAccountType] = useState(initialAccountType);
  const [step, setStep] = useState("DETAILS"); // "DETAILS" | "VERIFY"
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "Asian School of Business",
    studentId: "",
    department: "BCA",
    year: "1st Year",
    designation: "Faculty / Lecturer"
  });
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const { register, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (defaultType === "staff" || typeParam === "staff") {
      setAccountType("STAFF");
    }
  }, [defaultType, typeParam]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(isAdmin ? "/admin" : "/", { replace: true });
    }
  }, [loading, isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Step 1: Validate details and send verification code to email
  const handleInitiateRegister = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSendingCode(true);
      const res = await api.post("/auth/send-verification-code", {
        email: formData.email,
        name: formData.name
      });

      if (res.data.success) {
        setStep("VERIFY");
        setResendCooldown(60);
        if (res.data.fallbackCode) {
          setVerificationCode(res.data.fallbackCode);
        } else {
          setVerificationCode("");
        }
        setInfo(res.data.message || `A 6-digit verification code has been dispatched to ${formData.email}. Please check your inbox and spam folder.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send verification code. Please check your email.");
    } finally {
      setSendingCode(false);
    }
  };

  // Resend code handler
  const handleResendCode = async () => {
    if (resendCooldown > 0 || sendingCode) return;
    setError("");
    setInfo("");
    try {
      setSendingCode(true);
      const res = await api.post("/auth/send-verification-code", {
        email: formData.email,
        name: formData.name
      });
      if (res.data.success) {
        setResendCooldown(60);
        if (res.data.fallbackCode) {
          setVerificationCode(res.data.fallbackCode);
        } else {
          setVerificationCode("");
        }
        setInfo(res.data.message || `A fresh verification code has been sent to ${formData.email}.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend code.");
    } finally {
      setSendingCode(false);
    }
  };

  // Step 2: Submit code and complete registration
  const handleVerifyAndComplete = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!verificationCode.trim() || verificationCode.trim().length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        ...formData,
        accountType,
        department: formData.department || "BCA",
        year: accountType === "STAFF" ? `Staff • ${formData.designation}` : formData.year,
        designation: accountType === "STAFF" ? formData.designation : undefined,
        college: "Asian School of Business",
        verificationCode: verificationCode.trim()
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed. Please check the code and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const departmentOptions = accountType === "STAFF" ? STAFF_DEPARTMENTS : COLLEGE_DEPARTMENTS;

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-xl space-y-6">
        
        {step === "DETAILS" ? (
          <>
            {/* Student vs Staff Switcher */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl text-xs font-bold gap-1">
              <button
                type="button"
                onClick={() => {
                  setAccountType("STUDENT");
                  setError("");
                }}
                className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  accountType === "STUDENT"
                    ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Recycle className="w-3.5 h-3.5" />
                <span>Student Account</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountType("STAFF");
                  setError("");
                }}
                className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  accountType === "STAFF"
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Staff / Faculty</span>
              </button>
            </div>

            <div className="text-center space-y-1">
              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center mx-auto shadow-md ${
                  accountType === "STAFF"
                    ? "bg-gradient-to-tr from-indigo-600 to-blue-500 shadow-indigo-600/30"
                    : "bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-emerald-600/30"
                }`}
              >
                {accountType === "STAFF" ? <Briefcase className="w-6 h-6" /> : <Recycle className="w-7 h-7" />}
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {accountType === "STAFF" ? "Create Staff / Faculty Account" : "Create an Account"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {accountType === "STAFF"
                  ? "Join CampusCycle as faculty or campus staff to buy & sell safely"
                  : "Join the campus second-hand community and start reusing"}
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleInitiateRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    College / Institution
                  </label>
                  <input
                    type="text"
                    name="college"
                    readOnly
                    value="Asian School of Business"
                    className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-300 font-medium cursor-not-allowed select-none focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    {accountType === "STAFF" ? "Staff / Employee ID" : "Student ID / Roll No"}
                  </label>
                  <input
                    type="text"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    {accountType === "STAFF" ? "Department / Wing *" : "Department / Course *"}
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-white outline-none"
                  >
                    {departmentOptions.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>
                {accountType === "STAFF" ? (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Designation / Role
                    </label>
                    <select
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      {STAFF_DESIGNATIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Current Year
                    </label>
                    <select
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="Postgraduate">Postgraduate</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-xl flex items-start sm:items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  <strong>Note:</strong> A 6-digit verification code will be sent to your email. Please <strong>check your spam folder in email</strong> to see the verification code if it doesn't appear in your primary inbox.
                </span>
              </div>

              <button
                type="submit"
                disabled={sendingCode}
                className={`w-full py-3 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  accountType === "STAFF"
                    ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
                }`}
              >
                {sendingCode ? (
                  <span>Sending Verification Code...</span>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to={accountType === "STAFF" ? "/login?mode=staff" : "/login"}
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Log In
              </Link>
            </p>
          </>
        ) : (
          /* STEP 2: VERIFICATION CODE ENTRY */
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto shadow-sm">
                <Mail className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Verify Your Email
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                We've dispatched a 6-digit verification code to:
              </p>
              <div className="inline-block bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold px-3 py-1 rounded-lg text-xs break-all border border-slate-200 dark:border-slate-700">
                {formData.email}
              </div>
            </div>

            {info && (
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{info}</span>
              </div>
            )}

            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-xl flex items-start sm:items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>Note:</strong> Please <strong>check your spam folder in email</strong> to see the verification code if you don't see it in your inbox.
              </span>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerifyAndComplete} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 text-center">
                  6-Digit Verification Code *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="••••••"
                  className="w-full text-center text-3xl font-mono font-black tracking-[0.4em] py-3 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center mt-2 font-medium">
                  Can't find the email? Please <strong>check your spam folder in email</strong>. Code expires in 10 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || verificationCode.trim().length !== 6}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/30 hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span>Verifying & Creating Account...</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Verify & Create Account</span>
                  </>
                )}
              </button>
            </form>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("DETAILS");
                  setError("");
                  setInfo("");
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-semibold"
              >
                ← Edit Registration Details
              </button>

              {resendCooldown > 0 ? (
                <span className="text-slate-400 dark:text-slate-500 font-medium">
                  Resend code in {resendCooldown}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={sendingCode}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {sendingCode ? "Sending..." : "Resend Verification Code"}
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export function ForgotPassword() {
  const [step, setStep] = useState("REQUEST"); // "REQUEST" | "RESET" | "DONE"
  const [email, setEmail] = useState("");
  const [resetChallenge, setResetChallenge] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const { isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(isAdmin ? "/admin" : "/", { replace: true });
    }
  }, [loading, isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const dispatchResetEmail = async () => {
    setError("");
    setMsg("");
    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim() });
      if (res.data?.success) {
        setMsg(res.data.message);
        if (res.data.resetChallenge) {
          setResetChallenge(res.data.resetChallenge);
          setStep("RESET");
        }
        setResendCooldown(60);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to dispatch reset email. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    await dispatchResetEmail();
  };

  const handleCompleteReset = async (e) => {
    e.preventDefault();
    setError("");

    if (code.trim().length !== 6) {
      return setError("Please enter the 6-digit reset code from your email.");
    }
    if (newPassword.length < 6) {
      return setError("New password must be at least 6 characters long.");
    }
    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match.");
    }

    setSubmitting(true);
    try {
      const res = await api.post("/auth/reset-password", {
        email: email.trim(),
        code: code.trim(),
        resetChallenge,
        newPassword,
        confirmPassword
      });
      if (res.data?.success) {
        setMsg(res.data.message);
        setStep("DONE");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset password. Please verify your code and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-5">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto shadow-xs">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Reset Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {step === "REQUEST"
              ? "Enter your registered email address to receive a reset link and 6-digit code."
              : step === "RESET"
                ? `Enter the 6-digit code sent to ${email} (or click the link in your email).`
                : "Your password has been updated."}
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === "DONE" ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-semibold text-center flex flex-col items-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <span>{msg}</span>
            </div>
            <Link
              to="/login"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
            >
              <span>Log In Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : step === "RESET" ? (
          <div className="space-y-4">
            {msg && (
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{msg}</span>
              </div>
            )}

            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-xl flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <span>
                Please also check your <strong>Spam / Junk</strong> folder if the reset email does not appear in your inbox within a minute.
              </span>
            </div>

            <form onSubmit={handleCompleteReset} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  6-Digit Reset Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="••••••"
                  className="w-full text-center text-2xl font-mono font-black tracking-[0.4em] py-2.5 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
              >
                <span>{submitting ? "Updating Password..." : "Update Password"}</span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setStep("REQUEST");
                  setError("");
                  setMsg("");
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-semibold"
              >
                ← Change Email
              </button>
              {resendCooldown > 0 ? (
                <span className="text-slate-400 dark:text-slate-500">Resend in {resendCooldown}s</span>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={dispatchResetEmail}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Resend Reset Email
                </button>
              )}
            </div>
          </div>
        ) : msg ? (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-semibold text-center">
            {msg}
          </div>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Sending Reset Email..." : "Send Reset Link & Code"}</span>
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      return setError("Invalid or missing reset token. Please request a new password reset email.");
    }
    if (newPassword.length < 6) {
      return setError("New password must be at least 6 characters long.");
    }
    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match.");
    }

    setSubmitting(true);
    try {
      const res = await api.post("/auth/reset-password", {
        token,
        newPassword,
        confirmPassword
      });
      if (res.data?.success) {
        setSuccessMsg(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "This reset link is invalid or expired. Please request a new one.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-5">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Choose New Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Set a strong new password for your CampusCycle account.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-semibold text-center flex flex-col items-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <span>{successMsg}</span>
            </div>
            <Link
              to="/login"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
            >
              <span>Log In Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-4 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              No reset token was found in this link.
            </p>
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition"
            >
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
            >
              <span>{submitting ? "Updating Password..." : "Reset Password"}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}