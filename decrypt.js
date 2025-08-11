const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const algorithm = 'aes-256-cbc';

// Read the encryption keys
const key = Buffer.from(fs.readFileSync('keys/aes-key.txt', 'utf8').trim(), 'hex');
const iv = Buffer.from(fs.readFileSync('keys/aes-iv.txt', 'utf8').trim(), 'hex');

function decryptFile(encryptedFilePath, outputPath) {
    return new Promise((resolve, reject) => {
        try {
            const encryptedData = fs.readFileSync(encryptedFilePath);
            const decipher = crypto.createDecipheriv(algorithm, key, iv);
            
            let decrypted = decipher.update(encryptedData);
            decrypted = Buffer.concat([decrypted, decipher.final()]);
            
            fs.writeFileSync(outputPath, decrypted);
            console.log(`File decrypted successfully: ${outputPath}`);
            resolve(outputPath);
        } catch (err) {
            console.error('Decryption failed:', err.message);
            reject(err);
        }
    });
}

function tryDecryptWithDifferentKeys(encryptedFilePath, outputPath) {
    // Try with current keys first
    return decryptFile(encryptedFilePath, outputPath)
        .catch(() => {
            // If that fails, try with old keys if they exist
            if (fs.existsSync('keys/key.txt') && fs.existsSync('keys/iv.txt')) {
                console.log('Trying with alternative keys...');
                const oldKey = Buffer.from(fs.readFileSync('keys/key.txt', 'utf8').trim(), 'hex');
                const oldIv = Buffer.from(fs.readFileSync('keys/iv.txt', 'utf8').trim(), 'hex');
                
                try {
                    const encryptedData = fs.readFileSync(encryptedFilePath);
                    const decipher = crypto.createDecipheriv(algorithm, oldKey, oldIv);
                    
                    let decrypted = decipher.update(encryptedData);
                    decrypted = Buffer.concat([decrypted, decipher.final()]);
                    
                    fs.writeFileSync(outputPath, decrypted);
                    console.log(`File decrypted successfully with alternative keys: ${outputPath}`);
                    return Promise.resolve(outputPath);
                } catch (err) {
                    return Promise.reject(new Error('Failed to decrypt with both key sets'));
                }
            } else {
                return Promise.reject(new Error('No alternative keys found'));
            }
        });
}

// Get command line arguments
const args = process.argv.slice(2);
if (args.length < 1) {
    console.log('Usage: node decrypt.js <encrypted-file-name>');
    console.log('Example: node decrypt.js 1754386382409-AES.pdf');
    process.exit(1);
}

const encryptedFileName = args[0];
const encryptedFilePath = path.join('uploads', encryptedFileName);
const outputFileName = encryptedFileName.replace(/^\d+-/, '').replace('-AES', '_decrypted');
const outputPath = path.join('uploads', outputFileName);

// Check if encrypted file exists
if (!fs.existsSync(encryptedFilePath)) {
    console.error(`Encrypted file not found: ${encryptedFilePath}`);
    process.exit(1);
}

// Decrypt the file
tryDecryptWithDifferentKeys(encryptedFilePath, outputPath)
    .then(() => {
        console.log(`\nDecryption complete!`);
        console.log(`Original file: ${encryptedFilePath}`);
        console.log(`Decrypted file: ${outputPath}`);
        console.log(`\nYou can now open: ${outputPath}`);
    })
    .catch((err) => {
        console.error('Failed to decrypt file:', err.message);
        console.log('\nTroubleshooting tips:');
        console.log('1. Make sure the file was encrypted with this system');
        console.log('2. Check if the encryption keys are correct');
        console.log('3. Verify the file is not corrupted');
    });