const express = require("express");
const Student = require("../models/Student");

const router = express.Router();

function validStudent(body) {
    return typeof body.name === "string" && body.name.trim() &&
        typeof body.course === "string" && body.course.trim();
}

// CREATE: POST /api/addStudents (also available as POST /api/students)
router.post(["/addStudents", "/students"], (req, res) => {
    if (!validStudent(req.body)) {
        return res.status(400).json({ message: "Name and course are required" });
    }
    const student = Student.create({
        name: req.body.name.trim(),
        course: req.body.course.trim()
    });
    return res.status(201).json({ message: "Student added successfully!", student });
});

// READ all: GET /api/students
router.get("/students", (_req, res) => res.json(Student.getAll()));

// READ one: GET /api/students/:id
router.get("/students/:id", (req, res) => {
    const student = Student.getById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    return res.json(student);
});

// UPDATE: PUT /api/students/:id
router.put("/students/:id", (req, res) => {
    if (!validStudent(req.body)) {
        return res.status(400).json({ message: "Name and course are required" });
    }
    const student = Student.update(req.params.id, {
        name: req.body.name.trim(),
        course: req.body.course.trim()
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    return res.json({ message: "Student updated successfully!", student });
});

// DELETE: DELETE /api/students/:id
router.delete("/students/:id", (req, res) => {
    if (!Student.delete(req.params.id)) {
        return res.status(404).json({ message: "Student not found" });
    }
    return res.json({ message: "Student deleted successfully!" });
});

module.exports = router;
