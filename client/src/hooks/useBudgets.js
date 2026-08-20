import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useBudgets(enabled = true) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBudgets = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/budgets");
      setBudgets(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load budgets.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const addBudget = async (data) => {
    await api.post("/budgets", data);
    await fetchBudgets();
  };

  const editBudget = async (id, data) => {
    await api.put(`/budgets/${id}`, data);
    await fetchBudgets();
  };

  const removeBudget = async (id) => {
    await api.delete(`/budgets/${id}`);
    setBudgets((prev) => prev.filter((b) => b._id !== id));
  };

  return { budgets, loading, error, addBudget, editBudget, removeBudget, refetchBudgets: fetchBudgets };
}