import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

const TASKS_COLLECTION = "tasks";

/* ── Create a new task ── */
export const createTask = async (userId, taskData) => {
  const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
    ...taskData,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

/* ── Fetch all tasks for a user ── */
export const fetchUserTasks = async (userId) => {
  const q = query(
    collection(db, TASKS_COLLECTION),
    where("userId", "==", userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.() ?? new Date(),
    updatedAt: d.data().updatedAt?.toDate?.() ?? new Date(),
    dueDate: d.data().dueDate ?? null,
  }));
};

/* ── Fetch single task ── */
export const fetchTask = async (taskId) => {
  const snap = await getDoc(doc(db, TASKS_COLLECTION, taskId));
  if (!snap.exists()) throw new Error("Task not found");
  const data = snap.data();
  return {
    id: snap.id,
    ...data,
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    dueDate: data.dueDate ?? null,
  };
};

/* ── Update a task ── */
export const updateTask = async (taskId, updates) => {
  await updateDoc(doc(db, TASKS_COLLECTION, taskId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

/* ── Delete a task ── */
export const deleteTask = async (taskId) => {
  await deleteDoc(doc(db, TASKS_COLLECTION, taskId));
};

/* ── Status config ── */
export const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    border: "rgba(245,158,11,0.3)",
    dot: "#f59e0b",
  },
  "in-progress": {
    label: "In Progress",
    color: "#0ea5e9",
    bg: "rgba(14,165,233,0.1)",
    border: "rgba(14,165,233,0.3)",
    dot: "#0ea5e9",
  },
  completed: {
    label: "Completed",
    color: "#10b981",
    bg: "rgba(16,185,129,0.1)",
    border: "rgba(16,185,129,0.3)",
    dot: "#10b981",
  },
};

/* ── Priority config ── */
export const PRIORITY_CONFIG = {
  low: {
    label: "Low",
    color: "#64748b",
    bg: "rgba(100,116,139,0.1)",
    border: "rgba(100,116,139,0.3)",
    icon: "▽",
  },
  medium: {
    label: "Medium",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    border: "rgba(245,158,11,0.3)",
    icon: "◈",
  },
  high: {
    label: "High",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.3)",
    icon: "▲",
  },
};

/* ── Format date ── */
export const formatDate = (date) => {
  if (!date) return "No due date";
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d)) return "No due date";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/* ── Is overdue ── */
export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === "completed") return false;
  const d = dueDate instanceof Date ? dueDate : new Date(dueDate);
  return d < new Date();
};
