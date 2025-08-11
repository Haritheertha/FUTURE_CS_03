# 🔐 Secure File Sharing System (Node.js + AES Encryption)

This is a simple, secure file sharing system built using **Node.js**, **Express.js**, and **AES-256-CBC encryption**.

## 🚀 Features

- Upload and encrypt files with AES-256 before saving
- Download and decrypt encrypted files
- Frontend interface using HTML
- Basic key management using stored AES key and IV

## 🛠 Tech Stack

- Node.js, Express.js
- Multer (file uploads)
- Built-in Crypto module (AES)
- HTML/CSS (Frontend)

## 📁 Folder Structure

- `uploads/` — Encrypted files
- `keys/` — AES key and IV (for demo only)
- `public/` — Frontend
- `cryptoUtils.js` — Encryption/decryption logic
- `server.js` — Main server

## ▶️ How to Run

```bash
npm install
node server.js
