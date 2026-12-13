## Kenapa HP Cepat Panas? Ini yang Terjadi di Dalamnya

Video kelima kanal **JavaScript-28**: penjelasan singkat (2:48) tentang kenapa HP cepat panas, ke mana panasnya pergi, kapan harus khawatir, dan kebiasaan kecil yang bisa membantu.

**Isi**
1. Hook: HP kamu cepat panas? Tenang, itu tidak selalu berbahaya. Tapi ada alasannya kenapa suhunya bisa menembus 40°C.
2. Empat sumber panas: chip (CPU dan GPU — yang terbesar), baterai (saat dicas), layar (makin terang, makin banyak daya), dan modem (saat sinyal lemah, HP menaikkan daya pancarnya).
3. Fisika sederhana: energi tidak bisa hilang. Daya listrik yang masuk berubah jadi kerja yang berguna dan panas; saat main game berat, satu HP bisa menghabiskan 3–6 watt. Transistor yang lebih cepat butuh tegangan lebih tinggi, jadi HP yang makin kencang juga makin panas.
4. Ke mana perginya: HP tidak punya kipas. Panas merambat lewat konduksi dari chip ke pelat logam sampai ke permukaan. Vapor chamber — pelat tembaga tipis berisi sedikit cairan — menguap di dekat chip, menyebar, lalu mengembun di bagian yang lebih dingin, sehingga panas tersebar jauh lebih cepat. Dari permukaan, panas pindah ke udara lewat konveksi; karena itu casing tebal atau bantal bisa menahannya.
5. Kapan bahaya: panas terus-menerus mempercepat penuaan baterai. Apple, misalnya, menyarankan HP dipakai di suhu udara di bawah 35°C. Chip punya pengaman: saat terlalu panas, HP menurunkan kecepatan prosesor (throttling), sehingga game tersendat. Pemicunya: main game sambil dicas, ruangan panas, atau baterai yang sudah tua. Tanda bahaya: peringatan suhu atau baterai menggembung — berhenti pakai dan bawa ke tempat servis.
6. Solusi: lepas casing saat main game berat atau mengisi daya, jangan mengisi daya di bawah bantal atau di tempat tertutup, turunkan kecerahan layar, matikan fitur yang tidak dipakai, dan aktifkan mode pesawat di tempat tanpa sinyal. Jadi, HP cepat panas itu normal, selama panasnya masih bisa keluar.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/hp-cepat-panas/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Tampilan termal: peta panas Ironbow dihitung per-piksel di `pro3d.js` dari titik-titik panas di dalam HP.
- Watermark JavaScript ada pada objek 3D (label JS di punggung HP) dan di HUD.
- Caption dan animasi disinkronkan dari `vo/vo.json`.

**Catatan**
- Angka kapasitas baterai, watt, dan suhu di dalam video adalah ilustrasi untuk menjelaskan konsep; kondisi tiap HP bisa berbeda.
- Batas 35°C adalah saran Apple untuk suhu udara saat iPhone dipakai.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
