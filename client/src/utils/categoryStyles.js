export const CATEGORY_STYLES = {
  Food: { color: "#F97316", icon: "🍔" },
  Travel: { color: "#2563EB", icon: "✈️" },
  Shopping: { color: "#9333EA", icon: "🛍️" },
  Bills: { color: "#64748B", icon: "🧾" },
  Salary: { color: "#16A34A", icon: "💼" },
  Education: { color: "#4338CA", icon: "📚" },
  Entertainment: { color: "#DB2777", icon: "🎬" },
  Health: { color: "#0D9488", icon: "🏥" },
  Other: { color: "#6B7280", icon: "📦" },
};

export const DEFAULT_STYLE = { color: "#6B7280", icon: "📦" };

export const getCategoryStyle = (category) =>
  CATEGORY_STYLES[category] || DEFAULT_STYLE;