## Kenapa Baterai HP Sekarang Tidak Bisa Dilepas?

Video keenam kanal **JavaScript-28**: penjelasan singkat (2:44) tentang kenapa baterai HP yang dulu bisa dilepas sekarang hampir semuanya tertutup rapat, tiga alasan teknik di baliknya, konsekuensinya, dan perubahan aturan yang akan datang.

**Isi**
1. Hook: dulu baterai HP bisa dilepas, sekarang hampir tidak ada. Jawabannya bukan karena produsen malas — ada tiga alasan teknik.
2. HP zaman dulu: tutup belakang plastik dibuka dengan kuku, baterai tinggal diangkat dan diganti dengan baterai cadangan yang sudah dicas. Selesai dalam dua menit, tanpa alat dan tanpa biaya. Syaratnya: baterai punya rumah sendiri, pengunci, dan kontak yang kuat. Semua itu memakan ruang dan meninggalkan celah untuk air, debu, dan tekanan.
3. HP sekarang: satu blok tertutup rapat — punggung kaca, rangka logam, semua direkat lem. Baterainya sel kantong tipis yang menempel langsung di rangka. Tidak ada pengunci, tutup, atau celah.
4. Tiga alasan: (1) tahan air dan debu — air cukup ditahan di satu garis lem di sekeliling HP; IP68 berarti debu tidak bisa masuk dan HP tahan direndam sekitar 1,5 m selama 30 menit. (2) Ruang — tanpa rumah baterai dan tutup plastik, setiap milimeter bisa dipakai; HP lebih tipis atau baterainya lebih besar. (3) Material — kaca dan logam terlihat lebih premium, kaca bisa ditembus gelombang pengisi daya nirkabel sedangkan logam tidak, tetapi kaca yang kaku tidak bisa dijadikan tutup yang dibuka-tutup.
5. Konsekuensinya: baterai lithium-ion pasti menua; setelah ratusan kali dicas kapasitasnya turun. Baterai yang direkat lem harus dipanaskan dan ditarik pelan-pelan; salah tarik, sel bisa tertusuk dan terbakar. Karena itu banyak yang membeli HP baru, padahal sering kali hanya baterainya yang rusak. Mulai Februari 2027, Uni Eropa mewajibkan baterai yang bisa dilepas dan diganti sendiri.
6. Penutup: baterai yang tidak bisa dilepas bukan sekadar tren, melainkan konsekuensi dari HP yang tipis, tahan air, dan bisa diisi daya tanpa kabel. Aturannya mulai berbalik; ke depannya mungkin kita melihat lagi HP yang bisa dibuka.

**Teknis**
- Format: 1080×1920, 30 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/baterai-hp-tidak-bisa-dilepas/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Model 3D: HP bersegel (kaca, rangka logam, sel kantong, kumparan nirkabel) dan HP 2013 dengan tutup plastik serta baterai lepas-pasang, keduanya bertekstur dan berlampu studio.
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada objek 3D (label JS di punggung HP) dan di HUD.

**Catatan**
- Angka kapasitas baterai (2800 mAh dan 5000 mAh), jumlah siklus cas, dan perbandingan ketebalan di dalam video adalah ilustrasi untuk menjelaskan konsep; kondisi tiap HP bisa berbeda.
- IP68: debu tidak bisa masuk dan tahan perendaman (sekitar 1,5 m, 30 menit) sesuai IEC 60529; ketentuan Uni Eropa: Batteries Regulation (EU) 2023/1542, berlaku mulai 18 Februari 2027.
- Video ini bukan panduan bongkar-pasang baterai; baterai lithium-ion yang tertusuk bisa terbakar.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
