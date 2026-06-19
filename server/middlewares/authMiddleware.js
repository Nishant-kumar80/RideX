const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
  try {
    // ── Extract token ────────────────────────────────────────
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided. Please login again.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format. Please login again.",
      });
    }

    // ── Verify token ─────────────────────────────────────────
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user id to request for use in controllers
    req.userId = decoded.userId || decoded.id || decoded._id;
    req.user = decoded;

    next();

  } catch (error) {
    // Token expired
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    // Token tampered / invalid
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please login again.",
      });
    }

    // Any other error
    return res.status(401).json({
      success: false,
      message: "Authentication failed. Please login again.",
    });
  }
};

module.exports = authMiddleware;