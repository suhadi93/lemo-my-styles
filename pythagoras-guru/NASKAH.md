# Naskah narasi — contoh 15 detik (Pythagoras)

Penonton: pelajar SMP (materi kelas 8). Nada: guru santai dan seru.
Suara di video ini **suara sementara** (TTS offline espeak-ng + MBROLA id1). Ganti dengan rekaman sendiri:
simpan sebagai `voice/L1.wav` … `voice/L5.wav`, hapus baris `make_voice.py` di `build.sh` (atau sesuaikan), lalu jalankan `./build.sh` — animasi dan mulut guru menyesuaikan panjang tiap rekaman.

| Baris | Waktu | Teks |
|---|---|---|
| L1 | 0.20–3.07 s | TV 32 inci itu… diukur dari mana, ya? |
| L2 | 3.22–6.65 s | Bukan lebarnya! Tapi garis miringnya, dari pojok ke pojok. |
| L3 | 7.00–9.09 s | Itu dihitung pakai Teorema Pythagoras. |
| L4 | 9.24–12.31 s | a² + b² = c². |
| L5 | 12.46–15.45 s | Lihat! Kotak a dan b pas mengisi kotak c! |

## Adegan
1. **Ruang tamu** (hook): stiker "32 inci" di TV → "lebar?" dicoret → garis diagonal oranye → kotak "32 inci = garis miring".
2. **Kelas, papan tulis**: judul ditulis kapur → segitiga siku-siku → label a, b, c → kotak rumus a² + b² = c² → 9 petak (a²) + 16 petak (b²) terbang mengisi 25 petak (c²) → "9 + 16 = 25".

## Cek materi
- Ukuran layar TV (inci) = panjang diagonal layar. Benar (standar industri layar).
- Teorema Pythagoras berlaku **hanya** untuk segitiga siku-siku; c = sisi miring (hipotenusa), sisi terpanjang, di depan sudut 90°. Benar.
- 3² + 4² = 9 + 16 = 25 = 5². Animasi memakai segitiga 3-4-5 sehingga jumlah petaknya tepat (9 + 16 = 25).
