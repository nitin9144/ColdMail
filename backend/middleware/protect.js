import jwt from "jsonwebtoken";

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (payload.authenticated !== true) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    next();
  } catch (error) {
    next(error);
  }
}
