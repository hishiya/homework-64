const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const User = require('../models/userSchema');

const router = express.Router();

router.get('/register', (req, res) => {
    res.render('register', { message: '' });
})

router.post('/register', async (req, res) => {
    const   { name, email, password } = req.body;

   try {
    const userExists = await User.findOne({ email });
    if (userExists) {
        console.log('Користувач з таким email вже існує:', email);
        return res.render('register', { message: 'Користувач з таким email вже існує' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
        name,
        email,
        password: hashedPassword
    });

    console.log('Успішна реєстрація користувача:', email);
    res.redirect('/auth/login');
   } catch (error) {
    console.error('Помилка під час реєстрації користувача:', error);
    res.render('register', { message: 'Сталася помилка під час реєстрації. Спробуйте ще раз.' });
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