## HP Kena Air? Ini yang Harus Dilakukan

Video kesembilan kanal **JavaScript-28**: penjelasan singkat (2:54) tentang apa yang terjadi di dalam HP saat air masuk, tiga mitos yang justru merusak, lima langkah yang benar untuk mengeringkannya, dan apa yang sebenarnya dijamin rating IP67 dan IP68.

**Isi**
1. Hook: HP kamu jatuh ke air? Jangan panik, tapi jangan juga asal bertindak. Banyak yang langsung menaruh HP di dalam beras, padahal itu justru bisa merusaknya. Kabar baiknya, HP basah masih bisa diselamatkan, asal kamu tahu apa yang terjadi di dalamnya. Yang paling penting: segera matikan HP.
2. Air masuk, apa jadinya? Air yang mengandung mineral menghantarkan listrik. Di papan induk yang jaraknya sangat rapat, air menjembatani dua jalur yang seharusnya tidak terhubung: hubung singkat. Kalau HP masih menyala, arusnya lewat air dan komponennya bisa rusak seketika. Setelah airnya kering, mineral yang tertinggal membuat logam berkarat, dan karat itu terus memakan jalur tembaga. Makanya, HP yang tadi normal bisa mati mendadak beberapa hari kemudian.
3. Tiga mitos: (a) beras — dalam pengujian Gazelle 2014, beras kering justru menyerap air paling sedikit (setelah 24 jam: udara terbuka 7,6 ml, silica gel 6,1 ml, beras 4,0 ml), dan partikelnya bisa menyumbat port; (b) pengering rambut — panasnya bisa melelehkan lem pelapis dan mendorong air masuk lebih dalam; (c) dijemur di bawah terik matahari — panasnya sama saja merusak komponen dan baterai. Apple dan Samsung menegaskan: jangan gunakan sumber panas; Apple juga bilang jangan pakai beras.
4. Yang benar, lima langkah: matikan HP dan cabut semua kabel; lepaskan casing lalu seka dengan kain lembut; tepuk-tepuk dengan port menghadap ke bawah; letakkan di tempat kering yang ada aliran udaranya, misalnya di depan kipas berudara sejuk; jangan dicas dulu, tunggu sampai benar-benar kering (minimal 5 jam, bisa sampai 24 jam). Kalau yang masuk air laut, bilas dulu dengan air bersih: air garam paling cepat merusak.
5. IP67 dan IP68 bukan jaminan: rating IP diuji dengan air bersih yang tenang pada perangkat baru. IP67 berarti tahan direndam 1 meter selama 30 menit. IP68 lebih dalam lagi: Samsung 1,5 meter, Apple sampai 6 meter, tergantung model. Ketahanannya tidak permanen: lem dan karet pelapis menipis seiring umur, dan jatuh atau dibongkar bisa membuka celah. Kerusakan akibat air tidak ditanggung garansi, bahkan untuk HP dengan IP68.
6. Ringkasan: matikan secepatnya dan jangan dicas saat masih basah; keringkan dengan udara, bukan dengan panas dan bukan dengan beras; kalau sudah kering tapi tetap bermasalah, bawa ke tempat servis resmi. Simpan video ini, dan ceritakan pengalamanmu di komentar.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/hp-kena-air/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Model 3D: HP dengan isi dalamnya (rangka, papan induk, kamera, baterai), gelas berisi air (air biasa dan air laut), mangkuk beras, pengering rambut, kipas, kain, casing, pengisi daya dan kabel, serta papan sirkuit dengan jalur tembaga, tetesan air, mineral, dan karat. Semua bertekstur dan berlampu studio.
- Engine v5: tampilan product film (latar netral dengan satu key light, bloom, chromatic aberration, grade, vignette, dan grain yang ditahan), wipe bab yang bersih, dan progress bar tipis di HUD. Glass dan air memakai istilah fresnel baru pada material sehingga tepi dan pantulannya tetap terlihat pada benda tembus pandang.
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Langkah dan angka di video ini merujuk pada panduan resmi Apple (peringatan cairan, ketahanan air, dan garansi) serta Samsung (ikon tetes air, kelembapan di port, dan sumber panas), dan pada uji Gazelle 2014 yang dirangkum iFixit. Hasil sebenarnya berbeda untuk tiap model, kondisi perangkat, dan jenis cairan.
- Kedalaman dan durasi IP68 ditentukan oleh pabrikan untuk tiap model; angka 1,5 meter (Samsung) dan 6 meter (Apple) adalah contoh untuk model tertentu, bukan untuk semua HP dengan IP68.
- Video ini bukan nasihat resmi; ikuti petunjuk pabrikan HP kamu dan tempat servis resmi.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
