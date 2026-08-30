import React, { useState, useEffect } from "react";

const COLS = [["todo", "To Do"], ["doing", "In Progress"], ["done", "Done"]];
const seed = [
  { id: 1, text: "Wireframe the homepage", who: "AO", prio: "high", col: "done" },
  { id: 2, text: "Set up design tokens", who: "MR", prio: "normal", col: "done" },
  { id: 3, text: "Build the hero section", who: "LK", prio: "high", col: "doing" },
  { id: 4, text: "Product grid component", who: "AO", prio: "normal", col: "doing" },
  { id: 5, text: "Write pricing copy", who: "SV", prio: "urgent", col: "todo" },
  { id: 6, text: "Accessibility pass", who: "MR", prio: "normal", col: "todo" },
];
const color = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 60% 55%)`; };
const prioClass = { urgent: "danger", high: "warn", normal: "brand" };

export default function App() {
  const [tasks, setTasks] = useState(() => { try { return JSON.parse(localStorage.getItem("board_tasks")) || seed; } catch { return seed; } });
  const [drag, setDrag] = useState(null);
  const [text, setText] = useState(""), [who, setWho] = useState(""), [prio, setPrio] = useState("normal"), [col, setCol] = useState("todo");
  useEffect(() => { try { localStorage.setItem("board_tasks", JSON.stringify(tasks)); } catch {} }, [tasks]);

  const move = (id, toCol) => setTasks((ts) => ts.map((t) => t.id === id ? { ...t, col: toCol } : t));
  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setTasks((ts) => [...ts, { id: Date.now(), text: text.trim(), who: (who.trim().toUpperCase() || "NA").slice(0, 2), prio, col }]);
    setText(""); setWho("");
  };
  const done = tasks.filter((t) => t.col === "done").length;

  return (
    <div className="wrap" style={{ padding: "26px 20px" }}>
      <div className="flex between items wrapf gap" style={{ marginBottom: 18 }}>
        <div><h1 style={{ fontSize: "1.8rem" }}>📋 Board</h1><p className="muted">Website Redesign · drag cards between columns.</p></div>
      </div>

      <div className="grid g4" style={{ marginBottom: 20 }}>
        <div className="stat"><div className="k">Total</div><div className="v">{tasks.length}</div></div>
        <div className="stat"><div className="k">In progress</div><div className="v">{tasks.filter((t) => t.col === "doing").length}</div></div>
        <div className="stat"><div className="k">Done</div><div className="v">{done}</div></div>
        <div className="stat"><div className="k">Completion</div><div className="v">{Math.round((done / (tasks.length || 1)) * 100)}%</div></div>
      </div>

      <form className="card pad flex gap wrapf items" style={{ marginBottom: 18 }} onSubmit={add}>
        <input className="input" style={{ flex: 2, minWidth: 180 }} placeholder="New task…" value={text} onChange={(e) => setText(e.target.value)} />
        <input className="input" style={{ width: 80 }} maxLength="2" placeholder="AO" value={who} onChange={(e) => setWho(e.target.value)} />
        <select className="input" style={{ width: 120 }} value={prio} onChange={(e) => setPrio(e.target.value)}><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
        <select className="input" style={{ width: 140 }} value={col} onChange={(e) => setCol(e.target.value)}>{COLS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
        <button className="btn primary">Add task</button>
      </form>

      <div className="grid g3" style={{ alignItems: "start" }}>
        {COLS.map(([id, name]) => {
          const items = tasks.filter((t) => t.col === id);
          return (
            <div key={id} className="card pad" style={{ background: "var(--surface-2)", minHeight: 160 }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (drag != null) move(drag, id); setDrag(null); }}>
              <div className="flex between items" style={{ marginBottom: 12 }}><b style={{ fontSize: ".92rem" }}>{name}</b><span className="badge">{items.length}</span></div>
              {items.map((t) => (
                <div key={t.id} className="card pad" draggable style={{ marginBottom: 10, cursor: "grab", opacity: drag === t.id ? 0.4 : 1 }}
                  onDragStart={() => setDrag(t.id)} onDragEnd={() => setDrag(null)}>
                  <div style={{ fontWeight: 600, fontSize: ".92rem", marginBottom: 8 }}>{t.text}</div>
                  <div className="flex between items">
                    <span className={"badge " + prioClass[t.prio]}>{t.prio}</span>
                    <span style={{ width: 26, height: 26, borderRadius: "50%", background: color(t.who), color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".72rem", fontWeight: 700 }}>{t.who}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
