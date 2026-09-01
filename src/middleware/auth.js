exports.requireAuth = (req, res, next) => {
  if (!req.session.user) return res.redirect("/login");
  next();
};

exports.requireRole = (...roles) => (req, res, next) => {
  if (!req.session.user || !roles.includes(req.session.user.role)) {
    return res.status(403).render("error", { code: 403, message: "Access denied" });
  }
  next();
};