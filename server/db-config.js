// Pengaturan koneksi database, dipakai bersama oleh API (server/db.js) dan skrip di folder scripts/.
// Semua nilai dibaca dari environment variables (lihat .env.example).

const benar = (v) => ['true', '1', 'yes', 'on'].includes(String(v ?? '').trim().toLowerCase());

export const IS_VERCEL = Boolean(process.env.VERCEL);
export const IS_PRODUCTION = IS_VERCEL || process.env.NODE_ENV === 'production';
export const DB_NAME = (process.env.DB_NAME || 'pantaubencana').trim();

// DB_CA ditulis satu baris dengan baris baru diganti \n. Di sini dikembalikan ke format sertifikat PEM asli.
// Tanda kutip di awal/akhir (sering ikut ter-paste) dan karakter \r dibuang otomatis.
export function bacaSertifikatCA(mentah = process.env.DB_CA) {
  let ca = String(mentah ?? '').trim();
  if (!ca) return undefined;
  if ((ca.startsWith('"') && ca.endsWith('"')) || (ca.startsWith("'") && ca.endsWith("'"))) {
    ca = ca.slice(1, -1);
  }
  ca = ca.replace(/\\r/g, '').replace(/\r/g, '').replace(/\\n/g, '\n').trim();
  if (!ca.includes('BEGIN CERTIFICATE') || !ca.includes('END CERTIFICATE')) {
    console.warn('[PERINGATAN] DB_CA tidak terlihat seperti sertifikat (tidak ada BEGIN/END CERTIFICATE). Cek kembali isinya.');
  }
  return ca + '\n';
}

export function bacaSsl() {
  if (!benar(process.env.DB_SSL)) return undefined;
  const ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  const ca = bacaSertifikatCA();
  // Kalau DB_CA kosong, Node memakai daftar CA bawaan (cukup untuk TiDB Cloud dan penyedia lain yang memakai CA publik).
  if (ca) ssl.ca = ca;
  return ssl;
}

// Opsi dasar koneksi (tanpa nama database, supaya skrip impor bisa membuat database-nya dulu)
export function opsiKoneksi() {
  return {
    host: (process.env.DB_HOST || 'localhost').trim(),
    port: Number(process.env.DB_PORT || 3306),
    user: (process.env.DB_USER || 'root').trim(),
    password: process.env.DB_PASSWORD || '',
    ssl: bacaSsl(),
    connectTimeout: 15000,
  };
}
