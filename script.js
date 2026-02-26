// server.js - Server ya Welding Website (Pamoja na Usalama)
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

// Unganisha MongoDB
connectDB();

// Setup session
setupSession(app);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Configura multer kwa ajili ya kupakia picha
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'bidhaa-' + uniqueSuffix + ext);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Picha za JPEG, JPG, PNG au GIF pekee zinaruhusiwa'));
        }
    }
});

// ============ ROUTES ZA KURASA (PUBLIC) ============
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'contact.html'));
});

// Login page
app.get('/login', (req, res) => {
    // Kama tayari ameingia, tumpeleka admin
    if (req.session && req.session.isAuthenticated) {
        return res.redirect('/admin');
    }
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Login API
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        req.session.isAuthenticated = true;
        req.session.username = username;
        res.json({ status: "success", message: "Logged in" });
    } else {
        res.status(401).json({ status: "error", message: "Invalid credentials" });
    }
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// ============ ROUTES ZA ADMIN (ZINAHITAJI LOGIN) ============
app.get('/admin', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/admin-bidhaa', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-bidhaa.html'));
});

// ============ API ZA BIDHAA (PUBLIC) ============
app.get('/api/bidhaa', async (req, res) => {
    try {
        let bidhaa = await Bidhaa.find({ inapatikana: true }).sort({ createdAt: -1 });
        
        if (bidhaa.length === 0) {
            bidhaa = [
                { id: 1, jina: "Geti la Chuma Rahisi", bei: 450000, maelezo: "Geti la kawaida la nyumbani", aina: "geti", pichaUrl: null },
                { id: 2, jina: "Geti la Kisasa", bei: 750000, maelezo: "Geti la kisasa lenye mapambo", aina: "geti", pichaUrl: null },
                { id: 3, jina: "Dirisha la Chuma Rahisi", bei: 250000, maelezo: "Dirisha la kawaida", aina: "dirisha", pichaUrl: null },
                { id: 4, jina: "Dirisha la Kisasa", bei: 350000, maelezo: "Dirisha la kisasa", aina: "dirisha", pichaUrl: null }
            ];
        }
        
        res.json({
            status: "success",
            count: bidhaa.length,
            data: bidhaa
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// ============ ADMIN API ZA BIDHAA (ZINAHITAJI LOGIN) ============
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
        
        const pichaUrls = [];
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                pichaUrls.push(`/uploads/${file.filename}`);
            });
        }
        
        const bidhaaJipya = new Bidhaa({
            jina,
            bei: Number(bei),
            aina,
            maelezo,
            vipimo: vipimo || '',
            inapatikana: inapatikana === 'true' || inapatikana === true,
            pichaUrls: pichaUrls
        });
        
        await bidhaaJipya.save();
        res.status(201).json({ status: "success", message: "Bidhaa imehifadhiwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.put('/api/admin/bidhaa/:id', requireAuth, async (req, res) => {
    try {
        const { jina, bei, aina, maelezo, vipimo, inapatikana } = req.body;
        await Bidhaa.findByIdAndUpdate(req.params.id, {
            jina, bei: Number(bei), aina, maelezo, vipimo, inapatikana
        });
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

// ============ API ZA MAAGIZO ============
app.post('/api/maagizo', async (req, res) => {
    try {
        const { jina, simu, barua, bidhaa, ujumbe } = req.body;
        
        const ombiJipya = new Ombi({ jina, simu, barua: barua || '', bidhaa, ujumbe });
        await ombiJipya.save();
        
        console.log('✅ Ombi limehifadhiwa:', jina);
        res.status(201).json({ status: "success", message: "Asante! Ombi limepokelewa." });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// ============ ADMIN API ZA MAAGIZO (ZINAHITAJI LOGIN) ============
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
        const { status } = req.body;
        await Ombi.findByIdAndUpdate(req.params.id, { status });
        res.json({ status: "success", message: "Status imebadilishwa" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============ KUANZA SERVER ============
app.listen(port, () => {
    console.log(`✅ Server imeanza kufanya kazi!`);
    console.log(`📡 Fungua browser: http://localhost:${port}`);
    console.log(`🔐 Login page: http://localhost:${port}/login`);
    console.log(`📊 MongoDB: Imeunganishwa`);
});