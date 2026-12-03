## Kenapa 0.1 + 0.2 ≠ 0.3 di JavaScript?

Video kedua kanal **JavaScript-28**: penjelasan singkat (2:33) tentang angka desimal di JavaScript.

**Isi**
1. Hook: `0.1 + 0.2` menghasilkan `0.30000000000000004`, bukan `0.3`.
2. Dunia biner: komputer hanya menyimpan 0 dan 1; 0.1 menjadi pecahan biner yang berulang.
3. 64 bit: 1 bit tanda, 11 bit eksponen, 52 bit angka; 0.1 dan 0.2 disimpan sedikit lebih besar, 0.3 sedikit lebih kecil.
4. Akibatnya: `0.1 + 0.2 === 0.3` bernilai `false`; selisihnya sekitar 5,55 × 10⁻¹⁷.
5. Tiga cara aman: pembulatan (`toFixed`, ×100 lalu ÷100), bilangan bulat (sen), toleransi (`Number.EPSILON`); `decimal.js` untuk aplikasi uang.
6. Insight: bukan bug JavaScript; Python, Java, C, dan Go menghasilkan angka yang sama (standar IEEE 754).

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts), tersimpan di `studio/topics/nol-koma-satu/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode (Canvas 2D), tanpa gambar hasil generasi.
- Caption dan animasi disinkronkan dari `vo/vo.json`.
