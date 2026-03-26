const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;
const JWT_SECRET = "my_super_secret_jwt_key_2024";
const JWT_REFRESH_SECRET = "my_refresh_secret_key_2024";

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// In-memory user store (replace with DB in production)
const users = [];
const refreshTokens = [];

// --- Middleware ---
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Access token required" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    req.user = user;
    next();
  });
}

// --- Routes ---

// Register
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "All fields are required" });

  if (users.find((u) => u.email === email))
    return res.status(409).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { id: Date.now().toString(), name, email, password: hashedPassword };
  users.push(user);

  res.status(201).json({ message: "User registered successfully" });
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });

  const accessToken = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: "7d" });
  refreshTokens.push(refreshToken);

  res.json({ accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email } });
});

// Refresh Token
app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken || !refreshTokens.includes(refreshToken))
    return res.status(403).json({ message: "Invalid refresh token" });

  jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid refresh token" });
    const user = users.find((u) => u.id === decoded.id);
    const accessToken = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "15m" });
    res.json({ accessToken });
  });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  const { refreshToken } = req.body;
  const idx = refreshTokens.indexOf(refreshToken);
  if (idx > -1) refreshTokens.splice(idx, 1);
  res.json({ message: "Logged out successfully" });
});

// Protected route
app.get("/api/dashboard", authenticateToken, (req, res) => {
  res.json({
    message: `Welcome back, ${req.user.name}!`,
    user: req.user,
    stats: {
      loginTime: new Date().toLocaleTimeString(),
      tokenExpiry: "15 minutes",
      userId: req.user.id,
    },
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
