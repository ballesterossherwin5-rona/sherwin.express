const express = require("express");
const Teacher = require("../models/Teacher");

const router = express.Router();
function validTeacher(body) {
    return ["name", "email", "subject"].every(key => typeof body[key] === "string" && body[key].trim()) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim());
}

router.get("/teachers", async (req, res, next) => {
    try {
        const pageSize = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 8, 1), 50);
        const total = await Teacher.count();
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), pages);
        const { teachers } = await Teacher.getPage({ skip: (page - 1) * pageSize, limit: pageSize });
        return res.json({ teachers, total, page, pageSize, pages });
    } catch (error) { return next(error); }
});
router.get("/teachers/:id", async (req, res, next) => {
    try {
        const teacher = await Teacher.getById(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found" });
        return res.json(teacher);
    } catch (error) { return next(error); }
});
router.post("/teachers", async (req, res, next) => {
    if (!validTeacher(req.body)) return res.status(400).json({ message: "Name, valid email, and subject are required." });
    try {
        const teacherData = { name: req.body.name.trim(), email: req.body.email.trim().toLowerCase(), subject: req.body.subject.trim() };
        if (await Teacher.emailExists(teacherData.email)) return res.status(409).json({ message: "A teacher with that email already exists." });
        const teacher = await Teacher.create(teacherData);
        return res.status(201).json({ message: "Teacher added successfully!", teacher });
    } catch (error) { if (error.code === 11000) return res.status(409).json({ message: "A teacher with that email already exists." }); return next(error); }
});
router.put("/teachers/:id", async (req, res, next) => {
    if (!validTeacher(req.body)) return res.status(400).json({ message: "Name, valid email, and subject are required." });
    try {
        const teacherData = { name: req.body.name.trim(), email: req.body.email.trim().toLowerCase(), subject: req.body.subject.trim() };
        if (await Teacher.emailExists(teacherData.email, req.params.id)) return res.status(409).json({ message: "A teacher with that email already exists." });
        const teacher = await Teacher.update(req.params.id, teacherData);
        if (!teacher) return res.status(404).json({ message: "Teacher not found" });
        return res.json({ message: "Teacher updated successfully!", teacher });
    } catch (error) { if (error.code === 11000) return res.status(409).json({ message: "A teacher with that email already exists." }); return next(error); }
});
router.delete("/teachers/:id", async (req, res, next) => {
    try {
        if (!await Teacher.delete(req.params.id)) return res.status(404).json({ message: "Teacher not found" });
        return res.json({ message: "Teacher deleted successfully!" });
    } catch (error) { return next(error); }
});

module.exports = router;
