// Mengimpor database/pantaubencana.sql ke database yang diatur di .env (lokal atau cloud).
//
// Pemakaian:
//   npm run db:import                 -> impor ke database di .env (batal kalau tabel sudah ada)
//   npm run db:import -- --reset      -> HAPUS tabel data_bencana, users, wilayah lalu impor ulang
//   npm run db:import -- path/lain.sql
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { DB_NAME, opsiKoneksi } from '../server/db-config.js';

const args = process.argv.slice(2);
const reset = args.includes('--reset');
const fileArg = args.find((a) => !a.startsWith('--'));
const sqlPath = path.resolve(fileArg || 'database/pantaubencana.sql');

if (!fs.existsSync(sqlPath)) {
  console.error(`File SQL tidak ditemukan: ${sqlPath}`);
  process.exit(1);
}
if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  console.error('DB_NAME hanya boleh berisi huruf, angka, dan underscore.');
  process.exit(1);
}

const sql = fs.readFileSync(sqlPath, 'utf8').replace(/^\uFEFF/, '');
const { host, port, user } = opsiKoneksi();
console.log(`Menghubungkan ke ${host}:${port} sebagai ${user} ...`);

let conn;
try {
  conn = await mysql.createConnection({ ...opsiKoneksi(), multipleStatements: true });
} catch (err) {
  console.error(`\nGAGAL terhubung: ${err.code || ''} ${err.message}`);
  console.error('Cek DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_SSL (dan DB_CA kalau dipakai) di file .env.');
  process.exit(1);
}

try {
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`);
  } catch (err) {
    console.warn(`(Database tidak dibuat otomatis: ${err.code}. Dilanjutkan dengan database yang sudah ada.)`);
  }
  await conn.query(`USE \`${DB_NAME}\``);

  const [ada] = await conn.query("SHOW TABLES WHERE Tables_in_" + DB_NAME + " IN ('data_bencana','users','wilayah')");
  if (ada.length && !reset) {
    console.error(`\nDibatalkan: database "${DB_NAME}" sudah berisi tabel (${ada.map((r) => Object.values(r)[0]).join(', ')}).`);
    console.error('Supaya data tidak ganda, impor tidak dijalankan. Untuk menimpa SEMUA data (termasuk akun pengguna), jalankan:');
    console.error('  npm run db:import -- --reset');
    process.exit(1);
  }
  if (ada.length && reset) {
    console.log('Mode --reset: menghapus tabel lama ...');
    await conn.query('DROP TABLE IF EXISTS `data_bencana`, `users`, `wilayah`');
  }

  console.log(`Mengimpor ${path.basename(sqlPath)} (${(sql.length / 1024 / 1024).toFixed(1)} MB). Mohon tunggu ...`);
  const mulai = Date.now();
  await conn.query(sql);

  const [[a]] = await conn.query('SELECT COUNT(*) AS n FROM data_bencana');
  const [[b]] = await conn.query('SELECT COUNT(*) AS n FROM users');
  const [[c]] = await conn.query('SELECT COUNT(*) AS n FROM wilayah');
  console.log(`\nSELESAI dalam ${((Date.now() - mulai) / 1000).toFixed(1)} detik.`);
  console.log(`  data_bencana : ${a.n} baris`);
  console.log(`  users        : ${b.n} baris`);
  console.log(`  wilayah      : ${c.n} baris`);
} catch (err) {
  console.error(`\nGAGAL mengimpor: ${err.code || ''} ${err.message}`);
  process.exitCode = 1;
} finally {
  await conn.end();
}
