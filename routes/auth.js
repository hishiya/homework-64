const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const users = require('../data/users');

const router = express.Router();

router.get('/register', (req, res) => {
    res.render('register', { message: '' });
})

router.post('/register', async (req, res) => {
    const   { name, email, password } = req.body;

    const userExists = users.find(user => user.email === email);
    if (userExists) {
        return res.render('register', { message: 'Користувач з таким email вже існує'})
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        users.push({
            id: Date.now().toString(),
            name,
            email,
            password: hashedPassword
        })

        res.redirect('/auth/login');
    } catch (err) {
        console.error(err);
        res.redirect('/auth/register');
    }
})

router.get('/login', (req, res) => {
    res.render('login', { message: '' });
})

router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            console.error('Помилка автентифікації:', err);
            return next(err);
        }
        if (!user) {
            console.log('Користувача не знайдено або невірний пароль:', info.message);
            return res.render('login', { message: info.message });
        }
        req.logIn(user, (err) => {
            if (err) {
                console.error('Помилка під час входу:', err);
                return next(err);
            }
            console.log('Успішний вхід:', user);
            return res.redirect('/protected');
        });
    })(req, res, next);
});

router.get('/logout', (req, res, next) => {
    if (!req.logout) {
        return res.redirect('/auth/login');
    }

    req.logout(err => {
        if (err) {
            console.error('Помилка при виході з системи:', err);
            return next(err);
        }

        if (!req.session) {
            return res.redirect('/auth/login');
        }

        req.session.destroy(err => {
            if (err) {
                console.error('Помилка при завершенні сесії:', err);
                return res.status(500).send('Помилка при завершенні сесії');
            }
            res.redirect('/auth/login');
        });
    });
});

module.exports = router;