import { Link, useNavigate } from "react-router-dom";

export default function BackButton({ to, label = "Back", className = "" }) {
  const navigate = useNavigate();

  const base = `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold
    text-white/50 hover:text-white hover:bg-white/10
    transition-all duration-150 active:scale-[0.97] ${className}`;

  if (to) {
    return (
      <Link to={to} className={base}>
        <span className="text-base leading-none">←</span>
        {label}
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => navigate(-1)} className={base}>
      <span className="text-base leading-none">←</span>
      {label}
    </button>
  );
}
