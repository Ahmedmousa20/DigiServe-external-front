import * as CryptoJS from 'crypto-js';

const SECRET_KEY = CryptoJS.enc.Utf8.parse('12345678901234567890123456789012'); // 32 chars = 256 bits
const IV = CryptoJS.enc.Utf8.parse('1234567890123456'); // 16 chars = 128 bits

export function encryptJson(data: any): string {
  const jsonString = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(jsonString, SECRET_KEY, {
    iv: IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString(); // base64 string
}
