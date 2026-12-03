module.exports = function requireAuth(req, res, next) {
    if (req.session?.user) return next();
    if (req.path.startsWith("/api/")) return res.status(401).json({ message: "Please log in to continue." });
    return res.redirect("/login");
};
