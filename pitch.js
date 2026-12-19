/* Presentation page for the Mobil Bekas website package — shown at /#mobilbekas */
(() => {
  const DEMO = "https://mobil-bekas-1vm.pages.dev";
  const WA = "6281211318800";
  const wa = (text) => `https://api.whatsapp.com/send?phone=${WA}&text=${encodeURIComponent(text)}`;
  const check = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const features = [
    ["Katalog stok online", "Semua mobil tampil rapi dengan foto, harga, tahun, kilometer dan spesifikasi lengkap."],
    ["Slider mobil unggulan", "Halaman depan menampilkan stok yang berganti otomatis, langsung menarik perhatian."],
    ["Cari & filter pintar", "Pengunjung menyaring berdasarkan merek, harga, tipe dan urutan dalam hitungan detik."],
    ["Galeri hingga 10 foto", "Setiap mobil bisa punya 10 foto dengan deskripsi kondisi dan kelengkapan surat."],
    ["Tombol WhatsApp per mobil", "Pembeli langsung chat dengan pesan berisi nama dan tahun mobil yang diminati."],
    ["Dashboard admin", "Tambah, edit, hapus dan tandai terjual tanpa perlu paham coding."],
    ["Multi akun admin", "Owner membuat akun untuk staf, mengatur akses, reset password dan menonaktifkan akun."],
    ["Laporan penjualan", "Riwayat mobil terjual, omzet per bulan dan nilai stok terlihat di satu layar."],
    ["Keuangan lengkap", "Catat modal beli, biaya perbaikan dan pengeluaran, lalu lihat laba per mobil dan per bulan."],
    ["Laporan pengunjung", "Berapa orang yang membuka website dan mobil mana yang paling banyak dilihat."],
    ["Rapi di semua layar", "Tampilan dirancang untuk HP lebih dulu, karena kebanyakan pembeli melihat dari HP."],
    ["Aman & cepat", "Login terenkripsi, batas percobaan login, dan hosting global Cloudflare yang cepat di HP."],
  ];

  const PERIODS = [{ n: 1, label: "Bulanan" }, { n: 3, label: "3 bulan", tag: "Hemat 10%" }, { n: 6, label: "6 bulan", tag: "Hemat 15%" }, { n: 12, label: "1 tahun", tag: "Hemat 25%" }];
  const rb = (k) => (k * 1000).toLocaleString("id-ID");
  const plans = [
    { name: "Starter", pm: [299, 269, 254, 224], note: "Untuk showroom yang baru mulai online.", items: [
      "Website katalog + halaman Tentang kami", "Slider mobil unggulan otomatis", "Cari & filter stok", "Hingga 30 mobil aktif", "Galeri hingga 10 foto per mobil", "1 akun admin", "Tombol & pesan WhatsApp otomatis", "Subdomain gratis", "Hosting, keamanan & backup", "Dukungan via WhatsApp"] },
    { name: "Bisnis", pm: [499, 449, 424, 374], note: "Paling pas untuk showroom yang aktif jualan.", popular: true, items: [
      "Website katalog + halaman Tentang kami", "Slider mobil unggulan otomatis", "Cari & filter stok", "Mobil tanpa batas", "Galeri hingga 10 foto per mobil", "Hingga 5 akun admin", "Tombol & pesan WhatsApp otomatis", "Domain gratis tahun pertama", "Hosting, keamanan & backup", "Dukungan via WhatsApp", "Laporan penjualan & omzet", "Tandai terjual & riwayat penjualan"] },
    { name: "Pro", pm: [799, 719, 679, 599], note: "Untuk dealer dengan banyak cabang & tim.", items: [
      "Website katalog + halaman Tentang kami", "Slider mobil unggulan otomatis", "Cari & filter stok", "Mobil tanpa batas", "Galeri hingga 10 foto per mobil", "Hingga 15 akun admin", "Tombol & pesan WhatsApp otomatis", "Domain gratis tahun pertama", "Hosting, keamanan & backup", "Laporan penjualan & omzet", "Tandai terjual & riwayat penjualan", "Keuangan lengkap: modal, biaya & laba per mobil", "Catatan pengeluaran showroom", "Simulasi kredit di setiap mobil", "Laporan pengunjung website", "Prioritas dukungan"] },
  ];

  const addons = [
    ["Simulasi kredit", "Kalkulator DP & cicilan per mobil.", "Rp750rb", "sekali"],
    ["Domain sendiri", "Nama website sendiri atas nama showroom.", "Rp250rb", "per tahun"],
    ["Foto produk profesional", "Foto 10 mobil di showroom Anda (Jabodetabek).", "Rp1,2jt", "per sesi"],
    ["Input stok awal", "Kami masukkan data & foto stok lama Anda.", "Rp15rb", "per mobil"],
    ["Desain logo & warna", "Identitas visual baru untuk showroom.", "Rp1,5jt", "sekali"],
    ["Halaman promo", "Landing page untuk event atau diskon musiman.", "Rp500rb", "per halaman"],
    ["Fitur custom", "Booking test drive, tukar tambah, dan lainnya.", "Mulai Rp1jt", "sekali"],
  ];

  const steps = [
    ["Konsultasi", "Ngobrol kebutuhan, pilih paket dan add-on."],
    ["Setup 3–7 hari", "Kami pasang nama, logo, warna, kontak dan stok awal."],
    ["Review", "Anda cek dan minta revisi sampai pas."],
    ["Online", "Website live, tim Anda dilatih memakai dashboard."],
  ];

  const faqs = [
    ["Apakah ada biaya di depan?", "Tidak ada biaya pembuatan untuk paket bulanan. Pembayaran pertama dilakukan setelah website siap online."],
    ["Bisa berhenti kapan saja?", "Bisa. Minimum berlangganan 3 bulan, setelah itu bisa berhenti dengan pemberitahuan 30 hari."],
    ["Apakah saya bisa update stok sendiri?", "Bisa. Dashboard admin dibuat sesederhana marketplace: isi data, unggah foto, simpan."],
    ["Bagaimana kalau butuh fitur di luar paket?", "Pilih dari add-on, atau ceritakan kebutuhan Anda dan kami buatkan penawaran fitur custom."],
  ];

  const html = `
  <div class="pitch-top wrap"><a class="pitch-back" href="#work"><span aria-hidden="true">←</span> Kembali ke portfolio</a><span class="pitch-tag">Proposal layanan · 2026</span></div>

  <section class="pitch-hero wrap">
    <div class="pitch-hero-copy">
      <p class="eyebrow">Website untuk showroom mobil bekas</p>
      <h1>Stok Anda online,<br /><span>pembeli datang lewat WhatsApp.</span></h1>
      <p class="pitch-lead">Website katalog dan dashboard admin siap pakai untuk showroom mobil bekas. Tanpa coding, tanpa ribet, online dalam 7 hari.</p>
      <div class="pitch-cta"><a class="pitch-btn" href="#paket">Lihat paket harga</a><a class="pitch-btn ghost" href="${DEMO}" target="_blank" rel="noreferrer">Coba demo langsung <span aria-hidden="true">↗</span></a></div>
      <ul class="pitch-points"><li>${check}Mulai Rp224rb / bulan</li><li>${check}Tanpa biaya pembuatan</li><li>${check}Bisa update stok sendiri</li></ul>
    </div>
    <div class="pitch-shot"><img src="/previews/mobil-bekas.png" alt="Tampilan website Mobil Bekas" /></div>
  </section>

  <section class="pitch-sec wrap">
    <div class="pitch-head"><p class="eyebrow">Masalahnya</p><h2>Jualan lewat status dan grup itu melelahkan.</h2></div>
    <div class="pitch-pains">
      <div><b>01</b><p>Foto stok tercecer di galeri HP dan grup WhatsApp, susah dicari pembeli.</p></div>
      <div><b>02</b><p>Pertanyaan yang sama dijawab berulang: harga, tahun, kilometer, masih ada atau tidak.</p></div>
      <div><b>03</b><p>Marketplace penuh pesaing, dan showroom Anda tidak terlihat profesional.</p></div>
    </div>
  </section>

  <section class="pitch-sec wrap">
    <div class="pitch-head"><p class="eyebrow">Yang Anda dapatkan</p><h2>Semua yang showroom butuhkan, dalam satu website.</h2></div>
    <div class="pitch-features">${features.map(([t, d], i) => `<article style="--i:${i}"><span class="pf-num">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}</div>
  </section>

  <section class="pitch-sec wrap" id="paket">
    <div class="pitch-head"><p class="eyebrow">Paket berlangganan</p><h2>Pilih periode, tanpa biaya pembuatan.</h2><p class="pitch-sub">Semua paket sudah termasuk hosting, keamanan, backup, dan perbaikan bug.</p></div>
    <div class="pitch-period" role="radiogroup" aria-label="Periode pembayaran">${PERIODS.map((d, i) => `<button type="button" role="radio" data-per="${i}" aria-checked="${i === 3}">${d.label}${d.tag ? `<em>${d.tag}</em>` : ""}</button>`).join("")}</div>
    <div class="pitch-plans">${plans.map((p) => `
      <article class="plan${p.popular ? " is-popular" : ""}" data-plan="${p.name}">
        ${p.popular ? '<span class="plan-badge">Paling populer</span>' : ""}
        <h3>${p.name}</h3><p class="plan-note">${p.note}</p>
        <p class="plan-price"><span>Rp</span><b data-pm></b><small>/bulan</small></p>
        <p class="plan-bill" data-bill></p>
        <a class="pitch-btn${p.popular ? "" : " ghost"}" data-wa target="_blank" rel="noopener">Pilih ${p.name}</a>
        <a class="plan-try" href="${DEMO}/?plan=${p.name.toLowerCase()}" target="_blank" rel="noopener">Coba demo paket ${p.name} <span aria-hidden="true">→</span></a>
        <ul>${p.items.map((x) => `<li>${check}${x}</li>`).join("")}</ul>
      </article>`).join("")}</div>
    <p class="pitch-fine">Paket 3 bulan, 6 bulan, dan 1 tahun dibayar di muka; harga per bulan adalah total dibagi jumlah bulan. Harga belum termasuk PPN.</p>
  </section>

  <section class="pitch-sec wrap">
    <div class="pitch-head"><p class="eyebrow">Add-on</p><h2>Tambah fitur sesuai kebutuhan.</h2></div>
    <div class="pitch-addons">${addons.map(([t, d, p, u]) => `<div class="addon"><div><h3>${t}</h3><p>${d}</p></div><div class="addon-price"><b>${p}</b><small>${u}</small></div></div>`).join("")}</div>
  </section>

  <section class="pitch-sec wrap">
    <div class="pitch-head"><p class="eyebrow">Alur kerja</p><h2>Dari obrolan sampai online, sekitar satu minggu.</h2></div>
    <ol class="pitch-steps">${steps.map(([t, d], i) => `<li><span>${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>
  </section>

  <section class="pitch-sec wrap">
    <div class="pitch-head"><p class="eyebrow">Pertanyaan umum</p><h2>Yang sering ditanyakan.</h2></div>
    <div class="pitch-faq">${faqs.map(([q, a]) => `<details><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join("")}</div>
  </section>

  <section class="pitch-final wrap">
    <h2>Siap bawa showroom Anda online?</h2>
    <p>Ceritakan showroom Anda, dan saya kirimkan rekomendasi paket dalam 1×24 jam.</p>
    <div class="pitch-cta"><a class="pitch-btn" href="${wa("Halo, saya mau konsultasi gratis untuk website showroom mobil bekas.")}" target="_blank" rel="noopener">Konsultasi via WhatsApp</a><a class="pitch-btn ghost" href="${DEMO}" target="_blank" rel="noreferrer">Buka demo <span aria-hidden="true">↗</span></a></div>
  </section>`;

  const view = document.createElement("div");
  view.className = "pitch";
  view.id = "mobilbekas-view";
  view.setAttribute("aria-label", "Presentasi website Mobil Bekas");
  view.hidden = true;
  view.innerHTML = html;
  document.body.appendChild(view);

  let wasOn = false;
  const route = () => {
    const on = location.hash === "#mobilbekas";
    document.documentElement.classList.toggle("pitch-on", on);
    view.hidden = !on;
    if (on) {
      document.querySelector("#project-dialog")?.open && document.querySelector("#project-dialog").close();
      document.title = "Website Showroom Mobil Bekas — Paket & Harga";
      window.scrollTo(0, 0);
      view.classList.remove("is-in");
      requestAnimationFrame(() => requestAnimationFrame(() => view.classList.add("is-in")));
    } else {
      document.title = "Nando — Product Designer & UI/UX";
      if (wasOn && location.hash) document.querySelector(location.hash)?.scrollIntoView();
    }
    wasOn = on;
  };
  // in-page anchors inside the pitch (e.g. #paket) should scroll, not leave the view
  view.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#paket"]');
    if (!a) return;
    e.preventDefault();
    document.querySelector("#paket").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  view.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".pitch-features article"); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
  // periode pembayaran paket
  const setPeriod = (i, anim) => {
    const d = PERIODS[i];
    view.querySelectorAll("[data-per]").forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.per === i)));
    view.querySelectorAll(".plan[data-plan]").forEach((el) => {
      const p = plans.find((x) => x.name === el.dataset.plan), m = p.pm[i], total = m * d.n;
      const pr = el.querySelector(".plan-price"), bill = el.querySelector("[data-bill]");
      const apply = () => {
        el.querySelector("[data-pm]").textContent = m + "rb";
        bill.innerHTML = d.n === 1 ? "Ditagih setiap bulan" : `Rp${rb(total)} untuk ${d.label}` + ` <s>Rp${rb(p.pm[0] * d.n)}</s>`;
        el.querySelector("[data-wa]").href = wa(`Halo, saya tertarik dengan paket ${p.name} — ${d.n === 1 ? "bulanan (Rp" + rb(total) + "/bulan)" : d.label + " (Rp" + rb(total) + ")"} untuk website showroom mobil bekas.`);
      };
      if (!anim) return apply();
      pr.classList.add("is-swap"); bill.classList.add("is-swap");
      setTimeout(() => { apply(); pr.classList.remove("is-swap"); bill.classList.remove("is-swap"); }, 160);
    });
  };
  view.addEventListener("click", (e) => { const b = e.target.closest("[data-per]"); if (b) setPeriod(+b.dataset.per, true); });
  setPeriod(3, false);
  window.addEventListener("hashchange", route);
  route();
})();
