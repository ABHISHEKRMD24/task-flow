import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchTask, updateTask, deleteTask, STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from "./taskUtils";

export default function TaskDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState("");

  useEffect(() => {
    setLoading(true);
    fetchTask(id).then((t) => { setTask(t); setLoading(false); }).catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    if (newStatus === task.status) return;
    setUpdatingStatus(true);
    try {
      await updateTask(id, { status: newStatus });
      setTask((prev) => ({ ...prev, status: newStatus }));
      setStatusSuccess(`Status updated to "${STATUS_CONFIG[newStatus]?.label}"!`);
      setTimeout(() => setStatusSuccess(""), 3000);
    } catch (e) { setError(e.message); }
    setUpdatingStatus(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await deleteTask(id);
    navigate("/tasks");
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
      <div style={{ width: "40px", height: "40px", border: "3px solid rgba(14,165,233,0.2)", borderTopColor: "#0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  if (error || !task) return (
    <div style={{ textAlign: "center", padding: "80px 24px" }}>
      <div style={{ fontSize: "56px", marginBottom: "16px" }}>😕</div>
      <h2 style={{ fontSize: "22px", fontWeight: 700, color: "white", fontFamily: "'Outfit',sans-serif", marginBottom: "8px" }}>Task Not Found</h2>
      <p style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif", marginBottom: "24px" }}>{error || "This task doesn't exist or was deleted."}</p>
      <Link to="/tasks" style={{ color: "#0ea5e9", fontFamily: "'Outfit',sans-serif", fontSize: "14px" }}>← Back to Task List</Link>
    </div>
  );

  const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const overdue = isOverdue(task.dueDate, task.status);

  const daysUntilDue = task.dueDate ? Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "800px" }}>
      {/* Back */}
      <button onClick={() => navigate("/tasks")} style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "13px", cursor: "pointer", marginBottom: "20px", padding: 0, transition: "color 0.2s" }}
        onMouseEnter={e => e.currentTarget.style.color = "#0ea5e9"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12,19 5,12 12,5" /></svg>
        Back to Tasks
      </button>

      {/* Status success */}
      {statusSuccess && (
        <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "12px", padding: "12px 18px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px", animation: "slideDown 0.3s ease" }}>
          <span>✅</span>
          <span style={{ color: "#10b981", fontFamily: "'Outfit',sans-serif", fontSize: "13px", fontWeight: 500 }}>{statusSuccess}</span>
        </div>
      )}

      {/* Hero Card */}
      <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "32px", marginBottom: "20px", position: "relative", overflow: "hidden", animation: "fadeInUp 0.5s ease 0.1s both" }}>
        {/* Background glow */}
        <div style={{ position: "absolute", top: 0, right: 0, width: "300px", height: "300px", background: `radial-gradient(circle, ${sc.dot}12 0%, transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, width: "200px", height: "200px", background: `radial-gradient(circle, ${pc.color}08 0%, transparent 70%)`, pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          {/* Badges row */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
            <span className="status-badge" style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, padding: "5px 14px", fontSize: "12px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc.dot, boxShadow: `0 0 8px ${sc.dot}` }} />
              {sc.label}
            </span>
            <span className="priority-badge" style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.color, padding: "5px 14px", fontSize: "12px" }}>
              {pc.icon} {pc.label} Priority
            </span>
            {overdue && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 14px", borderRadius: "20px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "12px", fontWeight: 600 }}>
                ⚠ Overdue
              </span>
            )}
          </div>

          {/* Title */}
          <h1 style={{ fontSize: "26px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1.3, marginBottom: "16px" }}>{task.title}</h1>

          {/* Description */}
          {task.description ? (
            <div style={{ background: "rgba(14,165,233,0.04)", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "16px", marginBottom: "24px" }}>
              <div style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif", fontWeight: 600, letterSpacing: "0.8px", marginBottom: "8px" }}>DESCRIPTION</div>
              <p style={{ color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "14px", lineHeight: 1.75, whiteSpace: "pre-wrap" }}>{task.description}</p>
            </div>
          ) : (
            <div style={{ background: "rgba(14,165,233,0.03)", border: "1px dashed #1e3a5f", borderRadius: "12px", padding: "16px", marginBottom: "24px", textAlign: "center" }}>
              <p style={{ color: "#475569", fontFamily: "'Outfit',sans-serif", fontSize: "13px" }}>No description added. <button onClick={() => navigate(`/tasks/${id}/edit`)} style={{ background: "none", border: "none", color: "#0ea5e9", cursor: "pointer", fontSize: "13px", fontFamily: "'Outfit',sans-serif" }}>Add one →</button></p>
            </div>
          )}

          {/* Meta Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginBottom: "28px" }}>
            {[
              { label: "Due Date", value: task.dueDate ? formatDate(task.dueDate) : "Not set", icon: "📅", highlight: overdue ? "#ef4444" : null },
              { label: "Days Remaining", value: daysUntilDue === null ? "—" : daysUntilDue < 0 ? `${Math.abs(daysUntilDue)}d overdue` : daysUntilDue === 0 ? "Due today!" : `${daysUntilDue} day${daysUntilDue !== 1 ? "s" : ""}`, icon: "⏱", highlight: overdue ? "#ef4444" : daysUntilDue !== null && daysUntilDue <= 2 ? "#f59e0b" : null },
              { label: "Created", value: formatDate(task.createdAt), icon: "📆", highlight: null },
              { label: "Last Updated", value: formatDate(task.updatedAt), icon: "🔄", highlight: null },
            ].map((m) => (
              <div key={m.label} style={{ background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "14px 16px" }}>
                <div style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif", fontWeight: 600, letterSpacing: "0.5px", marginBottom: "6px" }}>{m.icon} {m.label}</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: m.highlight || "#e2e8f0", fontFamily: "'Outfit',sans-serif" }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* Status Updater */}
          <div style={{ background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "14px", padding: "20px" }}>
            <div style={{ fontSize: "12px", color: "#64748b", fontFamily: "'Outfit',sans-serif", fontWeight: 600, letterSpacing: "0.8px", marginBottom: "14px" }}>UPDATE STATUS</div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <button key={key} onClick={() => handleStatusChange(key)} disabled={updatingStatus}
                  style={{ flex: 1, minWidth: "120px", padding: "11px 16px", borderRadius: "10px", border: `2px solid ${task.status === key ? cfg.dot : "#1e3a5f"}`, background: task.status === key ? cfg.bg : "transparent", color: task.status === key ? cfg.color : "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "13px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center" }}>
                  <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: cfg.dot, boxShadow: task.status === key ? `0 0 8px ${cfg.dot}` : "none" }} />
                  {cfg.label}
                  {task.status === key && <span style={{ fontSize: "10px" }}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: "12px", animation: "fadeInUp 0.5s ease 0.2s both" }}>
        <button className="btn-primary" onClick={() => navigate(`/tasks/${id}/edit`)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "13px 24px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", border: "none", borderRadius: "12px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(14,165,233,0.3)" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
          Edit Task
        </button>
        <button className="btn-danger" onClick={() => setDeleteConfirm(true)} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "13px 20px", background: "transparent", border: "1px solid #1e3a5f", borderRadius: "12px", color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3,6 5,6 21,6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /></svg>
          Delete
        </button>
      </div>

      {/* Delete Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "26px" }}>🗑️</div>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "white", fontFamily: "'Outfit',sans-serif", marginBottom: "10px" }}>Delete Task?</h2>
              <p style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "14px", lineHeight: 1.6 }}>
                <strong style={{ color: "#94a3b8" }}>"{task.title}"</strong><br />This action cannot be undone.
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setDeleteConfirm(false)} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "transparent", border: "1px solid #1e3a5f", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "linear-gradient(135deg,#ef4444,#dc2626)", border: "none", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
                {deleting ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
