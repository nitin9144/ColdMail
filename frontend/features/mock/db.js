const DB_PREFIX = "automate_ai";

export function readDb(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(`${DB_PREFIX}:${key}`);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function writeDb(key, value) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(`${DB_PREFIX}:${key}`, JSON.stringify(value));
  }
}

export function removeDb(key) {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(`${DB_PREFIX}:${key}`);
  }
}

export function fakeDelay(min = 400, max = 900) {
  const ms = min + Math.floor(Math.random() * (max - min + 1));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getMockUser() {
  return readDb("user", {
    _id: "demo-user",
    name: "Demo User",
    email: "demo@automate.ai",
    avatar: "https://api.dicebear.com/9.x/initials/svg?seed=Demo%20User",
    credits: 3000,
  });
}

export function saveMockUser(user) {
  writeDb("user", user);
  return user;
}
