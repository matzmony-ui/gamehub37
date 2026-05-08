// Shared Card primitive. Variants: default, hover, accent (primary tint), success.
// Composes className so callers can extend freely.
//
// Iteration 17: radius bumped to rounded-3xl (modern mobile-game feel),
// shadow swapped to a slightly softer layered look, `hover` lift is a
// touch more pronounced.

const VARIANTS = {
  default: "bg-white ring-1 ring-slate-100 shadow-soft",
  hover:   "bg-white ring-1 ring-slate-100 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift hover:ring-slate-200",
  accent:  "bg-gradient-to-br from-violet-50 via-white to-indigo-50 ring-1 ring-violet-100 shadow-soft",
  success: "bg-gradient-to-br from-success-50 to-white ring-1 ring-success-100 shadow-soft",
  flat:    "bg-slate-50 ring-1 ring-slate-200",
};

const PADDING = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-6 sm:p-7",
};

export default function Card({ variant = "default", padding = "md", className = "", children, as: Tag = "div", ...rest }) {
  return (
    <Tag className={`rounded-3xl ${VARIANTS[variant]} ${PADDING[padding]} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
