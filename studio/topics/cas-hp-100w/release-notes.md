## Apa Jadinya Kalau HP Dicas Pakai Charger Laptop 100W?

Video ketiga kanal **JavaScript-28**: penjelasan singkat (2:33) tentang apa yang terjadi saat HP dicas dengan charger laptop 100 W.

**Isi**
1. Hook: charger laptop 100 W dipakai ngecas HP — aman atau meledak?
2. 100 watt itu kapasitas, bukan tekanan: charger punya menu daya, HP yang memilih.
3. Negosiasi lewat dua pin kecil (CC): charger menawarkan 5/9/15/20 V, HP memesan 9 V 2 A, charger mengirim 18 W.
4. Di dalam HP: chip pengisi daya menurunkan 9 V menjadi sekitar 4 V dan mengatur arus (besar saat kosong, mengecil saat hampir penuh, berhenti saat penuh, turun saat HP panas).
5. Lebih cepat atau tidak? Tergantung HP-nya: 100 W vs 5 W (sekitar 1,5 jam vs 3 jam), tetapi HP hanya mengambil sesuai kemampuannya (misalnya 18 W atau 27 W).
6. Insight: watt besar di charger adalah kemampuan, bukan ancaman. Pakai kabel USB-C yang bagus (5 A) dan charger asli atau bersertifikat.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts), tersimpan di `studio/topics/cas-hp-100w/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/r3d.js`, three.js) dan lapisan 2D dengan Canvas 2D; tanpa gambar hasil generasi.
- Caption dan animasi disinkronkan dari `vo/vo.json`.

Catatan: angka "1,5 jam vs 3 jam" dan "sekitar 4 V" adalah contoh ilustratif, bukan hasil pengukuran.
