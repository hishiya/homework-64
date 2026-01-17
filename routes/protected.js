const express = require('express');
const { ensureAuthenticated } = require('../middlewares/authMiddleware'); 
const router = express.Router();

router.get('/', ensureAuthenticated, (req, res) => {
    res.render('protected', { user: req.user });
});

module.exports = router;