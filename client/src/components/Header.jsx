export default function Header({ userName }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const firstName = userName?.split(" ")[0] || "there";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div>
          <h1>
            {greeting}, {firstName}
          </h1>
          <p>Track expenses. Reach goals. Live better.</p>
        </div>
        <span className="app-header-date">{today}</span>
      </div>
    </header>
  );
}