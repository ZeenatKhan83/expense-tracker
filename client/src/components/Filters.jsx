import { CATEGORIES } from "../utils/categories";

export default function Filters({ filters, setFilters }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      type: "all",
      category: "all",
      date: "",
      sort: "newest",
    });
  };

  return (
    <div className="filters">
      <input
        type="text"
        name="search"
        placeholder="🔍 Search by title..."
        value={filters.search}
        onChange={handleChange}
        className="filters-search"
      />

      <select name="type" value={filters.type} onChange={handleChange}>
        <option value="all">All Types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
        <option value="transfer">Transfer</option>
      </select>

      <select name="category" value={filters.category} onChange={handleChange}>
        <option value="all">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <input
        type="date"
        name="date"
        value={filters.date}
        onChange={handleChange}
      />

      <select name="sort" value={filters.sort} onChange={handleChange}>
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
        <option value="highest">Highest Amount</option>
        <option value="lowest">Lowest Amount</option>
      </select>

      <button type="button" className="btn btn-secondary" onClick={clearFilters}>
        Clear
      </button>
    </div>
  );
}
