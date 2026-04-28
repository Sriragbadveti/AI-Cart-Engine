const jwt = require("jsonwebtoken");

function createAuthMiddleWare(roles = ["user"]) {
  return async function authMiddleWare(req, res, next) {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ success: false, message: "Token is missing" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!roles.includes(decoded.role)) {
        return res
          .status(403)
          .json({ success: false, message: "You are not authorized for this action" });
      }
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
  };
}

module.exports = { createAuthMiddleWare };
