import mysql from 'mysql2/promise';
import { DB_NAME, IS_VERCEL, opsiKoneksi } from './db-config.js';

// Di Vercel setiap instance fungsi membuat pool sendiri, jadi dibuat kecil agar tidak menghabiskan
// batas koneksi database gratis.
export const pool = mysql.createPool({
  ...opsiKoneksi(),
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: IS_VERCEL ? 3 : 10,
  maxIdle: IS_VERCEL ? 1 : 10,
  idleTimeout: 30000,
  enableKeepAlive: true,
});

export { DB_NAME };
