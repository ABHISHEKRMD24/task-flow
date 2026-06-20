import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "./firebase";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const StyleInjector = () => {
  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');

      *, *::before, *::after {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: 'Outfit', sans-serif;
        overflow-x: hidden;
        overflow-y: auto;
        background: #ffffff;
      }

      ::-webkit-scrollbar { width: 0px; }

      ::placeholder {
        font-family: 'Outfit', sans-serif;
        color: #94a3b8;
      }

      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(32px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      @keyframes fadeInLeft {
        from { opacity: 0; transform: translateX(-36px); }
        to   { opacity: 1; transform: translateX(0); }
      }

      @keyframes fadeInRight {
        from { opacity: 0; transform: translateX(36px); }
        to   { opacity: 1; transform: translateX(0); }
      }

      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-16px); }
      }

      @keyframes floatReverse {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(16px); }
      }

      @keyframes pulse {
        0%, 100% { transform: scale(1);    opacity: 0.75; }
        50%       { transform: scale(1.08); opacity: 1;   }
      }

      @keyframes shimmer {
        0%   { background-position: -200% 0; }
        100% { background-position:  200% 0; }
      }

      @keyframes spin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }

      @keyframes slideDown {
        from { opacity: 0; transform: translateY(-8px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      @keyframes gradientShift {
        0%   { background-position: 0%   50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position: 0%   50%; }
      }

      @keyframes particleFloat {
        0%   { transform: translateY(100vh) rotate(0deg);   opacity: 0; }
        10%  { opacity: 0.7; }
        90%  { opacity: 0.7; }
        100% { transform: translateY(-120px) rotate(720deg); opacity: 0; }
      }

      @keyframes ripple {
        0%   { transform: scale(0); opacity: 1; }
        100% { transform: scale(4); opacity: 0; }
      }

      @keyframes orb1 {
        0%,100% { transform: translate(0,0) scale(1); }
        33%      { transform: translate(28px,-18px) scale(1.08); }
        66%      { transform: translate(-18px,14px) scale(0.95); }
      }

      @keyframes orb2 {
        0%,100% { transform: translate(0,0) scale(1); }
        33%      { transform: translate(-22px,18px) scale(1.06); }
        66%      { transform: translate(18px,-14px) scale(0.93); }
      }

      @keyframes scanLine {
        0%   { top: 0%; }
        100% { top: 100%; }
      }

      @keyframes dotBlink {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.3; }
      }

      /* ── Interactive states ── */
      .login-btn:hover:not(:disabled) {
        transform: translateY(-3px) !important;
        box-shadow: 0 24px 60px rgba(14,165,233,0.45) !important;
      }
      .login-btn:active:not(:disabled) {
        transform: translateY(-1px) !important;
      }

      .google-btn:hover:not(:disabled) {
        transform: translateY(-2px) !important;
        background: #f0f9ff !important;
        border-color: #7dd3fc !important;
        box-shadow: 0 8px 28px rgba(14,165,233,0.18) !important;
      }

      .input-field:focus {
        border-color: #38bdf8 !important;
        box-shadow: 0 0 0 4px rgba(56,189,248,0.15) !important;
        background: #ffffff !important;
        outline: none;
      }

      .input-field:hover:not(:focus) {
        border-color: #bae6fd !important;
      }

      .link-btn:hover {
        color: #0284c7 !important;
      }

      .eye-btn:hover {
        color: #0ea5e9 !important;
      }

      .forgot-btn:hover {
        color: #0284c7 !important;
      }

      .terms-link:hover {
        color: #0ea5e9 !important;
        text-decoration: underline;
      }

      .feature-card:hover {
        transform: translateY(-3px) !important;
        box-shadow: 0 16px 48px rgba(14,165,233,0.18) !important;
        border-color: #7dd3fc !important;
      }

      .stat-pill:hover {
        background: #e0f2fe !important;
        border-color: #7dd3fc !important;
      }
    `;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);
  return null;
};

/* ─── Particle System ────────────────────────────────────────────── */
const ParticleSystem = () => {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 10}s`,
    duration: `${7 + Math.random() * 9}s`,
    size: `${3 + Math.random() * 6}px`,
    color:
      i % 3 === 0
        ? "rgba(14,165,233,0.5)"
        : i % 3 === 1
        ? "rgba(56,189,248,0.45)"
        : "rgba(186,230,253,0.6)",
  }));

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: p.left,
            bottom: "-20px",
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: p.color,
            animation: `particleFloat ${p.duration} ${p.delay} infinite linear`,
            filter: "blur(0.8px)",
          }}
        />
      ))}
    </div>
  );
};

/* ─── Icons ──────────────────────────────────────────────────────── */
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57C21.36 18.1 22.56 15.3 22.56 12.25z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const EyeIcon = ({ open }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </>
    )}
  </svg>
);

const CheckIcon = () => (
  <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const LogoIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M9 11l3 3L22 4" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12,5 19,12 12,19"/>
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
);

const Spinner = () => (
  <div
    style={{
      width: "19px",
      height: "19px",
      border: "2px solid rgba(255,255,255,0.35)",
      borderTopColor: "white",
      borderRadius: "50%",
      animation: "spin 0.75s linear infinite",
      flexShrink: 0,
    }}
  />
);

const SpinnerDark = () => (
  <div
    style={{
      width: "19px",
      height: "19px",
      border: "2px solid rgba(14,165,233,0.25)",
      borderTopColor: "#0ea5e9",
      borderRadius: "50%",
      animation: "spin 0.75s linear infinite",
      flexShrink: 0,
    }}
  />
);

/* ─── Feature Card ───────────────────────────────────────────────── */
const FeatureCard = ({ icon, title, desc, style }) => (
  <div
    className="feature-card"
    style={{
      background: "rgba(255,255,255,0.92)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid #bae6fd",
      borderRadius: "18px",
      padding: "16px 20px",
      boxShadow: "0 8px 32px rgba(14,165,233,0.12), 0 2px 8px rgba(0,0,0,0.06)",
      transition: "all 0.3s ease",
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "12px",
          background: "linear-gradient(135deg,#0ea5e9,#38bdf8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
          flexShrink: 0,
          boxShadow: "0 6px 18px rgba(14,165,233,0.35)",
        }}
      >
        {icon}
      </div>
      <div>
        <p style={{
          color: "#0f172a",
          fontSize: "13px",
          fontWeight: 700,
          fontFamily: "'Outfit', sans-serif",
          marginBottom: "2px",
        }}>
          {title}
        </p>
        <p style={{
          color: "#64748b",
          fontSize: "11px",
          fontFamily: "'Outfit', sans-serif",
          fontWeight: 400,
        }}>
          {desc}
        </p>
      </div>
    </div>
  </div>
);

/* ─── Main Component ─────────────────────────────────────────────── */
export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail]                     = useState("");
  const [password, setPassword]               = useState("");
  const [showPassword, setShowPassword]       = useState(false);

  const [isLoading, setIsLoading]             = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors]                   = useState({});
  const [ripple, setRipple]                   = useState(null);
  const [successMsg, setSuccessMsg]           = useState("");

  const validate = () => {
    const e = {};
    if (!email) e.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Please enter a valid email";
    if (!password) e.password = "Password is required";
    else if (password.length < 6) e.password = "Password must be at least 6 characters";
    return e;
  };

  const handleLogin = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setSuccessMsg("Login successful! Redirecting to your workspace…");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (error) {
      setErrors({ password: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setIsGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setSuccessMsg("Google login successful! Redirecting…");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (error) {
      setErrors({ password: error.message });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleRipple = (ev) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    setRipple({ x: ev.clientX - rect.left, y: ev.clientY - rect.top });
    setTimeout(() => setRipple(null), 700);
  };

  return (
    <>
      <StyleInjector />
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          fontFamily: "'Outfit', sans-serif",
          overflowX: "hidden",
          overflowY: "auto",
          background: "#ffffff",
        }}
      >

        {/* ══════════════════════════════════════════
            LEFT  PANEL  —  Sky-blue / dark gradient
        ══════════════════════════════════════════ */}
        <div
          style={{
            flex: "1.1",
            background: "linear-gradient(150deg,#0c1a2e 0%,#0f2744 25%,#0c3461 50%,#075985 75%,#0369a1 100%)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "60px 55px",
            overflowX: "hidden",
            overflowY: "auto",
          }}
        >
          {/* Animated orbs */}
          <div style={{
            position: "absolute", top: "6%", left: "6%",
            width: "420px", height: "420px", borderRadius: "50%",
            background: "radial-gradient(circle,rgba(56,189,248,0.22) 0%,rgba(14,165,233,0.08) 50%,transparent 70%)",
            animation: "orb1 10s ease-in-out infinite",
            pointerEvents: "none",
          }}/>
          <div style={{
            position: "absolute", bottom: "8%", right: "4%",
            width: "300px", height: "300px", borderRadius: "50%",
            background: "radial-gradient(circle,rgba(186,230,253,0.18) 0%,rgba(56,189,248,0.07) 50%,transparent 70%)",
            animation: "orb2 13s ease-in-out infinite",
            pointerEvents: "none",
          }}/>
          <div style={{
            position: "absolute", bottom: "30%", left: "20%",
            width: "180px", height: "180px", borderRadius: "50%",
            background: "radial-gradient(circle,rgba(14,165,233,0.15) 0%,transparent 70%)",
            animation: "orb1 8s ease-in-out infinite 2s",
            pointerEvents: "none",
          }}/>

          {/* Grid lines */}
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.04) 1px,transparent 1px),
              linear-gradient(90deg,rgba(255,255,255,0.04) 1px,transparent 1px)
            `,
            backgroundSize: "52px 52px",
            pointerEvents: "none",
          }}/>

          {/* Scan line effect */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: "1px",
            background: "linear-gradient(90deg,transparent,rgba(56,189,248,0.4),transparent)",
            animation: "scanLine 6s linear infinite",
            pointerEvents: "none",
            zIndex: 1,
          }}/>

          <ParticleSystem />

          {/* ── Brand logo ── */}
          <div
            style={{
              position: "relative", zIndex: 2,
              display: "flex", alignItems: "center", gap: "12px",
              marginBottom: "48px",
              animation: "fadeInLeft 0.7s ease 0.1s both",
              alignSelf: "flex-start",
            }}
          >
            <div style={{
              width: "48px", height: "48px", borderRadius: "14px",
              background: "linear-gradient(135deg,#0ea5e9,#38bdf8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 10px 30px rgba(14,165,233,0.45)",
            }}>
              <LogoIcon />
            </div>
            <div>
              <span style={{
                fontSize: "24px", fontWeight: 800,
                color: "white",
                letterSpacing: "-0.4px",
                fontFamily: "'Outfit', sans-serif",
                display: "block",
                lineHeight: 1,
              }}>
                TaskFlow
                <span style={{
                  background: "linear-gradient(135deg,#38bdf8,#bae6fd)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}> Pro</span>
              </span>
              <span style={{
                color: "rgba(186,230,253,0.6)",
                fontSize: "11px",
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 400,
                letterSpacing: "1px",
              }}>
                WORKSPACE PLATFORM
              </span>
            </div>
          </div>

          {/* ── Hero image ── */}
          <div
            style={{
              position: "relative", zIndex: 2,
              width: "100%", maxWidth: "500px",
              animation: "fadeInUp 0.8s ease 0.25s both",
            }}
          >
            <div style={{
              borderRadius: "24px", overflow: "hidden",
              boxShadow: "0 40px 90px rgba(0,0,0,0.5), 0 0 0 1px rgba(56,189,248,0.2)",
              position: "relative",
            }}>
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=700&q=80"
                alt="Team collaborating"
                style={{
                  width: "100%", height: "265px",
                  objectFit: "cover", display: "block",
                  filter: "brightness(0.55) saturate(0.9)",
                }}
              />
              {/* Gradient overlay */}
              <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(180deg,rgba(12,26,46,0) 0%,rgba(12,26,46,0.88) 100%)",
              }}/>
              {/* Sky-blue tint overlay */}
              <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(135deg,rgba(14,165,233,0.12) 0%,transparent 60%)",
              }}/>
              {/* Caption */}
              <div style={{
                position: "absolute", bottom: "20px", left: "22px", right: "22px",
              }}>
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  background: "rgba(14,165,233,0.25)",
                  border: "1px solid rgba(56,189,248,0.4)",
                  borderRadius: "20px", padding: "4px 12px", marginBottom: "8px",
                }}>
                  <div style={{
                    width: "6px", height: "6px", borderRadius: "50%",
                    background: "#38bdf8", animation: "pulse 2s ease infinite",
                  }}/>
                  <span style={{
                    color: "#bae6fd", fontSize: "11px", fontWeight: 600,
                    fontFamily: "'Outfit', sans-serif", letterSpacing: "0.6px",
                  }}>
                    LIVE COLLABORATION
                  </span>
                </div>
                <p style={{
                  color: "white", fontSize: "15px", fontWeight: 700,
                  fontFamily: "'Outfit', sans-serif",
                }}>
                  Work smarter, together
                </p>
                <p style={{
                  color: "rgba(186,230,253,0.65)", fontSize: "12px",
                  fontFamily: "'Outfit', sans-serif", marginTop: "3px",
                }}>
                  Manage tasks, track progress and ship faster
                </p>
              </div>
            </div>

            {/* Floating Feature Cards */}
            <div style={{
              position: "absolute", top: "-26px", right: "-38px",
              animation: "float 6s ease-in-out infinite",
            }}>
              <FeatureCard icon="✦" title="Real-time Sync" desc="Instant updates across all devices"/>
            </div>
          </div>

          {/* ── Headline ── */}
          <div
            style={{
              position: "relative", zIndex: 2,
              textAlign: "center", marginTop: "82px",
              animation: "fadeInUp 0.8s ease 0.45s both",
            }}
          >
            <h2 style={{
              fontSize: "30px", fontWeight: 800,
              color: "white", fontFamily: "'Outfit', sans-serif",
              lineHeight: 1.25, marginBottom: "12px", letterSpacing: "-0.4px",
            }}>
              Everything your team needs
              <br />
              <span style={{
                background: "linear-gradient(135deg,#38bdf8 0%,#7dd3fc 50%,#bae6fd 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundSize: "200% 200%",
                animation: "gradientShift 5s ease infinite",
              }}>
                in one place
              </span>
            </h2>
            <p style={{
              color: "rgba(186,230,253,0.55)", fontSize: "14px",
              fontFamily: "'Outfit', sans-serif", fontWeight: 400,
              maxWidth: "360px", lineHeight: 1.75, margin: "0 auto",
            }}>
              Streamline your workflow, hit every deadline, and keep your
              team aligned — all from a single beautiful workspace.
            </p>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            RIGHT  PANEL  —  Container with border radius
        ══════════════════════════════════════════ */}
        <div
          style={{
            flex: "0.9",
            background: "#ffffff",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "50px 64px",
            position: "relative",
            overflowX: "hidden",
            overflowY: "auto",
          }}
        >
          {/* Subtle background decoration */}
          <div style={{
            position: "absolute", top: "-80px", right: "-80px",
            width: "320px", height: "320px", borderRadius: "50%",
            background: "radial-gradient(circle,rgba(56,189,248,0.08) 0%,transparent 70%)",
            pointerEvents: "none",
          }}/>
          <div style={{
            position: "absolute", bottom: "-60px", left: "-60px",
            width: "260px", height: "260px", borderRadius: "50%",
            background: "radial-gradient(circle,rgba(14,165,233,0.06) 0%,transparent 70%)",
            pointerEvents: "none",
          }}/>
          {/* Top-right corner accent */}
          <div style={{
            position: "absolute", top: 0, right: 0,
            width: "200px", height: "200px",
            background: "linear-gradient(225deg,rgba(224,242,254,0.8) 0%,transparent 60%)",
            pointerEvents: "none",
          }}/>
          {/* Bottom-left corner accent */}
          <div style={{
            position: "absolute", bottom: 0, left: 0,
            width: "160px", height: "160px",
            background: "linear-gradient(45deg,rgba(240,249,255,0.9) 0%,transparent 60%)",
            pointerEvents: "none",
          }}/>
          {/* Dot grid pattern */}
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: "radial-gradient(circle, #e0f2fe 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            opacity: 0.6,
            pointerEvents: "none",
          }}/>

          {/* ── INNER CONTAINER with border radius ── */}
          <div
            style={{
              width: "100%", maxWidth: "390px", position: "relative", zIndex: 1,
              animation: "fadeInRight 0.8s ease 0.3s both",
              background: "#ffffff",
              borderRadius: "24px",
              boxShadow: "0 0 25px rgba(14,165,233,0.4), 0 20px 60px rgba(0,0,0,0.08), 0 8px 24px rgba(14,165,233,0.08)",
              padding: "36px 32px",
              border: "1px solid #f1f5f9",
            }}
          >
            {/* ── Success banner ── */}
            {successMsg && (
              <div style={{
                background: "linear-gradient(135deg,rgba(16,185,129,0.1),rgba(5,150,105,0.06))",
                border: "1px solid rgba(16,185,129,0.3)",
                borderRadius: "14px", padding: "14px 18px", marginBottom: "24px",
                display: "flex", alignItems: "center", gap: "10px",
                animation: "slideDown 0.4s ease both",
              }}>
                <span style={{ fontSize: "18px" }}>✅</span>
                <p style={{
                  color: "#059669", fontSize: "13px", fontWeight: 500,
                  fontFamily: "'Outfit', sans-serif",
                }}>
                  {successMsg}
                </p>
              </div>
            )}

            {/* ── Header ── */}
            <div style={{ marginBottom: "28px" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                background: "#e0f2fe",
                border: "1px solid #bae6fd",
                borderRadius: "20px", padding: "5px 14px", marginBottom: "16px",
              }}>
                <span style={{
                  width: "6px", height: "6px", borderRadius: "50%",
                  background: "#0ea5e9", display: "inline-block",
                  animation: "pulse 2.5s ease infinite",
                }}/>
                <span style={{
                  color: "#0369a1", fontSize: "11px", fontWeight: 700,
                  letterSpacing: "0.8px", fontFamily: "'Outfit', sans-serif",
                }}>
                  WELCOME BACK
                </span>
              </div>

              <h1 style={{
                fontSize: "32px", fontWeight: 800,
                color: "#0f172a", lineHeight: 1.2,
                marginBottom: "8px", letterSpacing: "-0.5px",
                fontFamily: "'Outfit', sans-serif",
              }}>
                Sign in to your
                <br />
                <span style={{
                  background: "linear-gradient(135deg,#0ea5e9 0%,#38bdf8 50%,#0284c7 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundSize: "200% 200%",
                  animation: "gradientShift 5s ease infinite",
                }}>
                  workspace
                </span>
              </h1>
              <p style={{
                color: "#64748b", fontSize: "14px",
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 400, lineHeight: 1.65,
              }}>
                Access your tasks, projects, and team collaboration tools.
              </p>
            </div>

            {/* ── Google button ── */}
            <button
              className="google-btn"
              onClick={handleGoogle}
              disabled={isLoading || isGoogleLoading}
              style={{
                width: "100%", padding: "13px 20px",
                background: "#ffffff",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                display: "flex", alignItems: "center",
                justifyContent: "center", gap: "11px",
                cursor: isGoogleLoading || isLoading ? "not-allowed" : "pointer",
                transition: "all 0.3s ease",
                marginBottom: "20px",
                color: "#0f172a",
                fontSize: "14px", fontWeight: 600,
                fontFamily: "'Outfit', sans-serif",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                opacity: isGoogleLoading || isLoading ? 0.7 : 1,
              }}
            >
              {isGoogleLoading ? (
                <SpinnerDark />
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* ── Divider ── */}
            <div style={{
              display: "flex", alignItems: "center",
              gap: "14px", marginBottom: "20px",
            }}>
              <div style={{
                flex: 1, height: "1px",
                background: "linear-gradient(90deg,transparent,#e2e8f0,transparent)",
              }}/>
              <span style={{
                color: "#94a3b8", fontSize: "11px", fontWeight: 600,
                letterSpacing: "1.2px", fontFamily: "'Outfit', sans-serif",
              }}>
                OR
              </span>
              <div style={{
                flex: 1, height: "1px",
                background: "linear-gradient(90deg,transparent,#e2e8f0,transparent)",
              }}/>
            </div>

            {/* ── Form ── */}
            <form onSubmit={handleLogin} noValidate>

              {/* Email */}

              <div style={{ marginBottom: "16px" }}>
                <label style={{
                  display: "block", color: "#374151",
                  fontSize: "13px", fontWeight: 600,
                  marginBottom: "7px", letterSpacing: "0.2px",
                  fontFamily: "'Outfit', sans-serif",
                }}>
                  Email Address
                </label>
                <div style={{ position: "relative" }}>
                  <div style={{
                    position: "absolute", left: "14px", top: "50%",
                    transform: "translateY(-50%)",
                    color: errors.email ? "#ef4444" : "#94a3b8",
                    pointerEvents: "none", display: "flex",
                  }}>
                    <MailIcon />
                  </div>
                  <input
                    className="input-field"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    placeholder="you@company.com"
                    style={{
                      width: "100%",
                      padding: "13px 16px 13px 42px",
                      background: "#f8fafc",
                      border: errors.email
                        ? "1.5px solid #fca5a5"
                        : "1.5px solid #e2e8f0",
                      borderRadius: "11px",
                      color: "#0f172a",
                      fontSize: "14px",
                      fontFamily: "'Outfit', sans-serif",
                      fontWeight: 400,
                      transition: "all 0.3s ease",
                      boxSizing: "border-box",
                      display: "block",
                    }}
                  />
                </div>
                {errors.email && (
                  <p style={{
                    color: "#ef4444", fontSize: "12px", marginTop: "6px",
                    display: "flex", alignItems: "center", gap: "5px",
                    fontFamily: "'Outfit', sans-serif",
                    animation: "slideDown 0.3s ease",
                  }}>
                    <span style={{ fontSize: "13px" }}>⚠</span> {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div style={{ marginBottom: "14px" }}>
                <label style={{
                  display: "block", color: "#374151",
                  fontSize: "13px", fontWeight: 600,
                  marginBottom: "7px", letterSpacing: "0.2px",
                  fontFamily: "'Outfit', sans-serif",
                }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <div style={{
                    position: "absolute", left: "14px", top: "50%",
                    transform: "translateY(-50%)",
                    color: errors.password ? "#ef4444" : "#94a3b8",
                    pointerEvents: "none", display: "flex",
                  }}>
                    <LockIcon />
                  </div>
                  <input
                    className="input-field"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, password: "" }));
                    }}
                    placeholder="Enter your password"
                    style={{
                      width: "100%",
                      padding: "13px 46px 13px 42px",
                      background: "#f8fafc",
                      border: errors.password
                        ? "1.5px solid #fca5a5"
                        : "1.5px solid #e2e8f0",
                      borderRadius: "11px",
                      color: "#0f172a",
                      fontSize: "14px",
                      fontFamily: "'Outfit', sans-serif",
                      fontWeight: 400,
                      transition: "all 0.3s ease",
                      boxSizing: "border-box",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute", right: "13px", top: "50%",
                      transform: "translateY(-50%)",
                      background: "none", border: "none",
                      color: "#94a3b8", cursor: "pointer",
                      padding: "4px", display: "flex",
                      alignItems: "center", transition: "color 0.2s",
                    }}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                {errors.password && (
                  <p style={{
                    color: "#ef4444", fontSize: "12px", marginTop: "6px",
                    display: "flex", alignItems: "center", gap: "5px",
                    fontFamily: "'Outfit', sans-serif",
                    animation: "slideDown 0.3s ease",
                  }}>
                    <span style={{ fontSize: "13px" }}>⚠</span> {errors.password}
                  </p>
                )}
              </div>

              {/* Forgot */}
              <div style={{
                display: "flex", alignItems: "center",
                justifyContent: "flex-end", marginBottom: "22px",
              }}>
                <button
                  type="button"
                  className="forgot-btn"
                  style={{
                    background: "none", border: "none",
                    color: "#0ea5e9", fontSize: "13px",
                    cursor: "pointer", fontWeight: 600,
                    fontFamily: "'Outfit', sans-serif",
                    transition: "color 0.2s", padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="login-btn"
                onClick={handleRipple}
                disabled={isLoading || isGoogleLoading}
                style={{
                  width: "100%", padding: "15px 20px",
                  background: "linear-gradient(135deg,#0284c7 0%,#0ea5e9 50%,#38bdf8 100%)",
                  border: "none", borderRadius: "12px",
                  color: "white", fontSize: "15px", fontWeight: 700,
                  cursor: isLoading ? "not-allowed" : "pointer",
                  transition: "all 0.3s ease",
                  fontFamily: "'Outfit', sans-serif",
                  boxShadow: "0 12px 40px rgba(14,165,233,0.38)",
                  display: "flex", alignItems: "center",
                  justifyContent: "center", gap: "10px",
                  position: "relative", overflow: "hidden",
                  letterSpacing: "0.2px",
                  opacity: isLoading || isGoogleLoading ? 0.78 : 1,
                }}
              >
                {/* Shimmer */}
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.18) 50%,transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 3s infinite",
                  pointerEvents: "none",
                }}/>
                {/* Ripple */}
                {ripple && (
                  <span style={{
                    position: "absolute", left: ripple.x, top: ripple.y,
                    width: "10px", height: "10px", borderRadius: "50%",
                    background: "rgba(255,255,255,0.5)",
                    transform: "translate(-50%,-50%)",
                    animation: "ripple 0.65s ease-out",
                    pointerEvents: "none",
                  }}/>
                )}
                {isLoading ? (
                  <><Spinner /><span>Signing in…</span></>
                ) : (
                  <><span>Sign In to Dashboard</span><ArrowIcon /></>
                )}
              </button>
            </form>

            {/* ── Sign up ── */}
            <p style={{
              color: "#94a3b8", fontSize: "13px",
              textAlign: "center", marginTop: "20px",
              fontFamily: "'Outfit', sans-serif", fontWeight: 400,
            }}>
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="link-btn"
                style={{
                  textDecoration: "none",
                  color: "#0ea5e9", fontWeight: 700,
                  cursor: "pointer", fontFamily: "'Outfit', sans-serif",
                  fontSize: "13px", transition: "color 0.2s", padding: 0,
                }}
              >
                Start free trial →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}