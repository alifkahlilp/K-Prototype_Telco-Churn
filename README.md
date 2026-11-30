# Dashboard Segmentasi Pelanggan Telco (R Shiny)

Dashboard hasil K-Prototypes (k = 3) pada data Telco Customer Churn.

## Struktur folder

```
shiny_telco/
├── app.R                  # server + UI (htmlTemplate)
├── template.html          # kerangka halaman
├── data/telco_segmen.csv  # data + label segmen dari notebook
└── www/
    ├── style.css
    ├── app.js             # grafik D3, animasi GSAP/Motion, smooth scroll Lenis
    ├── lib/               # d3, gsap, ScrollTrigger, motion, lenis (lokal)
    └── fonts/             # Bricolage Grotesque & Plus Jakarta Sans (lokal)
```

Semua library dan font sudah disimpan di folder `www`, jadi dashboard tidak bergantung pada CDN.

## Menjalankan di RStudio

1. Install paket: `install.packages(c("shiny", "jsonlite"))`
2. Buka `app.R`, lalu klik **Run App** (atau jalankan `shiny::runApp("shiny_telco")`).

## Publish ke shinyapps.io

```r
install.packages("rsconnect")
rsconnect::setAccountInfo(name = "<akun>", token = "<token>", secret = "<secret>")
rsconnect::deployApp("shiny_telco")
```

Token dan secret diambil dari shinyapps.io → Account → Tokens.

## Fitur interaktif

- Klik kartu segmen atau chip legenda untuk menyorot satu segmen di semua grafik.
- Tooltip di setiap grafik dan sel heatmap.
- Filter "Hanya churn / Hanya bertahan" pada Peta Pelanggan.
- Simulator Risiko: pilihan kontrak, internet, pembayaran, dan TechSupport dikirim ke server R, lalu churn rate dihitung ulang.
- Animasi masuk saat scroll (GSAP + ScrollTrigger), efek pegas saat hover (Motion), dan smooth scroll (Lenis). Semua animasi otomatis dimatikan bila perangkat mengaktifkan "reduce motion".
