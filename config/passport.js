const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/userSchema');

module.exports = function(passport) {
    passport.use(
        new LocalStrategy(
            { usernameField: 'email' },
            async (email, password, done) => {
                try {
                    const user = await User.findOne({ email });
                    if (!user) {
                        return done(null, false, { message: 'Користувача не знайдено' });
                    }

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
        done(null, user._id.toString());
    })

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            if (!user) return done(new Error('Користувача не знайдено'));
            done(null, user);
        } catch (err) {
            done(err);
        }
    })
}