const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.use(auth);

router.get('/', (req, res) => res.json({ user: req.user }));

router.put('/', async (req, res, next) => {
  try {
    const name = String(req.body.name ?? req.user.name).trim();
    const email = String(req.body.email ?? req.user.email).trim().toLowerCase();

    if (!name) return res.status(400).json({ message: 'Name is required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });

    if (email !== req.user.email && (await User.findOne({ email }))) {
      return res.status(409).json({ message: 'That email is already used by another account.' });
    }
    req.user.name = name;
    req.user.email = email;
    await req.user.save();
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
});

router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required.' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    }
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.matchPassword(String(currentPassword)))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    user.password = String(newPassword);
    await user.save();
    res.json({ message: 'Password updated.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
