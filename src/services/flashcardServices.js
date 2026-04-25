const Flashcard = require('../models/flashcardModel');


const getAllFlashcards = async (username) => {
    // Lấy thẻ của đúng user và sắp xếp thẻ mới nhất lên đầu
    return await Flashcard.find({ username: username }).sort({ createdAt: -1 });
};


const createFlashcard = async (flashcardData) => {
    const newFlashcard = new Flashcard(flashcardData);
    return await newFlashcard.save();
};


module.exports = {
    getAllFlashcards,
    createFlashcard
};