// models/Ombi.js - Model ya maagizo ya wateja
const mongoose = require('mongoose');

const ombiSchema = new mongoose.Schema({
    jina: {
        type: String,
        required: [true, 'Jina linahitajika'],
        trim: true
    },
    simu: {
        type: String,
        required: [true, 'Namba ya simu inahitajika'],
        trim: true
    },
    barua: {
        type: String,
        default: '',
        trim: true
    },
    bidhaa: {
        type: String,
        required: [true, 'Bidhaa inahitajika'],
        trim: true
    },
    ujumbe: {
        type: String,
        required: [true, 'Ujumbe unahitajika'],
        trim: true
    },
    status: {
        type: String,
        enum: ['mpya', 'imeonekana', 'inafanyiwa kazi', 'imekamilika'],
        default: 'mpya'
    }
}, {
    timestamps: true // Inaongeza createdAt na updatedAt
});

const Ombi = mongoose.model('Ombi', ombiSchema);
module.exports = Ombi;