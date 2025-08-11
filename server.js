const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const app = express();
const PORT = 3000;

// Encryption parameters
const algorithm = 'aes-256-cbc';
let key, iv;

// Create directories if they don't exist
if (!fs.existsSync('keys')) fs.mkdirSync('keys');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Generate or read keys
if (!fs.existsSync('keys/aes-key.txt') || !fs.existsSync('keys/aes-iv.txt')) {
    key = crypto.randomBytes(32);
    iv = crypto.randomBytes(16);
    fs.writeFileSync('keys/aes-key.txt', key.toString('hex'));
    fs.writeFileSync('keys/aes-iv.txt', iv.toString('hex'));
} else {
    key = Buffer.from(fs.readFileSync('keys/aes-key.txt', 'utf8').trim(), 'hex');
    iv = Buffer.from(fs.readFileSync('keys/aes-iv.txt', 'utf8').trim(), 'hex');
}

app.use(express.static('public'));

// Add files route to main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });


app.post('/upload', upload.single('file'), (req, res) => {
    const originalName = req.file.originalname;
    const encryptedName = `enc_${originalName}`;

    const inputPath = req.file.path;
    const outputPath = `uploads/${encryptedName}`;

    const cipher = crypto.createCipheriv(algorithm, key, iv);
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);

    input.pipe(cipher).pipe(output);

    output.on('finish', () => {
        fs.unlinkSync(inputPath);
        res.send(`
            <h2>File encrypted successfully!</h2>
            <p>Encrypted File Name: <strong>${encryptedName}</strong></p>
            <a href="/download/${encryptedName}">Download Encrypted File</a><br><br>
            <a href="/">Upload Another File</a>
        `);
    });
});

app.get('/download/:filename', (req, res) => {
    const encryptedFileName = req.params.filename;
    const encryptedPath = path.join('uploads', encryptedFileName);

    if (!fs.existsSync(encryptedPath)) {
        return res.status(404).send('Encrypted file not found.');
    }

    res.download(encryptedPath, encryptedFileName);
});

// View file directly (try as regular file first)
app.get('/view/:filename', (req, res) => {
    const fileName = req.params.filename;
    const filePath = path.join('uploads', fileName);

    if (!fs.existsSync(filePath)) {
        return res.status(404).send('File not found.');
    }

    try {
        const fileData = fs.readFileSync(filePath);
        const originalName = fileName.replace('enc_', '').replace(/^\d+-/, '');
        
        res.setHeader('Content-Disposition', `inline; filename="${originalName}"`);
        res.setHeader('Content-Type', 'application/pdf');
        res.send(fileData);
    } catch (err) {
        res.status(500).send(`Error reading file: ${err.message}`);
    }
});

// Add decrypt and view endpoint
app.get('/decrypt/:filename', (req, res) => {
    const encryptedFileName = req.params.filename;
    const encryptedPath = path.join('uploads', encryptedFileName);

    if (!fs.existsSync(encryptedPath)) {
        return res.status(404).send('Encrypted file not found.');
    }

    try {
        const encryptedData = fs.readFileSync(encryptedPath);
        const decipher = crypto.createDecipheriv(algorithm, key, iv);
        
        let decrypted = decipher.update(encryptedData);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        
        const originalName = encryptedFileName.replace('enc_', '').replace(/^\d+-/, '');
        
        res.setHeader('Content-Disposition', `inline; filename="${originalName}"`);
        res.setHeader('Content-Type', 'application/pdf');
        res.send(decrypted);
    } catch (err) {
        res.status(500).send(`
            <h2>Decryption Failed</h2>
            <p>Error: ${err.message}</p>
            <p>This file may not be properly encrypted or keys don't match.</p>
            <a href="/">Go Back</a>
        `);
    }
});

// List all files endpoint
app.get('/files', (req, res) => {
    const files = fs.readdirSync('uploads');
    let html = `
        <h2>Available Files</h2>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .file-item { margin: 10px 0; padding: 10px; border: 1px solid #ddd; }
            .encrypted { background-color: #ffe6e6; }
            .regular { background-color: #e6ffe6; }
            a { margin-right: 10px; text-decoration: none; padding: 5px 10px; background: #007cba; color: white; border-radius: 3px; }
            a:hover { background: #005a87; }
        </style>
    `;
    
    files.forEach(file => {
        const isEncrypted = file.startsWith('enc_') || file.includes('-AES.');
        const fileClass = isEncrypted ? 'encrypted' : 'regular';
        
        html += `
            <div class="file-item ${fileClass}">
                <strong>${file}</strong> ${isEncrypted ? '(Encrypted)' : '(Regular)'}<br>
                <a href="/download/${file}">Download</a>
                <a href="/view/${file}">View Direct</a>
                ${isEncrypted ? `<a href="/decrypt/${file}">Decrypt & View</a>` : ''}
            </div>
        `;
    });
    
    html += '<br><a href="/">Upload New File</a>';
    res.send(html);
});



// Add error handling
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop the server');
});
