// Restrict a route to specific roles, e.g. roleGuard("admin")
const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(new Error("Not authorized for this action"));
    }
    next();
  };
};

module.exports = roleGuard;
