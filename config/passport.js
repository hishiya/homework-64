const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const users = require('../data/users');

module.exports = function(passport) {
    passport.use(
        new LocalStrategy(
            { usernameField: 'email' },
            async (email, password, done) => {
                const user = users.find(user => user.email === email);
                if (!user) {
                    return done(null, false, { message: 'Користувача не знайдено' });
                }

                try {
                    const isMatch = await bcrypt.compare(password, user.password);
                    if (isMatch) {
                        return done(null, user);
                    } else {
                        return done(null, false, { message: 'Невірний пароль'})
                    }
                } catch (err) {
                    return done(err)
                }
            }
        )
    )

    passport.serializeUser((user, done) => {
        done(null, user.id);
    })

    passport.deserializeUser((id, done) => {
        const user = users.find(user => user.id === id);
        if (user) {
            done(null, user);
        } else {
            done(new Error('Користувача не знайдено'));
        }
    })
}