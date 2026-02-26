// server.js - Server ya Welding Website (Pamoja na Usalama na Email)
const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const connectDB = require('./config/db');
const Ombi = require('./models/Ombi');
const Bidhaa = require('./models/Bidhaa');
const multer = require('multer');
const fs = require('fs');
const { setupSession, requireAuth, ADMIN_USERNAME, ADMIN_PASSWORD } = require('./config/auth');
const { sendEmails } = require('./config/email'); // 🔴 HII NDIO NYONGEZA!

// Unganisha MongoDB
connectDB();

// Setup session
setupSession(app);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Multer setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'bidhaa-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Picha za JPEG, JPG, PNG au GIF pekee zinaruhusiwa'));
    }
});

// ============ ROUTES ZA KURASA ============
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/contact', (req, res) => res.sendFile(path.join(__dirname, 'contact.html')));
app.get('/login', (req, res) => {
    if (req.session && req.session.isAuthenticated) return res.redirect('/admin');
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Login API
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        req.session.isAuthenticated = true;
        req.session.username = username;
        res.json({ status: "success" });
    } else {
        res.status(401).json({ status: "error", message: "Invalid credentials" });
    }
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// ============ ADMIN ROUTES ============
app.get('/admin', requireAuth, (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
app.get('/admin-bidhaa', requireAuth, (req, res) => res.sendFile(path.join(__dirname, 'admin-bidhaa.html')));

// ============ API ZA BIDHAA (PUBLIC) ============
app.get('/api/bidhaa', async (req, res) => {
    try {
        let bidhaa = await Bidhaa.find({ inapatikana: true }).sort({ createdAt: -1 });
        if (bidhaa.length === 0) {
            bidhaa = [
                { id: 1, jina: "Geti la Chuma Rahisi", bei: 450000, maelezo: "Geti la kawaida", aina: "geti" },
                { id: 2, jina: "Geti la Kisasa", bei: 750000, maelezo: "Geti la kisasa", aina: "geti" },
                { id: 3, jina: "Dirisha la Chuma Rahisi", bei: 250000, maelezo: "Dirisha la kawaida", aina: "dirisha" },
                { id: 4, jina: "Dirisha la Kisasa", bei: 350000, maelezo: "Dirisha la kisasa", aina: "dirisha" }
            ];
        }
        res.json({ status: "success", data: bidhaa });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// ============ ADMIN API ZA BIDHAA ============
app.get('/api/admin/bidhaa', requireAuth, async (req, res) => {
    try {
        const bidhaa = await Bidhaa.find().sort({ createdAt: -1 });
        res.json({ status: "success", data: bidhaa });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.post('/api/admin/bidhaa', requireAuth, upload.array('picha', 5), async (req, res) => {
    try {
        const { jina, bei, aina, maelezo, vipimo, inapatikana } = req.body;
        const pichaUrls = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
        
        const bidhaaJipya = new Bidhaa({
            jina, bei: Number(bei), aina, maelezo,
            vipimo: vipimo || '', inapatikana: inapatikana === 'true',
            pichaUrls
        });
        
        await bidhaaJipya.save();
        res.status(201).json({ status: "success", message: "Bidhaa imehifadhiwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.put('/api/admin/bidhaa/:id', requireAuth, async (req, res) => {
    try {
        await Bidhaa.findByIdAndUpdate(req.params.id, req.body);
        res.json({ status: "success", message: "Bidhaa imesasishwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.delete('/api/admin/bidhaa/:id', requireAuth, async (req, res) => {
    try {
        await Bidhaa.findByIdAndDelete(req.params.id);
        res.json({ status: "success", message: "Bidhaa imefutwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// ============ API ZA MAAGIZO (ZILIZOBORESHA KWA EMAIL) ============
app.post('/api/maagizo', async (req, res) => {
    try {
        const { jina, simu, barua, bidhaa, ujumbe } = req.body;
        
        // Validate required fields
        if (!jina || !simu || !bidhaa || !ujumbe) {
            return res.status(400).json({
                status: "error",
                message: "Tafadhali jaza sehemu zote muhimu (jina, simu, bidhaa, na ujumbe)"
            });
        }
        
        // Unda ombi jipya
        const ombiJipya = new Ombi({
            jina,
            simu,
            barua: barua || '',
            bidhaa,
            ujumbe
        });
        
        // Hifadhi kwenye database
        const savedOmbi = await ombiJipya.save();
        
        console.log('✅ Ombi limehifadhiwa:', jina);
        console.log('📧 Inatuma barua pepe...');
        
        // Tuma barua pepe (usisubiri)
        sendEmails(savedOmbi).catch(err => {
            console.error('❌ Kosa la kutuma email:', err.message);
        });
        
        res.status(201).json({
            status: "success",
            message: "Asante! Ombi lako limepokelewa. Tutawasiliana nawe hivi karibuni.",
            data: {
                id: savedOmbi._id,
                jina: savedOmbi.jina
            }
        });
        
    } catch (error) {
        console.error('❌ Kosa la kuhifadhi ombi:', error);
        
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({
                status: "error",
                message: messages.join(', ')
            });
        }
        
        res.status(500).json({
            status: "error",
            message: "Kumekuwa na tatizo. Tafadhali jaribu tena."
        });
    }
});

// ============ ADMIN API ZA MAAGIZO ============
app.get('/api/admin/maagizo', requireAuth, async (req, res) => {
    try {
        const maagizo = await Ombi.find().sort({ createdAt: -1 });
        res.json({ status: "success", data: maagizo });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.put('/api/admin/maagizo/:id', requireAuth, async (req, res) => {
    try {
        await Ombi.findByIdAndUpdate(req.params.id, { status: req.body.status });
        res.json({ status: "success", message: "Status imebadilishwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============ KUANZA SERVER ============
app.listen(port, () => {
    console.log(`✅ Server imeanza kufanya kazi!`);
    console.log(`📡 Fungua browser: http://localhost:${port}`);
    console.log(`🔐 Login: http://localhost:${port}/login`);
    console.log(`📂 Admin: http://localhost:${port}/admin`);
    console.log(`📂 Bidhaa: http://localhost:${port}/admin-bidhaa`);
    console.log(`📧 Email notifications: IMEWEZESHA`);
});