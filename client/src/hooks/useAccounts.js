import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useAccounts(enabled = true) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAccounts = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/accounts");
      setAccounts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load accounts.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const addAccount = async (data) => {
    const res = await api.post("/accounts", data);
    setAccounts((prev) => [...prev, res.data.data]);
  };

  const editAccount = async (id, data) => {
    const res = await api.put(`/accounts/${id}`, data);
    setAccounts((prev) => prev.map((a) => (a._id === id ? res.data.data : a)));
  };

  const removeAccount = async (id) => {
    await api.delete(`/accounts/${id}`);
    setAccounts((prev) => prev.filter((a) => a._id !== id));
  };

  return {
    accounts,
    loading,
    error,
    addAccount,
    editAccount,
    removeAccount,
    refetchAccounts: fetchAccounts,
  };
}