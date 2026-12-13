## HP Bekas: 7 Hal yang Harus Dicek Sebelum Membeli

Video keenam belas kanal **JavaScript-28**: panduan singkat (2:46) tentang tujuh hal yang perlu dicek sebelum membeli HP bekas — layar, baterai, port, suara, kamera, IMEI, dan reset.

**Isi**
1. Hook: HP bekas bisa terlihat mulus di etalase, tapi kerusakan yang paling mahal justru tidak terlihat. Sebelum membayar, ada tujuh hal yang wajib kamu cek sendiri. Ceknya hanya butuh beberapa menit, dan bisa menyelamatkan kamu dari penyesalan.
2. Layar — putih, hitam, sentuh: tampilkan layar putih polos, lalu hitam polos. Cari titik mati, garis, bercak kekuningan, atau bayangan menu lama yang menempel permanen. Bayangan itu disebut burn-in, dan biasanya muncul di layar AMOLED yang sudah berumur. Lalu geser jari ke seluruh permukaan layar, termasuk keempat sudutnya. Sentuhannya harus responsif di semua bagian, dan layar tidak boleh bergerak sendiri.
3. Baterai dan port: di iPhone, buka pengaturan baterai dan lihat kondisi baterainya. Kalau kapasitasnya di bawah 80 %, daya tahannya sudah terasa pendek. Di Android, angkanya jarang ditampilkan, jadi uji langsung: cas sebentar, dan lihat apakah dayanya naik normal. Ketiga, port charger. Colokkan kabel, lalu goyangkan sedikit ujungnya. Kalau pengisian daya terputus-putus, berarti portnya sudah aus. Perhatikan juga apakah HP cepat panas saat dicas.
4. Suara dan kamera: putar musik dengan volume penuh, lalu rekam suara kamu sendiri dan putar kembali. Speaker yang pecah atau mikrofon yang berderau bisa menandakan HP pernah kena air. Kelima, kamera. Ambil foto objek dekat, lalu objek jauh. Fokusnya harus cepat, dan hasil fotonya tidak boleh buram atau berbintik. Tekan juga tombol power dan volume beberapa kali. Semuanya harus terasa mantap. Coba juga sensor sidik jari dan pengenalan wajah. Keduanya harus langsung bekerja.
5. IMEI dan akun: ketik kode *#06# di aplikasi telepon. Nomor itu harus sama dengan yang tertera di dus atau di baki kartu SIM. Lalu pasang kartu SIM kamu sendiri. Kalau sinyalnya muncul dan bisa menelepon, berarti IMEI-nya tidak diblokir. Ketujuh, akun. Minta penjual melakukan reset ke setelan pabrik di depan mata kamu. Setelah reset, HP harus bisa disiapkan tanpa meminta akun pemilik lama. Kalau diminta, batalkan.
6. Ringkasan dan tips: jadi, urutannya: layar, baterai, port, suara, kamera, IMEI, lalu reset. Kalau penjual menolak satu saja dari pengecekan itu, lebih baik cari unit lain. Cek sendiri, jangan terburu-buru, dan HP bekas pun bisa jadi pilihan yang aman. Selamat berburu HP bekas, dan sampai jumpa di video berikutnya.

**Teknis**
- Naskah: `script.json`, 29 kalimat, 346 kata.
- Voice-over: `vo/vo.mp3`; 166,4 detik, 4992 frame. edge-tts `id-ID-ArdiNeural`, `+4%`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Set 3D: meja toko dari kayu ek dengan alas felt di depan dinding rak berisi dus HP, diterangi lampu gantung hangat; enam zona (hook, screen, battery, sound, imei, sum) dengan properti: dudukan display, label harga, dus dengan stiker IMEI, baki dan kartu SIM, jari, tanaman, papan daftar cek, dan kabel cas.
- Engine: PBR (GGX, clearcoat, softbox), ambient occlusion, pantulan lantai, sprite beruji kedalaman, kamera bezier (`studio/web/engine/rig.js`). HUD dan efek panggung untuk video ini diberikan oleh topik (`look.js`).
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Nomor IMEI pada layar, dus, dan baki SIM (358912104736511) adalah angka contoh buatan dengan digit cek Luhn yang valid, bukan nomor unit sungguhan.
- Ambang 80 % untuk kondisi baterai mengikuti kebiasaan yang umum dipakai pada iPhone; tampilan dan menu di tiap model HP bisa berbeda.
- Gambar dalam video ini adalah ilustrasi: layar, baterai, sinyal, dan hasil foto bukan hasil pengukuran.
- Penjelasan dalam video ini bersifat umum dan disederhanakan; video ini bukan nasihat resmi.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
