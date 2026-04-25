const authService = require('../services/authServices');

const { registerSchema, loginSchema } = require('../helper/validationHelper');

// Hiện giao diện trang đăng ký
const getRegisterPage = (req, res) => {
    res.render('register'); 
};

// Xử lý khi người dùng bấm nút "Đăng ký"
const register = async (req, res) => {
    try {
        const { error, value } = registerSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/register'
            });
        }

        const { username, email, password } = value;
        await authService.registerUser(username, email, password);
        
        res.redirect('/login'); 
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/register'
        });
    }
};

// Hiện trang đăng nhập
const getLoginPage = (req, res) => {
    res.render('login');
};

// Xử lý khi bấm nút "Đăng nhập"
const login = async (req, res) => {
    try {
        const { error, value } = loginSchema.validate(req.body);

        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/login' 
            });
        }

        const { username, password } = value;
        const token = await authService.loginUser(username, password);
        
        res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
        req.session.username = username;
        
        res.redirect('/home'); 
   } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/login' 
        });
    }
};

// Hàm mở trang Hồ sơ cá nhân
const getProfilePage = (req, res) => {
    res.render('profile', { 
        userId: req.session.userId || 'Chưa cập nhật',
        username: req.session.username || 'Khách'
    });
};

// Hàm xử lý Đăng xuất
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Lỗi khi hủy session:', err);
            return res.status(500).send('Lỗi khi đăng xuất');
        }
        res.clearCookie('connect.sid'); 
        res.clearCookie('token');      
        res.redirect('/'); 
    });
};

module.exports = {
    getRegisterPage,
    register,
    getLoginPage,
    login,
    getProfilePage,
    logout
};