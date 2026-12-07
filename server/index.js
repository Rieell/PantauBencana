// Menjalankan API di komputer sendiri: npm run server
// (Di Vercel file ini tidak dipakai; pintu masuknya api/index.js)
// `dotenv/config` harus jadi import pertama supaya isi .env sudah terbaca sebelum app dimuat.
import 'dotenv/config';
import app from './app.js';
import { DB_NAME } from './db-config.js';

const PORT = Number(process.env.API_PORT || 5000);
app.listen(PORT, () => console.log(`API PantauBencana jalan di http://localhost:${PORT} (database: ${DB_NAME})`));
