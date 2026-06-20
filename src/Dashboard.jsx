import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchUserTasks, STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from "./taskUtils";

const StatCard = ({ icon, label, value, color, bg, delay }) => (
  <div
    className="stat-card"
    style={{
      background: "linear-gradient(135deg, #0d1b2e 0%, #0a1628 100%)",
      border: `1px solid ${color}30`,
      borderRadius: "20px",
      padding: "24px",
      position: "relative",
      overflow: "hidden",
      boxShadow: `0 8px 32px ${color}12`,
      animation: `fadeInUp 0.6s ease ${delay} both`,
    }}
  >
    <div style={{ position: "absolute", top: 0, right: 0, width: "120px", height: "120px", background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`, pointerEvents: "none" }} />
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
      <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: bg, border: `1px solid ${color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>
        {icon}
      </div>
      <div style={{ fontSize: "38px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1 }}>{value}</div>
    </div>
    <div style={{ fontSize: "13px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontWeight: 500 }}>{label}</div>
    <div style={{ marginTop: "12px", height: "3px", borderRadius: "2px", background: `${color}20`, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min((value / Math.max(value, 1)) * 100, 100)}%`, background: `linear-gradient(90deg, ${color}, ${color}99)`, borderRadius: "2px" }} />
    </div>
  </div>
);

const RecentTaskRow = ({ task }) => {
  const navigate = useNavigate();
  const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className="task-row"
      onClick={() => navigate(`/tasks/${task.id}`)}
      style={{ display: "flex", alignItems: "center", gap: "16px", padding: "14px 20px", borderRadius: "12px", cursor: "pointer", transition: "all 0.2s ease", borderBottom: "1px solid #0d1b2e" }}
    >
      <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: sc.dot, flexShrink: 0, boxShadow: `0 0 8px ${sc.dot}80` }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "white", fontFamily: "'Outfit',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{task.title}</div>
        <div style={{ fontSize: "12px", color: overdue ? "#ef4444" : "#64748b", fontFamily: "'Outfit',sans-serif", marginTop: "2px" }}>
          {overdue ? "⚠ Overdue · " : ""}{formatDate(task.dueDate)}
        </div>
      </div>
      <span className="status-badge" style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color }}>
        <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: sc.dot }} />
        {sc.label}
      </span>
      <span className="priority-badge" style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.color }}>
        {pc.icon} {pc.label}
      </span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12,5 19,12 12,19" />
      </svg>
    </div>
  );
};

export default function Dashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    fetchUserTasks(user.uid).then((data) => { setTasks(data); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const overdue = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const recent = [...tasks].slice(0, 5);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const name = user?.displayName?.split(" ")[0] || "there";

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "1200px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <div style={{ fontSize: "13px", color: "#0ea5e9", fontWeight: 600, letterSpacing: "0.5px", fontFamily: "'Outfit',sans-serif", marginBottom: "6px" }}>
            {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </div>
          <h1 style={{ fontSize: "32px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1.2, marginBottom: "6px" }}>
            {greeting}, <span style={{ background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{name} 👋</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: "14px", fontFamily: "'Outfit',sans-serif" }}>
            {total === 0 ? "No tasks yet — create your first one!" : `You have ${pending + inProgress} active task${pending + inProgress !== 1 ? "s" : ""} to work on.`}
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => navigate("/create-task")}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 24px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", border: "none", borderRadius: "12px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(14,165,233,0.35)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          New Task
        </button>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px", color: "#64748b" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid rgba(14,165,233,0.2)", borderTopColor: "#0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
            <StatCard icon="📋" label="Total Tasks" value={total} color="#0ea5e9" bg="rgba(14,165,233,0.1)" delay="0s" />
            <StatCard icon="✅" label="Completed" value={completed} color="#10b981" bg="rgba(16,185,129,0.1)" delay="0.1s" />
            <StatCard icon="⏳" label="Pending" value={pending} color="#f59e0b" bg="rgba(245,158,11,0.1)" delay="0.15s" />
            <StatCard icon="🔄" label="In Progress" value={inProgress} color="#8b5cf6" bg="rgba(139,92,246,0.1)" delay="0.2s" />
            {overdue > 0 && <StatCard icon="⚠️" label="Overdue" value={overdue} color="#ef4444" bg="rgba(239,68,68,0.1)" delay="0.25s" />}
          </div>

          {/* Completion + Quick Actions Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
            {/* Completion Rate */}
            <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "24px", animation: "fadeInUp 0.6s ease 0.3s both" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <div>
                  <div style={{ fontSize: "13px", color: "#64748b", fontFamily: "'Outfit',sans-serif", marginBottom: "4px" }}>Completion Rate</div>
                  <div style={{ fontSize: "36px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif" }}>{completionRate}<span style={{ fontSize: "20px", color: "#64748b" }}>%</span></div>
                </div>
                <div style={{ width: "70px", height: "70px", position: "relative" }}>
                  <svg viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e3a5f" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="3" strokeDasharray={`${completionRate} ${100 - completionRate}`} strokeLinecap="round" />
                    <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#38bdf8" /></linearGradient></defs>
                  </svg>
                </div>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${completionRate}%` }} /></div>
              <div style={{ fontSize: "12px", color: "#64748b", fontFamily: "'Outfit',sans-serif", marginTop: "8px" }}>{completed} of {total} tasks completed</div>
            </div>

            {/* Quick Actions */}
            <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "24px", animation: "fadeInUp 0.6s ease 0.35s both" }}>
              <div style={{ fontSize: "13px", color: "#64748b", fontFamily: "'Outfit',sans-serif", marginBottom: "16px", fontWeight: 600 }}>Quick Actions</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[
                  { label: "View All Tasks", icon: "📋", path: "/tasks", color: "#0ea5e9" },
                  { label: "Create New Task", icon: "➕", path: "/create-task", color: "#10b981" },
                  { label: "Filter by Pending", icon: "⏳", path: "/tasks?status=pending", color: "#f59e0b" },
                ].map((a) => (
                  <Link key={a.path} to={a.path} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", background: `${a.color}08`, border: `1px solid ${a.color}25`, borderRadius: "10px", textDecoration: "none", color: a.color, fontFamily: "'Outfit',sans-serif", fontSize: "13px", fontWeight: 500, transition: "all 0.2s ease" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${a.color}15`; e.currentTarget.style.transform = "translateX(4px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = `${a.color}08`; e.currentTarget.style.transform = "translateX(0)"; }}
                  >
                    <span>{a.icon}</span>{a.label}
                    <svg style={{ marginLeft: "auto" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12,5 19,12 12,19" /></svg>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Tasks */}
          <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", overflow: "hidden", animation: "fadeInUp 0.6s ease 0.4s both" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid #1e3a5f" }}>
              <div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "white", fontFamily: "'Outfit',sans-serif" }}>Recent Tasks</div>
                <div style={{ fontSize: "12px", color: "#64748b", fontFamily: "'Outfit',sans-serif", marginTop: "2px" }}>Your latest activity</div>
              </div>
              <Link to="/tasks" style={{ fontSize: "13px", color: "#0ea5e9", fontFamily: "'Outfit',sans-serif", fontWeight: 600, textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}>
                View all
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12,5 19,12 12,19" /></svg>
              </Link>
            </div>
            {recent.length === 0 ? (
              <div style={{ padding: "48px 24px", textAlign: "center" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>🗂️</div>
                <div style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "14px" }}>No tasks yet. <Link to="/create-task" style={{ color: "#0ea5e9" }}>Create your first task →</Link></div>
              </div>
            ) : (
              <div>{recent.map((t) => <RecentTaskRow key={t.id} task={t} />)}</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
