const express = require("express");
const session = require("express-session");
const path = require("path");
const studentRoute = require("./routes/studentRoute");
const teacherRoute = require("./routes/teacherRoute");
const requireAuth = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

if (isProduction && (!process.env.SESSION_SECRET || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)) {
    throw new Error("Production requires SESSION_SECRET, ADMIN_USERNAME, and ADMIN_PASSWORD environment variables.");
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("trust proxy", 1);
app.use(session({
    name: "srbexpress.sid",
    secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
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
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.use((req, res, next) => {
    if (["/styles.css", "/login.js"].includes(req.path) || req.path.startsWith("/fonts/")) return next();
    return requireAuth(req, res, next);
});
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", requireAuth, studentRoute, teacherRoute);
app.get("/api/session", (req, res) => res.json({ user: req.session.user }));

app.get("/", (_req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});
app.get("/teachers", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "public", "teachers.html")));

app.listen(PORT, () => {
    console.log(`SRBExpress running at http://localhost:${PORT}`);
});
