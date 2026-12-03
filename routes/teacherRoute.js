const express = require("express");
const Teacher = require("../models/Teacher");

const router = express.Router();
function validTeacher(body) {
    return ["name", "email", "subject"].every(key => typeof body[key] === "string" && body[key].trim()) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim());
}

router.get("/teachers", (req, res) => {
    const pageSize = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 8, 1), 50);
    const total = Teacher.getAll().length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), pages);
    const start = (page - 1) * pageSize;
    res.json({ teachers: Teacher.getAll().slice(start, start + pageSize), total, page, pageSize, pages });
});
router.get("/teachers/:id", (req, res) => {
    const teacher = Teacher.getById(req.params.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    return res.json(teacher);
});
router.post("/teachers", (req, res) => {
    if (!validTeacher(req.body)) return res.status(400).json({ message: "Name, valid email, and subject are required." });
    if (Teacher.getAll().some(item => item.email.toLowerCase() === req.body.email.trim().toLowerCase())) {
        return res.status(409).json({ message: "A teacher with that email already exists." });
    }
    const teacher = Teacher.create({ name: req.body.name.trim(), email: req.body.email.trim(), subject: req.body.subject.trim() });
    return res.status(201).json({ message: "Teacher added successfully!", teacher });
});
router.put("/teachers/:id", (req, res) => {
    if (!validTeacher(req.body)) return res.status(400).json({ message: "Name, valid email, and subject are required." });
    if (Teacher.getAll().some(item => item.id !== Number(req.params.id) && item.email.toLowerCase() === req.body.email.trim().toLowerCase())) {
        return res.status(409).json({ message: "A teacher with that email already exists." });
    }
    const teacher = Teacher.update(req.params.id, { name: req.body.name.trim(), email: req.body.email.trim(), subject: req.body.subject.trim() });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    return res.json({ message: "Teacher updated successfully!", teacher });
});
router.delete("/teachers/:id", (req, res) => {
    if (!Teacher.delete(req.params.id)) return res.status(404).json({ message: "Teacher not found" });
    return res.json({ message: "Teacher deleted successfully!" });
});

module.exports = router;
