const express = require('express');
const router = express.Router();

const { requireAuth } = require('../middlewares/authMiddleware'); 
const attachUserId = require('../middlewares/attachUserId');
const flashcardController = require('../controllers/flashcardController');

// Áp dụng cho tất cả route flashcard: bắt login + gắn req.userId
router.use(requireAuth, attachUserId);

router.get(['/','/home'], flashcardController.getFlashcards);

router.post('/add', flashcardController.addFlashcard);

router.get('/:id/edit', flashcardController.getEditFlashcard);

router.post('/:id/edit', flashcardController.updateFlashcard);

router.post('/:id/delete', flashcardController.deleteFlashcard);

module.exports = router;