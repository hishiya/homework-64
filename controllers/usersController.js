const User = require('../models/userSchema');

async function renderUsersPage(req, res) {
    try {
        const users = await User.find({}, { password: 0})
        .sort({ createdAt: -1 })
        .lean();
        return res.render('users', { users, user: req.user || null });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).send('An error occurred while fetching users');
    }
}

module.exports = { renderUsersPage };