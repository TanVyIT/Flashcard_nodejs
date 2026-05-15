const Joi = require('joi');

// 1. Schema Đăng ký
const registerSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required().messages({
        'string.empty': 'Tên đăng nhập không được để trống.',
        'string.min': 'Tên đăng nhập phải có ít nhất 3 ký tự.',
        'string.alphanum': 'Tên đăng nhập chỉ được chứa chữ cái và số.'
    }),
    email: Joi.string().email().required().messages({
        'string.empty': 'Email không được để trống.',
        'string.email': 'Email không đúng định dạng (Ví dụ: abc@gmail.com).'
    }),
    password: Joi.string().min(6).required().messages({
        'string.empty': 'Mật khẩu không được để trống.',
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự.'
    }),
    confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
        'any.only': 'Mật khẩu nhập lại không khớp. Vui lòng thử lại!',
        'any.required': 'Vui lòng xác nhận lại mật khẩu.'
    })
});

// 2. Schema Đăng nhập
const loginSchema = Joi.object({
    username: Joi.string().required().messages({
        'string.empty': 'Vui lòng nhập tên đăng nhập.'
    }),
    password: Joi.string().required().messages({
        'string.empty': 'Vui lòng nhập mật khẩu.'
    })
});

// 3. Schema Thêm từ vựng (Flashcard)
const flashcardSchema = Joi.object({
    word: Joi.string().trim().required().messages({
        'string.empty': 'Từ tiếng Anh không được để trống!',
        'any.required': 'Bắt buộc phải có từ tiếng Anh!'
    }),
    meaning: Joi.string().trim().required().messages({
        'string.empty': 'Ý nghĩa không được để trống!',
        'any.required': 'Bắt buộc phải có ý nghĩa!'
    })
});

// 4. Schema Chỉnh sửa hồ sơ
const editProfileSchema = Joi.object({
    newUsername: Joi.string().alphanum().min(3).max(30).optional().allow('').messages({
        'string.min': 'Tên đăng nhập phải có ít nhất 3 ký tự.',
        'string.alphanum': 'Tên đăng nhập chỉ được chứa chữ cái và số.'
    }),
    newEmail: Joi.string().email().optional().allow('').messages({
        'string.email': 'Email không đúng định dạng (Ví dụ: abc@gmail.com).'
    })
});

// 5. Schema Đổi mật khẩu
const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required().messages({
        'string.empty': 'Vui lòng nhập mật khẩu hiện tại.'
    }),
    newPassword: Joi.string().min(6).required().messages({
        'string.empty': 'Vui lòng nhập mật khẩu mới.',
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự.'
    }),
    confirmPassword: Joi.any().valid(Joi.ref('newPassword')).required().messages({
        'any.only': 'Mật khẩu nhập lại không khớp. Vui lòng thử lại!',
        'any.required': 'Vui lòng xác nhận lại mật khẩu.'
    })
});



module.exports = {
    registerSchema,
    loginSchema,
    flashcardSchema,
    editProfileSchema,
    changePasswordSchema
};