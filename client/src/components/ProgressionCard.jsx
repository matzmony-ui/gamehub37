import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

export default function ProgressionCard({ userId, groupId, compact = false }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!userId) return;
    let stale = false;
    api.progression(userId, groupId).then((d) => { if (!stale) setData(d); }).catch(() => {});
    return () => { stale = true; };
  }, [userId, groupId]);

  if (!data) return <div className="h-28 rounded-2xl bg-white/5 animate-pulse" />;

  const { level, achievements } = data;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-xl font-black text-white shadow-lg">
            {level.level}
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-white/40">Level</div>
            <div className="text-lg font-bold text-white">{level.name}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wider text-white/40">XP</div>
          <div className="text-xl font-black tabular-nums text-white">{level.xp}</div>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-baseline justify-between text-xs text-white/50">
          <span className="font-medium">{level.nextName ? `→ ${level.nextName}` : "Max level"}</span>
          {level.nextName && (
            <span className="tabular-nums">
              <b className="text-white">{level.xpIntoLevel}</b>
              <span className="text-white/40"> / {level.xpIntoLevel + level.xpToNext || 1}</span>
            </span>
          )}
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 transition-[width] duration-700 ease-out"
            style={{ width: `${Math.max(0, Math.min(100, (level.xpIntoLevel / (level.xpIntoLevel + level.xpToNext || 1)) * 100))}%` }}
          />
        </div>
      </div>

      {!compact && (
        <>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-white/40">
            Achievements ({achievements.earned.length} / {achievements.earned.length + achievements.locked.length})
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {achievements.earned.map((a) => (
              <span key={a.id} className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-2 py-1 text-xs font-bold">
                <span>{a.icon}</span> {a.label}
              </span>
            ))}
            {achievements.locked.slice(0, 3).map((a) => (
              <span key={a.id} className="inline-flex items-center gap-1 rounded-md bg-white/5 text-white/30 ring-1 ring-white/10 px-2 py-1 text-xs">
                <span className="grayscale">{a.icon}</span> {a.label}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
