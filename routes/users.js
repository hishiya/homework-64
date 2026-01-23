const express = require('express');
const { ensureAuthenticated } = require('../middlewares/authMiddleware');
const { renderUsersPage } = require('../controllers/usersController');

const router = express.Router();

router.get('/', ensureAuthenticated, renderUsersPage);

module.exports = router;