## Kenapa HP Tidak Boleh Dibawa ke Kamar Mandi? Ini Alasannya

Video kesebelas kanal **JavaScript-28**: penjelasan singkat (2:36) tentang kenapa HP yang tahan air tetap bisa rusak oleh uap di kamar mandi, apa arti kode IP67 dan IP68, kenapa uap bisa masuk dan mengembun di dalam HP, tanda-tandanya, dan langkah yang benar untuk menjaganya.

**Isi**
1. Hook: banyak dari kita membawa HP ke kamar mandi untuk menonton video sambil mandi. HP bisa rusak tanpa pernah jatuh ke air, cukup karena uap. Banyak yang mengira HP sudah tahan air, jadi aman dibawa mandi; padahal uap air adalah musuh yang paling sering luput diperhitungkan.
2. Tahan air? Belum tentu: kode IP di spesifikasi HP, misalnya IP67 atau IP68. Angka pertama (6) berarti debu tidak bisa masuk sama sekali. Angka kedua (7 atau 8) berarti HP tahan direndam air: 7 berarti 1 meter selama 30 menit, 8 lebih dalam lagi sesuai ketentuan pabrikan. Pengujiannya dilakukan di air bersih yang diam, bukan air panas, bukan air sabun, dan bukan uap; dan hanya berlaku untuk HP baru, karena lem dan karet pelindungnya bisa menua dan mengering.
3. Kenapa uap bisa masuk: uap air terdiri dari molekul yang sangat kecil, jauh lebih kecil daripada tetes air, dan bisa menyusup lewat celah mikroskopis di sekitar tombol, speaker, dan konektor. Saat HP dingin, uap di dalamnya mengembun menjadi tetes air yang menempel di papan mesin. Sabun dan sampo membuat air lebih mudah merembes lewat celah sempit; air panas dan uap membuat lem pelindung lebih cepat melunak dan menua; dan semprotan shower tidak termasuk dalam uji IP67 atau IP68.
4. Tanda-tandanya: suara speaker terdengar pecah atau teredam; lensa kamera berembun dari dalam; layar berkedip, muncul garis, atau warna yang tidak wajar; HP tiba-tiba berhenti mengisi daya atau muncul peringatan ada cairan di konektor. Kalau peringatan itu muncul, cabut charger dan biarkan HP kering sendiri.
5. Yang benar: tinggalkan HP di luar kamar mandi. Kalau memang harus dibawa, jauhkan dari shower dan jangan dipakai dengan tangan basah. Jangan mengisi daya di ruangan yang lembap; gunakan kantong kedap air untuk perlindungan ekstra. Kalau HP terlanjur basah, keringkan dengan kain dan biarkan di tempat berangin. Jangan mengeringkannya dengan pengering rambut, dan jangan menaruhnya di dalam beras.
6. Ingat tiga hal: tahan air bukan berarti tahan uap; uap bisa masuk lewat celah kecil dan mengembun di dalam HP; jaga HP kamu tetap kering, dan biarkan yang basah mengering sendiri.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/hp-di-kamar-mandi/vo/vo.mp3`; 156,0 detik, 4680 frame.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Set 3D: kamar mandi dengan meja wastafel (mip map dan pantulan planar), cermin dengan cahaya LED, bak cuci, partisi kaca berembun dengan tetes air, shower dengan semprotan, uap yang bergerak, serta meja kayu di koridor kering di luar kamar mandi. Properti: HP (tampilan luar, layar menyala, lapisan yang dibongkar, tampilan tembus pandang, dan tetes air di papan mesin), charger dan kabel, tangki uji air dengan penggaris, kantong kedap air, kain, pengering rambut, dan mangkuk berisi beras.
- Engine: PBR (GGX, clearcoat, softbox), ambient occlusion, depth of field, kabut ketinggian, lampu sorot dengan bayangan dan uap volumetrik, sprite beruji kedalaman, kamera bezier (`studio/web/engine/rig.js`). Lapisan bertekstur alpha (embun pada kaca) diurutkan bersama lapisan tembus pandang dan tidak ikut dalam depth pre-pass. HUD dan efek panggung untuk video ini diberikan oleh topik (`look.js`).
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Arti kode IP mengikuti standar IEC 60529: angka pertama 6 berarti kedap debu; angka kedua 7 berarti tahan perendaman sementara di air sampai kedalaman 1 meter selama 30 menit; angka kedua 8 berarti tahan perendaman terus-menerus dengan kondisi yang disepakati antara pabrikan dan pengguna (lebih berat daripada 7). Pengujian dilakukan dengan air bersih; kondisi uji untuk IPX8 ditentukan oleh pabrikan, sehingga kedalaman dan durasinya berbeda untuk tiap model.
- Panduan pabrikan HP (misalnya Apple dan Samsung) menyatakan bahwa ketahanan air tidak bersifat permanen dan bisa berkurang karena keausan normal, serta menyarankan agar HP dijauhkan dari sabun, sampo, air panas, dan uap. Klaim dalam video ini disusun dari standar dan panduan tersebut; ketentuan sebenarnya berbeda untuk tiap model dan pabrikan.
- Video ini bukan nasihat resmi; ikuti petunjuk pabrikan HP kamu dan tempat servis resmi.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
