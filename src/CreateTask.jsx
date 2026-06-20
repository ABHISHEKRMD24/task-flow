import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTask } from "./taskUtils";

const FIELD = ({ label, required, children, hint }) => (
  <div style={{ marginBottom: "24px" }}>
    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#94a3b8", fontFamily: "'Outfit',sans-serif", marginBottom: "8px", letterSpacing: "0.3px" }}>
      {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif", marginTop: "6px" }}>{hint}</p>}
  </div>
);

const inputBase = { width: "100%", padding: "13px 16px", background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "12px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px" };

export default function CreateTask({ user }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", priority: "medium", status: "pending" });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Task title is required";
    if (form.title.trim().length > 100) e.title = "Title must be 100 characters or less";
    if (form.dueDate && new Date(form.dueDate) < new Date(new Date().toDateString())) e.dueDate = "Due date cannot be in the past";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const id = await createTask(user.uid, { title: form.title.trim(), description: form.description.trim(), dueDate: form.dueDate || null, priority: form.priority, status: form.status });
      setSuccess(true);
      setTimeout(() => navigate(`/tasks/${id}`), 1200);
    } catch (err) {
      setErrors({ submit: err.message });
      setLoading(false);
    }
  };

  const priorityOptions = [
    { value: "low", label: "Low", icon: "▽", color: "#64748b", desc: "Nice to have, no urgency" },
    { value: "medium", label: "Medium", icon: "◈", color: "#f59e0b", desc: "Should be done soon" },
    { value: "high", label: "High", icon: "▲", color: "#ef4444", desc: "Critical, do it now" },
  ];

  const statusOptions = [
    { value: "pending", label: "Pending", color: "#f59e0b", dot: "#f59e0b" },
    { value: "in-progress", label: "In Progress", color: "#0ea5e9", dot: "#0ea5e9" },
    { value: "completed", label: "Completed", color: "#10b981", dot: "#10b981" },
  ];

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "700px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "13px", cursor: "pointer", marginBottom: "16px", padding: 0 }}
          onMouseEnter={e => e.currentTarget.style.color = "#0ea5e9"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12,19 5,12 12,5" /></svg>
          Back
        </button>
        <h1 style={{ fontSize: "30px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1.2, marginBottom: "6px" }}>
          Create <span style={{ background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>New Task</span>
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", fontFamily: "'Outfit',sans-serif" }}>Fill in the details below to add a task to your workspace.</p>
      </div>

      {/* Success Banner */}
      {success && (
        <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "14px", padding: "16px 20px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px", animation: "slideDown 0.4s ease" }}>
          <span style={{ fontSize: "20px" }}>✅</span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#10b981", fontFamily: "'Outfit',sans-serif" }}>Task created successfully!</div>
            <div style={{ fontSize: "12px", color: "#064e3b", fontFamily: "'Outfit',sans-serif" }}>Redirecting to task details…</div>
          </div>
        </div>
      )}

      {errors.submit && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "14px", padding: "14px 18px", marginBottom: "24px", color: "#ef4444", fontSize: "13px", fontFamily: "'Outfit',sans-serif" }}>
          ⚠ {errors.submit}
        </div>
      )}

      {/* Form */}
      <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "32px", animation: "fadeInUp 0.5s ease 0.1s both" }}>
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <FIELD label="Task Title" required hint="Give your task a clear, concise name (max 100 characters)">
            <input
              className="input-styled"
              style={{ ...inputBase, borderColor: errors.title ? "#ef4444" : "#1e3a5f" }}
              value={form.title}
              onChange={(e) => { set("title", e.target.value); if (errors.title) setErrors((p) => ({ ...p, title: "" })); }}
              placeholder="e.g. Design the landing page mockup"
              maxLength={100}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "5px" }}>
              {errors.title ? <span style={{ fontSize: "11px", color: "#ef4444", fontFamily: "'Outfit',sans-serif" }}>⚠ {errors.title}</span> : <span />}
              <span style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif" }}>{form.title.length}/100</span>
            </div>
          </FIELD>

          {/* Description */}
          <FIELD label="Description" hint="Optional — add context, requirements, or notes for this task">
            <textarea
              className="input-styled"
              style={{ ...inputBase, resize: "vertical", minHeight: "110px", lineHeight: 1.6 }}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe what needs to be done, acceptance criteria, links, etc."
            />
          </FIELD>

          {/* Due Date */}
          <FIELD label="Due Date" hint="Set a deadline to keep yourself on track">
            <input
              className="input-styled"
              type="date"
              style={{ ...inputBase, borderColor: errors.dueDate ? "#ef4444" : "#1e3a5f", colorScheme: "dark" }}
              value={form.dueDate}
              onChange={(e) => { set("dueDate", e.target.value); if (errors.dueDate) setErrors((p) => ({ ...p, dueDate: "" })); }}
            />
            {errors.dueDate && <span style={{ fontSize: "11px", color: "#ef4444", fontFamily: "'Outfit',sans-serif", marginTop: "5px", display: "block" }}>⚠ {errors.dueDate}</span>}
          </FIELD>

          {/* Priority */}
          <FIELD label="Priority" required>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px" }}>
              {priorityOptions.map((p) => (
                <button key={p.value} type="button" onClick={() => set("priority", p.value)}
                  style={{ padding: "14px 12px", borderRadius: "12px", border: `2px solid ${form.priority === p.value ? p.color : "#1e3a5f"}`, background: form.priority === p.value ? `${p.color}15` : "transparent", cursor: "pointer", transition: "all 0.2s ease", textAlign: "center" }}>
                  <div style={{ fontSize: "22px", marginBottom: "6px", color: p.color }}>{p.icon}</div>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: form.priority === p.value ? p.color : "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>{p.label}</div>
                  <div style={{ fontSize: "10px", color: "#475569", fontFamily: "'Outfit',sans-serif", marginTop: "3px" }}>{p.desc}</div>
                </button>
              ))}
            </div>
          </FIELD>

          {/* Status */}
          <FIELD label="Initial Status" required>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {statusOptions.map((s) => (
                <button key={s.value} type="button" onClick={() => set("status", s.value)}
                  style={{ flex: 1, minWidth: "120px", padding: "12px 16px", borderRadius: "12px", border: `2px solid ${form.status === s.value ? s.color : "#1e3a5f"}`, background: form.status === s.value ? `${s.color}15` : "transparent", cursor: "pointer", transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: s.dot, boxShadow: form.status === s.value ? `0 0 8px ${s.dot}` : "none" }} />
                  <span style={{ fontSize: "13px", fontWeight: 600, color: form.status === s.value ? s.color : "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>{s.label}</span>
                </button>
              ))}
            </div>
          </FIELD>

          {/* Actions */}
          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)} style={{ flex: 1, padding: "13px", borderRadius: "12px", background: "transparent", border: "1px solid #1e3a5f", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading || success} style={{ flex: 2, padding: "13px", borderRadius: "12px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", border: "none", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: "0 8px 24px rgba(14,165,233,0.35)", opacity: loading || success ? 0.8 : 1 }}>
              {loading ? <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Creating…</> : "✦ Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
