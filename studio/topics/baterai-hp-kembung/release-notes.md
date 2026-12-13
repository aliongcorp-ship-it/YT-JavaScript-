## Baterai HP Kembung? Jangan Ditusuk! Ini yang Harus Dilakukan

Video kesepuluh kanal **JavaScript-28**: penjelasan singkat (2:39) tentang kenapa baterai HP bisa kembung, tanda-tandanya, langkah yang benar untuk menanganinya, hal-hal yang tidak boleh dilakukan, dan apa yang harus dilakukan kalau HP sudah sangat panas, mendesis, atau berasap.

**Isi**
1. Hook: baterai HP yang kembung itu bukan sekadar rusak. Di dalamnya ada gas yang bisa terbakar. Saran yang sering terdengar justru paling berbahaya: tusuk pakai jarum supaya gasnya keluar. Begitu ditusuk, udara masuk ke dalam sel dan bereaksi dengan lithium; hasilnya bisa api. Tenang, ada langkah yang jauh lebih aman dan bisa langsung dilakukan.
2. Tanda-tandanya: layar atau penutup belakang terangkat dan bodi melengkung; celah tipis di pinggir bodi; HP tidak lagi rata di meja datar dan bisa bergoyang. Waspada juga kalau HP terasa panas, baterai cepat habis, atau muncul bau kimia yang manis. Kalau sampai ada suara mendesis atau asap, itu keadaan darurat.
3. Kenapa baterai bisa kembung: cairan elektrolit di dalam baterai terurai menjadi gas, dan gas itu terjebak di dalam sel yang rapat sehingga baterai menggembung seperti balon. Tiga penyebab yang dibahas: dicharge terlalu lama, apalagi dengan charger murahan (tegangan sel bisa melewati 4,2 volt); suhu panas (di atas 45 derajat, reaksi penghasil gas makin cepat); dan baterai yang sudah tua, pernah terbentur, atau lama disimpan dalam keadaan kosong. Sekali kembung, gasnya tidak bisa dikembalikan: kembung itu permanen.
4. Yang benar, empat langkah: berhenti memakai HP dan cabut dari charger; matikan HP asal bisa dilakukan tanpa menekan bagian yang gembung; lepas casing yang longgar dan letakkan HP di permukaan datar yang tidak mudah terbakar; hubungi service center resmi atau tempat daur ulang baterai, lalu bawa ke sana sesuai petunjuk mereka. Jauhkan dari panas, sinar matahari, anak-anak, dan hewan. Baterai yang kembung hanya boleh diganti oleh teknisi yang terlatih.
5. Jangan lakukan ini: jangan ditekan, dijepit, atau ditumpuk lakban supaya layar kembali rapat; jangan ditusuk, dibongkar paksa, atau dicas sekali lagi; jangan direndam air, dibekukan, atau dibuang ke tong sampah biasa; dan jangan dibawa naik pesawat, karena baterai yang rusak tidak boleh ikut terbang.
6. Kalau sudah terbakar: kalau HP sangat panas, mendesis, atau berasap, menjauhlah dan jangan disentuh. Jangan coba memadamkan sendiri; panggil pemadam kebakaran atau layanan darurat. Kalau tidak ada api, simpan di wadah berisi pasir atau pasir kucing sampai teknisi menjemputnya. Ringkasan: berhenti memakai, jangan ditekan atau ditusuk, dan serahkan pada ahlinya.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/baterai-hp-kembung/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Model 3D: HP dengan baterai yang menggembung (tampilan luar, layar terangkat, dan isi dalamnya), sel baterai pouch, jarum, bantal, pengisi daya dan kabel, penjepit, lakban, obeng, baki air, baki es, tong sampah, pesawat, baki berisi pasir, dan papan nama service center. Semua bertekstur dan berlampu studio.
- Engine: tampilan product film (latar netral dengan satu key light, bloom, chromatic aberration, grade, vignette, dan grain yang ditahan), wipe bab yang bersih, dan progress bar tipis di HUD. Lantai meja memakai mip map supaya garis-garis mat tidak berkedip pada sudut kamera yang landai. HUD dan efek panggung untuk video ini diberikan oleh topik (`look.js`), sehingga engine bawaan tidak berubah untuk video lain.
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Langkah dan angka di video ini merujuk pada panduan keselamatan baterai lithium-ion dari lembaga resmi: EPA Amerika Serikat (baterai kembung adalah baterai yang rusak dan berpotensi terbakar; simpan di wadah berisi pasir atau pasir kucing bila tidak ada ancaman api; jangan dibuang ke tong sampah rumah tangga; hubungi 911 bila ada risiko kebakaran), FAA (baterai yang rusak, cacat, atau ditarik kembali tidak boleh dibawa di bagasi kabin maupun bagasi tercatat), dan dinas kebakaran Negara Bagian New York (jangan coba memadamkan sendiri; tinggalkan area dan hubungi 911). Panduan pabrikan HP, misalnya Apple, juga menyarankan berhenti memakai dan mengisi daya serta menyerahkan penggantian baterai kepada teknisi yang terlatih.
- Angka 4,2 volt (batas tegangan penuh yang umum untuk sel lithium-ion) dan 45 derajat (suhu yang umum dipakai sebagai batas aman) adalah nilai umum; tiap model dan pabrikan bisa berbeda.
- Panduan pemadaman kebakaran baterai lithium-ion tidak seragam di semua lembaga; video ini mengikuti panduan yang paling konservatif, yaitu menjauh dan memanggil petugas darurat.
- Aturan penerbangan dan pembuangan limbah berbahaya berbeda di tiap negara dan maskapai.
- Video ini bukan nasihat resmi; ikuti petunjuk pabrikan HP kamu, tempat servis resmi, dan petugas darurat.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
