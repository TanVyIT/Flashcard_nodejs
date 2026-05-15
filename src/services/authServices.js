const User = require('../models/userModel');
const bcrypt = require('bcrypt');

const getUserIdByUsername = async (username) => {
    if (!username) return null;
    const user = await User.findOne({ username }).select('_id');
    return user ? user._id : null;
};

const getUserByUsername = async (username) => {
    if (!username) return null;
    const user = await User.findOne({ username }).select('-password');
    return user || null;
};

const registerUser = async (username, email, password) => {
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
        if (existingUser.username === username) {
            throw new Error('Tên đăng nhập này đã được sử dụng!');
        }
        throw new Error('Email này đã được sử dụng!');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = new User({
        username,
        email,
        password: hashedPassword
    });

    return await user.save();
};

const loginUser = async (username, password) => {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('Tên đăng nhập hoặc mật khẩu không đúng!');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error('Tên đăng nhập hoặc mật khẩu không đúng!');
    }

    return user;
};

const getUserById = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }
    return user;
};

const updateUserProfileById = async (userId, newUsername, newEmail) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }

    if (newUsername && newUsername !== user.username) {
        const existingUser = await User.findOne({ username: newUsername });
        if (existingUser) {
            throw new Error('Tên đăng nhập này đã được sử dụng!');
        }
        user.username = newUsername;
    }

    if (newEmail && newEmail !== user.email) {
        const existingEmail = await User.findOne({ email: newEmail });
        if (existingEmail) {
            throw new Error('Email này đã được sử dụng!');
        }
        user.email = newEmail;
    }

    return await user.save();
};

const changePasswordById = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        throw new Error('Mật khẩu hiện tại không chính xác!');
    }

    if (currentPassword === newPassword) {
        throw new Error('Mật khẩu mới không được giống mật khẩu cũ!');
    }

    const saltRounds = 10;
    user.password = await bcrypt.hash(newPassword, saltRounds);
    return await user.save();
};

const updateUserProfile = updateUserProfileById;
const changePassword = changePasswordById;

module.exports = {
    getUserIdByUsername,
    getUserByUsername,
    registerUser,
    loginUser,
    getUserById,
    updateUserProfile,
    updateUserProfileById,
    changePassword,
    changePasswordById
};