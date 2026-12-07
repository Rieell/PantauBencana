// Membuat hash bcrypt untuk password admin, lalu mencetak perintah UPDATE siap pakai.
//
// Pemakaian:
//   npm run hash-password -- "PasswordBaruYangKuat"
//   npm run hash-password -- "PasswordBaruYangKuat" "email-admin@contoh.com"
//
// Email bawaan adalah akun admin dari pantaubencana.sql (admin@gmail.com).
import bcrypt from 'bcryptjs';

const [password, emailArg] = process.argv.slice(2);
const email = (emailArg || 'admin@gmail.com').trim().toLowerCase();

if (!password) {
  console.error('Password belum diisi.\n');
  console.error('Contoh:');
  console.error('  npm run hash-password -- "PasswordBaruYangKuat"');
  console.error('  npm run hash-password -- "PasswordBaruYangKuat" "email-admin@contoh.com"');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Password minimal 8 karakter.');
  process.exit(1);
}
if (/['"\\;]/.test(email)) {
  console.error('Email mengandung karakter yang tidak diizinkan.');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);

console.log('\nHash berhasil dibuat. Jalankan perintah SQL berikut di database (TiDB Cloud SQL Editor / DBeaver / phpMyAdmin):\n');
console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = '${email}' AND role = 'admin';\n`);
console.log('Berhasil kalau hasilnya "1 row affected" (atau "Rows matched: 1").');
console.log('Kalau hasilnya 0 baris, berarti email admin-nya tidak cocok dengan data di tabel users.\n');
