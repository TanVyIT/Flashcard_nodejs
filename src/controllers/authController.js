const authService = require('../services/authServices');
const flashcardService = require('../services/flashcardServices');
const { registerSchema, loginSchema, editProfileSchema, changePasswordSchema } = require('../helper/validationHelper');

// Hiện giao diện trang đăng ký
const getRegisterPage = (req, res) => {
    res.render('register'); 
};

// Xử lý khi người dùng bấm nút "Đăng ký"
const registerUser = async (req, res) => {
    try {
        const { error, value } = registerSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/auth/register'
            });
        }

        const { username, email, password } = value;
        await authService.registerUser(username, email, password);
        
        res.redirect('/auth/login'); 
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/auth/register'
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
                backUrl: '/auth/login' 
            });
        }

        const { username, password } = value;
        // Lấy user để lấy _id
        const user = await authService.getUserByUsername(username);
        await authService.loginUser(username, password);
        req.session.username = username;
        req.session.userId = user._id;
        res.redirect('/home'); 
   } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/auth/login' 
        });
    }
};

const getProfile = async (req, res) => {
    try {
        // 1. Kiểm tra xem người dùng đã đăng nhập chưa
        const userId = req.session.userId;
        if (!userId) {
            return res.redirect('/auth/login');
        }
        // 2. Lấy user để lấy username
        const user = await authService.getUserById(userId);
        if (!user) {
            return res.render('error', { message: 'Không tìm thấy người dùng.', backUrl: '/home' });
        }
        // 3. Lấy tổng số thẻ đã tạo
        const totalCards = await flashcardService.countTotalFlashcards(userId);
        // 4. Render ra trang profile và truyền dữ liệu sang
        res.render('profile', { 
            username: user.username,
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
        res.redirect('/');
    });
};

const getEditProfilePage = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) {
            return res.redirect('/auth/login');
        }
        const user = await authService.getUserById(userId);
        res.render('edit-profile', { 
            username: user.username,
            email: user.email
        });
    } catch (error) {
        console.log("Lỗi khi tải trang chỉnh sửa:", error);
        res.render('error', { 
            message: 'Không thể tải trang chỉnh sửa', 
            backUrl: '/auth/edit-profile' 
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { error, value } = editProfileSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/auth/edit-profile'
            });
        }

        const userId = req.session.userId;
        const { newUsername, newEmail } = value;
        const updatedUser = await authService.updateUserProfileById(
            userId, 
            newUsername,
            newEmail
        );
        // Cập nhật session nếu username đã thay đổi
        if (newUsername && newUsername !== req.session.username) {
            req.session.username = updatedUser.username;
        }

        res.render('success', {
            message: 'Cập nhật hồ sơ thành công!',
            backUrl: '/auth/profile'
        });
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/auth/edit-profile'
        });
    }
};

const getChangePasswordPage = (req, res) => {
    const userId = req.session.userId;
    if (!userId) {
        return res.redirect('/auth/login');
    }
    res.render('change-password');
};

const changePassword = async (req, res) => {
    try {
        const { error, value } = changePasswordSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/auth/change-password'
            });
        }

        const userId = req.session.userId;
        const { currentPassword, newPassword } = value;
        await authService.changePasswordById(userId, currentPassword, newPassword);
        res.render('success', {
            message: 'Đổi mật khẩu thành công!',
            backUrl: '/auth/profile'
        });
    } catch (error) {
        res.render('error', { 
            message: error.message, 
            backUrl: '/auth/change-password'
        });
    }
};

module.exports = {
    getRegisterPage,
    registerUser,
    getLoginPage,
    login,
    getProfile,
    logout,
    getEditProfilePage,
    updateProfile,
    getChangePasswordPage,
    changePassword
};