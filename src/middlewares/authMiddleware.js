const requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/welcome');
};

module.exports = {
    requireAuth
};