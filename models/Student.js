// In-memory model for this learning project. Data resets when the server restarts.
let students = [
    { id: 1, name: "Mark", course: "BSIT" },
    { id: 2, name: "Sherwin", course: "BSIT" }
];
let nextId = 3;

const Student = {
    getAll() {
        return students;
    },
    getById(id) {
        return students.find(student => student.id === Number(id));
    },
    create({ name, course }) {
        const student = { id: nextId++, name, course };
        students.push(student);
        return student;
    },
    update(id, { name, course }) {
        const student = this.getById(id);
        if (!student) return undefined;
        student.name = name;
        student.course = course;
        return student;
    },
    delete(id) {
        const index = students.findIndex(student => student.id === Number(id));
        if (index === -1) return false;
        students.splice(index, 1);
        return true;
    }
};

module.exports = Student;
