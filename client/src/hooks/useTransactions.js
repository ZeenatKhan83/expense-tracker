import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useTransactions(enabled = true) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    category: "all",
    date: "",
    sort: "newest",
  });

  const fetchTransactions = useCallback(async () => {
    if (!enabled) return;

    setLoading(true);
    setLoading(true);
    setError("");
    try {
      
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.type !== "all") params.append("type", filters.type);
      if (filters.category !== "all") params.append("category", filters.category);
      if (filters.date) params.append("date", filters.date);
      if (filters.sort) params.append("sort", filters.sort);

      const res = await api.get(`/transactions?${params.toString()}`);
      setTransactions(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load transactions. Is the server running?"
      );
    } finally {
      setLoading(false);
    }
  }, [filters, enabled]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const addTransaction = async (data) => {
    const res = await api.post("/transactions", data);
    setTransactions((prev) => [res.data.data, ...prev]);
  };

  const editTransaction = async (id, data) => {
    const res = await api.put(`/transactions/${id}`, data);
    setTransactions((prev) =>
      prev.map((t) => (t._id === id ? res.data.data : t))
    );
  };

  const removeTransaction = async (id) => {
    await api.delete(`/transactions/${id}`);
    setTransactions((prev) => prev.filter((t) => t._id !== id));
  };

  return {
    transactions,
    loading,
    error,
    filters,
    setFilters,
    addTransaction,
    editTransaction,
    removeTransaction,
    refetch: fetchTransactions,
  };
}
