// config/auth.js - Mfumo wa kuingia kwa admin
const session = require('express-session');

// Admin credentials (BADILISHA na password ngumu!)
const ADMIN_USERNAME = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASS || 'welding2026';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@weldingsolutions.com';

// Middleware ya kuangalia kama user ameingia
const requireAuth = (req, res, next) => {
    if (req.session && req.session.isAuthenticated) {
        return next();
    } else {
        res.redirect('/login');
    }
};

// Setup session
const setupSession = (app) => {
    app.use(session({
        secret: 'welding-secret-key-2026', // Badilisha hii!
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 24 * 60 * 60 * 1000, // Siku 1
            httpOnly: true,
            secure: false // true kama unatumia HTTPS
        }
    }));
};

module.exports = {
    ADMIN_USERNAME,
    ADMIN_PASSWORD,
    requireAuth,
    setupSession
};