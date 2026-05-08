import { useEffect, useRef, useState } from "react";
import { sfx } from "../lib/sound.js";

const SIZE = 320;

export default function PrecisionDrawPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { name, target, closed } = publicPuzzle;
  const canvasRef = useRef(null);
  const [points, setPoints] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [busy, setBusy] = useState(false);

  const scaled = target.map((p) => ({ x: (p.x / 400) * SIZE, y: (p.y / 400) * SIZE }));

  useEffect(() => { draw(); }, [points]);

  function draw() {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Target guide (dashed grey)
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    scaled.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    if (closed) ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // User drawing
    if (points.length > 0) {
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
    }
  }

  function getPoint(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches?.[0];
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * SIZE,
      y: ((clientY - rect.top) / rect.height) * SIZE,
    };
  }

  function start(e) { if (busy) return; e.preventDefault(); setDrawing(true); setPoints([getPoint(e)]); }
  function move(e) { if (!drawing) return; e.preventDefault(); setPoints((p) => [...p, getPoint(e)]); }
  function end() { setDrawing(false); }
  function clear() { setPoints([]); }

  async function submit() {
    if (points.length < 2 || busy) return;
    setBusy(true);
    try {
      const scaledOut = points.map((p) => ({ x: (p.x / SIZE) * 400, y: (p.y / SIZE) * 400 }));
      await onSubmit(scaledOut, {}, Date.now() - startedAt);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-slate-500">
        Trace the <b>{name}</b> outline — follow the dashed guide as closely as you can.
      </p>
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
          className="touch-none rounded-2xl bg-white ring-1 ring-slate-200"
          style={{ cursor: "crosshair", maxWidth: "100%" }}
        />
      </div>
      <div className="flex justify-center gap-2">
        <button className="btn-ghost" onClick={clear} disabled={busy || points.length === 0}>
          Clear
        </button>
        <button className="btn-primary" onClick={submit} disabled={busy || points.length < 2}>
          Submit
        </button>
      </div>
    </div>
  );
}
