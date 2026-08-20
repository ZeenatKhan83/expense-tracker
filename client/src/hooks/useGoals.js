import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useGoals(enabled = true) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchGoals = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/goals");
      setGoals(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load goals.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const addGoal = async (data) => {
    const res = await api.post("/goals", data);
    setGoals((prev) => [...prev, res.data.data]);
  };

  const editGoal = async (id, data) => {
    const res = await api.put(`/goals/${id}`, data);
    setGoals((prev) => prev.map((g) => (g._id === id ? res.data.data : g)));
  };

  const removeGoal = async (id) => {
    await api.delete(`/goals/${id}`);
    setGoals((prev) => prev.filter((g) => g._id !== id));
  };

  const contributeToGoal = async (id, amount) => {
    const res = await api.post(`/goals/${id}/contribute`, { amount });
    setGoals((prev) => prev.map((g) => (g._id === id ? res.data.data : g)));
  };

  return { goals, loading, error, addGoal, editGoal, removeGoal, contributeToGoal };
}