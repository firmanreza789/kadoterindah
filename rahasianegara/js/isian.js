(function () {
  'use strict';

  // Data 12 bulan: bulan 10 dan 11 pakai video mp4 tanpa suara biar nggak tabrakan sama musik latar
  const daftarBulan = [
    { nomor: '01', tipe: 'img', src: 'assets/1.jpeg', judul: 'Minggu pertama di rumah', catatan: 'Kerjaannya masih tidur, menyusu, terus pulas lagi. Seisi rumah ikut punya jam bangun baru setiap malam.' },
    { nomor: '02', tipe: 'img', src: 'assets/2.jpeg', judul: 'Mulai kenal suara', catatan: 'Kalau diajak ngobrol pelan dari dekat, matanya mulai lama memperhatikan dan sesekali balas senyum tipis.' },
    { nomor: '03', tipe: 'img', src: 'assets/3.jpeg', judul: 'Angkat kepala sebentar', catatan: 'Waktu ditengkurapkan di kasur, lehernya mulai kuat menahan kepala biarpun belum bertahan lama.' },
    { nomor: '04', tipe: 'img', src: 'assets/4.jpeg', judul: 'Miring dan balik badan', catatan: 'Udah bisa guling sendiri ke samping, tangannya juga mulai aktif narik kain apa saja di dekatnya.' },
    { nomor: '05', tipe: 'img', src: 'assets/5.jpeg', judul: 'Mulai ramai ngoceh', catatan: 'Pagi hari di kamar jadi jauh lebih berisik karena Farez mulai hobi keluarin suara-suara baru sambil ketawa.' },
    { nomor: '06', tipe: 'img', src: 'assets/6.jpeg', judul: 'Makan bubur pertama', catatan: 'Percobaan makan pertama di kursi kecil. Lebih banyak yang menempel di pipi sama baju daripada yang tertelan.' },
    { nomor: '07', tipe: 'img', src: 'assets/7.jpeg', judul: 'Duduk makin anteng', catatan: 'Udah mulai betah duduk sambil pegang mainan, nggak gampang oleng lagi seperti bulan sebelumnya.' },
    { nomor: '08', tipe: 'img', src: 'assets/8.jpeg', judul: 'Gigi kecil mulai tumbuh', catatan: 'Kalau lagi ketawa lebar kelihatan gigi barunya. Senang banget tepuk tangan tiap kali dipanggil namanya.' },
    { nomor: '09', tipe: 'img', src: 'assets/9.jpeg', judul: 'Maju mundur di kasur', catatan: 'Kalau ada barang yang dia incar agak jauh, badannya mulai goyang maju mundur berusaha mendekat.' },
    { nomor: '10', tipe: 'video', src: 'assets/10.mp4', judul: 'Nunjuk dan dadah', catatan: 'Udah paham nunjuk benda yang dia mau pakai satu jari, terus suka dadah-dadah kalau ada yang pamit.' },
    { nomor: '11', tipe: 'video', src: 'assets/11.mp4', judul: 'Belajar merangkak', catatan: 'Masih pelan-pelan latihan merangkak di karpet, kadang maju sedikit terus balik duduk lagi sambil nyengir.' },
    { nomor: '12', tipe: 'img', src: 'assets/12.jpeg', judul: 'Berdiri sambil dipegangi', catatan: 'Genap satu tahun. Belum bisa jalan sendiri, masih belajar merangkak dan paling girang kalau diberdirikan sambil tetap dipegangi.' }
  ];

  const ikonJeda = '<rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />';
  const ikonPutar = '<polygon points="6 4 20 12 6 20 6 4" />';

  function mulaiGaleri() {
    const elGambar = document.getElementById('reel-image');
    const elVideo = document.getElementById('reel-video');
    const elBadge = document.getElementById('reel-badge');
    const elIndex = document.getElementById('reel-index');
    const elJudul = document.getElementById('reel-title');
    const elCatatan = document.getElementById('reel-note');
    const btnMundur = document.getElementById('reel-prev');
    const btnPutar = document.getElementById('reel-toggle');
    const elIkonPutar = document.getElementById('reel-toggle-icon');
    const elLabelPutar = document.getElementById('reel-toggle-label');
    const btnMaju = document.getElementById('reel-next');
    const wadahBulan = document.getElementById('reel-months');

    if (!elGambar || !wadahBulan) return;

    let idxAktif = 0;
    let jalanOtomatis = true;
    let idTimer = null;

    const daftarTombol = daftarBulan.map(function (item, idx) {
      const tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.id = `btn-seg-m${item.nomor}`;
      tombol.className = 'month-btn tabular' + (idx === 0 ? ' is-active' : '');
      tombol.textContent = item.nomor;
      tombol.setAttribute('aria-label', `Bulan ${item.nomor}: ${item.judul}`);

      tombol.addEventListener('click', function () {
        tampilkanBulan(idx);
        aturUlangTimer();
      });
      wadahBulan.appendChild(tombol);
      return tombol;
    });

    function tampilkanBulan(urutan) {
      idxAktif = (urutan + daftarBulan.length) % daftarBulan.length;
      const data = daftarBulan[idxAktif];

      if (data.tipe === 'video' && elVideo) {
        elGambar.hidden = true;
        elVideo.hidden = false;
        elVideo.classList.add('is-switching');

        if (elVideo.getAttribute('src') !== data.src) {
          elVideo.src = data.src;
          elVideo.load();
        }
        elVideo.currentTime = 0;
        if (jalanOtomatis) {
          elVideo.play().catch(function () {});
        }
        requestAnimationFrame(function () {
          elVideo.classList.remove('is-switching');
        });
      } else {
        if (elVideo) {
          elVideo.pause();
          elVideo.hidden = true;
        }
        elGambar.hidden = false;
        elGambar.classList.add('is-switching');

        // Pakai Image probe dulu biar nggak sempat muncul ikon gambar pecah kalau file belum ada
        const ujiGambar = new Image();
        ujiGambar.onload = function () {
          elGambar.src = data.src;
          requestAnimationFrame(function () {
            elGambar.classList.remove('is-switching');
          });
        };

        ujiGambar.onerror = function () {
          if (window.ArchivalFallback) {
            elGambar.src = window.ArchivalFallback.createSvgUri({
              src: data.src,
              title: data.judul,
              code: `Bulan ${data.nomor}`,
              accent: idxAktif === 11,
              width: 800,
              height: 500
            });
          }
          requestAnimationFrame(function () {
            elGambar.classList.remove('is-switching');
          });
        };

        ujiGambar.src = data.src;
        elGambar.alt = `Bulan ${data.nomor}: ${data.judul}`;
      }

      if (elBadge) elBadge.textContent = `Bulan ${data.nomor}`;
      if (elIndex) elIndex.textContent = `${data.nomor} dari 12`;
      if (elJudul) elJudul.textContent = data.judul;
      if (elCatatan) elCatatan.textContent = data.catatan;

      daftarTombol.forEach(function (tombol, i) {
        tombol.classList.toggle('is-active', i === idxAktif);
      });
    }

    function aturUlangTimer() {
      clearInterval(idTimer);
      if (!jalanOtomatis) return;
      idTimer = setInterval(function () {
        tampilkanBulan(idxAktif + 1);
      }, 4500);
    }

    if (btnMundur) {
      btnMundur.addEventListener('click', function () {
        tampilkanBulan(idxAktif - 1);
        aturUlangTimer();
      });
    }

    if (btnMaju) {
      btnMaju.addEventListener('click', function () {
        tampilkanBulan(idxAktif + 1);
        aturUlangTimer();
      });
    }

    if (btnPutar) {
      btnPutar.addEventListener('click', function () {
        jalanOtomatis = !jalanOtomatis;
        if (elLabelPutar) elLabelPutar.textContent = jalanOtomatis ? 'Jeda' : 'Putar';
        if (elIkonPutar) elIkonPutar.innerHTML = jalanOtomatis ? ikonJeda : ikonPutar;

        if (elVideo && !elVideo.hidden) {
          if (jalanOtomatis) {
            elVideo.play().catch(function () {});
          } else {
            elVideo.pause();
          }
        }
        aturUlangTimer();
      });
    }

    tampilkanBulan(0);
    aturUlangTimer();
  }

  function pantauScrollMentokBawah() {
    const elMain = document.getElementById('album-main');
    const elZona = document.getElementById('scroll-kado-zone');
    const elTeks = document.getElementById('scroll-kado-text');

    if (!elZona) return;

    let posisiAwal = window.scrollY;
    let aktifScroll = false;
    let timerBuka = null;
    let sedangPindah = false;

    function batalkanBuka() {
      if (!timerBuka || sedangPindah) return;
      clearTimeout(timerBuka);
      timerBuka = null;
      elZona.classList.remove('is-opening');
      if (elTeks) elTeks.textContent = 'Terus gulir ke bawah untuk membuka kado ulang tahun';
    }

    // Butuh jarak scroll minimal 60px dulu supaya nggak langsung pindah pas halaman baru kebuka
    function cekMentokBawah() {
      if (sedangPindah) return;

      const doc = document.documentElement;
      const jarakDariAtas = window.scrollY;
      const sisaBawah = doc.scrollHeight - (jarakDariAtas + window.innerHeight);

      if (Math.abs(jarakDariAtas - posisiAwal) > 60) {
        aktifScroll = true;
      }

      if (!aktifScroll) return;

      if (sisaBawah <= 24) {
        if (timerBuka) return;
        elZona.classList.add('is-opening');
        if (elTeks) elTeks.textContent = 'Membuka halaman kado...';

        timerBuka = setTimeout(function () {
          sedangPindah = true;
          if (elMain) elMain.classList.add('is-leaving');
          setTimeout(function () {
            // Muat kado.html di overlay penuh supaya audio di halaman ini terus jalan tanpa terputus aturan autoplay browser
            const frameKado = document.createElement('iframe');
            frameKado.src = 'kado.html?embedded=1';
            frameKado.title = 'Selamat Ulang Tahun Farez Zairan Tsaqib';
            frameKado.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:999;background:#05060B;';
            document.body.style.overflow = 'hidden';
            document.body.appendChild(frameKado);
          }, 300);
        }, 950);
      } else if (sisaBawah > 72) {
        batalkanBuka();
      }
    }

    window.addEventListener('scroll', cekMentokBawah, { passive: true });

    // Reset status kalau user balik lewat tombol Back browser (bfcache)
    window.addEventListener('pageshow', function () {
      sedangPindah = false;
      aktifScroll = false;
      posisiAwal = window.scrollY;
      if (elMain) elMain.classList.remove('is-leaving');
      batalkanBuka();
    });
  }

  function aturMusikLatar() {
    const elAudio = document.getElementById('bg-music');
    const btnMusik = document.getElementById('btn-music-toggle');
    const elIkon = document.getElementById('music-icon');
    const elLabel = document.getElementById('music-label');

    if (!elAudio) return;

    const ikonNyala = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" />';
    const ikonMati = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />';

    const detikMulai = 32;
    elAudio.volume = 0.75;
    let dimatikanManual = false;
    let sudahLoncatAwal = false;

    function lompatKeLirik() {
      if (sudahLoncatAwal) return;
      if (elAudio.readyState >= 1 && elAudio.duration > detikMulai) {
        elAudio.currentTime = detikMulai;
        sudahLoncatAwal = true;
      }
    }

    elAudio.addEventListener('loadedmetadata', lompatKeLirik);

    // Simpan posisi detik lagu agar halaman kado bisa lanjut memutar tanpa ulang dari awal
    function simpanPosisiMusik() {
      if (elAudio.currentTime > 0) {
        sessionStorage.setItem('musik_posisi', String(elAudio.currentTime));
      }
      sessionStorage.setItem('musik_nyala', elAudio.paused ? '0' : '1');
    }

    elAudio.addEventListener('timeupdate', simpanPosisiMusik);
    window.addEventListener('pagehide', simpanPosisiMusik);

    function perbaruiTampilan(nyala) {
      if (!btnMusik) return;
      btnMusik.classList.toggle('is-playing', nyala);
      if (elIkon) elIkon.innerHTML = nyala ? ikonNyala : ikonMati;
      if (elLabel) elLabel.textContent = nyala ? 'Musik aktif' : 'Putar musik';
    }

    function cobaPutar() {
      if (dimatikanManual) return;
      lompatKeLirik();
      const janji = elAudio.play();
      if (janji && typeof janji.then === 'function') {
        janji.then(function () {
          perbaruiTampilan(true);
          lepasPemicuAwal();
        }).catch(function () {
          perbaruiTampilan(false);
        });
      }
    }

    function pemicuInteraksiAwal() {
      cobaPutar();
    }

    function lepasPemicuAwal() {
      window.removeEventListener('click', pemicuInteraksiAwal);
      window.removeEventListener('touchstart', pemicuInteraksiAwal);
      window.removeEventListener('pointerdown', pemicuInteraksiAwal);
      window.removeEventListener('keydown', pemicuInteraksiAwal);
    }

    // Browser modern blokir autoplay suara sebelum ada klik/sentuhan nyata (scroll saja tidak dihitung)
    window.addEventListener('click', pemicuInteraksiAwal, { passive: true });
    window.addEventListener('touchstart', pemicuInteraksiAwal, { passive: true });
    window.addEventListener('pointerdown', pemicuInteraksiAwal, { passive: true });
    window.addEventListener('keydown', pemicuInteraksiAwal, { passive: true });

    if (btnMusik) {
      btnMusik.addEventListener('click', function (e) {
        e.stopPropagation();
        if (elAudio.paused) {
          dimatikanManual = false;
          cobaPutar();
        } else {
          dimatikanManual = true;
          elAudio.pause();
          perbaruiTampilan(false);
        }
      });
    }

    perbaruiTampilan(false);
    cobaPutar();
  }

  // Cegah klik kanan dan seret foto/video agar tidak mudah diunduh langsung
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  document.addEventListener('dragstart', function (e) {
    e.preventDefault();
  });

  document.addEventListener('DOMContentLoaded', function () {
    mulaiGaleri();
    pantauScrollMentokBawah();
    aturMusikLatar();
  });
})();
