const flashcardService = require('../services/flashcardServices');

const { flashcardSchema } = require('../helper/validationHelper');

// XỬ LÝ TRANG CHỦ (Lấy danh sách thẻ)
const getFlashcards = async (req, res) => {
    try {
        const username = req.session.username;
        if (!username) {
            return res.redirect('/login');
        }

        // Lấy số trang từ URL (ví dụ: /home?page=2). Nếu không có, mặc định là 1
        const page = parseInt(req.query.page) || 1;
        const limit = 6; // Cố định 6 item mỗi trang
        const skip = (page - 1) * limit;

        // Chạy song song: vừa lấy 6 thẻ, vừa đếm tổng số thẻ để web nhanh hơn
        const [userFlashcards, totalFlashcards] = await Promise.all([
            flashcardService.getPaginatedFlashcards(username, skip, limit),
            flashcardService.countTotalFlashcards(username)
        ]);

        // Tính tổng số trang (Ví dụ: 13 thẻ / 6 = 2.16 -> Cần 3 trang)
        const totalPages = Math.ceil(totalFlashcards / limit);

        // Gửi dữ liệu sang View
        res.render('home', { 
            flashcards: userFlashcards, 
            currentPage: page, 
            totalPages: totalPages 
        }); 

    } catch (error) {
        console.log(error);
        res.render('error', { 
            message: 'Lỗi Server: Không thể tải danh sách từ vựng.', 
            backUrl: '/login' 
        });
    }
};

// XỬ LÝ THÊM TỪ VỰNG
const addFlashcard = async (req, res) => {
    try {
        const { error, value } = flashcardSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/home' 
            });
        }

        const username = req.session.username;
        if (!username) {
            return res.redirect('/login');
        }

        // Kiểm tra từ đã tồn tại cho user
        const existed = await flashcardService.isWordExists(username, value.word);
        if (existed) {
            req.flash('error_msg', 'Từ này bạn đã thêm rồi');
            return res.redirect('/home');
        }

        const flashcardData = {
            word: value.word,
            meaning: value.meaning,
            username: username 
        };

        await flashcardService.createFlashcard(flashcardData);
        req.flash('success_msg', 'Thêm từ vựng thành công!');
        res.redirect('/home'); 
    } catch (error) {
        console.log(error);
        res.render('error', { 
            message: 'Lỗi lưu dữ liệu: Không thể thêm từ vựng lúc này.', 
            backUrl: '/home' 
        });
    }
};

// LẤY FORM SỬA THẺ
const getEditFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        const flashcard = await flashcardService.getFlashcardById(id);
        if (!flashcard) {
            return res.render('error', { message: 'Không tìm thấy thẻ.', backUrl: '/home' });
        }
        res.render('edit-flashcard', { flashcard });
    } catch (error) {
        res.render('error', { message: 'Lỗi khi lấy thông tin thẻ.', backUrl: '/home' });
    }
};

// XỬ LÝ SỬA THẺ
const updateFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        const { error, value } = flashcardSchema.validate(req.body);
        if (error) {
            return res.render('error', { message: error.details[0].message, backUrl: '/home' });
        }
        await flashcardService.updateFlashcard(id, value);
        res.redirect('/home');
    } catch (error) {
        res.render('error', { message: 'Lỗi khi cập nhật thẻ.', backUrl: '/home' });
    }
};

// XÓA THẺ
const deleteFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        await flashcardService.deleteFlashcard(id);
        res.redirect('/home');
    } catch (error) {
        res.render('error', { message: 'Lỗi khi xóa thẻ.', backUrl: '/home' });
    }
};

module.exports = {
    getFlashcards,
    addFlashcard,
    getEditFlashcard,
    updateFlashcard,
    deleteFlashcard
};