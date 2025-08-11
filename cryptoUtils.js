const crypto = require('crypto');
const fs = require('fs');

const algorithm = 'aes-256-cbc';

// Only generate keys if they don't exist
let key, iv;
if (!fs.existsSync('keys/aes-key.txt') || !fs.existsSync('keys/aes-iv.txt')) {
    key = crypto.randomBytes(32);
    iv = crypto.randomBytes(16);
    fs.writeFileSync('keys/aes-key.txt', key.toString('hex'));
    fs.writeFileSync('keys/aes-iv.txt', iv.toString('hex'));
} else {
    key = Buffer.from(fs.readFileSync('keys/aes-key.txt', 'utf8').trim(), 'hex');
    iv = Buffer.from(fs.readFileSync('keys/aes-iv.txt', 'utf8').trim(), 'hex');
}

function encryptFile(inputPath, outputPath) {
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);

    input.pipe(cipher).pipe(output);
}

function decryptFile(inputPath, outputPath) {
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);

    input.pipe(decipher).pipe(output);
}

module.exports = {
    encryptFile,
    decryptFile
};
