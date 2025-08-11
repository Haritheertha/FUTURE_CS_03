```markdown
# 🔐 Security Overview: Secure File Sharing System

## 🧪 Encryption Details

- **Algorithm:** AES-256-CBC
- **Key Size:** 256 bits (32 bytes)
- **IV Size:** 128 bits (16 bytes)
- **Library Used:** Node.js built-in Crypto module

## 🔐 Key Management

- AES key and IV are generated once and stored in `keys/` directory.
- On each server restart, the same key and IV are loaded to ensure consistent encryption/decryption.
- For demo purposes, key and IV are stored in plaintext. In production:
  - Keys should be stored securely (e.g., using AWS KMS, Vault, or environment variables).
  - Avoid hardcoding or storing keys in version control.

## ✅ Security Practices Followed

- Files are encrypted immediately after upload.
- Unencrypted versions are deleted after encryption.
- Downloaded files are decrypted temporarily and auto-deleted after sending.

## ⚠️ Limitations

- No user authentication
- No file ownership or access control
- No secure key storage

This project is meant for learning purposes only.