(function () {
  'use strict';

  // Target ulang tahun pertama (WIB) dan jeda sebelum pindah otomatis ke halaman album
  const waktuUltah = new Date('2026-12-24T00:00:00+07:00').getTime();
  const jedaTampilMs = 2200;
  const durasiFadeMs = 400;

  // ?stay=1 buat nahan di halaman timer, ?test=ultah buat simulasi langsung
  const params = new URLSearchParams(window.location.search);
  const tetapDiHalaman = params.get('stay') === '1';
  const tesUltah = params.get('test') === 'ultah';

  const elLayar = document.getElementById('time-screen');
  const elHari = document.getElementById('cd-days');
  const elJam = document.getElementById('cd-hours');
  const elMenit = document.getElementById('cd-minutes');
  const elDetik = document.getElementById('cd-seconds');

  let jadwalPindah = false;
  let idInterval = null;

  function duaDigit(angka) {
    return String(Math.max(0, Math.floor(angka))).padStart(2, '0');
  }

  function mulaiPindahHalaman() {
    if (tetapDiHalaman || jadwalPindah) return;
    jadwalPindah = true;

    if (idInterval) clearInterval(idInterval);

    // Biarkan pengunjung melihat layar waktu sebentar sebelum masuk ke halaman kedua
    setTimeout(function () {
      if (elLayar) elLayar.classList.add('is-leaving');
      setTimeout(function () {
        window.location.replace('Familykecil.html');
      }, durasiFadeMs);
    }, jedaTampilMs);
  }

  function perbarui() {
    const selisih = tesUltah ? 0 : waktuUltah - Date.now();

    if (selisih <= 0) {
      if (elHari) elHari.textContent = '00';
      if (elJam) elJam.textContent = '00';
      if (elMenit) elMenit.textContent = '00';
      if (elDetik) elDetik.textContent = '00';

      mulaiPindahHalaman();
      return;
    }

    const totalDetik = Math.floor(selisih / 1000);
    const hari = Math.floor(totalDetik / 86400);
    const jam = Math.floor((totalDetik % 86400) / 3600);
    const menit = Math.floor((totalDetik % 3600) / 60);
    const detik = totalDetik % 60;

    if (elHari) elHari.textContent = duaDigit(hari);
    if (elJam) elJam.textContent = duaDigit(jam);
    if (elMenit) elMenit.textContent = duaDigit(menit);
    if (elDetik) elDetik.textContent = duaDigit(detik);
  }

  perbarui();
  // Pakai 250ms biar pergantian detiknya nggak telat kerasa di tab yang sempat idle
  idInterval = setInterval(perbarui, 250);
})();
