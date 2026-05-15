const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema(
    {
        word: { 
            type: String, 
            required: true, 
            trim: true 
        },
        meaning: { 
            type: String, 
            required: true, 
            trim: true 
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    }, 
    { 
        timestamps: true 
    }
);

module.exports = mongoose.model('Flashcard', flashcardSchema);