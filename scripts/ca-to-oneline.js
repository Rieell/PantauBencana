// Mengubah file sertifikat CA (.pem / .crt) menjadi SATU baris dengan baris baru ditulis sebagai \n,
// siap ditempel ke Environment Variable DB_CA di Vercel.
//
// Pemakaian:  npm run ca-oneline -- "C:\path\ke\ca.pem"
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Pemakaian: npm run ca-oneline -- "path/ke/ca.pem"');
  process.exit(1);
}

let isi;
try {
  isi = fs.readFileSync(file, 'utf8');
} catch (err) {
  console.error(`File tidak bisa dibaca: ${err.message}`);
  process.exit(1);
}

if (!isi.includes('BEGIN CERTIFICATE') || !isi.includes('END CERTIFICATE')) {
  console.error('Isi file bukan sertifikat (tidak ditemukan -----BEGIN CERTIFICATE-----).');
  process.exit(1);
}

const satuBaris = isi.replace(/\r/g, '').trim().split('\n').map((b) => b.trim()).filter(Boolean).join('\\n');

console.log('\nSalin SEMUA teks di antara dua garis ini ke kolom Value untuk DB_CA (tanpa tanda kutip):\n');
console.log('-------------------------------------------------------');
console.log(satuBaris);
console.log('-------------------------------------------------------\n');
