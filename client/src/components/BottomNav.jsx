import { Link, useLocation, matchPath } from "react-router-dom";
import { useSession } from "../lib/session.js";

export default function BottomNav() {
  const location = useLocation();
  const user = useSession();
  if (!user) return null;

  const path = location.pathname;
  const groupMatch =
    matchPath("/group/:groupId/*", path) || matchPath("/group/:groupId", path);
  const groupId = groupMatch?.params?.groupId;

  const showRanks = !!groupId;

  const tabs = [
    {
      id: "home",
      label: "HOME",
      icon: HomeIcon,
      to: "/",
      active: path === "/",
    },
    {
      id: "social",
      label: "SOCIAL",
      icon: PeopleIcon,
      to: showRanks ? `/group/${groupId}/alliances` : "/",
      active: !!matchPath("/group/:groupId/alliances", path),
      disabled: !showRanks,
    },
    {
      id: "ranks",
      label: "RANKS",
      icon: ChartIcon,
      to: showRanks ? `/group/${groupId}/leaderboard` : "/",
      active: !!matchPath("/group/:groupId/leaderboard", path),
      disabled: !showRanks,
    },
    {
      id: "gear",
      label: "SETTINGS",
      icon: GearIcon,
      to: "/settings",
      active: path === "/settings",
    },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto bg-[#0a0515]/95 backdrop-blur-md border-t border-white/10">
        <ul className="grid grid-cols-4 px-2 py-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const inner = (
              <div
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 transition-all duration-150 ${
                  t.active
                    ? "bg-gradient-to-b from-violet-600 to-fuchsia-600 shadow-[0_8px_20px_-6px_rgba(192,38,211,0.6)]"
                    : ""
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    t.active ? "text-white" : t.disabled ? "text-white/25" : "text-white/55"
                  }`}
                />
                <span
                  className={`text-[10px] font-bold tracking-widest ${
                    t.active ? "text-white" : t.disabled ? "text-white/25" : "text-white/55"
                  }`}
                >
                  {t.label}
                </span>
              </div>
            );

            return (
              <li key={t.id} className="flex">
                {t.disabled ? (
                  <div className="w-full cursor-not-allowed">{inner}</div>
                ) : (
                  <Link to={t.to} className="w-full">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

function HomeIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3 12 L12 3 L21 12" />
      <path d="M5 10 V21 H10 V14 H14 V21 H19 V10" />
    </svg>
  );
}

function PeopleIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="9" cy="7" r="4" />
      <path d="M3 21v-2a6 6 0 0 1 6-6h0a6 6 0 0 1 6 6v2" />
      <circle cx="17" cy="6" r="3" />
      <path d="M22 21v-1a4 4 0 0 0-3-3.9" />
    </svg>
  );
}

function ChartIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 21V11" />
      <path d="M12 21V3" />
      <path d="M19 21V14" />
    </svg>
  );
}

function GearIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M9 3 H15 V6 A2 2 0 0 0 19 6 H21 V12 H18 A2 2 0 0 0 18 16 V21 H15 A2 2 0 0 0 11 21 H3 V15 A2 2 0 0 0 3 11 V3 H9 Z" />
    </svg>
  );
}
