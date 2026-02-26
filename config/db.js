// config/db.js - Kuunganisha MongoDB (Version mpya)
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Connection string ya MongoDB local - HAKUNA options tena!
        const conn = await mongoose.connect('mongodb://127.0.0.1:27017/weldingDB');
        
        console.log('✅ MongoDB imeunganishwa kwenye:', conn.connection.host);
        console.log('📊 Database:', conn.connection.name);
        
        // Weka event listener kwa ajili ya makosa baada ya kuunganisha
        mongoose.connection.on('error', (err) => {
            console.error('❌ Kosa la MongoDB baada ya kuunganisha:', err);
        });
        
    } catch (error) {
        console.error('❌ Kosa la kuunganisha MongoDB:', error.message);
        // Usiishe process - acha server iendelee lakini database haipo
        console.log('⚠️ Server itaendelea lakini database haitaweza kutumika');
    }
};

module.exports = connectDB;