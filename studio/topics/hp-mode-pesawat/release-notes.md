## Kenapa HP Tidak Boleh Dipakai di Pesawat?

Video ketujuh kanal **JavaScript-28**: penjelasan singkat (2:36) tentang asal-usul larangan memakai HP di pesawat, kenapa alasan lamanya hampir tidak berlaku lagi, apa yang sebenarnya dimatikan oleh mode pesawat, dan ke mana aturannya bergerak.

**Isi**
1. Hook: sebentar lagi lepas landas, HP diminta masuk mode pesawat. Kenapa harus begitu? Jawabannya lebih tua dari HP itu sendiri, dan alasan utamanya bukan keamanan pesawat, melainkan jaringan di darat.
2. Dulu (1991): HP masih barang baru — besar, antena panjang, sinyal kuat. Jaringannya dirancang untuk HP yang diam di satu tempat. Dari udara, satu HP bisa terlihat oleh banyak menara sekaligus dan berpindah-pindah dengan cepat, sehingga jaringan di darat bisa kacau. Regulator Amerika Serikat lalu melarang HP dipakai selama terbang; negara lain mengikuti dan aturan itu tidak pernah dicabut.
3. Sekarang: HP jauh lebih pintar, sinyalnya kecil, dan satu menara bisa mengatur ratusan HP sekaligus. Riset menunjukkan HP modern hampir tidak mengganggu alat navigasi pesawat. Pengecualiannya: di Amerika Serikat sinyal 5G (sekitar 3,7–3,98 GHz) berdekatan dengan pita radio altimeter (sekitar 4,2–4,4 GHz). Maskapai diminta memperbarui altimeter dan 5G dibatasi di sekitar bandara. Risikonya ada, tapi kecil.
4. Mode pesawat mematikan semua pemancar: seluler, WiFi, Bluetooth. GPS tidak dimatikan karena hanya menerima sinyal satelit. Setelah terbang, WiFi boleh dinyalakan lagi; internet di pesawat datang dari satelit atau jaringan darat, bukan dari menara seluler biasa.
5. Kenapa masih dilarang: risikonya kecil tapi taruhannya besar — ratusan orang di dalam pesawat. Alasan yang lebih sederhana: agar kamu mendengar pengumuman keselamatan dan tidak sibuk mencari sinyal. Cara paling aman tetap sama: aktifkan mode pesawat, lalu nyalakan WiFi jika perlu.
6. Ke depannya: di Eropa maskapai sudah boleh menyediakan 5G di dalam pesawat dengan pemancar kecil di kabin. Jadi ini aturan lama yang masih dipakai, demi keamanan.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/hp-mode-pesawat/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Model 3D: pesawat berbadan lebar dengan livery, menara seluler rangka merah-putih, satelit, HP 1991, dan HP modern; semuanya bertekstur dan berlampu studio.
- Engine v4: lens stack (bloom + anamorphic streak, chromatic aberration, grade, vignette, grain), light sweep pada wipe bab, dan progress bar tipis di HUD.
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada objek 3D (logo JS di ekor pesawat) dan di HUD.

**Catatan**
- Jumlah menara (5), jumlah HP per menara (300), jumlah penumpang (180), dan ukuran antena di dalam video adalah ilustrasi untuk menjelaskan konsep.
- Pita frekuensi yang ditampilkan (5G 3,7–3,98 GHz dan radio altimeter 4,2–4,4 GHz) adalah pita yang berlaku di Amerika Serikat; ketentuan di negara lain bisa berbeda.
- Aturan tiap negara dan maskapai bisa berbeda; video ini bukan nasihat hukum atau keselamatan penerbangan — ikuti petunjuk awak kabin.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
