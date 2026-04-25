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


module.exports = {
    registerUser,
    loginUser
};