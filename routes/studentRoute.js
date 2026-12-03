const express = require("express");
const Student = require("../models/Student");

const router = express.Router();

function validStudent(body) {
    return typeof body.name === "string" && body.name.trim() &&
        typeof body.course === "string" && body.course.trim();
}

// CREATE: POST /api/addStudents (also available as POST /api/students)
router.post(["/addStudents", "/students"], async (req, res, next) => {
    if (!validStudent(req.body)) {
        return res.status(400).json({ message: "Name and course are required" });
    }
    try {
    const student = await Student.create({
        name: req.body.name.trim(),
        course: req.body.course.trim()
    });
    return res.status(201).json({ message: "Student added successfully!", student });
    } catch (error) { return next(error); }
});

// READ all: GET /api/students
router.get("/students", async (_req, res, next) => {
    try { return res.json(await Student.getAll()); } catch (error) { return next(error); }
});

// READ one: GET /api/students/:id
router.get("/students/:id", async (req, res, next) => {
    try {
    const student = await Student.getById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    return res.json(student);
    } catch (error) { return next(error); }
});

// UPDATE: PUT /api/students/:id
router.put("/students/:id", async (req, res, next) => {
    if (!validStudent(req.body)) {
        return res.status(400).json({ message: "Name and course are required" });
    }
    try {
    const student = await Student.update(req.params.id, {
        name: req.body.name.trim(),
        course: req.body.course.trim()
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    return res.json({ message: "Student updated successfully!", student });
    } catch (error) { return next(error); }
});

// DELETE: DELETE /api/students/:id
router.delete("/students/:id", async (req, res, next) => {
    try {
    if (!await Student.delete(req.params.id)) {
        return res.status(404).json({ message: "Student not found" });
    }
    return res.json({ message: "Student deleted successfully!" });
    } catch (error) { return next(error); }
});

module.exports = router;
