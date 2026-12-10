# CV

`cv.html` adalah sumber CV. Setelah mengubah teksnya, buat ulang PDF yang diunduh dari tombol "Download CV" di situs (PowerShell, dari folder proyek):

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD\public\cv\cv.pdf" "file:///$($PWD -replace '\\','/')/cv/cv.html"
```

Lalu commit dan push ke `master` supaya situs live ikut memakai CV baru.
