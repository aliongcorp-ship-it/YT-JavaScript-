## Layar LCD vs AMOLED: Apa Bedanya dan Mana yang Cocok?

Video kelima belas kanal **JavaScript-28**: penjelasan singkat (2:58) tentang cara kerja layar LCD dan AMOLED, bedanya saat dipakai, dan mana yang cocok untuk tiap kebutuhan.

**Isi**
1. Hook: dua HP bisa menampilkan gambar yang sama, tapi layarnya belum tentu sama. Ada dua jenis layar yang paling umum di HP: LCD dan AMOLED. Keduanya terlihat mirip, tapi cara kerjanya sangat berbeda. Salah pilih, mata cepat lelah, baterai boros, atau layar cepat rusak.
2. LCD — lampu latar: LCD adalah singkatan dari liquid crystal display, atau layar kristal cair. Di belakang layarnya ada lampu latar yang terus menyala. Cahaya itu melewati kristal cair, lalu filter warna, dan baru sampai ke mata. Karena lampunya selalu menyala, hitam di layar LCD tidak pernah benar-benar hitam, melainkan abu-abu gelap. Tapi gambar diam tidak meninggalkan bayangan permanen, cahayanya stabil tanpa kedipan, dan HP dengan layar LCD juga biasanya lebih murah.
3. AMOLED — piksel menyala: setiap pikselnya menghasilkan cahaya sendiri, tanpa lampu latar. Saat layar menampilkan hitam, pikselnya benar-benar mati, dan hitamnya pun pekat. Kontrasnya jadi jauh lebih tinggi, dan warnanya terlihat lebih hidup. Tanpa lapisan lampu, layar AMOLED juga bisa lebih tipis. Tapi gambar diam terlalu lama bisa meninggalkan bayangan permanen, atau burn-in.
4. Bedanya saat dipakai: pertama, baterai. LCD memakai daya yang hampir sama, apa pun tampilannya; AMOLED lebih hemat saat gambar gelap, tetapi saat gambar putih terang bisa sama borosnya, bahkan lebih. Kedua, di bawah sinar matahari, AMOLED kelas atas umumnya lebih terang. Ketiga, untuk mata: sebagian layar AMOLED meredup dengan berkedip sangat cepat, dan orang yang sensitif bisa cepat lelah; LCD biasanya lebih stabil. Keempat, harga: AMOLED lebih mahal diproduksi, dan biaya ganti layarnya juga lebih tinggi.
5. Mana yang cocok: kalau sering menonton film, main game, atau suka mode gelap, AMOLED lebih memuaskan. Kalau sering membaca lama, atau ingin HP yang lebih terjangkau, LCD sudah cukup. Tipsnya: lihat langsung layarnya di toko, terutama di ruangan gelap, lalu bandingkan warna hitamnya. Untuk AMOLED, hindari gambar diam di kecerahan penuh terlalu lama.
6. Ringkasan dan tips: tiga hal yang perlu diingat. LCD memakai lampu latar; hitamnya abu-abu, tapi tahan gambar diam dan lebih murah. AMOLED menghasilkan cahaya dari tiap piksel; hitamnya pekat dan lebih tipis, tapi bisa burn-in. Pemakaianmu yang menentukan: mode gelap menghemat baterai di AMOLED, tetapi tidak di LCD. Jadi, pilih sesuai kebutuhan kamu, bukan sekadar mengikuti tren.

**Teknis**
- Naskah: `script.json`, 34 kalimat, 380 kata, tanpa angka.
- Voice-over: `vo/vo.mp3`; 178,3 detik, 5350 frame. edge-tts `id-ID-ArdiNeural`, `+4%`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Set 3D: showroom layar gelap di depan dinding kisi dengan LED strip di kaki dinding dalam warna bab, enam zona — dua HP di atas dudukan (hook), LCD yang dibongkar lapisannya (lampu latar, kristal cair, filter warna, kaca depan) dengan bola mata, dinding piksel AMOLED yang diperbesar dengan model LCD di sebelahnya, dua HP dalam pemakaian (tumpukan koin daya, matahari, mata), meja toko, dan meja ringkasan.
- Engine: PBR (GGX, clearcoat, softbox), ambient occlusion, depth of field, pantulan lantai, sprite beruji kedalaman, kamera bezier (`studio/web/engine/rig.js`). HUD dan efek panggung untuk video ini diberikan oleh topik (`look.js`).
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data, Spectral untuk angka pada chip ringkasan; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Naskah tidak memuat angka; semua perbandingan bersifat kualitatif.
- Gambar dalam video ini adalah ilustrasi: warna, kecerahan, dan jumlah koin bukan hasil pengukuran.
- Kedipan pada layar AMOLED diperagakan dalam gerak lambat supaya terlihat; kedipan aslinya jauh lebih cepat.
- Penjelasan dalam video ini bersifat umum dan disederhanakan; spesifikasi tiap model HP bisa berbeda.
- Video ini bukan nasihat resmi.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
