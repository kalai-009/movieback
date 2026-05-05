import express from 'express';
import bcrypt  from 'bcryptjs';
import User    from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, phonenumber,email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ success: false, message: 'Email already registered' });

    // Hash password before saving``````
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: { name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, username, password } = req.body;

  try {
    if (!password || (!email && !username))
      return res.status(400).json({ message: 'Email/username and password are required.' });

    const user = await User.findOne(email ? { email } : { username });

    if (!user)
      return res.status(404).json({ message: 'User not found.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: 'Incorrect password.' });

    return res.status(200).json({
      user: {
        name:     user.name,
        email:    user.email,
        username: user.username,
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ message: 'Server error.' });
  }
});

export default router;