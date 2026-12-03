const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({ _id: String, value: { type: Number, default: 0 } }, { versionKey: false });
const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

async function nextId(name) {
    const counter = await Counter.findByIdAndUpdate(name, { $inc: { value: 1 } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return counter.value;
}

const studentSchema = new mongoose.Schema({
    id: { type: Number, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true }
}, { timestamps: true });

const teacherSchema = new mongoose.Schema({
    id: { type: Number, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    subject: { type: String, required: true, trim: true }
}, { timestamps: true });

const StudentRecord = mongoose.models.StudentRecord || mongoose.model("StudentRecord", studentSchema);
const TeacherRecord = mongoose.models.TeacherRecord || mongoose.model("TeacherRecord", teacherSchema);

function plain(document) {
    if (!document) return null;
    return { id: document.id, name: document.name, ...(document.course !== undefined ? { course: document.course } : {}), ...(document.email !== undefined ? { email: document.email } : {}), ...(document.subject !== undefined ? { subject: document.subject } : {}) };
}

const Student = {
    async getAll() { return (await StudentRecord.find().sort({ id: 1 }).lean()).map(plain); },
    async getById(id) { return plain(await StudentRecord.findOne({ id: Number(id) }).lean()); },
    async create({ name, course }) { return plain(await StudentRecord.create({ id: await nextId("student"), name, course })); },
    async update(id, { name, course }) { return plain(await StudentRecord.findOneAndUpdate({ id: Number(id) }, { name, course }, { new: true, runValidators: true }).lean()); },
    async delete(id) { return Boolean(await StudentRecord.findOneAndDelete({ id: Number(id) })); },
    async seedDefaults() {
        if (await StudentRecord.estimatedDocumentCount() !== 0) return;
        await StudentRecord.insertMany([{ id: 1, name: "Mark", course: "BSIT" }, { id: 2, name: "Sherwin", course: "BSIT" }]);
        await Counter.updateOne({ _id: "student" }, { $max: { value: 2 } }, { upsert: true });
    }
};

const Teacher = {
    async count() { return TeacherRecord.countDocuments(); },
    async getPage({ skip, limit }) {
        const [documents, total] = await Promise.all([
            TeacherRecord.find().sort({ id: 1 }).skip(skip).limit(limit).lean(),
            TeacherRecord.countDocuments()
        ]);
        return { teachers: documents.map(plain), total };
    },
    async getById(id) { return plain(await TeacherRecord.findOne({ id: Number(id) }).lean()); },
    async emailExists(email, exceptId) {
        const query = { email: email.toLowerCase() };
        if (exceptId !== undefined) query.id = { $ne: Number(exceptId) };
        return Boolean(await TeacherRecord.exists(query));
    },
    async create({ name, email, subject }) { return plain(await TeacherRecord.create({ id: await nextId("teacher"), name, email, subject })); },
    async update(id, { name, email, subject }) { return plain(await TeacherRecord.findOneAndUpdate({ id: Number(id) }, { name, email, subject }, { new: true, runValidators: true }).lean()); },
    async delete(id) { return Boolean(await TeacherRecord.findOneAndDelete({ id: Number(id) })); }
};

async function connectDatabase(uri) {
    await mongoose.connect(uri, {
        dbName: process.env.MONGODB_DB_NAME || "srbexpress",
        serverSelectionTimeoutMS: 10000
    });
    await Promise.all([StudentRecord.init(), TeacherRecord.init()]);
    await Student.seedDefaults();
}

module.exports = { Student, Teacher, connectDatabase, mongoose };
