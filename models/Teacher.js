// In-memory model for this learning project. Data resets when the server restarts.
let teachers = [];
let nextId = 1;

module.exports = {
    getAll() { return teachers; },
    getById(id) { return teachers.find(teacher => teacher.id === Number(id)); },
    create({ name, email, subject }) {
        const teacher = { id: nextId++, name, email, subject };
        teachers.push(teacher);
        return teacher;
    },
    update(id, { name, email, subject }) {
        const teacher = this.getById(id);
        if (!teacher) return undefined;
        Object.assign(teacher, { name, email, subject });
        return teacher;
    },
    delete(id) {
        const index = teachers.findIndex(teacher => teacher.id === Number(id));
        if (index === -1) return false;
        teachers.splice(index, 1);
        return true;
    }
};
