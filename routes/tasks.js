const express = require("express");
const router = express.Router();
const { getDb } = require("../db/database");
const authMiddleware = require("../middleware/auth");

router.use(authMiddleware);

router.get("/", async (req, res) => {
  const db = getDb();
  try {
    const [tasks] = await db.execute(
      "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks." });
  }
});

router.post("/", async (req, res) => {
  const { title, description, status, priority, due_date } = req.body;
  const db = getDb();

  if (!title)
    return res.status(400).json({ error: "Task title is required." });

  try {
    const [result] = await db.execute(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description || "", status || "pending", priority || "medium", due_date || null]
    );
    const [rows] = await db.execute("SELECT * FROM tasks WHERE id = ?", [result.insertId]);
    res.status(201).json({ message: "Task created.", task: rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to create task." });
  }
});

router.get("/:id", async (req, res) => {
  const db = getDb();
  try {
    const [rows] = await db.execute(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: "Task not found." });
    res.json({ task: rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch task." });
  }
});

router.put("/:id", async (req, res) => {
  const { title, description, status, priority, due_date } = req.body;
  const db = getDb();

  try {
    const [existing] = await db.execute(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (existing.length === 0)
      return res.status(404).json({ error: "Task not found." });

    const task = existing[0];
    await db.execute(
      `UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?
       WHERE id = ? AND user_id = ?`,
      [
        title ?? task.title,
        description ?? task.description,
        status ?? task.status,
        priority ?? task.priority,
        due_date ?? task.due_date,
        req.params.id,
        req.user.id,
      ]
    );
    const [updated] = await db.execute("SELECT * FROM tasks WHERE id = ?", [req.params.id]);
    res.json({ message: "Task updated.", task: updated[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to update task." });
  }
});

router.delete("/:id", async (req, res) => {
  const db = getDb();
  try {
    const [existing] = await db.execute(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (existing.length === 0)
      return res.status(404).json({ error: "Task not found." });

    await db.execute("DELETE FROM tasks WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    res.json({ message: "Task deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task." });
  }
});

module.exports = router;