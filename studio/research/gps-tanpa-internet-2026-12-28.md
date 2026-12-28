# Riset: GPS Tahu Posisi Tanpa Internet (28 Des 2026)

Topik: `gps-tanpa-internet` — "Bagaimana GPS Tahu Posisi Kita Tanpa Internet? Jawabannya Waktu, Bukan Lokasi"
Sumber: gps.gov (Space Segment), NIST, literatur teknis GNSS terbuka.

## Fakta terverifikasi (dipakai di naskah)

- Satelit operasional: 31, terbagi 6 bidang orbit, inklinasi 55°, orbit dua kali sehari
  (periode 11 jam 58 menit), ketinggian MEO ±20.200 km.
- Dari hampir semua titik di Bumi, minimal 4 satelit terlihat di atas cakrawala.
- Setiap satelit terus memancarkan (satu arah): posisi orbitnya (ephemeris) dan stempel
  waktu jam atomnya; satelit tidak menerima/menjawab sinyal dari ponsel.
- Pesan navigasi: 50 bit/detik, 1500 bit per 30 detik, 5 subframe × 6 detik
  (SF1 jam+status, SF2–3 ephemeris satelit itu, SF4–5 almanak armada).
- Kode C/A 1,023 MHz berulang tiap 1 ms, unik per satelit (PRN).
- Jarak dihitung ponsel: pseudorange = selisih waktu × kecepatan cahaya (299.792 km/detik).
  1 mikrodetik kesalahan ≈ 300 meter.
- Trilaterasi 4 satelit: 3 bola untuk posisi (x,y,z) + 1 untuk menyerap bias jam penerima
  yang murah — empat tak dikenal diselesaikan bersamaan.
- Jam satelit: osilator atom (Cs/Rb). Definisi detik: 9.192.631.770 getaran Cs-133.
- Relativitas: gravitasi lebih lemah di orbit → jam lebih cepat +45 µs/hari;
  kecepatan gerak → −7 µs/hari; netto +38 µs/hari ≈ 11 km/hari salah posisi bila tidak
  dikoreksi. Pabrik memprasetel frekuensi satelit ke 10,22999999543 MHz.
- Akurasi sipil GPS: ±3–5 m. Sisa kesalahan ionosfer dikoreksi dengan dua frekuensi
  (L1 1575,42 MHz, L2 1227,60 MHz; L5 1176,45 MHz) — sinyal dibelokkan berbeda per frekuensi.
- Stasiun pemantau nominal di California, Hawaii, Ascension, Diego Garcia, Kwajalein.

## Keputusan naskah

- 6 bab, 31 kalimat, target ±160 detik (batas aman di dalam 150–179 detik).
- Angka di layar memakai bentuk `show` (`[terse|tampilan]`) agar caption dan VO sinkron.
- Sudut ditulis "55 DERAJAT", perkalian dan derajat digambar tangan — subset font Latin
  tidak memuat `×`, `°`, `Δ`.
