# Segmentasi Pelanggan Telco: Siapa yang Paling Mungkin Pergi?

Dashboard interaktif yang membagi 7.043 pelanggan telekomunikasi menjadi tiga segmen dengan K-Prototypes, lalu menunjukkan segmen mana yang paling banyak churn dan apa yang bisa dilakukan.

**[Buka demo](https://alifkahlil.shinyapps.io/Dashboard_Telco-Churn/)**

![Halaman utama dashboard](docs/hero.webp)

## Temuan utama

Churn rate keseluruhan adalah 26,5% (1.869 pelanggan), tetapi sebarannya tidak merata.

| Segmen | Pelanggan | Rata-rata tenure | Rata-rata tagihan | Churn rate |
|---|---|---|---|---|
| Loyal Bundle Users | 2.161 (30,7%) | 58,0 bulan | USD 89,9 | 14,2% |
| Basic Phone Users | 2.279 (32,4%) | 28,5 bulan | USD 28,1 | 13,0% |
| **At-Risk Newcomers** | 2.603 (37,0%) | 14,5 bulan | USD 75,9 | **48,6%** |

- **At-Risk Newcomers menyumbang 67,7% dari seluruh churn**, padahal hanya 37,0% dari total pelanggan.
- **Kontrak sangat membedakan.** Di segmen ini, churn rate pelanggan kontrak bulanan 52,6%, sedangkan kontrak satu tahun 13,8%.
- **Prioritas retensi:** tawarkan kontrak satu tahun sejak awal, uji coba OnlineSecurity dan TechSupport, dan perpindahan dari electronic check ke pembayaran otomatis.

Hubungan segmen dengan churn bersifat asosiasi, bukan sebab-akibat.

## Metode

- **Data:** Telco Customer Churn (Kaggle), 7.043 pelanggan.
- **Model:** K-Prototypes (Python `kmodes`), k = 3, γ = 0,5, `random_state = 42`.
- **Variabel:** 2 numerik terstandardisasi (tenure, MonthlyCharges) dan 16 kategorik. Churn tidak dipakai untuk membentuk segmen.

## Fitur dashboard

| Pola churn | Simulator risiko |
|---|---|
| ![Grafik pola churn](docs/pola.webp) | ![Simulator risiko](docs/simulator.webp) |

- Klik kartu segmen untuk menyorot segmen itu di semua grafik.
- Filter pelanggan churn atau bertahan pada Peta Pelanggan.
- Simulator Risiko: pilih kontrak, internet, pembayaran, dan TechSupport, lalu server R menghitung ulang churn rate.
- Animasi otomatis mati bila perangkat mengaktifkan "reduce motion".

## Menjalankan di komputer sendiri

```r
install.packages(c("shiny", "jsonlite"))
shiny::runApp()   # jalankan dari folder repo ini
```

Semua library JavaScript dan font tersimpan di `www/`, jadi dashboard tidak bergantung pada CDN.

## Struktur

```
├── app.R                  # server dan UI Shiny
├── template.html          # kerangka halaman
├── data/telco_segmen.csv  # data dan label segmen hasil K-Prototypes
├── www/                   # CSS, JavaScript, library, font
└── docs/                  # screenshot
```

**Stack:** R Shiny, D3.js, GSAP, Motion, Lenis, Python (`kmodes`)
