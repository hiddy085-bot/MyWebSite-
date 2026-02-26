// models/Bidhaa.js - Model ya bidhaa zako
const mongoose = require('mongoose');

const bidhaaSchema = new mongoose.Schema({
    jina: {
        type: String,
        required: true,
        trim: true
    },
    bei: {
        type: Number,
        required: true
    },
    maelezo: {
        type: String,
        required: true
    },
    aina: {
        type: String,
        enum: ['geti', 'dirisha', 'nyengine'],
        required: true
    },
    pichaUrl: {
        type: String,
        default: 'https://via.placeholder.com/300x200?text=Bidhaa'
    },
    inapatikana: {
        type: Boolean,
        default: true
    }
});

const Bidhaa = mongoose.model('Bidhaa', bidhaaSchema);
module.exports = Bidhaa;