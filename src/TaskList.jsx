import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { fetchUserTasks, deleteTask, STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from "./taskUtils";

const SortIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="14" y2="12" /><line x1="4" y1="18" x2="9" y2="18" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const STATUSES = ["all", "pending", "in-progress", "completed"];
const PRIORITIES = ["all", "high", "medium", "low"];
const SORTS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "dueDate", label: "Due Date" },
  { value: "priority", label: "Priority" },
  { value: "title", label: "Title A-Z" },
];

const priorityOrder = { high: 0, medium: 1, low: 2 };

export default function TaskList({ user }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || "all";
  const priorityFilter = searchParams.get("priority") || "all";

  const navigate = useNavigate();

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val === "all") p.delete(key); else p.set(key, val);
    setSearchParams(p);
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchUserTasks(user.uid).then((data) => { setTasks(data); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  const filtered = useMemo(() => {
    let list = [...tasks];
    if (search.trim()) list = list.filter((t) => t.title?.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "all") list = list.filter((t) => t.status === statusFilter);
    if (priorityFilter !== "all") list = list.filter((t) => t.priority === priorityFilter);
    switch (sortBy) {
      case "oldest": list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); break;
      case "dueDate": list.sort((a, b) => { if (!a.dueDate) return 1; if (!b.dueDate) return -1; return new Date(a.dueDate) - new Date(b.dueDate); }); break;
      case "priority": list.sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2)); break;
      case "title": list.sort((a, b) => (a.title || "").localeCompare(b.title || "")); break;
      default: list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [tasks, search, statusFilter, priorityFilter, sortBy]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setDeleteConfirm(null);
    setDeletingId(null);
  };

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "1100px" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "30px", fontWeight: 800, color: "white", fontFamily: "'Outfit',sans-serif", lineHeight: 1.2, marginBottom: "6px" }}>
            Task <span style={{ background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Library</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: "14px", fontFamily: "'Outfit',sans-serif" }}>{filtered.length} task{filtered.length !== 1 ? "s" : ""} found</p>
        </div>
        <button className="btn-primary" onClick={() => navigate("/create-task")} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "11px 22px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", border: "none", borderRadius: "12px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(14,165,233,0.3)" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          New Task
        </button>
      </div>

      {/* Search + Sort + Filters */}
      <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "16px", padding: "20px", marginBottom: "20px", animation: "fadeInUp 0.5s ease 0.1s both" }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
          {/* Search */}
          <div style={{ flex: 1, minWidth: "200px", position: "relative" }}>
            <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><SearchIcon /></div>
            <input
              className="input-styled"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description…"
              style={{ width: "100%", padding: "11px 14px 11px 42px", background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "10px", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px" }}
            />
          </div>
          {/* Sort */}
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "8px", background: "#060d1a", border: "1px solid #1e3a5f", borderRadius: "10px", padding: "0 14px" }}>
            <SortIcon />
            <select
              className="select-styled"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ background: "transparent", border: "none", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "13px", cursor: "pointer", padding: "11px 0" }}
            >
              {SORTS.map((s) => <option key={s.value} value={s.value} style={{ background: "#0d1b2e" }}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {/* Status Filters */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#475569", fontFamily: "'Outfit',sans-serif", fontWeight: 600, marginRight: "4px" }}>STATUS:</span>
          {STATUSES.map((s) => (
            <button key={s} className={`filter-chip${statusFilter === s ? " active" : ""}`} onClick={() => setFilter("status", s)}
              style={{ padding: "5px 14px", borderRadius: "20px", border: "1px solid #1e3a5f", background: statusFilter === s ? "rgba(14,165,233,0.15)" : "transparent", color: statusFilter === s ? "#38bdf8" : "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "12px", fontWeight: 500, borderColor: statusFilter === s ? "#0ea5e9" : "#1e3a5f" }}>
              {s === "all" ? "All" : STATUS_CONFIG[s]?.label || s}
            </button>
          ))}
          <span style={{ fontSize: "12px", color: "#475569", fontFamily: "'Outfit',sans-serif", fontWeight: 600, marginLeft: "12px", marginRight: "4px" }}>PRIORITY:</span>
          {PRIORITIES.map((p) => (
            <button key={p} className={`filter-chip${priorityFilter === p ? " active" : ""}`} onClick={() => setFilter("priority", p)}
              style={{ padding: "5px 14px", borderRadius: "20px", border: "1px solid #1e3a5f", background: priorityFilter === p ? "rgba(14,165,233,0.15)" : "transparent", color: priorityFilter === p ? "#38bdf8" : "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "12px", fontWeight: 500, borderColor: priorityFilter === p ? "#0ea5e9" : "#1e3a5f" }}>
              {p === "all" ? "All" : PRIORITY_CONFIG[p]?.label || p}
            </button>
          ))}
        </div>
      </div>

      {/* Task Table */}
      <div style={{ background: "linear-gradient(135deg,#0d1b2e,#0a1628)", border: "1px solid #1e3a5f", borderRadius: "16px", overflow: "hidden", animation: "fadeInUp 0.5s ease 0.2s both" }}>
        {/* Table Header */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px 140px 120px", gap: "0", padding: "14px 20px", borderBottom: "1px solid #1e3a5f", background: "rgba(14,165,233,0.04)" }}>
          {["Task", "Priority", "Status", "Due Date", "Actions"].map((h) => (
            <div key={h} style={{ fontSize: "11px", fontWeight: 700, color: "#475569", letterSpacing: "0.8px", fontFamily: "'Outfit',sans-serif" }}>{h.toUpperCase()}</div>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: "60px", textAlign: "center" }}>
            <div style={{ width: "36px", height: "36px", border: "3px solid rgba(14,165,233,0.2)", borderTopColor: "#0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "60px", textAlign: "center" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
            <div style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "15px", marginBottom: "8px" }}>No tasks match your filters</div>
            <div style={{ color: "#475569", fontFamily: "'Outfit',sans-serif", fontSize: "13px" }}>Try adjusting your search or filters</div>
          </div>
        ) : (
          filtered.map((task, i) => {
            const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
            const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <div key={task.id} className="task-row" style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px 140px 120px", gap: "0", padding: "16px 20px", borderBottom: i < filtered.length - 1 ? "1px solid #0d1b2e" : "none", alignItems: "center", animation: `fadeInUp 0.4s ease ${i * 0.04}s both` }}>
                {/* Title */}
                <div style={{ minWidth: 0, paddingRight: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "white", fontFamily: "'Outfit',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: "4px", cursor: "pointer" }} onClick={() => navigate(`/tasks/${task.id}`)}>
                    {task.title}
                  </div>
                  {task.description && <div style={{ fontSize: "12px", color: "#475569", fontFamily: "'Outfit',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{task.description}</div>}
                </div>
                {/* Priority */}
                <div><span className="priority-badge" style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.color }}>{pc.icon} {pc.label}</span></div>
                {/* Status */}
                <div><span className="status-badge" style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color }}><span style={{ width: "5px", height: "5px", borderRadius: "50%", background: sc.dot }} />{sc.label}</span></div>
                {/* Due */}
                <div style={{ fontSize: "12px", color: overdue ? "#ef4444" : "#64748b", fontFamily: "'Outfit',sans-serif", fontWeight: overdue ? 600 : 400 }}>
                  {overdue ? "⚠ " : ""}{formatDate(task.dueDate)}
                </div>
                {/* Actions */}
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <button className="action-btn" onClick={() => navigate(`/tasks/${task.id}`)} title="View" style={{ padding: "6px", borderRadius: "8px", color: "#64748b" }}
                    onMouseEnter={e => e.currentTarget.style.color = "#0ea5e9"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  </button>
                  <button className="action-btn" onClick={() => navigate(`/tasks/${task.id}/edit`)} title="Edit" style={{ padding: "6px", borderRadius: "8px", color: "#64748b" }}
                    onMouseEnter={e => e.currentTarget.style.color = "#f59e0b"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                  </button>
                  <button className="action-btn" onClick={() => setDeleteConfirm(task)} title="Delete" style={{ padding: "6px", borderRadius: "8px", color: "#64748b" }}
                    onMouseEnter={e => e.currentTarget.style.color = "#ef4444"} onMouseLeave={e => e.currentTarget.style.color = "#64748b"}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3,6 5,6 21,6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" /></svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "24px" }}>🗑️</div>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "white", fontFamily: "'Outfit',sans-serif", marginBottom: "8px" }}>Delete Task?</h2>
              <p style={{ color: "#64748b", fontFamily: "'Outfit',sans-serif", fontSize: "14px" }}>
                <strong style={{ color: "#94a3b8" }}>"{deleteConfirm.title}"</strong> will be permanently removed.
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "transparent", border: "1px solid #1e3a5f", color: "#94a3b8", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} disabled={!!deletingId} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "linear-gradient(135deg,#ef4444,#dc2626)", border: "none", color: "white", fontFamily: "'Outfit',sans-serif", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
                {deletingId ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
