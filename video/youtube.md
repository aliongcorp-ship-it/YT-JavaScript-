# Metadata YouTube — "Tanpa Titik Koma: Apa yang Terjadi?"

## Judul

Tanpa Titik Koma: Apa yang Terjadi? | JavaScript

Alternatif:
- Hapus Semua Titik Koma di JavaScript, Apa yang Terjadi?
- Jebakan Titik Koma Otomatis di JavaScript (ASI)

## Deskripsi

Kode JavaScript tanpa titik koma ternyata tetap jalan. Tapi ada satu jebakan yang bikin programmu diam-diam ngaco: Automatic Semicolon Insertion (ASI).

Di video ini kita lihat dari sudut pandang mesin: gimana JavaScript membaca kode token demi token, kapan titik koma disisipkan otomatis, dan kapan kamu wajib menulisnya sendiri.

Contoh kode di video:

```js
function buatUser() {
  return
  {
    nama: nama,
    umur: umur
  };
}

const total = 100
(harga + diskon).toFixed(0)
```

Ringkasan aturan:
1. Baris berikutnya diawali `(`, `[`, atau backtick → wajib pakai titik koma
2. Argumen `return`, `break`, atau `continue` di baris baru → wajib pakai titik koma
3. Solusi paling aman: pakai titik koma selalu

Chapter:
0:00 Tanpa titik koma: apa yang terjadi?
0:20 Dunia mikroskopis: mesin baca kode
0:48 Musuh bernama ambigu: jebakan return
1:19 Detik-detik panik: bug tak terlihat
1:46 Tugas asli titik koma: pemisah statement
2:05 Aturan super simpel: kapan wajib

#javascript #pemrograman #coding #webdevelopment #belajarjavascript #teknologi

## Tag

javascript, titik koma, semicolon, automatic semicolon insertion, ASI javascript, belajar javascript, tutorial javascript, javascript indonesia, pemrograman web, web development, coding, programmer, bug javascript, return undefined, javascript dasar, sintaks javascript, error javascript, type error, coding indonesia, teknologi, frontend, nodejs
