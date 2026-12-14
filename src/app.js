import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/fraunces'
import './style.css'
import { events, load, now, pages, referralFor, roles, rounds, save, snapshot, statuses } from './data.js'
import { action, badge, e, enhanceIcons, icon, link, note, reporting, shell, submit, view } from './views.js'

const root = document.querySelector('#app')
const dialog = document.querySelector('#dialog')
const toast = document.querySelector('#toast')

let data = load()
let role = sessionStorage.getItem('cukup-role') || 'mahasiswa'
if (!(role in roles)) role = 'mahasiswa'
let reportFilter = 'semua'
let toastTimer
let priorFocus
const currentRoute = () => {
  const fragment = location.hash.slice(1)
  return roles[role].pages.includes(fragment) ? fragment : roles[role].pages[0]
}

function render(focus = false) {
  const route = currentRoute()
  document.title = `${pages[route][0]} · CUKUP`
  root.innerHTML = shell(route, role, data, view(route, data, role, reportFilter))
  enhanceIcons()
  if (focus) document.querySelector('#judul-halaman')?.focus({ preventScroll: true })
}

function navigate(route) {
  if (location.hash === `#${route}`) {
    render(true)
  } else {
    location.hash = route
  }
}

function message(label) {
  clearTimeout(toastTimer)
  toast.innerHTML = `${icon('info')}<span>${e(label)}</span>`
  toast.classList.add('show')
  enhanceIcons()
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4200)
}

function commit(label, confirmation = label) {
  data.audit.push({ label, role, at: now() })
  const persisted = save(data)
  if (dialog.open) dialog.close()
  render(true)
  message(persisted ? confirmation : 'Perubahan aktif untuk sesi ini. Browser tidak mengizinkan penyimpanan.')
}

function modal(title, copy, body) {
  if (!dialog.open) priorFocus = document.activeElement
  dismissToast()
  dialog.innerHTML = `
    <header class="dialog-header"><div><h2 id="dialog-title">${e(title)}</h2>${copy ? `<p>${e(copy)}</p>` : ''}</div>
    <button type="button" class="icon-button" data-action="tutup" aria-label="Tutup">${icon('x')}</button></header>${body}`
  enhanceIcons()
  if (!dialog.open) dialog.showModal()
}

function dismissToast() {
  clearTimeout(toastTimer)
  toast.classList.remove('show')
}

function form(id, title, copy, fields, label) {
  modal(title, copy, `<form data-form="${id}" class="form-stack">${fields}<div class="form-actions">${action('tutup', 'Batal', 'secondary')}${submit(label)}</div></form>`)
}

function confirm(id, title, copy, label) {
  form(id, title, copy, '', label)
}

function field(label, attrs, name, type = 'text') {
  return `<label class="field"><span>${e(label)}</span><input name="${name}" type="${type}" ${attrs}></label>`
}

function textArea(label, name) {
  return `<label class="field"><span>${e(label)}</span><textarea name="${name}" required rows="3" maxlength="180" placeholder="Gunakan contoh fiktif."></textarea></label>`
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.download = filename
  anchor.href = url
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  message('Berkas siap diunduh.')
}

function csv(filename, rows) {
  const lines = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
  download(filename, '\uFEFF' + lines.join('\r\n') + '\r\n', 'text/csv;charset=utf-8')
}

function calendarEvent(id) {
  const event = events.find((item) => item.id === id)
  if (!event) return
  const dateSetting = event.start.length === 8 ? ';VALUE=DATE' : ''
  download(`cukup-${id}.ics`, [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CUKUP//Demo//ID', 'BEGIN:VEVENT',
    `UID:${id}-2026@cu-kup.demo`, `DTSTAMP:${now().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')}`,
    `DTSTART${dateSetting}:${event.start}`, `DTEND${dateSetting}:${event.end}`,
    `SUMMARY:${event.title} (Demo CUKUP)`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n'), 'text/calendar;charset=utf-8')
}

function setStatus(status) {
  data.referral.status = status
  data.referral.history.push({ status, at: now() })
}

function lastScreening() {
  return data.screenings.akhir ?? data.screenings.awal
}

const actions = {
  tutup: () => dialog.close(),
  peran(value) {
    if (!Object.hasOwn(roles, value)) return
    role = value
    reportFilter = 'semua'
    sessionStorage.setItem('cukup-role', value)
    navigate(roles[value].pages[0])
  },
  tentang: () => modal('Tentang demo CUKUP', 'Versi demonstrasi alur program untuk esai CUKUP.', `
    ${note('Gunakan data fiktif', 'Peran dapat diganti dari menu profil. Perubahan tersimpan di browser ini dan hanya berlaku untuk demo.')}
    <p>CUKUP mempertemukan audit beban studi, Pekan Jeda, dan pilihan dukungan mahasiswa dalam satu ruang.</p>
    <div class="form-actions">${action('tutup', 'Kembali', 'primary')}</div>`),
  lainnya: () => modal('Lainnya', '', `<div class="dialog-links">${role === 'mahasiswa' ? link('kegiatan', 'Kegiatan') + link('privasi', 'Privasi & Data') : ''}
    ${action('tentang', 'Tentang demo', 'secondary', 'circle-help')}</div>`),
  pemberitahuan: () => modal('Pemberitahuan', '', `<div class="dialog-links">
    ${data.referral ? link('dukungan', `Rujukan · ${statuses[data.referral.status]}`) : ''}
    ${data.suggestions.length ? link('beban', 'Saran baru dari dosen PA') : ''}
    ${!data.referral && !data.suggestions.length ? '<p>Belum ada pemberitahuan baru.</p>' : ''}</div>`),
  'edit-beban': () => form('beban', 'Ubah ringkasan beban', 'Masukkan perkiraan untuk semester ini.',
    field('Jumlah SKS', `min="0" max="30" required value="${data.workload.credits}"`, 'credits', 'number') +
    field('Jam kegiatan per minggu', `min="0" max="168" required value="${data.workload.hours}"`, 'hours', 'number'), 'Simpan ringkasan'),
  'tambah-tenggat': () => form('tenggat', 'Tambah tenggat', 'Tiga tenggat besar atau lebih dalam sepekan akan ditandai.',
    field('Nama tugas atau ujian', 'required maxlength="72" placeholder="Contoh: Laporan praktikum"', 'name') +
    field('Tanggal tenggat', 'required min="2026-01-01" max="2030-12-31"', 'date', 'date') +
    '<label class="check-field"><input type="checkbox" name="large"><span>Tandai sebagai tenggat besar</span></label>', 'Simpan tenggat'),
  'hapus-tenggat': (id) => form('hapus-tenggat', 'Hapus tenggat ini?', 'Peringatan pekan padat akan dihitung ulang.', `<input type="hidden" name="id" value="${e(id)}">`, 'Hapus tenggat'),
  saran: () => form('saran', 'Tulis saran untuk Nara', 'Saran tampil di Kartu Beban mahasiswa.', textArea('Saran penyesuaian', 'text'), 'Simpan saran'),
  'mulai-skrining': (id) => {
    if (!Object.hasOwn(rounds, id)) return
    const choices = [
      ['rutin', 'Pemantauan rutin', 'Lihat hasil tanpa membuat rujukan.'],
      ['dukungan', 'Dukungan tersedia', 'Tawarkan pilihan menghubungi pendamping.'],
      ['prioritas', 'Tinjauan prioritas', 'Kirim kasus fiktif langsung ke ruang konselor demo.'],
    ]
    form('skrining', `Coba ${rounds[id].name}`, 'Pilih hasil fiktif untuk mendemonstrasikan alur.',
      `<input type="hidden" name="round" value="${id}"><fieldset class="choice-list"><legend>Contoh hasil</legend>
      ${choices.map(([key, title, description]) => `<label><input type="radio" name="outcome" value="${key}" required><span><strong>${title}</strong><small>${description}</small></span></label>`).join('')}</fieldset>`, 'Simpan skenario')
  },
  'minta-rujukan': () => confirm('rujukan', 'Minta pendampingan?', 'Peran pendamping demo dapat melihat permintaan ini. Kamu bisa menghentikannya dari layar Dukungan.', 'Setujui dan ajukan'),
  'tolak-rujukan': () => confirm('tolak-rujukan', 'Hentikan rujukan?', 'Status berubah menjadi Tidak dilanjutkan.', 'Hentikan rujukan'),
  'lanjut-rujukan': (state) => {
    if (!['dihubungi', 'terjadwal', 'terhubung'].includes(state)) return
    form('lanjut-rujukan', `Tandai ${statuses[state].toLowerCase()}`, state === 'terjadwal' ? 'Masukkan jadwal contoh dalam WIB.' : 'Perubahan dapat dilihat dari ruang mahasiswa.',
      `<input type="hidden" name="status" value="${state}">` + (state === 'terjadwal' ? field('Tanggal dan jam pertemuan (WIB)', 'required', 'appointment', 'datetime-local') : ''), 'Simpan status')
  },
  catatan: () => form('catatan', 'Catat tindak lanjut', 'Gunakan informasi fiktif.', textArea('Catatan', 'text'), 'Simpan catatan'),
  keberatan: () => {
    if (data.requests.some((request) => request.type === 'keberatan' && request.status === 'Menunggu' && request.target === lastScreening()?.at)) {
      return message('Keberatan atas hasil ini sedang ditinjau.')
    }
    form('keberatan', 'Ajukan keberatan', 'Tim Etik demo dapat meninjau alasan dan mencatat keputusan.', textArea('Alasan keberatan', 'text'), 'Kirim keberatan')
  },
  'tarik-persetujuan': () => confirm('tarik', 'Tarik persetujuan?', 'Pengisian dan berbagi data latihan dijeda. Kamu bisa mengaktifkan kembali persetujuan.', 'Tarik persetujuan'),
  setujui: () => confirm('setujui', 'Setujui partisipasi demo?', 'Persetujuan berlaku untuk data fiktif yang dijelaskan pada layar Privasi & Data.', 'Saya setuju'),
  'hapus-data': () => confirm('minta-hapus', 'Minta penghapusan data?', 'Permintaan diteruskan ke Tim Etik demo. Setelah disetujui, catatan latihan dan persetujuan aktif dihapus dari sesi ini.', 'Kirim permintaan'),
  reset: () => confirm('reset', 'Atur ulang demo?', 'Perubahan yang kamu buat di browser ini akan diganti dengan contoh awal.', 'Atur ulang'),
  keputusan: (id) => form('keputusan', 'Catat keputusan', 'Keputusan akan tersimpan dalam daftar permintaan.', `<input type="hidden" name="id" value="${e(id)}">
    <label class="field"><span>Keputusan</span><select name="status" required><option value="Disetujui">Setujui permintaan</option><option value="Ditolak">Tolak permintaan</option></select></label>` + textArea('Alasan keputusan', 'text'), 'Simpan keputusan'),
  kapasitas: () => form('kapasitas', 'Ubah batas penugasan', 'Batas berlaku untuk permintaan baru.', field('Kasus per pendamping', `required min="1" max="50" value="${data.config.capacity}"`, 'capacity', 'number'), 'Simpan batas'),
  kalender: calendarEvent,
  ikuti: (id) => {
    if (role !== 'mahasiswa' || !data.consent || !events.some((item) => item.id === id)) return
    const entry = data.events[id] ?? {}
    data.events[id] = entry.joined ? {} : { joined: true, attended: false }
    commit('Pendaftaran kegiatan diperbarui')
  },
  kehadiran: (id) => {
    if (role !== 'koordinator' || !data.events[id]?.joined) return
    data.events[id].attended = !data.events[id].attended
    commit('Kehadiran diperbarui')
  },
  'ekspor-kegiatan': () => csv('cukup-rekap-kegiatan.csv', [['Kegiatan', 'Peserta demo', 'Hadir demo'], ...events.map((item) => [item.title, Number(!!data.events[item.id]?.joined), Number(!!data.events[item.id]?.attended)])]),
  'ekspor-laporan': () => csv('cukup-laporan-agregat.csv', [['Kelompok', 'Peserta', 'Respons skrining', 'Ditandai', 'Terhubung'], ...reporting(reportFilter).shown.map((group) => [group.name, group.enrolled, group.screened, group.marked, group.connected])]),
}

const forms = {
  beban(input) {
    data.workload.credits = Number(input.credits)
    data.workload.hours = Number(input.hours)
    commit('Ringkasan beban disimpan')
  },
  tenggat(input) {
    data.workload.items.push({ id: crypto.randomUUID(), name: input.name, date: input.date, large: input.large === 'on' })
    commit('Tenggat ditambahkan')
  },
  'hapus-tenggat'(input) {
    data.workload.items = data.workload.items.filter((item) => item.id !== input.id)
    commit('Tenggat dihapus')
  },
  saran(input) {
    data.suggestions.push({ text: input.text, at: now() })
    commit('Saran dosen PA disimpan')
  },
  skrining(input) {
    if (!Object.hasOwn(rounds, input.round) || !['rutin', 'dukungan', 'prioritas'].includes(input.outcome)) return
    const recorded = { outcome: input.outcome, at: now() }
    data.screenings[input.round] = recorded
    if (input.outcome === 'prioritas') {
      data.referral = { ...referralFor(input.outcome, data.config.capacity), source: recorded.at }
    }
    commit('Skenario skrining disimpan', input.outcome === 'prioritas' ? 'Skenario masuk ke ruang konselor demo.' : 'Skenario disimpan. Hasil tersedia di layar Skrining.')
  },
  rujukan() {
    if (data.referral) return
    data.referral = { ...referralFor('dukungan', data.config.capacity), source: lastScreening()?.at ?? null }
    commit('Permintaan pendampingan dicatat')
  },
  'tolak-rujukan'() {
    if (!['ditandai', 'dihubungi', 'terjadwal'].includes(data.referral?.status)) return
    setStatus('menolak')
    commit('Rujukan dihentikan')
  },
  'lanjut-rujukan'(input) {
    const ref = data.referral
    if (!ref) return
    const next = { ditandai: 'dihubungi', dihubungi: 'terjadwal', terjadwal: 'terhubung' }
    const permitted = role === 'pendamping' ? !ref.priority && ref.peer && ref.status !== 'terjadwal' : ref.priority || ref.status === 'terjadwal'
    if (!permitted || next[ref.status] !== input.status) return
    if (input.status === 'terjadwal') {
      ref.appointment = new Date(input.appointment + '+07:00').toISOString()
    }
    setStatus(input.status)
    commit('Status rujukan diperbarui')
  },
  catatan(input) {
    if (!data.referral) return
    data.referral.notes.push({ at: now(), role: roles[role].name, text: input.text })
    commit('Catatan tindak lanjut disimpan')
  },
  keberatan(input) {
    const latest = lastScreening()
    if (!latest) return
    data.requests.push({ id: crypto.randomUUID(), type: 'keberatan', target: latest.at, text: input.text, status: 'Menunggu', at: now() })
    commit('Keberatan dikirim ke Tim Etik')
  },
  tarik() {
    data.consent = null
    data.consentHistory.push({ value: false, at: now() })
    commit('Persetujuan ditarik')
  },
  setujui() {
    data.consent = now()
    data.consentHistory.push({ value: true, at: data.consent })
    commit('Persetujuan aktif')
  },
  'minta-hapus'() {
    if (data.requests.some((request) => request.type === 'penghapusan' && request.status === 'Menunggu')) return
    data.requests.push({ id: crypto.randomUUID(), type: 'penghapusan', status: 'Menunggu', at: now() })
    commit('Permintaan penghapusan dikirim')
  },
  reset() {
    data = snapshot()
    commit('Demo dikembalikan ke kondisi awal')
  },
  keputusan(input) {
    const request = data.requests.find((item) => item.id === input.id && item.status === 'Menunggu')
    if (!request || !['Disetujui', 'Ditolak'].includes(input.status)) return
    request.status = input.status
    request.decision = input.text
    if (request.status === 'Disetujui' && request.type === 'keberatan') {
      for (const [round, record] of Object.entries(data.screenings)) {
        if (record.at === request.target) delete data.screenings[round]
      }
      if (data.referral?.source === request.target) data.referral = null
    }
    if (request.status === 'Disetujui' && request.type === 'penghapusan') {
      data.consent = null
      data.consentHistory = []
      data.workload = { credits: 0, hours: 0, items: [] }
      data.suggestions = []
      data.screenings = {}
      data.referral = null
      data.events = {}
      data.requests = [{ ...request, decision: '' }]
    }
    commit('Keputusan Tim Etik disimpan')
  },
  kapasitas(input) {
    data.config.capacity = Number(input.capacity)
    commit('Batas penugasan diperbarui')
  },
}

const formRoles = {
  mahasiswa: ['beban', 'tenggat', 'hapus-tenggat', 'skrining', 'rujukan', 'tolak-rujukan', 'keberatan', 'tarik', 'setujui', 'minta-hapus', 'reset'],
  dosen: ['saran'],
  pendamping: ['lanjut-rujukan', 'catatan'],
  konselor: ['lanjut-rujukan', 'catatan'],
  etik: ['keputusan'],
  admin: ['kapasitas'],
}
const noConsent = ['setujui', 'minta-hapus', 'reset', 'kapasitas', 'keputusan']

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]')
  const details = document.querySelector('.role-menu')
  if (details?.open && !details.contains(event.target)) details.open = false
  if (trigger && Object.hasOwn(actions, trigger.dataset.action)) actions[trigger.dataset.action](trigger.dataset.value)
  if (dialog.open && event.target.closest('a[href^="#"]')) dialog.close()
  if (event.target.closest('.skip-link')) {
    event.preventDefault()
    document.querySelector('#konten')?.focus()
  }
})
document.addEventListener('keydown', (event) => {
  const menu = document.querySelector('.role-menu')
  if (event.key === 'Escape' && menu?.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
document.addEventListener('submit', (event) => {
  const form = event.target
  const name = form.dataset.form
  if (!Object.hasOwn(forms, name)) return
  event.preventDefault()
  if (!formRoles[role]?.includes(name) || (!data.consent && !noConsent.includes(name))) {
    dialog.close()
    message('Tindakan belum dapat dijalankan.')
    return
  }
  const input = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]))
  for (const field of form.querySelectorAll('input[required][type="text"], textarea[required]')) {
    if (!input[field.name]) {
      field.setCustomValidity('Lengkapi kolom sebelum menyimpan.')
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true })
      field.focus()
      field.reportValidity()
      return
    }
  }
  forms[name](input)
})
document.addEventListener('change', (event) => {
  if (event.target.id !== 'grup') return
  reportFilter = event.target.value
  render()
  document.querySelector('#grup')?.focus()
})
dialog.addEventListener('close', () => {
  if (priorFocus?.isConnected) priorFocus.focus()
})
window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close()
  dismissToast()
  window.scrollTo(0, 0)
  render(true)
})
window.addEventListener('storage', (event) => {
  if (event.key === 'cukup-demo-v1' || event.key === null) {
    data = load()
    if (!dialog.open) render()
  }
})

render()
