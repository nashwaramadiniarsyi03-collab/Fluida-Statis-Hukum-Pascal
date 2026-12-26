
let data = {};
let posisiAktif = false;

// FORMAT ANGKA
function formatAngka(nilai) {
    return nilai.toLocaleString("id-ID", {
        maximumFractionDigits: 2
    });
}


// MENGHITUNG SIMULASI
function hitung() {

    const F1 = Number(document.getElementById("f1").value);
    const A1 = Number(document.getElementById("a1").value);
    const A2 = Number(document.getElementById("a2").value);

    if (
        !Number.isFinite(F1) ||
        !Number.isFinite(A1) ||
        !Number.isFinite(A2) ||
        F1 <= 0 || A1 <= 0 || A2 <= 0
    ) {
        document.getElementById("statusAnimasi").textContent =
            "Masukkan semua angka lebih besar dari nol.";
        return;
    }

    // PERHITUNGAN FISIKA
    const F2 = F1 * A2 / A1;
    const P = F1 / (A1 / 10000);

    data = { F1, A1, A2, F2, P };

    // HASIL PERHITUNGAN
    document.getElementById("hasil").textContent =
        formatAngka(F2) + " N";

    document.getElementById("tekanan").textContent =
        formatAngka(P) + " Pa";

    // PROSES PERHITUNGAN
    document.getElementById("langkah").innerHTML = `
        <p>Rumus: F₂ = (F₁ × A₂) / A₁</p>
        <p>F₂ = (${F1} × ${A2}) / ${A1}</p>
        <p><b>F₂ = ${formatAngka(F2)} N</b></p>
        <hr>
        <p>Rumus: P = F₁ / A₁</p>
        <p>P = ${F1} / ${A1 / 10000} m²</p>
        <p><b>P = ${formatAngka(P)} Pa</b></p>
    `;

    // KESIMPULAN
    document.getElementById("kesimpulan").textContent =
        `Gaya ${formatAngka(F1)} N pada piston kecil menghasilkan ` +
        `gaya ${formatAngka(F2)} N pada piston besar. ` +
        `Kedua piston memiliki tekanan sebesar ` +
        `${formatAngka(P)} Pa pada fluida ideal.`;


    // MEMPERBARUI VISUALISASI TEKANAN
    updateTekanan(P);

    // MEMPERBARUI GRAFIK
    gambarGrafik();

    // KEMBALI KE POSISI AWAL SAAT PARAMETER BERUBAH
    resetPiston();

    document.getElementById("statusAnimasi").textContent =
        "Parameter berhasil diperbarui. Sistem siap dijalankan.";

    document.getElementById("infoGrafik").textContent =
        `A2 = ${formatAngka(A2)} cm² | F2 = ${formatAngka(F2)} N`;
}


// VISUALISASI TEKANAN PADA GAMBAR
function updateTekanan(P) {

    // Tekanan referensi 500.000 Pa
    const rasio = Math.min(P / 500000, 1);

    // Mengubah warna cairan secara bertahap
    const hue = 165 - rasio * 125;
    const warna = `hsl(${hue}, 38%, 43%)`;

    document.getElementById("fluidPipe")
        .setAttribute("stroke", warna);

    // Mengubah angka tekanan di tengah gambar
    document.getElementById("pressureValue").textContent =
        formatAngka(P / 1000) + " kPa";

    // Mengubah indikator tekanan
    const persen = Math.max(2, rasio * 100);

    document.getElementById("pressureBar").style.width =
        persen + "%";

    document.getElementById("pressureBar").style.background =
        warna;

    document.getElementById("pressurePercent").textContent =
        Math.round(rasio * 100) + "%";

    // Mengubah ketebalan dan transparansi panah
    const panah = document.getElementById("pressureArrows");

    panah.setAttribute(
        "stroke-width",
        2 + rasio * 8
    );

    panah.style.opacity = 0.35 + rasio * 0.65;

    // Mengubah warna angka tekanan
    document.getElementById("pressureValue")
        .setAttribute("fill", warna);

    // Kategori tekanan relatif terhadap skala visual
    let level;
    let penjelasan;

    if (P < 50000) {
        level = "LOW PRESSURE";
        penjelasan = "Tekanan relatif rendah pada skala visual.";
    } else if (P < 200000) {
        level = "NORMAL PRESSURE";
        penjelasan = "Tekanan meningkat pada sistem hidrolik.";
    } else {
        level = "HIGH PRESSURE";
        penjelasan = "Tekanan relatif tinggi pada skala visual.";
    }

    document.getElementById("pressureLevel").textContent = level;

    document.getElementById("pressureExplanation").textContent =
        penjelasan + " Nilai aktual: " + formatAngka(P) + " Pa.";
}


// ANIMASI PISTON
function gerakkanPiston() {

    if (!data.F1) return;

    const { A1, A2 } = data;

    // Perpindahan piston kecil
    const turun = 35;

    // Hukum kekekalan volume fluida
    const naik = turun * A1 / A2;

    // Batas visual agar tidak keluar gambar
    const gerakBesar = Math.min(naik, 35);

    document.getElementById("smallPiston").style.transform =
        `translateY(${turun}px)`;

    document.getElementById("bigPiston").style.transform =
        `translateY(${-gerakBesar}px)`;

    document.getElementById("car").style.transform =
        `translateY(${-gerakBesar}px)`;

    document.getElementById("statusAnimasi").textContent =
        `Piston kecil turun ${turun} satuan. ` +
        `Piston besar naik ${gerakBesar.toFixed(2)} satuan.`;

    posisiAktif = true;
}


// RESET PISTON
function resetPiston() {

    document.getElementById("smallPiston").style.transform =
        "translateY(0px)";

    document.getElementById("bigPiston").style.transform =
        "translateY(0px)";

    document.getElementById("car").style.transform =
        "translateY(0px)";

    posisiAktif = false;
}


// MEMBUAT GRAFIK
function gambarGrafik() {

    const canvas = document.getElementById("grafik");
    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    const kiri = 85;
    const kanan = 30;
    const atas = 35;
    const bawah = 65;

    const lebar = W - kiri - kanan;
    const tinggi = H - atas - bawah;

    const { F1, A1, A2, F2 } = data;

    const maxX = Math.max(20, A2 * 1.25);
    const maxY = (F1 / A1) * maxX;

    ctx.clearRect(0, 0, W, H);

    // GRID
    ctx.strokeStyle = "#394c57";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#b8c6cd";
    ctx.font = "13px Arial";

    for (let i = 0; i <= 5; i++) {

        const x = kiri + i / 5 * lebar;
        const y = atas + tinggi - i / 5 * tinggi;

        ctx.beginPath();
        ctx.moveTo(x, atas);
        ctx.lineTo(x, H - bawah);
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillText(
            formatAngka(maxX * i / 5),
            x,
            H - bawah + 23
        );

        ctx.textAlign = "right";
        ctx.fillText(
            formatAngka(maxY * i / 5),
            kiri - 10,
            y + 4
        );
    }

    // SUMBU
    ctx.strokeStyle = "#a5b5bd";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(kiri, atas);
    ctx.lineTo(kiri, H - bawah);
    ctx.lineTo(W - kanan, H - bawah);
    ctx.stroke();

    // GARIS GRAFIK
    ctx.beginPath();
    ctx.strokeStyle = "#91b3aa";
    ctx.lineWidth = 3;

    for (let i = 0; i <= 100; i++) {

        const xValue = i / 100 * maxX;
        const yValue = F1 / A1 * xValue;

        const x = kiri + xValue / maxX * lebar;
        const y = atas + tinggi - yValue / maxY * tinggi;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.stroke();

    // TITIK HASIL
    const px = kiri + A2 / maxX * lebar;
    const py = atas + tinggi - F2 / maxY * tinggi;

    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#d5a17d";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, 15, 0, Math.PI * 2);
    ctx.strokeStyle = "#d5a17d";
    ctx.globalAlpha = .3;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // LABEL GRAFIK
    ctx.fillStyle = "#d5dfe4";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "Luas Piston Besar A2 (cm²)",
        W / 2,
        H - 10
    );

    ctx.save();
    ctx.translate(20, H / 2);
    ctx.rotate(-Math.PI / 2);

    ctx.fillText("Gaya Keluaran F2 (N)", 0, 0);

    ctx.restore();

    // SIMPAN POSISI TITIK
    data.px = px;
    data.py = py;
    data.kiri = kiri;
    data.atas = atas;
    data.maxX = maxX;
    data.maxY = maxY;
    data.lebar = lebar;
    data.tinggi = tinggi;
}


// INTERAKSI MOUSE PADA GRAFIK
const canvas = document.getElementById("grafik");
const tooltip = document.getElementById("tooltip");

canvas.addEventListener("mousemove", function(event) {

    if (!data.px) return;

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) *
              canvas.width / rect.width;

    const y = (event.clientY - rect.top) *
              canvas.height / rect.height;

    const jarak = Math.hypot(
        x - data.px,
        y - data.py
    );

    if (jarak < 25) {

        tooltip.style.display = "block";

        tooltip.style.left =
            (event.clientX - rect.left + 12) + "px";

        tooltip.style.top =
            (event.clientY - rect.top - 35) + "px";

        tooltip.textContent =
            `A2: ${formatAngka(data.A2)} cm² | ` +
            `F2: ${formatAngka(data.F2)} N`;

    } else {
        tooltip.style.display = "none";
    }
});

canvas.addEventListener("mouseleave", function() {
    tooltip.style.display = "none";
});


// UPDATE OTOMATIS SAAT ANGKA DIUBAH
["f1", "a1", "a2"].forEach(function(id) {

    document.getElementById(id).addEventListener(
        "input",
        function() {
            hitung();
        }
    );

});


// SIMULASI PERTAMA KALI DIBUKA
hitung();
