// Kiểm tra từ đã tồn tại cho user
const isWordExists = async (username, word) => {
    return await Flashcard.findOne({ username, word });
};
const Flashcard = require('../models/flashcardModel');


const getAllFlashcards = async (username) => {
    // Lấy thẻ của đúng user và sắp xếp thẻ mới nhất lên đầu
    return await Flashcard.find({ username: username }).sort({ createdAt: -1 });
};


const createFlashcard = async (flashcardData) => {
    const newFlashcard = new Flashcard(flashcardData);
    return await newFlashcard.save();
};

const getPaginatedFlashcards = async (username, skip, limit) => {
    // .sort({ createdAt: -1 }) để hiện những từ mới thêm lên đầu
    return await Flashcard.find({ username: username })
                          .sort({ createdAt: -1 }) 
                          .skip(skip)
                          .limit(limit);
};

// 2. Đếm tổng số thẻ của user đó
const countTotalFlashcards = async (username) => {
    return await Flashcard.countDocuments({ username: username });
};

// Lấy 1 flashcard theo id
const getFlashcardById = async (id) => {
    return await Flashcard.findById(id);
};

// Cập nhật flashcard
const updateFlashcard = async (id, data) => {
    return await Flashcard.findByIdAndUpdate(id, data, { new: true });
};

// Xóa flashcard
const deleteFlashcard = async (id) => {
    return await Flashcard.findByIdAndDelete(id);
};

module.exports = {
    getAllFlashcards,
    createFlashcard,
    getPaginatedFlashcards,
    countTotalFlashcards,
    getFlashcardById,
    updateFlashcard,
    deleteFlashcard
    ,isWordExists
};