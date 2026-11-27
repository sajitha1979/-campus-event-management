import { useEffect, useMemo, useState } from "react";

const emptyForm = { title: "", date: "", venue: "", description: "" };

export default function App() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadEvents() {
    try {
      setError("");
      const response = await fetch("/api/events");
      if (!response.ok) throw new Error("Could not load events from the server.");
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadEvents(); }, []);

  const upcomingCount = useMemo(() => events.filter(e => e.date >= new Date().toISOString().slice(0, 10)).length, [events]);

  async function addEvent(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.date || !form.venue.trim()) {
      setError("Please enter an event name, date and venue.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to add event.");
      setEvents(current => [data, ...current]);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(id) {
    try {
      const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete this event.");
      setEvents(current => current.filter(e => e.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand-mark">CE</div>
        <div><strong>Campus Events</strong><span>Event management portal</span></div>
        <span className="status"><i /> Live application</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">CAMPUS COMMUNITY</p>
          <h1>Discover what’s<br />happening on campus.</h1>
          <p className="hero-copy">A single place to explore, organise and keep track of campus activities.</p>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="sun" /><div className="orb orb-one" /><div className="orb orb-two" /><div className="hero-letter">EVENTS</div></div>
      </section>

      <section className="stats">
        <div className="stat-card"><span>Total events</span><strong>{events.length}</strong><small>In the event directory</small></div>
        <div className="stat-card"><span>Upcoming events</span><strong>{upcomingCount}</strong><small>Scheduled from today</small></div>
        <div className="stat-card"><span>Platform status</span><strong className="online">Online</strong><small>Connected to backend API</small></div>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="content-grid">
        <div className="events-section">
          <div className="section-heading"><div><p className="eyebrow">WHAT'S ON</p><h2>Campus events</h2></div><button className="refresh" onClick={loadEvents}>↻ Refresh</button></div>
          {loading ? <p className="empty">Loading events…</p> : events.length === 0 ? <p className="empty">No events yet. Add the first campus event.</p> : (
            <div className="event-list">
              {events.map((event, index) => (
                <article className="event-card" key={event.id}>
                  <div className={`event-date tone-${index % 4}`}><strong>{new Date(`${event.date}T00:00:00`).toLocaleDateString("en", { day: "2-digit" })}</strong><span>{new Date(`${event.date}T00:00:00`).toLocaleDateString("en", { month: "short" })}</span></div>
                  <div className="event-info"><h3>{event.title}</h3><p>⌖ {event.venue}</p><p className="description">{event.description || "Join us for this campus event."}</p></div>
                  <button className="delete" onClick={() => deleteEvent(event.id)} aria-label={`Delete ${event.title}`} title="Delete event">×</button>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="form-panel">
          <p className="eyebrow">EVENT ORGANISER</p>
          <h2>Add an event</h2>
          <p className="panel-copy">Share a new activity with the campus community.</p>
          <form onSubmit={addEvent}>
            <label>Event name<input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Tech Fest 2026" maxLength="80" /></label>
            <label>Event date<input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} /></label>
            <label>Venue<input value={form.venue} onChange={e => setForm({...form, venue: e.target.value})} placeholder="e.g. Main Auditorium" maxLength="100" /></label>
            <label>Description<textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="A short description…" rows="3" maxLength="300" /></label>
            <button className="submit" disabled={saving}>{saving ? "Adding…" : "＋ Add event"}</button>
          </form>
          <p className="note">Demo application · Data is stored in backend memory and resets when the backend restarts.</p>
        </aside>
      </section>
      <footer>Campus Events · DevOps internship project · React + Node.js + Docker</footer>
    </main>
  );
}
