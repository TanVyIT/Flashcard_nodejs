const User = require('../models/userModel'); 
const bcrypt = require('bcrypt');       
const jwt = require('jsonwebtoken');    


const registerUser = async (username, email, password) => {
    
    const existingUser = await User.findOne({ username });
    if (existingUser) {
        throw new Error('Tên đăng nhập này đã được sử dụng!');
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
        throw new Error('Email này đã được sử dụng để đăng ký!');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({
        username: username,
        email: email, 
        password: hashedPassword
    });
    
    return await newUser.save();
};


const loginUser = async (username, password) => {

    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('Tài khoản không tồn tại!');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error('Mật khẩu không chính xác!');
    }

    const payload = { userId: user._id, username: user.username };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    return token;
};


const getUserByUsername = async (username) => {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }
    return user;
};


const updateUserProfile = async (username, newUsername, newEmail) => {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }

    // Kiểm tra username mới có trùng với người khác không
    if (newUsername && newUsername !== username) {
        const existingUser = await User.findOne({ username: newUsername });
        if (existingUser) {
            throw new Error('Tên đăng nhập này đã được sử dụng!');
        }
        user.username = newUsername;
    }

    // Kiểm tra email mới có trùng với người khác không
    if (newEmail && newEmail !== user.email) {
        const existingEmail = await User.findOne({ email: newEmail });
        if (existingEmail) {
            throw new Error('Email này đã được sử dụng!');
        }
        user.email = newEmail;
    }

    return await user.save();
};


const changePassword = async (username, currentPassword, newPassword) => {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('Người dùng không tồn tại!');
    }

    // Kiểm tra mật khẩu hiện tại
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        throw new Error('Mật khẩu hiện tại không chính xác!');
    }

    // Kiểm tra mật khẩu mới khác mật khẩu cũ
    if (currentPassword === newPassword) {
        throw new Error('Mật khẩu mới không được giống mật khẩu cũ!');
    }

    // Hash mật khẩu mới
    const saltRounds = 10;
    user.password = await bcrypt.hash(newPassword, saltRounds);

    return await user.save();
};


module.exports = {
    registerUser,
    loginUser,
    getUserByUsername,
    updateUserProfile,
    changePassword
};