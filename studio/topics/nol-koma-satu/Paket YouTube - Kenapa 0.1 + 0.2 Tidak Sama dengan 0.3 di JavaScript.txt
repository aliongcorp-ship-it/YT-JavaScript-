# Paket upload YouTube — video #2

**File:** `kenapa-0-1-tambah-0-2-tidak-sama-0-3-javascript.mp4` (1080×1920, 30 fps, 2:33)

## Judul
Kenapa 0.1 + 0.2 Tidak Sama dengan 0.3 di JavaScript?

## Deskripsi
0.1 + 0.2 di JavaScript hasilnya 0.30000000000000004, bukan 0.3. Aneh? Bukan bug — ini cara kerja angka di hampir semua komputer.

Di video ini:
00:00 0.1 + 0.2 ≠ 0.3
00:16 Dunia biner: komputer cuma tahu 0 dan 1
00:36 64 bit: tempat angka disimpan
01:08 Akibatnya: bug yang licik
01:30 Tiga cara aman: mengatasi angka desimal
02:00 Insight: bukan bug, tapi standar

Ringkasan:
• Komputer menyimpan angka dalam biner. 0.1 = 0.0001100110011…₂ dan polanya berulang tanpa akhir.
• JavaScript menyimpan setiap angka dalam 64 bit: 1 bit tanda, 11 bit eksponen, 52 bit angka. 52 bit tidak cukup, jadi 0.1 dan 0.2 disimpan sedikit lebih besar, sedangkan 0.3 sedikit lebih kecil.
• Akibatnya 0.1 + 0.2 === 0.3 bernilai false. Selisihnya sekitar 5,55 × 10⁻¹⁷: sangat kecil, tapi bukan nol.
• Tiga cara aman: (1) bulatkan dengan toFixed() atau kalikan 100, bulatkan, lalu bagi 100; (2) hitung dengan bilangan bulat, misalnya harga dalam sen; (3) bandingkan selisihnya dengan toleransi, misalnya Number.EPSILON. Untuk aplikasi uang, pakai library desimal seperti decimal.js.
• Ini bukan bug JavaScript: Python, Java, C, dan Go juga menghasilkan angka yang sama, karena standar internasional IEEE 754.

Coba sendiri di console:
0.1 + 0.7 = ?

Tulis hasilnya di komentar! 👇

#javascript #programming #coding #shorts #belajarjavascript

## Hashtag
#javascript #programming #coding #shorts #belajarjavascript #webdevelopment #tipsjavascript #javascriptindonesia #koding #developer #ieee754 #floatingpoint #pemrograman #codingindonesia #teknologi #softwareengineering #matematika #debugging #tipskoding #belajarcoding

## Tag
javascript, 0.1 + 0.2, floating point, ieee 754, angka desimal, biner, pembulatan, tofixed, number epsilon, decimal.js, python, java, c, go, coding, programming, web development, belajar javascript, tips javascript, shorts, javascript indonesia, koding, developer, debugging, matematika komputer, computer science
