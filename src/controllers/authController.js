const authService = require('../services/authServices');
const flashcardService = require('../services/flashcardServices');
const { registerSchema, loginSchema, editProfileSchema, changePasswordSchema } = require('../helper/validationHelper');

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

const getProfile = async (req, res) => {
    try {
        // 1. Kiểm tra xem người dùng đã đăng nhập chưa
        const username = req.session.username;
        
        if (!username) {
            // Nếu chưa có session, đẩy về trang đăng nhập
            return res.redirect('/login');
        }

        // 2. Lấy thêm thông tin để hiển thị cho đẹp (Ví dụ: tổng số thẻ đã tạo)
        const totalCards = await flashcardService.countTotalFlashcards(username);

        // 3. Render ra trang profile và truyền dữ liệu sang
        res.render('profile', { 
            username: username,
            totalFlashcards: totalCards
        });

    } catch (error) {
        console.log("Lỗi khi tải hồ sơ:", error);
        res.render('error', { message: 'Không thể tải hồ sơ', backUrl: '/home' });
    }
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

// Hiển thị trang chỉnh sửa hồ sơ
const getEditProfilePage = async (req, res) => {
    try {
        const username = req.session.username;
        if (!username) {
            return res.redirect('/login');
        }

        const user = await authService.getUserByUsername(username);
        
        res.render('edit-profile', { 
            username: user.username,
            email: user.email
        });
    } catch (error) {
        console.log("Lỗi khi tải trang chỉnh sửa:", error);
        res.render('error', { 
            message: 'Không thể tải trang chỉnh sửa', 
            backUrl: '/profile' 
        });
    }
};

// Xử lý cập nhật thông tin hồ sơ
const updateProfile = async (req, res) => {
    try {
        const { error, value } = editProfileSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/edit-profile'
            });
        }

        const currentUsername = req.session.username;
        const { newUsername, newEmail } = value;

        const updatedUser = await authService.updateUserProfile(
            currentUsername, 
            newUsername || currentUsername, 
            newEmail || ''
        );

        // Cập nhật session nếu username đã thay đổi
        if (newUsername && newUsername !== currentUsername) {
            req.session.username = updatedUser.username;
        }

        res.render('success', {
            message: 'Cập nhật hồ sơ thành công!',
            backUrl: '/profile'
        });
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/edit-profile'
        });
    }
};

// Hiển thị trang đổi mật khẩu
const getChangePasswordPage = (req, res) => {
    const username = req.session.username;
    if (!username) {
        return res.redirect('/login');
    }
    res.render('change-password', { username });
};

// Xử lý đổi mật khẩu
const changePassword = async (req, res) => {
    try {
        const { error, value } = changePasswordSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/change-password'
            });
        }

        const username = req.session.username;
        const { currentPassword, newPassword } = value;

        await authService.changePassword(username, currentPassword, newPassword);

        res.render('success', {
            message: 'Đổi mật khẩu thành công!',
            backUrl: '/profile'
        });
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/change-password'
        });
    }
};

module.exports = {
    getRegisterPage,
    register,
    getLoginPage,
    login,
    getProfile,
    logout,
    getEditProfilePage,
    updateProfile,
    getChangePasswordPage,
    changePassword
};