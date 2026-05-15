const flashcardService = require('../services/flashcardServices');

const { flashcardSchema } = require('../helper/validationHelper');

// XỬ LÝ TRANG CHỦ (Lấy danh sách thẻ)
const getFlashcards = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.redirect('/auth/login');
        }

        // Lấy số trang từ URL (ví dụ: /home?page=2). Nếu không có, mặc định là 1
        const page = parseInt(req.query.page) || 1;
        const limit = 6; // Cố định 6 item mỗi trang
        const skip = (page - 1) * limit;

        // Chạy song song: vừa lấy 6 thẻ, vừa đếm tổng số thẻ để web nhanh hơn
        const [userFlashcards, totalFlashcards] = await Promise.all([
            flashcardService.getPaginatedFlashcards(userId, skip, limit),
            flashcardService.countTotalFlashcards(userId)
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
            backUrl: '/auth/login' 
        });
    }
};

const addFlashcard = async (req, res) => {
    try {
        const { error, value } = flashcardSchema.validate(req.body);
        
        if (error) {
            return res.render('error', { 
                message: error.details[0].message, 
                backUrl: '/flashcard' 
            });
        }

        const userId = req.userId;
        if (!userId) {
            return res.redirect('/auth/login');
        }

        const existed = await flashcardService.isWordExists(userId, value.word);
        if (existed) {
            req.flash('error_msg', 'Từ này bạn đã thêm rồi');
            return res.redirect('/home');
        }

        const flashcardData = {
            word: value.word,
            meaning: value.meaning,
            userId: userId
        };

        await flashcardService.createFlashcard(flashcardData);
        req.flash('success_msg', 'Thêm từ vựng thành công!');
        res.redirect('/flashcard'); 
    } catch (error) {
        console.log(error);
        res.render('error', { 
            message: 'Lỗi lưu dữ liệu: Không thể thêm từ vựng lúc này.', 
            backUrl: '/flashcard' 
        });
    }
};

const getEditFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        const flashcard = await flashcardService.getFlashcardById(id);
        if (!flashcard) {
            return res.render('error', { message: 'Không tìm thấy thẻ.', backUrl: '/flashcard' });
        }
        res.render('edit-flashcard', { flashcard });
    } catch (error) {
        res.render('error', { message: 'Lỗi khi lấy thông tin thẻ.', backUrl: '/flashcard' });
    }
};

const updateFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        const { error, value } = flashcardSchema.validate(req.body);
        if (error) {
            return res.render('error', { message: error.details[0].message, backUrl: '/flashcard' });
        }
        await flashcardService.updateFlashcard(id, value);
        res.redirect('/flashcard');
    } catch (error) {
        res.render('error', { message: 'Lỗi khi cập nhật thẻ.', backUrl: '/flashcard' });
    }
};

const deleteFlashcard = async (req, res) => {
    try {
        const id = req.params.id;
        await flashcardService.deleteFlashcard(id);
        res.redirect('/flashcard');
    } catch (error) {
        res.render('error', { message: 'Lỗi khi xóa thẻ.', backUrl: '/flashcard' });
    }
};

module.exports = {
    getFlashcards,
    addFlashcard,
    getEditFlashcard,
    updateFlashcard,
    deleteFlashcard
};