// const express = require('express');
// const multer = require('multer');
// const admin = require('firebase-admin');
// const path = require('path');
// const serviceAccount = require('./serviceAccountKey.json');

// const app = express();
// const PORT = 3000;

// // Multer config — store files temporarily
// const upload = multer({ dest: 'uploads/' });

// // Firebase initialization
// admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount),
//     storageBucket: "mass-ignatius.firebasestorage.app" // ✅ Make sure to use ".appspot.com"
// });

// const bucket = admin.storage().bucket();
// const db = admin.firestore();

// // File upload route
// app.post('/upload', upload.single('file'), async (req, res) => {
//     try {
//         const filePath = req.file.path;

//         // Remove extension and spaces from file name
//         const originalName = req.file.originalname;
//         const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
//         const cleanName = baseName.replace(/\s+/g, '_'); // replace spaces with underscores

//         // Keep original extension if needed for storage, otherwise omit
//         // const ext = originalName.split('.').pop();
//         // const destination = `${cleanName}.${ext}`; // with extension
//         const destination = cleanName; // without extension

//         // Upload file to Firebase Storage
//         await bucket.upload(filePath, {
//             destination,
//             public: true,
//             metadata: { contentType: req.file.mimetype }
//         });

//         // Generate public URL
//         const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destination}`;

//         // Save details to Firestore
//         const docRef = await db.collection('uploads').add({
//             filename: destination,
//             url: publicUrl,
//             uploadedAt: admin.firestore.FieldValue.serverTimestamp()
//         });

//         res.json({
//             message: "File uploaded & saved to Firestore",
//             fileId: docRef.id,
//             url: publicUrl
//         });
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Upload failed");
//     }
// });


// // Get all uploaded files from Firestore
// app.get('/uploads', async (req, res) => {
//     try {
//         const snapshot = await db.collection('uploads')
//             .orderBy('uploadedAt', 'desc')
//             .get();

//         const files = snapshot.docs.map(doc => ({
//             id: doc.id,
//             ...doc.data()
//         }));

//         res.json(files);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Failed to fetch uploads");
//     }
// });

// // Delete uploaded file
// app.delete('/uploads/:id', async (req, res) => {
//     try {
//         const fileId = req.params.id;

//         // Get document from Firestore
//         const fileDoc = await db.collection('uploads').doc(fileId).get();

//         if (!fileDoc.exists) {
//             return res.status(404).send("File not found");
//         }

//         const fileData = fileDoc.data();

//         // Delete file from Firebase Storage
//         await bucket.file(fileData.filename).delete();

//         // Delete metadata from Firestore
//         await db.collection('uploads').doc(fileId).delete();

//         res.send(`File '${fileData.filename}' deleted successfully`);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Failed to delete file");
//     }
// });

// // Serve image directly
// app.get('/uploads/:id/view', async (req, res) => {
//     try {
//         const fileId = req.params.id;

//         // Fetch metadata from Firestore
//         const fileDoc = await db.collection('uploads').doc(fileId).get();
//         if (!fileDoc.exists) {
//             return res.status(404).send("File not found");
//         }

//         const fileData = fileDoc.data();
//         const file = bucket.file(fileData.filename);

//         // Get file metadata to determine content type
//         const [metadata] = await file.getMetadata();
//         res.setHeader("Content-Type", metadata.contentType);

//         // Stream file content to response
//         file.createReadStream().pipe(res);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Error serving file");
//     }
// });


// app.listen(3000, () => console.log('Server running on port 3000'));


const express = require('express');
const cors = require('cors');
const multer = require('multer');
const admin = require('firebase-admin');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const serviceAccount = require('./serviceAccountKey.json');

const app = express();
const PORT = 3000;
const JWT_SECRET = "super_secret_key_change_this"; // change in production

// ------------------------
// CORS
// ------------------------
const corsOptions = {
    origin: ["http://localhost:3001", "http://localhost:3002"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
// ✅ Enable CORS for all routes
app.use(cors(corsOptions));

// ✅ Handle preflight requests safely
app.options(/.*/, cors(corsOptions));


// ------------------------
// Middleware
// ------------------------
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// Multer config
const upload = multer({ dest: 'uploads/' });

// Firebase
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "mass-ignatius.firebasestorage.app", // must be .appspot.com
});

const bucket = admin.storage().bucket();
const db = admin.firestore();

// ------------------------
// JWT middleware
// ------------------------
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.admin = decoded;
        next();
    });
}

// ------------------------
// Admin login
// ------------------------
app.post('/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

        const snapshot = await db.collection('admins')
            .where('email', '==', email)
            .where('password', '==', password)
            .get();

        if (snapshot.empty) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '2h' });
        res.json({ message: 'Login successful', token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ------------------------
// Upload file (protected)
// ------------------------
app.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
    try {
        const filePath = req.file.path;
        const originalName = req.file.originalname;
        const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
        const cleanName = baseName.replace(/\s+/g, '_');

        await bucket.upload(filePath, {
            destination: cleanName,
            public: true,
            metadata: { contentType: req.file.mimetype }
        });

        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${cleanName}`;
        const docRef = await db.collection('uploads').add({
            filename: cleanName,
            url: publicUrl,
            uploadedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        res.json({ message: 'File uploaded & saved to Firestore', fileId: docRef.id, url: publicUrl });
    } catch (err) {
        console.error(err);
        res.status(500).send('Upload failed');
    }
});

// ------------------------
// Get all uploads (public)
// ------------------------
app.get('/uploads', async (req, res) => {
    try {
        const snapshot = await db.collection('uploads').orderBy('uploadedAt', 'desc').get();
        const files = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(files);
    } catch (err) {
        console.error(err);
        res.status(500).send('Failed to fetch uploads');
    }
});

// ------------------------
// Delete file (protected)
// ------------------------
app.delete('/uploads/:id', verifyToken, async (req, res) => {
    try {
        const fileId = req.params.id;
        const doc = await db.collection('uploads').doc(fileId).get();
        if (!doc.exists) return res.status(404).send('File not found');

        const fileData = doc.data();
        await bucket.file(fileData.filename).delete();
        await db.collection('uploads').doc(fileId).delete();

        res.send(`File '${fileData.filename}' deleted successfully`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Failed to delete file');
    }
});

// ------------------------
// Serve image (public)
// ------------------------
app.get('/uploads/:id/view', async (req, res) => {
    try {
        const fileId = req.params.id;
        const doc = await db.collection('uploads').doc(fileId).get();
        if (!doc.exists) return res.status(404).send('File not found');

        const fileData = doc.data();
        const file = bucket.file(fileData.filename);
        const [metadata] = await file.getMetadata();

        res.setHeader('Content-Type', metadata.contentType);
        file.createReadStream().pipe(res);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error serving file');
    }
});

// ------------------------
// Upload festival invitation (protected)
// ------------------------
app.post('/invitations/upload', verifyToken, upload.single('file'), async (req, res) => {
    try {
        const { name } = req.body; // e.g. "Festival 2025 Invitation"
        if (!name) return res.status(400).json({ message: "Invitation name is required" });

        const filePath = req.file.path;
        const originalName = req.file.originalname;
        const cleanName = originalName.replace(/\s+/g, '_');

        // Upload to Firebase Storage
        await bucket.upload(filePath, {
            destination: `invitations/${cleanName}`,
            public: true,
            metadata: { contentType: req.file.mimetype }
        });

        // Get public URL
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/invitations/${cleanName}`;

        // Save details in Firestore
        const docRef = await db.collection('invitations').add({
            name,
            filename: cleanName,
            url: publicUrl,
            uploadedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.json({
            message: 'Invitation uploaded successfully',
            id: docRef.id,
            name,
            url: publicUrl,
        });
    } catch (err) {
        console.error('Invitation upload failed:', err);
        res.status(500).json({ message: 'Failed to upload invitation' });
    }
});

// ------------------------
// Get all invitations (public)
// ------------------------
app.get('/invitations', async (req, res) => {
    try {
        const snapshot = await db.collection('invitations')
            .orderBy('uploadedAt', 'desc')
            .get();

        const invitations = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.json(invitations);
    } catch (err) {
        console.error('Failed to fetch invitations:', err);
        res.status(500).json({ message: 'Failed to fetch invitations' });
    }
});

// ------------------------
// Delete an invitation (protected)
// ------------------------
app.delete('/invitations/:id', verifyToken, async (req, res) => {
    try {
        const invitationId = req.params.id;
        const docRef = db.collection('invitations').doc(invitationId);
        const doc = await docRef.get();

        if (!doc.exists) return res.status(404).json({ message: 'Invitation not found' });

        const data = doc.data();
        await bucket.file(`invitations/${data.filename}`).delete();
        await docRef.delete();

        res.json({ message: `Invitation '${data.name}' deleted successfully` });
    } catch (err) {
        console.error('Failed to delete invitation:', err);
        res.status(500).json({ message: 'Failed to delete invitation' });
    }
});

// ------------------------
// Start server
// ------------------------
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


