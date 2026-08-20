import { useState } from "react";

const EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com"];

export default function EmailInput({ value, onChange, name = "email", placeholder = "you@example.com" }) {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const atIndex = value.indexOf("@");
  const localPart = atIndex >= 0 ? value.slice(0, atIndex) : value;
  const domainQuery = atIndex >= 0 ? value.slice(atIndex + 1).toLowerCase() : "";

  const suggestions =
    atIndex >= 0 && localPart.length > 0
      ? EMAIL_DOMAINS.filter((d) => d.startsWith(domainQuery) && d !== domainQuery)
      : [];

  const selectSuggestion = (domain) => {
    onChange(`${localPart}@${domain}`);
    setShowSuggestions(false);
  };

  return (
    <div className="email-input-wrapper">
      <input
        type="email"
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setShowSuggestions(false)}
        required
        autoComplete="email"
      />

      {showSuggestions && suggestions.length > 0 && (
        <ul className="email-suggestions">
          {suggestions.map((domain) => (
            <li key={domain}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => selectSuggestion(domain)}>
                {localPart}@<strong>{domain}</strong>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}