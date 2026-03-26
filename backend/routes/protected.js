const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const UserModel = require('../models/User');

// GET /api/dashboard - protected route
router.get('/dashboard', authenticate, (req, res) => {
  res.json({
    message: `Welcome back, ${req.user.name}!`,
    user: req.user,
    data: {
      stats: { logins: 42, sessions: 7, lastSeen: new Date() },
    },
  });
});

// GET /api/users - protected, returns all users (no passwords)
router.get('/users', authenticate, (req, res) => {
  res.json({ users: UserModel.getAll() });
});

module.exports = router;
