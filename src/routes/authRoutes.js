const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Middleware: Trạm kiểm soát xem user đã có "thẻ tên" (session) chưa
const requireAuth = (req, res, next) => {
    if (req.session && req.session.username) {
        return next(); 
    }
    res.redirect('/login'); 
};


// ROUTES ĐĂNG KÝ & ĐĂNG NHẬP 

router.route('/register')
    .get(authController.getRegisterPage)
    .post(authController.register);

router.route('/login')
    .get(authController.getLoginPage)
    .post(authController.login);


// ROUTES HỒ SƠ & ĐĂNG XUẤT

router.get('/profile', requireAuth, authController.getProfile);

router.get('/edit-profile', requireAuth, authController.getEditProfilePage);

router.post('/edit-profile', requireAuth, authController.updateProfile);

router.get('/change-password', requireAuth, authController.getChangePasswordPage);

router.post('/change-password', requireAuth, authController.changePassword);

// Route đăng xuất
router.get('/logout', authController.logout);

module.exports = router;