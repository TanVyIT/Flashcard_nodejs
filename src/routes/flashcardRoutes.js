const express = require('express');
const router = express.Router();
const flashcardController = require('../controllers/flashcardController');

const { requireAuth } = require('../middlewares/authMiddleware');



// Danh sách thẻ
router.get('/home', requireAuth, flashcardController.getFlashcards);

// Thêm thẻ
router.post('/add', flashcardController.addFlashcard);

// Lấy form sửa thẻ
router.get('/flashcard/:id/edit', requireAuth, flashcardController.getEditFlashcard);

// Xử lý cập nhật thẻ
router.post('/flashcard/:id/edit', requireAuth, flashcardController.updateFlashcard);

// Xóa thẻ
router.post('/flashcard/:id/delete', requireAuth, flashcardController.deleteFlashcard);

module.exports = router;