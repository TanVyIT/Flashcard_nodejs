const flashcardService = require('../services/flashcardServices');

const { flashcardSchema } = require('../helper/validationHelper');

// XỬ LÝ TRANG CHỦ (Lấy danh sách thẻ)
const getFlashcards = async (req, res) => {
    try {
        const username = req.session.username;
        
        if (!username) {
            return res.redirect('/login');
        }
        const userFlashcards = await flashcardService.getAllFlashcards(username);
        
        res.render('home', { flashcards: userFlashcards }); 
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

        const flashcardData = {
            word: value.word,
            meaning: value.meaning,
            username: username 
        };

        await flashcardService.createFlashcard(flashcardData);
        
        res.redirect('/home'); 
    } catch (error) {
        console.log(error);
        res.render('error', { 
            message: 'Lỗi lưu dữ liệu: Không thể thêm từ vựng lúc này.', 
            backUrl: '/home' 
        });
    }
};

module.exports = {
    getFlashcards,
    addFlashcard
};