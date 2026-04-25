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
        username: {
            type: String,
            required: true
        }
    }, 
    { 
        timestamps: true 
    }
);

module.exports = mongoose.model('Flashcard', flashcardSchema);