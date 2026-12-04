import { timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";

const loginSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

function cookieOptions(req, clearing = false) {
  const production = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    maxAge: clearing ? 0 : 7 * 24 * 60 * 60 * 1000,
    secure: production,
    sameSite: "strict",
    path: "/",
  };
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0].message });
  }
  if (!process.env.APP_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(503).json({
      message: "Set APP_PASSWORD and JWT_SECRET in the backend environment.",
    });
  }

  const expected = Buffer.from(process.env.APP_PASSWORD);
  const supplied = Buffer.from(parsed.data.password);
  const matches =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!matches) {
    return res.status(401).json({ message: "Incorrect password" });
  }

  const token = jwt.sign({ authenticated: true }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie("token", token, cookieOptions(req));
  return res.json({ authenticated: true });
}

export async function me(req, res) {
  return res.json({ authenticated: true });
}

export async function logout(req, res) {
  res.clearCookie("token", cookieOptions(req, true));
  return res.json({ authenticated: false });
}
