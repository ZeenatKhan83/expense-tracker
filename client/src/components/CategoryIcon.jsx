import { getCategoryStyle } from "../utils/categoryStyles";

export default function CategoryIcon({ category, size = 36 }) {
  const { color, icon } = getCategoryStyle(category);

  return (
    <span
      className="category-icon"
      style={{
        backgroundColor: `${color}22`,
        color,
        width: size,
        height: size,
        fontSize: size * 0.5,
      }}
    >
      {icon}
    </span>
  );
}