# ============================================================
# Dashboard Segmentasi Pelanggan Telco (K-Prototypes, k = 3)
# R Shiny + D3 + GSAP + Motion + Lenis
# Struktur folder:
#   app.R
#   template.html
#   data/telco_segmen.csv
#   www/style.css, www/app.js
# Paket R: shiny, jsonlite
# ============================================================

library(shiny)
library(jsonlite)

# ---------- Data (label segmen dari notebook K-Prototypes)
df <- read.csv("data/telco_segmen.csv", stringsAsFactors = FALSE)
df$churn01 <- as.integer(df$Churn == "Yes")

seg_order <- c("Loyal Bundle Users", "Basic Phone Users", "At-Risk Newcomers")
df$segmen <- factor(df$segmen, levels = seg_order)

r1 <- function(x) round(x, 1)

# ---------- Ringkasan yang tidak berubah (dihitung sekali)
kpi <- list(
  total      = nrow(df),
  churn_n    = sum(df$churn01),
  churn_rate = r1(mean(df$churn01) * 100),
  tagihan    = r1(mean(df$MonthlyCharges))
)

ringkas_segmen <- do.call(rbind, lapply(seg_order, function(s) {
  d <- df[df$segmen == s, ]
  data.frame(
    segmen       = s,
    cluster      = d$cluster[1],
    n            = nrow(d),
    persen       = r1(nrow(d) / nrow(df) * 100),
    tenure       = r1(mean(d$tenure)),
    tagihan      = r1(mean(d$MonthlyCharges)),
    total_median = round(median(d$TotalCharges)),
    churn_rate   = r1(mean(d$churn01) * 100),
    porsi_churn  = r1(sum(d$churn01) / sum(df$churn01) * 100)
  )
}))

kontrak <- aggregate(churn01 ~ Contract + segmen, data = df,
                     FUN = function(x) c(rate = r1(mean(x) * 100), n = length(x)))
kontrak <- data.frame(Contract = kontrak$Contract, segmen = as.character(kontrak$segmen),
                      churn_rate = kontrak$churn01[, "rate"], n = kontrak$churn01[, "n"])

indikator <- list(
  "Fiber optic"          = df$InternetService == "Fiber optic",
  "DSL"                  = df$InternetService == "DSL",
  "Tanpa internet"       = df$InternetService == "No",
  "OnlineSecurity"       = df$OnlineSecurity == "Yes",
  "TechSupport"          = df$TechSupport == "Yes",
  "OnlineBackup"         = df$OnlineBackup == "Yes",
  "DeviceProtection"     = df$DeviceProtection == "Yes",
  "Kontrak bulanan"      = df$Contract == "Month-to-month",
  "Kontrak 1-2 tahun"    = df$Contract != "Month-to-month",
  "Electronic check"     = df$PaymentMethod == "Electronic check",
  "Bayar otomatis"       = grepl("automatic", df$PaymentMethod),
  "Paperless billing"    = df$PaperlessBilling == "Yes",
  "Punya pasangan"       = df$Partner == "Yes",
  "Punya tanggungan"     = df$Dependents == "Yes",
  "Lansia"               = df$SeniorCitizen == "Yes"
)
profil <- do.call(rbind, lapply(names(indikator), function(nm) {
  v <- indikator[[nm]]
  out <- data.frame(indikator = nm)
  for (s in seg_order) out[[s]] <- round(mean(v[df$segmen == s]) * 100)
  out
}))

scatter <- list(
  t  = df$tenure,
  m  = df$MonthlyCharges,
  c  = df$cluster,
  ch = df$churn01
)

# data.frame -> list of rows (agar di JavaScript berupa array objek)
as_rows <- function(d) lapply(seq_len(nrow(d)), function(i) as.list(d[i, , drop = FALSE]))

# ---------- UI: template HTML kustom (tanpa Bootstrap bawaan)
ui <- htmlTemplate("template.html")

# ---------- Server
server <- function(input, output, session) {

  # Kirim data awal ke browser
  session$sendCustomMessage("init", list(
    kpi     = kpi,
    segmen  = as_rows(ringkas_segmen),
    kontrak = as_rows(kontrak),
    profil  = as_rows(profil),
    scatter = scatter
  ))

  # Simulator risiko: filter dari chip di browser -> hitung ulang di R
  observeEvent(input$sim, {
    f <- input$sim
    d <- df
    if (!is.null(f$Contract)        && f$Contract        != "Semua") d <- d[d$Contract == f$Contract, ]
    if (!is.null(f$InternetService) && f$InternetService != "Semua") d <- d[d$InternetService == f$InternetService, ]
    if (!is.null(f$PaymentMethod)   && f$PaymentMethod   != "Semua") d <- d[d$PaymentMethod == f$PaymentMethod, ]
    if (!is.null(f$TechSupport)     && f$TechSupport     != "Semua") d <- d[d$TechSupport == f$TechSupport, ]

    per_seg <- lapply(seg_order, function(s) {
      x <- d[d$segmen == s, ]
      list(segmen = s, n = nrow(x),
           churn_rate = if (nrow(x) > 0) r1(mean(x$churn01) * 100) else NA)
    })
    session$sendCustomMessage("sim", list(
      n          = nrow(d),
      churn_rate = if (nrow(d) > 0) r1(mean(d$churn01) * 100) else NA,
      per_seg    = per_seg
    ))
  }, ignoreNULL = TRUE)
}

shinyApp(ui, server)
