## Kenapa HP Tidak Boleh Dicharge Semalaman?

Video kedelapan kanal **JavaScript-28**: penjelasan singkat (2:43) tentang kenapa mengisi daya HP sampai penuh lalu ditinggal semalaman memperpendek umur baterai, seberapa besar bedanya menurut Battery University, bahaya panas yang terperangkap, dan fitur batas pengisian daya yang sudah ada di HP modern.

**Isi**
1. Hook: kamu pasti pernah mengisi daya HP sampai penuh lalu ditinggal tidur semalaman. Praktis, tapi kebiasaan itu memperpendek umur baterai. Masalahnya bukan pada baterainya, tapi pada cara mengisi dayanya.
2. Baterai HP adalah baterai lithium ion: ion lithium bergerak bolak-balik antara dua elektroda. Saat terisi penuh, tegangan sel naik ke 4,2 V. Tegangan di atas 4,10 V per sel tergolong tinggi dan membuat baterai menua lebih cepat; suhu di atas 30 °C juga tergolong tinggi. Kondisi terburuk: baterai penuh yang sekaligus panas.
3. Seberapa besar bedanya (Battery University, BU-808): pada 25 °C, baterai yang dibiarkan penuh selama setahun menyisakan 80 % kapasitas, sedangkan yang disimpan di 40 % masih punya 96 %. Pada 40 °C: 65 % dibanding 85 %.
4. Tegangan juga menentukan jumlah siklus: sekitar 300–500 siklus pada 4,20 V per sel, 600–1.000 pada 4,10 V, dan 1.200–2.000 pada 4,0 V. Angkanya tergantung jenis baterai, tapi polanya jelas: tegangan lebih rendah, baterai lebih awet.
5. Bahaya lain: panas yang terperangkap. Petugas pemadam kebakaran memperingatkan untuk tidak pernah mengisi daya HP di bawah bantal, selimut, atau kasur. Gunakan permukaan keras dan datar, cabut pengisi daya sebelum tidur, dan gunakan pengisi daya asli dari pabrikan. Baterai lithium ion bisa terbakar jika terjadi hubung singkat; NIST memperkirakan sekitar 198.000 kebakaran bangunan di Amerika Serikat sejak 2011 berkaitan dengan baterai lithium ion.
6. Solusi: HP modern sudah punya pengatur sendiri. iPhone (iPhone 15 ke atas): batas pengisian daya 80 % atau batas lain. Samsung (One UI 6.1 ke atas): mode Maximum berhenti di 80 %, mode Adaptive menunda sampai kamu bangun. Baterai lithium ion tidak punya efek memori, jadi mengisi daya sedikit demi sedikit tidak masalah. Mulai malam ini: isi daya secukupnya, di tempat yang sejuk, dan jangan di bawah bantal.

**Teknis**
- Format: 1080×1920, 60 fps, H.264 + AAC, −14 LUFS.
- Suara: `id-ID-ArdiNeural` (edge-tts, +4%), tersimpan di `studio/topics/cas-hp-semalaman/vo/vo.mp3`.
- Visual: seluruh grafis digambar dengan kode — lapisan 3D dirasterisasi perangkat lunak (`studio/web/engine/pro3d.js`, three.js) dan lapisan 2D dengan Canvas 2D. Tidak ada foto atau gambar hasil unduhan maupun generasi AI.
- Model 3D: HP dengan isi dalamnya (rangka, papan induk, kamera, baterai), pengisi daya dan kabel, meja nakas, tempat tidur dengan bantal dan selimut, serta sel baterai lithium-ion dengan ion yang bergerak; semuanya bertekstur dan berlampu studio. Tidak ada objek yang saling menembus: HP berada di atas kasur dengan bantal yang bertumpu di ujungnya.
- Engine v5: tampilan product film (latar netral dengan satu key light, bloom, chromatic aberration, grade, vignette, dan grain yang ditahan), wipe bab yang bersih, dan progress bar tipis di HUD.
- 60 fps: pertama kali memakai jalur render 60 fps (`meta.fps: 60`, 9.779 frame, 32 shard, grain ditahan 2 frame, bitrate dibatasi agar file di bawah 100 MB).
- Tipografi: Inter Tight untuk judul, Inter untuk teks, JetBrains Mono untuk label data; caption karaoke dan animasi disinkronkan dari `vo/vo.json`.
- Watermark JavaScript ada pada HUD.

**Catatan**
- Angka kapasitas dan jumlah siklus berasal dari Battery University (BU-808) untuk baterai lithium-ion pada umumnya; hasil sebenarnya berbeda untuk tiap jenis baterai, suhu, dan cara pakai. Angka 80 %/96 % dan 65 %/85 % adalah kapasitas yang tersisa setelah satu tahun penyimpanan.
- Angka 198.000 adalah estimasi NIST (Technical Note 2365, 2026) untuk kebakaran bangunan di Amerika Serikat yang berkaitan dengan baterai lithium ion sejak 2011, dengan interval kepercayaan 95 % sekitar 84.000–465.000; mencakup semua jenis baterai lithium ion, bukan hanya HP.
- Batas "di atas 4,10 V per sel" dan "di atas 30 °C" adalah penyederhanaan untuk video; fitur dan nama menu di iPhone dan Samsung bisa berbeda tergantung model dan versi sistem.
- Video ini bukan nasihat keselamatan resmi; ikuti petunjuk pabrikan HP dan petugas pemadam kebakaran.
- Audio belum ditinjau oleh manusia; yang diperiksa adalah loudness, puncak, dan rasio suara terhadap musik.
