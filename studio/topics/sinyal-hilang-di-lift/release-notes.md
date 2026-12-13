## Kenapa Sinyal HP Hilang di Dalam Lift? Ini Alasannya

Video kedua belas kanal **JavaScript-28**: penjelasan singkat (2:35) tentang kenapa sinyal HP hilang begitu pintu lift menutup, apa itu sangkar Faraday, kenapa pintu lift bekerja seperti saklar untuk sinyal, dan kenapa HP-nya sendiri tidak rusak.

**Isi**
1. Hook: kamu masuk lift, pintu menutup, dan sinyal HP langsung hilang. Di luar gedung bar sinyalnya masih penuh. Banyak yang mengira HP-nya rusak, atau menyalahkan beton yang terlalu tebal; keduanya hanya sebagian benar. Penyebab sebenarnya adalah ruang logam di sekeliling kamu.
2. Sinyal itu gelombang radio: sinyal HP adalah gelombang radio yang dikirim dari antena menara ke antena kecil di dalam HP. Gelombang ini bisa menembus kaca, tembok, dan beton, meski kekuatannya berkurang. Di dalam HP, antena kecil menangkap gelombang itu dan modem mengubahnya menjadi data. Kalau gelombangnya sampai dengan kuat, bar sinyal penuh; kalau lemah atau terhalang, bar-nya turun. Di dalam lift, gelombangnya bukan cuma terhalang, tetapi dipantulkan.
3. Logam memantulkan sinyal: logam menghantarkan listrik, dan gelombang radio tidak bisa melewatinya begitu saja. Dinding lift dari baja atau aluminium memantulkan gelombang itu kembali ke luar, sehingga di dalam kabin hampir tidak ada sinyal yang tersisa. Sinyal dari HP kamu juga tidak bisa keluar. Ruang logam tertutup seperti ini disebut sangkar Faraday, dan prinsipnya sama dengan microwave: gelombang mikro terkurung di dalam kotak logam.
4. Pintu lift adalah saklarnya: saat pintu terbuka, gelombang radio bisa masuk lewat celah itu, bar sinyal langsung naik lagi, dan HP kembali terhubung. Begitu pintu menutup, sinyalnya hilang lagi dalam hitungan detik. Tombol darurat di lift tetap bisa dipakai karena sistemnya biasanya terhubung lewat kabel atau antena sendiri di luar kabin. Di beberapa gedung, lift juga dipasangi penguat sinyal supaya tetap bisa dipakai menelepon.
5. HP kamu tidak rusak: baterai bisa lebih cepat habis karena HP terus mencari jaringan. Kalau perlu menelepon, keluarlah dari lift sebentar. Kalau gedungnya punya Wi-Fi, kamu juga bisa memakai panggilan Wi-Fi. Kalau sinyalnya hilang sebentar, tidak perlu panik.
6. Ingat tiga hal: logam memantulkan gelombang radio; pintu lift adalah saklarnya, terbuka sinyal masuk dan tertutup sinyal hilang; HP kamu tidak rusak, dan sinyalnya akan kembali begitu kamu keluar. Sinyal hilang di lift bukan tanda HP rusak; itu cuma fisika.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/sinyal-hilang-di-lift/vo/vo.mp3`; 155,1 detik, 4654 frame.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Set 3D: kabin lift (dinding baja, pintu, tombol lantai, indikator dot-matrix, pegangan, tombol darurat), lobi dengan jendela besar dan panorama gedung serta menara seluler di luar, potongan shaft lift, diorama kaca-tembok-beton, sangkar Faraday, microwave, serta atap kabin dengan kotak sambungan, kabel, antena luar, penguat sinyal, dan antena kubah di dalam kabin. Properti: HP (tampilan luar, layar menyala, tampilan tembus pandang dengan antena dan modem, baterai).
- Engine: PBR (GGX, clearcoat, softbox, logam sikat anisotropik), ambient occlusion, depth of field, kabut ketinggian, sprite beruji kedalaman, kamera bezier (`studio/web/engine/rig.js`). HUD dan efek panggung untuk video ini diberikan oleh topik (`look.js`).
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data, Spectral untuk angka pada chip ringkasan; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Penjelasan dalam video ini bersifat umum dan disederhanakan. Kekuatan sinyal di dalam lift bergantung pada material dinding, ukuran celah pintu, posisi menara, dan ada tidaknya penguat sinyal di gedung; tidak semua lift berlaku seperti sangkar Faraday yang sempurna.
- Microwave memakai gelombang mikro berdaya besar pada frekuensi sekitar 2,45 GHz; penyebutannya di video hanya analogi untuk sifat logam yang memantulkan gelombang elektromagnetik, bukan penjelasan tentang cara kerja microwave.
- Panggilan Wi-Fi dan penguat sinyal tidak tersedia di semua gedung dan semua operator.
- Video ini bukan nasihat resmi.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
