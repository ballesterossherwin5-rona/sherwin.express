require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const path = require("path");
const { connectDatabase, mongoose } = require("./models/database");
const studentRoute = require("./routes/studentRoute");
const teacherRoute = require("./routes/teacherRoute");
const requireAuth = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) throw new Error("MONGODB_URI is required. Set it to your MongoDB Atlas connection string.");
if (isProduction && (!process.env.SESSION_SECRET || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)) {
    throw new Error("Production requires SESSION_SECRET, ADMIN_USERNAME, and ADMIN_PASSWORD environment variables.");
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("trust proxy", 1);
app.use(session({
    name: "srbexpress.sid",
    secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
    store: MongoStore.create({
        clientPromise: mongoose.connection.asPromise().then(connection => connection.getClient()),
        dbName: process.env.MONGODB_DB_NAME || undefined,
        collectionName: "sessions",
        ttl: 8 * 60 * 60
    }),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: isProduction, maxAge: 8 * 60 * 60 * 1000 }
}));
app.post("/api/login", (req, res) => {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "admin123";
    if (req.body.username !== username || req.body.password !== password) {
        return res.status(401).json({ message: "Mali ang username o password." });
    }
    req.session.user = { name: "School Admin", username };
    return res.json({ user: req.session.user });
});
app.post("/api/logout", (req, res) => req.session.destroy(() => {
    res.clearCookie("srbexpress.sid", { httpOnly: true, sameSite: "lax" });
    res.json({ message: "Logged out." });
}));
app.get("/login", (_req, res) => res.sendFile(path.join(__dirname, "public", "login.html")));
app.get("/health", (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    return res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "unavailable", database: connected ? "connected" : "disconnected" });
});
app.use((req, res, next) => {
    if (["/styles.css", "/login.js"].includes(req.path) || req.path.startsWith("/fonts/")) return next();
    return requireAuth(req, res, next);
});
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", requireAuth, studentRoute, teacherRoute);
app.get("/api/session", (req, res) => res.json({ user: req.session.user }));

app.use((error, _req, res, _next) => {
    console.error("Request failed:", error.message);
    return res.status(500).json({ message: "The server could not complete the request." });
});

app.get("/", (_req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});
app.get("/teachers", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "public", "teachers.html")));

connectDatabase(mongoUri)
    .then(() => app.listen(PORT, () => console.log(`SRBExpress running at http://localhost:${PORT}`)))
    .catch(error => {
        console.error("Could not connect to MongoDB:", error.message);
        process.exit(1);
    });
