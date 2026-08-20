import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useRecurring(enabled = true) {
  const [recurringItems, setRecurringItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecurring = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/recurring");
      setRecurringItems(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load recurring transactions.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchRecurring();
  }, [fetchRecurring]);

  const addRecurring = async (data) => {
    const res = await api.post("/recurring", data);
    setRecurringItems((prev) => [...prev, res.data.data]);
  };

  const editRecurring = async (id, data) => {
    const res = await api.put(`/recurring/${id}`, data);
    setRecurringItems((prev) => prev.map((r) => (r._id === id ? res.data.data : r)));
  };

  const removeRecurring = async (id) => {
    await api.delete(`/recurring/${id}`);
    setRecurringItems((prev) => prev.filter((r) => r._id !== id));
  };

  const processRecurring = async () => {
    const res = await api.post("/recurring/process");
    await fetchRecurring();
    return res.data.count;
  };

  return { recurringItems, loading, error, addRecurring, editRecurring, removeRecurring, processRecurring };
}