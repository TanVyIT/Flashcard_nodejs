const express = require('express');
const router = express.Router();
const flashcardController = require('../controllers/flashcardController');

const { requireAuth } = require('../middlewares/authMiddleware');


router.get('/home', requireAuth, flashcardController.getFlashcards);


router.post('/add', flashcardController.addFlashcard);

module.exports = router;