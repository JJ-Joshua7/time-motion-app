import React, { useState, useMemo } from "react";

const TEAM = ["Murnie", "Ann", "Usamah", "Indra", "Benecia", "DJ", "Wei Lin"];
const CATEGORIES = ["Admin", "Clinical", "Travel", "Waiting", "Other"];

const SHEET_WEBHOOK = "https://script.google.com/macros/s/AKfycbyaP_Ri2X4oH-0GAaE3S0Tph5-J8jla9csARlfihAPUr2ptp9StDklSpzIc7wfub1EQ/exec";

export default function App() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    name: "",
    task: "",
    category: "",
    date: "",
    start: "",
    end: ""
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const calculateHours = (start, end) => {
    if (!start || !end) return 0;
    const s = new Date(`1970-01-01T${start}:00`);
    const e = new Date(`1970-01-01T${end}:00`);
    return ((e - s) / 3600000).toFixed(2);
  };

  const addEntry = async () => {
    if (
      !form.name ||
      !form.task ||
      !form.category ||
      !form.date ||
      !form.start ||
      !form.end
    ) {
      return;
    }

    const newEntry = {
      ...form,
      hours: calculateHours(form.start, form.end)
    };

    // update UI
    setEntries((prev) => [...prev, newEntry]);

    // send to Google Sheets
    try {
      await fetch(SHEET_WEBHOOK, {
        method: "POST",
        body: JSON.stringify([newEntry])
      });
    } catch (err) {
      console.error("Sync error:", err);
    }

    // reset form
    setForm({
      name: "",
      task: "",
      category: "",
      date: "",
      start: "",
      end: ""
    });
  };

  const summary = useMemo(() => {
    const totals = {};
    entries.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + parseFloat(e.hours);
    });
    return totals;
  }, [entries]);

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 16, fontFamily: "Arial" }}>
      <h2>Time Motion Tracker</h2>

      {/* NAME */}
      <select name="name" value={form.name} onChange={handleChange}>
        <option value="">Select Name</option>
        {TEAM.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>

      <br /><br />

      {/* TASK */}
      <input
        name="task"
        placeholder="Task"
        value={form.task}
        onChange={handleChange}
      />

      <br /><br />

      {/* CATEGORY */}
      <select name="category" value={form.category} onChange={handleChange}>
        <option value="">Category</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <br /><br />

      {/* DATE */}
      <input type="date" name="date" value={form.date} onChange={handleChange} />

      <br /><br />

      {/* TIME */}
      <input type="time" name="start" value={form.start} onChange={handleChange} />
      <input type="time" name="end" value={form.end} onChange={handleChange} />

      <br /><br />

      <button onClick={addEntry}>Add Entry + Sync</button>

      <hr />

      <h3>Entries</h3>
      {entries.map((e, i) => (
        <div key={i}>
          {e.name} | {e.task} | {e.category} | {e.hours} hrs
        </div>
      ))}

      <hr />

      <h3>Summary</h3>
      {Object.entries(summary).map(([k, v]) => (
        <div key={k}>
          {k}: {v.toFixed(2)} hrs
        </div>
      ))}
    </div>
  );
}