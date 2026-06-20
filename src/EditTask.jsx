import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchTask, updateTask, STATUS_CONFIG, PRIORITY_CONFIG, formatDate } from "./taskUtils";

const FIELD = ({ label, required, children, hint, error }) => (
  <div style={{ marginBottom: "24px" }}>
    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#94a3b8", fontFamily: "'Outfit',sans-serif", marginBottom: "8px", letterSpacing: "0.3px" }}>
      {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
    </label>
    {children}
    {error && <p style={{ fontSize: "11px", color: "#ef4444", fontFamily: "'Outfit',sans-serif", marginTop: "5px" }}>⚠ {error}</p>}
    {hint && !error && <p style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif", marginTop: "6px" }}>{hint}</p>}
  </div>
);

const inputBase = { width: "100%", padding: "13px 16px", background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "12px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px" };

export default function EditTask({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [errors, setErrors] = useState({});
  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", priority: "medium", status: "pending" });

  useEffect(() => {
    fetchTask(id)
      .then((t) => {
        setOriginal(t);
        setForm({
          title: t.title || "",
          description: t.description || "",
          dueDate: t.dueDate ? (t.dueDate instanceof Date ? t.dueDate.toISOString().split("T")[0] : String(t.dueDate).split("T")[0]) : "",
          priority: t.priority || "medium",
          status: t.status || "pending",
        });
        setLoading(false);
      })
      .catch((e) => { setFetchError(e.message); setLoading(false); });
  }, [id]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const hasChanges = original && (
    form.title.trim() !== (original.title || "") ||
    form.description.trim() !== (original.description || "") ||
    form.dueDate !== (original.dueDate ? (original.dueDate instanceof Date ? original.dueDate.toISOString().split("T")[0] : String(original.dueDate).split("T")[0]) : "") ||
    form.priority !== original.priority ||
    form.status !== original.status
  );

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Task title is required";
    if (form.title.trim().length > 100) e.title = "Title must be 100 characters or less";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    setErrors({});
    try {
      await updateTask(id, { title: form.title.trim(), description: form.description.trim(), dueDate: form.dueDate || null, priority: form.priority, status: form.status });
      setSuccess(true);
      setTimeout(() => navigate(`/tasks/${id}`), 1200);
    } catch (err) {
      setErrors({ submit: err.message });
      setSaving(false);
    }
  };

  const priorityOptions = [
    { value: "low", label: "Low", icon: "▽", color: "#64748b" },
    { value: "medium", label: "Medium", icon: "◈", color: "#f59e0b" },
    { value: "high", label: "High", icon: "▲", color: "#ef4444" },
  ];

  const statusOptions = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({ value: key, ...cfg }));

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
      <div style={{ width: "40px", height: "40px", border: "3px solid rgba(14,165,233,0.2)", borderTopColor: "#0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  if (fetchError) return (
    <div style={{ textAlign: "center", padding: "80px 24px" }}>
      <div style={{ fontSize: "48px", marginBottom: "16px" }}>😕</div>
      <h2 style={{ fontSize: "20px", fontWeight: 700, color: "white", fontFamily: "'Outfit',sans-serif", marginBottom: "8px" }}>Task Not Found</h2>
      <p style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif" }}>{fetchError}</p>
    </div>
  );

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "700px" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <button onClick={() => navigate(`/tasks/${id}`)} style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "13px", cursor: "pointer", marginBottom: "16px", padding: 0, transition: "color 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.color = "#0ea5e9"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12,19 5,12 12,5" /></svg>
          Back to Details
        </button>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "30px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1.2, marginBottom: "6px" }}>
              Edit <span style={{ background: "linear-gradient(135deg,#f59e0b,#fbbf24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Task</span>
            </h1>
            <p style={{ color: "#64748b", fontSize: "14px", fontFamily: "'Outfit',sans-serif" }}>Modify the details and save your changes.</p>
          </div>
          {hasChanges && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "20px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#f59e0b", animation: "pulse 1.5s infinite" }} />
              <span style={{ fontSize: "11px", color: "#f59e0b", fontFamily: "'Outfit',sans-serif", fontWeight: 600 }}>Unsaved changes</span>
            </div>
          )}
        </div>
      </div>

      {/* Original task reference */}
      {original && (
        <div style={{ background: "rgba(14,165,233,0.05)", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "12px 16px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          <span style={{ fontSize: "12px", color: "#64748b", fontFamily: "'Outfit',sans-serif" }}>
            Editing: <strong style={{ color: "#94a3b8" }}>{original.title}</strong> · Created {formatDate(original.createdAt)}
          </span>
        </div>
      )}

      {/* Banners */}
      {success && (
        <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "14px", padding: "16px 20px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px", animation: "slideDown 0.4s ease" }}>
          <span style={{ fontSize: "20px" }}>✅</span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#10b981", fontFamily: "'Outfit',sans-serif" }}>Task updated successfully!</div>
            <div style={{ fontSize: "12px", color: "#065f46", fontFamily: "'Outfit',sans-serif" }}>Redirecting to task details…</div>
          </div>
        </div>
      )}
      {errors.submit && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", padding: "14px 18px", marginBottom: "24px", color: "#ef4444", fontSize: "13px", fontFamily: "'Outfit',sans-serif" }}>
          ⚠ {errors.submit}
        </div>
      )}

      {/* Form */}
      <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "32px", animation: "fadeInUp 0.5s ease 0.1s both" }}>
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <FIELD label="Task Title" required error={errors.title} hint="Max 100 characters">
            <input
              className="input-styled"
              style={{ ...inputBase, borderColor: errors.title ? "#ef4444" : "#1e3a5f" }}
              value={form.title}
              onChange={(e) => { set("title", e.target.value); if (errors.title) setErrors((p) => ({ ...p, title: "" })); }}
              placeholder="Task title…"
              maxLength={100}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "4px" }}>
              <span style={{ fontSize: "11px", color: "#475569", fontFamily: "'Outfit',sans-serif" }}>{form.title.length}/100</span>
            </div>
          </FIELD>

          {/* Description */}
          <FIELD label="Description" hint="Optional — any notes, links, or requirements">
            <textarea
              className="input-styled"
              style={{ ...inputBase, resize: "vertical", minHeight: "110px", lineHeight: 1.6 }}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe the task…"
            />
          </FIELD>

          {/* Due Date */}
          <FIELD label="Due Date" hint="Leave empty to remove the due date">
            <input
              className="input-styled"
              type="date"
              style={{ ...inputBase, colorScheme: "dark" }}
              value={form.dueDate}
              onChange={(e) => set("dueDate", e.target.value)}
            />
          </FIELD>

          {/* Priority */}
          <FIELD label="Priority" required>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px" }}>
              {priorityOptions.map((p) => (
                <button key={p.value} type="button" onClick={() => set("priority", p.value)}
                  style={{ padding: "14px 10px", borderRadius: "12px", border: `2px solid ${form.priority === p.value ? p.color : "#1e3a5f"}`, background: form.priority === p.value ? `${p.color}15` : "transparent", cursor: "pointer", transition: "all 0.2s ease", textAlign: "center" }}>
                  <div style={{ fontSize: "22px", marginBottom: "5px", color: p.color }}>{p.icon}</div>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: form.priority === p.value ? p.color : "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>{p.label}</div>
                </button>
              ))}
            </div>
          </FIELD>

          {/* Status */}
          <FIELD label="Status" required>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {statusOptions.map((s) => (
                <button key={s.value} type="button" onClick={() => set("status", s.value)}
                  style={{ flex: 1, minWidth: "110px", padding: "12px 14px", borderRadius: "12px", border: `2px solid ${form.status === s.value ? s.dot : "#1e3a5f"}`, background: form.status === s.value ? s.bg : "transparent", cursor: "pointer", transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: s.dot, boxShadow: form.status === s.value ? `0 0 8px ${s.dot}` : "none" }} />
                  <span style={{ fontSize: "13px", fontWeight: 600, color: form.status === s.value ? s.color : "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>{s.label}</span>
                </button>
              ))}
            </div>
          </FIELD>

          {/* Change summary */}
          {hasChanges && (
            <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "12px", padding: "14px 16px", marginBottom: "20px" }}>
              <div style={{ fontSize: "11px", color: "#f59e0b", fontFamily: "'Outfit',sans-serif", fontWeight: 700, letterSpacing: "0.5px", marginBottom: "8px" }}>CHANGES TO SAVE</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {form.title.trim() !== (original?.title || "") && <div style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>• Title changed</div>}
                {form.description.trim() !== (original?.description || "") && <div style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>• Description changed</div>}
                {form.dueDate !== (original?.dueDate ? (original.dueDate instanceof Date ? original.dueDate.toISOString().split("T")[0] : String(original.dueDate).split("T")[0]) : "") && <div style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>• Due date changed</div>}
                {form.priority !== original?.priority && <div style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>• Priority: {PRIORITY_CONFIG[original?.priority]?.label} → {PRIORITY_CONFIG[form.priority]?.label}</div>}
                {form.status !== original?.status && <div style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "'Outfit',sans-serif" }}>• Status: {STATUS_CONFIG[original?.status]?.label} → {STATUS_CONFIG[form.status]?.label}</div>}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", gap: "12px" }}>
            <button type="button" className="btn-secondary" onClick={() => navigate(`/tasks/${id}`)} style={{ flex: 1, padding: "13px", borderRadius: "12px", background: "transparent", border: "1px solid #1e3a5f", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
              Discard
            </button>
            <button type="submit" className="btn-primary" disabled={saving || success || !hasChanges}
              style={{ flex: 2, padding: "13px", borderRadius: "12px", background: hasChanges ? "linear-gradient(135deg,#f59e0b,#d97706)" : "#1e3a5f", border: "none", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 700, cursor: hasChanges ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: hasChanges ? "0 8px 24px rgba(245,158,11,0.3)" : "none", transition: "all 0.3s ease", opacity: saving || success ? 0.8 : 1 }}>
              {saving ? <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Saving…</> : hasChanges ? "✦ Save Changes" : "No Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
