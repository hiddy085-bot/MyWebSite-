const mongoose = require('mongoose');

const pichaSchema = new mongoose.Schema({
    bidhaaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bidhaa',
        required: true
    },
    pichaUrl: {
        type: String,
        required: true
    },
    niKuu: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const Picha = mongoose.model('Picha', pichaSchema);
module.exports = Picha;