import { createIcons, ArrowDownToLine, ArrowLeft, ArrowRight, Bell, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, LayoutDashboard, Ellipsis, Gauge, HandHeart, Info, Layers, Menu, Plus, Scale, Settings2, ShieldCheck, Sparkles, Trash2, UsersRound, ChartNoAxesColumn, X } from 'lucide'
import { busyWeeks, cohorts, date, events, number, pages, resultLabels, roles, rounds, stamp, statuses } from './data.js'

export const enhanceIcons = () => createIcons({
  icons: { ArrowDownToLine, ArrowLeft, ArrowRight, Bell, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, LayoutDashboard, Ellipsis, Gauge, HandHeart, Info, Layers, Menu, Plus, Scale, Settings2, ShieldCheck, Sparkles, Trash2, UsersRound, ChartNoAxesColumn, X },
  attrs: { 'aria-hidden': 'true', 'stroke-width': '1.8' },
})
export const icon = (name) => `<i data-lucide="${name}"></i>`
const escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const e = (text) => String(text ?? '').replace(/[&<>"']/g, (character) => escMap[character])
export const badge = (text, style = '') => `<span class="badge ${style}">${e(text)}</span>`
export const action = (id, label, type = 'primary', glyph = '', extra = '') =>
  `<button class="button ${type}" type="button" data-action="${id}" ${extra}>${glyph ? icon(glyph) : ''}${e(label)}</button>`
export const link = (page, label, type = 'text-link', glyph = 'arrow-right') =>
  `<a class="${type}" href="#${page}">${e(label)}${glyph ? icon(glyph) : ''}</a>`
export const submit = (label) => `<button type="submit" class="button primary">${e(label)}</button>`
export const note = (title, text, tone = '', glyph = 'info') =>
  `<aside class="notice ${tone}">${icon(glyph)}<div><strong>${e(title)}</strong><p>${e(text)}</p></div></aside>`
export const section = (title, text, content, extra = '') =>
  `<section class="panel ${extra}"><header class="panel-head"><div><h2>${e(title)}</h2>${text ? `<p>${e(text)}</p>` : ''}</div></header>${content}</section>`
export const empty = (title, description, control = '') =>
  `<div class="empty"><span class="tile mint">${icon('info')}</span><h3>${e(title)}</h3><p>${e(description)}</p>${control}</div>`
export const header = (title, intro, control = '') =>
  `<header class="page-head"><div><h1 id="judul-halaman" tabindex="-1">${e(title)}</h1><p>${e(intro)}</p></div>${control}</header>`

const studentNav = ['beranda', 'beban', 'skrining', 'dukungan', 'kegiatan']

function navItem(key, route) {
  const [label, glyph] = pages[key]
  return `<a href="#${key}" class="nav-item" ${key === route ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></a>`
}

export function shell(route, role, data, content) {
  const identity = roles[role]
  const nav = identity.pages.filter((key) => key !== 'privasi')
  const mainNav = role === 'mahasiswa' ? studentNav : nav
  const hasUpdates = role === 'mahasiswa' && Boolean(data.referral || data.suggestions.length)
  return `
    <aside class="sidebar">
      <a href="#${identity.pages[0]}" class="brand"><img src="/assets/logo-cukup.webp" width="125" height="42" alt="CUKUP"></a>
      <p class="sidebar-label">${role === 'mahasiswa' ? 'Ruang mahasiswa' : identity.name}</p>
      <nav aria-label="Navigasi utama">${mainNav.map((key) => navItem(key, route)).join('')}</nav>
      <div class="sidebar-bottom">
        ${role === 'mahasiswa' ? navItem('privasi', route) : ''}
        <button type="button" class="nav-item" data-action="tentang">${icon('circle-help')}<span>Tentang demo</span></button>
        <div class="demo-label">${icon('info')}<span>Demo · Data fiktif</span></div>
      </div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <a href="#${identity.pages[0]}" class="brand mobile-brand"><img src="/assets/logo-cukup.webp" width="98" height="33" alt="CUKUP"></a>
        <div class="crumb"><span>Ruang CUKUP</span>${icon('chevron-right')}<strong>${pages[route][0]}</strong></div>
        <div class="top-tools">
          <span class="mobile-demo">Demo</span>
          ${role === 'mahasiswa' ? `<button class="icon-button notify-button" type="button" data-action="pemberitahuan" aria-label="Pemberitahuan">${icon('bell')}${hasUpdates ? '<span></span>' : ''}</button>` : ''}
          <details class="role-menu">
            <summary aria-label="Ganti peran demo"><span class="avatar">${identity.initial}</span><span class="role-name"><strong>${identity.person}</strong><small>${identity.name}</small></span>${icon('chevron-down')}</summary>
            <div class="role-options"><p>Ganti peran demo</p>${Object.entries(roles).map(([id, details]) => `<button data-action="peran" data-value="${id}" type="button" ${id === role ? 'aria-current="true"' : ''}>${details.name}${id === role ? icon('check') : ''}</button>`).join('')}</div>
          </details>
        </div>
      </header>
      <main class="content" id="konten" tabindex="-1">${content}</main>
      <footer class="mobile-nav" aria-label="Navigasi bawah">
        <nav class="${role === 'mahasiswa' ? '' : 'compact'}" aria-label="Navigasi seluler">
          ${mainNav.slice(0, role === 'mahasiswa' ? 4 : 4).map((key) => `<a href="#${key}" ${key === route ? 'aria-current="page"' : ''}>${icon(pages[key][1])}<span>${key === 'dukungan' ? 'Dukungan' : key === 'beban' ? 'Beban' : pages[key][0]}</span></a>`).join('')}
          <button type="button" data-action="lainnya" ${['kegiatan', 'privasi'].includes(route) && role === 'mahasiswa' ? 'class="current"' : ''}>${icon('ellipsis')}<span>Lainnya</span></button>
        </nav>
      </footer>
    </div>`
}

function agendaItem(event, linked = false) {
  return `<div class="agenda-row"><div class="date-tile"><strong>${event.day}</strong><span>${event.month}</span></div><div><strong>${e(event.title)}</strong><small>${e(event.location)}</small></div>${linked ? link('kegiatan', 'Lihat', 'text-link compact-link', 'chevron-right') : ''}</div>`
}

function dashboard(data) {
  const latest = data.screenings.akhir ?? data.screenings.awal
  const overlaps = busyWeeks(data.workload.items)
  const first = overlaps[0]
  const details = [
    ['layers', 'mint', 'Kartu Beban', 'Pantau kegiatan dan tenggat kuliah.', data.workload.credits ? `${data.workload.credits} SKS tercatat` : 'Belum diisi', 'beban', 'Buka Kartu Beban'],
    ['clipboard-list', 'lilac', 'Skrining berkala', 'Coba alur refleksi dalam skenario fiktif.', latest ? 'Skenario selesai' : 'Siap dicoba', 'skrining', 'Buka Skrining'],
    ['hand-heart', 'peach', 'Dukungan & Rujukan', 'Atur langkah berikutnya bersama pendamping.', data.referral ? statuses[data.referral.status] : 'Tersedia', 'dukungan', 'Lihat dukungan'],
  ]
  return `
    <div class="dashboard-title">
      <div><p>Semester Ganjil 2026/2027</p><h1 id="judul-halaman" tabindex="-1">Hai, Nara.</h1></div>
      <div class="date-indicator">${icon('calendar-days')} Senin, 14 Desember 2026</div>
    </div>
    <section class="hero">
      <div class="hero-copy">
        <span class="hero-label">${icon('layers')} Audit beban kuliah</span>
        <h2>Kenali bebanmu.<br>Beri ruang untuk jeda.</h2>
        <p>Lihat tenggat yang berhimpitan dan susun ritme kuliah yang lebih terukur.</p>
        ${link('beban', 'Buka Kartu Beban', 'button primary')}
      </div>
      <img class="hero-art" src="/assets/ruang-jeda.webp" alt="" width="960" height="640" fetchpriority="high">
    </section>
    ${!data.consent ? note('Partisipasi dijeda', 'Tinjau pilihan di Privasi & Data sebelum melanjutkan pengisian.', '', 'shield-check') : ''}
    <section class="dashboard-actions" aria-labelledby="aktivitas-kamu">
      <div class="section-heading"><h2 id="aktivitas-kamu">Aktivitas kamu</h2>${badge('Semester ganjil')}</div>
      <div class="action-grid">
        ${details.map(([glyph, color, title, description, lbl, route, cta]) => `<article class="action-card"><div class="action-top"><span class="tile ${color}">${icon(glyph)}</span>${badge(lbl, color)}</div><h3>${title}</h3><p>${description}</p>${link(route, cta)}</article>`).join('')}
      </div>
    </section>
    <section class="dashboard-lower" aria-label="Tenggat dan agenda">
      <article class="panel signal"><span class="tile peach">${icon('gauge')}</span><div><h2>${first ? `${first[1]} tenggat besar dalam sepekan` : 'Tenggat kuliah'} </h2><p>${first ? `${date(first[0])} menjadi awal pekan yang perlu kamu tinjau bersama dosen PA.` : 'Cek Kartu Beban saat ada perubahan jadwal.'}</p>${link('beban', 'Tinjau tenggat')}</div></article>
      <article class="panel agenda"><div class="section-heading"><h2>Agenda terdekat</h2>${link('kegiatan', 'Semua kegiatan')}</div>${agendaItem(events[0])}</article>
    </section>`
}

function workloadRows(items, editable) {
  if (!items.length) return empty('Belum ada tenggat', 'Tambahkan contoh tenggat untuk melihat pengelompokan per pekan.')
  return `<ul class="list-rows">${[...items].sort((a, b) => a.date.localeCompare(b.date)).map((item) => `
    <li><span class="tile mint">${icon('calendar-days')}</span><div class="row-copy"><strong>${e(item.name)}</strong><small>${date(item.date)} · ${item.large ? 'Tenggat besar' : 'Tenggat biasa'}</small></div>
    ${editable ? `<button type="button" class="icon-button" data-action="hapus-tenggat" data-value="${e(item.id)}" aria-label="Hapus ${e(item.name)}">${icon('trash-2')}</button>` : ''}</li>`).join('')}</ul>`
}

function suggestions(data) {
  return data.suggestions.length ? `<ul class="list-rows">${data.suggestions.map((item) => `<li><span class="tile lilac">${icon('info')}</span><div class="row-copy"><strong>${e(item.text)}</strong><small>Dian Hapsari · ${stamp(item.at)}</small></div></li>`).join('')}</ul>` : empty('Belum ada saran', 'Saran dari dosen PA akan muncul di bagian ini.')
}

function workload(data, role) {
  const student = role === 'mahasiswa'
  const { items, credits, hours } = data.workload
  const editable = student && data.consent
  const overlaps = busyWeeks(items)
  const intro = student ? 'Kelola perkiraan kegiatan mingguan dan tenggat semester ini.' : 'Tinjau Kartu Beban Nara Putri dan tulis saran penyesuaian.'
  return `
    ${header(student ? 'Kartu Beban' : 'Beban Bimbingan', intro, editable ? action('edit-beban', 'Ubah ringkasan', 'secondary') : '')}
    ${!data.consent ? note('Partisipasi dijeda', student ? 'Buka Privasi & Data untuk melanjutkan pengisian.' : 'Kartu Beban sedang tidak dibagikan.', '', 'shield-check') : ''}
    ${data.consent || student ? `
      <div class="stat-grid three">
        <div class="stat"><span>Beban studi</span><strong>${credits}<small> SKS</small></strong></div>
        <div class="stat"><span>Kegiatan mingguan</span><strong>${hours}<small> jam</small></strong></div>
        <div class="stat"><span>Tenggat tercatat</span><strong>${items.length}</strong></div>
      </div>
      ${overlaps.map(([week, count]) => note(`${count} tenggat besar dalam sepekan`, `Pekan mulai ${date(week)}. Tinjau tenggat ini bersama dosen PA.`, 'amber')).join('')}
      <div class="split">
        <section class="panel"><header class="panel-head"><div><h2>Daftar tenggat</h2><p>Urut berdasarkan tanggal.</p></div>${editable ? action('tambah-tenggat', 'Tambah', 'secondary', 'plus') : ''}</header>${workloadRows(items, editable)}</section>
        ${section('Saran dosen PA', '', suggestions(data) + (!student && data.consent ? action('saran', 'Tulis saran', 'primary', 'plus') : ''))}
      </div>` : ''}
    ${student ? `<p class="footnote">${icon('shield-check')} Kartu Beban dapat dilihat dosen PA selama persetujuan demo aktif.</p>` : ''}`
}

function screening(data) {
  const latest = data.screenings.akhir ?? data.screenings.awal
  return `
    ${header('Skrining berkala', 'Coba bagaimana hasil simulasi ditampilkan dan bagaimana pilihan dukungan ditawarkan.')}
    ${note('Skenario fiktif', 'Pilih contoh hasil yang disediakan. Demo ini tidak menilai kondisi kamu.', 'mint', 'shield-check')}
    <div class="split">
      ${section('Putaran skrining', 'Dua periode dalam rancangan program kampus.', `<ul class="list-rows">${Object.entries(rounds).map(([id, round]) => `<li><span class="tile lilac">${icon('clipboard-list')}</span><div class="row-copy"><strong>${round.name}</strong><small>${round.window} · ${data.screenings[id] ? 'Sudah dicoba' : 'Belum dicoba'}</small></div>${data.consent ? action('mulai-skrining', data.screenings[id] ? 'Ulangi' : 'Mulai', 'secondary', '', `data-value="${id}"`) : ''}</li>`).join('')}</ul>`)}
      ${section('Hasil terakhir', '', latest ? `<div class="result-box">${badge(resultLabels[latest.outcome], latest.outcome === 'rutin' ? 'mint' : 'peach')}<p>Disimpan ${stamp(latest.at)}.</p>${latest.outcome === 'rutin' ? '<p>Kamu tetap dapat membuka Dukungan kapan saja.</p>' : '<p>Lihat pilihan dan status pendampingan di Dukungan.</p>'}${link('dukungan', 'Buka Dukungan')}</div>` : empty('Belum ada hasil', 'Pilih Mulai pada salah satu putaran untuk mencoba skenario.'))}
    </div>
    ${!data.consent ? note('Persetujuan belum aktif', 'Tinjau persetujuan di Privasi & Data sebelum mencoba skenario.') : ''}
    <p class="footnote">${icon('shield-check')} Peran dosen PA tidak menampilkan hasil skrining.</p>`
}

function referralHistory(referral) {
  return `<ol class="timeline">${referral.history.map((entry) => `<li><span></span><div><strong>${statuses[entry.status]}</strong><small>${stamp(entry.at)}</small></div></li>`).join('')}</ol>`
}

function support(data) {
  const referral = data.referral
  const latest = data.screenings.akhir ?? data.screenings.awal
  const offer = latest?.outcome === 'dukungan'
  const canAsk = data.consent && !referral
  return `
    ${header('Dukungan & Rujukan', 'Lihat pilihan pendampingan dan ikuti perkembangan rujukan demo.')}
    ${referral?.priority ? note('Tinjauan prioritas disimulasikan', 'Kasus fiktif langsung masuk ruang konselor. Demo tidak menghubungi layanan sungguhan.', 'amber') : ''}
    <div class="split">
      ${section('Pendampingan kamu', '', referral ? `<div class="result-box">${badge(statuses[referral.status], 'mint')}<h3>${referral.peer ? e(referral.peer) : referral.priority ? 'Konselor kampus' : 'Menunggu pendamping'}</h3><p>${referral.peer ? 'Pendamping sebaya' : 'Jalur rujukan demo'}</p>${referral.appointment ? `<p><strong>Pertemuan</strong> · ${stamp(referral.appointment)} WIB</p>` : ''}</div>${referralHistory(referral)}${data.consent && ['ditandai', 'dihubungi', 'terjadwal'].includes(referral.status) ? action('tolak-rujukan', 'Hentikan rujukan', 'secondary') : ''}` : empty(offer ? 'Dukungan tersedia' : 'Belum ada rujukan', offer ? 'Kamu dapat memilih untuk dihubungi pendamping sebaya.' : 'Kamu bisa mengajukan pendampingan atau mencoba skenario skrining terlebih dahulu.', canAsk ? action('minta-rujukan', 'Minta pendampingan', 'primary', 'hand-heart') : ''))}
      ${section('Pilihan kamu', 'Kamu bisa meminta Tim Etik meninjau skenario hasil yang kamu jalankan.', `${data.consent && latest ? action('keberatan', 'Ajukan keberatan', 'secondary') : ''}${link('privasi', 'Lihat pilihan privasi')}`)}
    </div>`
}

function activities(data, role) {
  const manages = role === 'koordinator'
  return `
    ${header(manages ? 'Kelola Kegiatan' : 'Kegiatan', manages ? 'Catat kehadiran kegiatan demo dan unduh angka rekap.' : 'Temukan Pekan Jeda dan Lokakarya Standar Cukup.', manages ? action('ekspor-kegiatan', 'Unduh rekap', 'secondary', 'arrow-down-to-line') : '')}
    <div class="event-grid">
      ${events.map((event, index) => {
        const status = data.events[event.id] ?? {}
        return `<article class="panel event-card"><div class="event-banner ${index ? 'warm' : ''}"><div class="date-tile"><strong>${event.day}</strong><span>${event.month}</span></div>${badge(event.type)}</div><div class="event-body"><h2>${e(event.title)}</h2><p class="event-date">${icon('calendar-days')} ${e(event.date)}</p><p>${e(event.description)}</p><small>${e(event.location)}</small><div class="button-row">
        ${manages ? action('kehadiran', status.attended ? 'Batalkan tanda hadir' : 'Tandai hadir', 'secondary', 'check', `data-value="${event.id}" ` + (!status.joined && !status.attended ? 'disabled' : '')) : action('kalender', 'Tambah ke kalender', 'secondary', 'arrow-down-to-line', `data-value="${event.id}"`)}
        ${role === 'mahasiswa' && data.consent ? action('ikuti', status.joined ? 'Batalkan ikut' : 'Saya ikut', 'primary', '', `data-value="${event.id}"`) : ''}
        </div>${status.attended ? badge('Kehadiran tercatat', 'mint') : status.joined ? badge('Terdaftar di demo', 'mint') : ''}</div></article>`
      }).join('')}
    </div>`
}

function privacy(data) {
  const latest = data.requests.filter((request) => request.type === 'penghapusan').at(-1)
  return `
    ${header('Privasi & Data', 'Kelola persetujuan, data latihan, dan status permintaanmu.')}
    <div class="split">
      ${section('Persetujuan partisipasi', 'Versi informasi demo 1.0', `
        ${badge(data.consent ? 'Aktif' : 'Dijeda', data.consent ? 'mint' : 'peach')}
        <ul class="plain-list"><li>Kartu Beban digunakan untuk meninjau tenggat. Dosen PA dapat membacanya saat persetujuan aktif.</li><li>Hasil simulasi skrining tampil untuk mahasiswa. Rujukan yang disetujui atau skenario prioritas muncul pada peran terkait.</li><li>Perubahan demo tersimpan di browser ini. Gunakan data fiktif saja.</li></ul>
        ${data.consent ? `<p class="hint">Aktif sejak ${stamp(data.consent)} WIB.</p>${action('tarik-persetujuan', 'Tarik persetujuan', 'secondary')}` : action('setujui', 'Setujui partisipasi demo', 'primary')}`)}
      ${section('Penghapusan data', 'Coba alur permintaan penghapusan melalui Tim Etik.', `
        ${latest ? `<p>${badge(latest.status, 'mint')} · ${stamp(latest.at)}</p>` : ''}
        ${latest?.status === 'Menunggu' ? '' : action('hapus-data', 'Minta penghapusan', 'secondary')}
        <hr><h3>Mulai ulang demo</h3><p>Kembalikan skenario awal di browser ini.</p>${action('reset', 'Atur ulang demo', 'secondary')}`)}
    </div>`
}

function staffReferral(data, role) {
  const counselor = role === 'konselor'
  const ref = data.consent ? data.referral : null
  const visible = counselor ? (ref?.priority || ['terjadwal', 'terhubung'].includes(ref?.status)) : ref && !ref.priority
  const next = { ditandai: 'dihubungi', dihubungi: 'terjadwal', terjadwal: 'terhubung' }
  const canAdvance = visible && ref && next[ref.status] && (counselor ? ref.priority || ref.status === 'terjadwal' : ref.status !== 'terjadwal' && Boolean(ref.peer))
  return `
    ${header(counselor ? 'Rujukan Konseling' : 'Pendampingan', counselor ? 'Tinjau kasus demo yang dijadwalkan atau ditandai prioritas.' : 'Tindak lanjuti permintaan mahasiswa yang bersedia didampingi.')}
    ${visible ? `<div class="split">
      ${section('Kasus Nara Putri', 'Peserta fiktif', `<div class="result-box">${badge(statuses[ref.status], 'mint')} ${ref.priority ? badge('Prioritas demo', 'peach') : ''}<p>${ref.peer ? `${e(ref.peer)} · Pendamping sebaya` : 'Pendamping belum ditugaskan.'}</p>${ref.appointment ? `<p><strong>Pertemuan</strong> · ${stamp(ref.appointment)} WIB</p>` : ''}</div>
      <div class="button-row">${canAdvance ? action('lanjut-rujukan', { ditandai: 'Tandai dihubungi', dihubungi: 'Jadwalkan pertemuan', terjadwal: 'Tandai terhubung' }[ref.status], 'primary', '', `data-value="${next[ref.status]}"`) : ''}${action('catatan', 'Tambah catatan', 'secondary', 'plus')}</div>`)}
      ${section('Riwayat tindak lanjut', '', referralHistory(ref) + (ref.notes.length ? `<ul class="list-rows">${ref.notes.map((item) => `<li><div class="row-copy"><strong>${e(item.text)}</strong><small>${e(item.role)} · ${stamp(item.at)}</small></div></li>`).join('')}</ul>` : ''))}
      </div>` : section(counselor ? 'Antrean konseling' : 'Antrean pendamping', '', empty('Belum ada kasus', counselor ? 'Jadwalkan permintaan dari ruang Pendamping, atau jalankan skenario prioritas dari ruang mahasiswa.' : 'Ajukan pendampingan dari ruang mahasiswa untuk mencoba alur ini.'))}
    ${!counselor ? `<p class="footnote">${icon('users-round')} Batas penugasan demo ${data.config.capacity} kasus per pendamping.</p>` : ''}`
}

export function reporting(filter) {
  const qualified = cohorts.filter((group) => group.screened >= 10)
  const shown = filter === 'semua' ? qualified : qualified.filter((group) => group.id === filter)
  const totals = shown.reduce((sum, group) => ({ enrolled: sum.enrolled + group.enrolled, screened: sum.screened + group.screened, marked: sum.marked + group.marked, connected: sum.connected + group.connected }), { enrolled: 0, screened: 0, marked: 0, connected: 0 })
  return { qualified, shown, totals }
}
const percent = (n, d) => d ? new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 }).format(n / d) : '—'

function report(filter) {
  const { qualified, shown, totals } = reporting(filter)
  return `${header('Laporan Agregat', 'Ringkasan semester dari data contoh. Kelompok dengan kurang dari 10 respons tidak ditampilkan.', action('ekspor-laporan', 'Unduh CSV', 'secondary', 'arrow-down-to-line'))}
    <div class="report-filter"><label for="grup">Kelompok</label><select id="grup"><option value="semua">Semua kelompok yang memenuhi batas</option>${qualified.map((group) => `<option value="${group.id}" ${group.id === filter ? 'selected' : ''}>${group.name}</option>`).join('')}</select></div>
    <div class="stat-grid three">
      <div class="stat"><span>Cakupan skrining</span><strong>${percent(totals.screened, totals.enrolled)}</strong><small>${number(totals.screened)} dari ${number(totals.enrolled)} peserta</small></div>
      <div class="stat"><span>Respons ditandai</span><strong>${percent(totals.marked, totals.screened)}</strong><small>${totals.marked} respons fiktif</small></div>
      <div class="stat"><span>Rasio sambung</span><strong>${percent(totals.connected, totals.marked)}</strong><small>${totals.connected} dari ${totals.marked} kasus</small></div>
    </div>
    ${section('Cakupan per kelompok', '', `<ul class="chart-list">${shown.map((group) => `<li><div><strong>${group.name}</strong><span>${group.screened} dari ${group.enrolled}</span></div><meter min="0" max="${group.enrolled}" value="${group.screened}" aria-label="Cakupan ${group.name}">${group.screened}</meter></li>`).join('')}</ul>`)}
    <p class="footnote">${icon('shield-check')} Ekspor mengikuti kelompok yang sedang ditampilkan.</p>`
}

function ethics(data) {
  return `${header('Permintaan & Keberatan', 'Tinjau pengajuan simulasi dan catat keputusan Tim Etik.')}
    ${section('Antrean Tim Etik', '', data.requests.length ? `<ul class="list-rows">${data.requests.map((item) => `<li><span class="tile lilac">${icon('scale')}</span><div class="row-copy"><strong>${item.type === 'keberatan' ? 'Keberatan atas penandaan' : 'Permintaan penghapusan'}</strong><small>${stamp(item.at)} · ${e(item.status)}</small>${item.text ? `<p>${e(item.text)}</p>` : ''}${item.decision ? `<p>${e(item.decision)}</p>` : ''}</div>${item.status === 'Menunggu' ? action('keputusan', 'Tinjau', 'secondary', '', `data-value="${e(item.id)}"`) : ''}</li>`).join('')}</ul>` : empty('Belum ada pengajuan', 'Buat pengajuan demo melalui Dukungan & Rujukan atau Privasi & Data.'))}`
}

function admin(data) {
  return `${header('Konfigurasi Demo', 'Atur batas penugasan pendamping dan lihat aktivitas simulasi.')}
    <div class="split">
      ${section('Batas penugasan', 'Pengaturan berlaku untuk permintaan pendampingan baru.', `<div class="big-stat">${data.config.capacity}</div><p>Kasus aktif per pendamping</p>${action('kapasitas', 'Ubah batas', 'secondary')}`)}
      ${section('Log aktivitas demo', 'Catatan peran dan tindakan tanpa isi skrining.', data.audit.length ? `<ul class="list-rows">${data.audit.slice(-8).reverse().map((item) => `<li><div class="row-copy"><strong>${e(item.label)}</strong><small>${e(roles[item.role].name)} · ${stamp(item.at)}</small></div></li>`).join('')}</ul>` : empty('Belum ada aktivitas', 'Jalankan tindakan pada ruang kerja lain untuk melihat hasil di sini.'))}
    </div>`
}

export function view(route, data, role, reportFilter) {
  return {
    beranda: () => dashboard(data),
    beban: () => workload(data, role),
    skrining: () => screening(data),
    dukungan: () => support(data),
    kegiatan: () => activities(data, role),
    privasi: () => privacy(data),
    pendamping: () => staffReferral(data, role),
    konselor: () => staffReferral(data, role),
    dosen: () => workload(data, role),
    laporan: () => report(reportFilter),
    'kelola-kegiatan': () => activities(data, role),
    etik: () => ethics(data),
    admin: () => admin(data),
  }[route]()
}
