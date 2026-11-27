const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

let nextId = 4;
let events = [
  { id: 1, title: "Innovation and Technology Day", date: "2026-12-10", venue: "Main Auditorium", description: "Student projects, demonstrations and technology talks." },
  { id: 2, title: "Campus Cultural Festival", date: "2026-12-18", venue: "Open Air Stage", description: "A celebration of music, dance and campus talent." },
  { id: 3, title: "Career Guidance Workshop", date: "2027-01-08", venue: "Seminar Hall", description: "Practical guidance on internships and career opportunities." }
];

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "campus-event-management-backend" });
});

app.get("/api/events", (req, res) => {
  res.json(events);
});

app.post("/api/events", (req, res) => {
  const { title, date, venue, description = "" } = req.body || {};
  if (!title || !date || !venue) {
    return res.status(400).json({ message: "Title, date and venue are required." });
  }
  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: "Please provide a valid event date." });
  }
  const event = {
    id: nextId++,
    title: String(title).trim().slice(0, 80),
    date,
    venue: String(venue).trim().slice(0, 100),
    description: String(description).trim().slice(0, 300)
  };
  if (!event.title || !event.venue) return res.status(400).json({ message: "Title and venue cannot be empty." });
  events.unshift(event);
  res.status(201).json(event);
});

app.delete("/api/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const before = events.length;
  events = events.filter(event => event.id !== id);
  if (events.length === before) return res.status(404).json({ message: "Event not found." });
  res.json({ message: "Event deleted successfully." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Campus Events API listening on port ${PORT}`);
});
