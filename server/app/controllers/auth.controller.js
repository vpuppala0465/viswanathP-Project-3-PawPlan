const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model.js');

function publicUser(user) {
    return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

function sendToken(res, user, status) {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(status).json({ token, user: publicUser(user) });
}

exports.register = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }
        const existing = await User.findOne({ email: String(email || '').toLowerCase() });
        if (existing) {
            return res.status(409).json({ message: 'An account with that email already exists' });
        }
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, phone, password: hash });
        sendToken(res, user, 201);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
        if (!user || !(await bcrypt.compare(password || '', user.password))) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }
        sendToken(res, user, 200);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.me = (req, res) => {
    res.json({ user: publicUser(req.user) });
};

exports.updateMe = async (req, res) => {
    try {
        const { name, phone } = req.body;
        const user = await User.findByIdAndUpdate(req.user._id, { name, phone }, { returnDocument: 'after', runValidators: true });
        res.json({ user: publicUser(user) });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};
