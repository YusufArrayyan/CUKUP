const key = 'cukup-demo-v1'

export const roles = {
  mahasiswa: { name: 'Mahasiswa', person: 'Nara Putri', initial: 'NP', pages: ['beranda', 'beban', 'skrining', 'dukungan', 'kegiatan', 'privasi'] },
  pendamping: { name: 'Pendamping sebaya', person: 'Rafi Akbar', initial: 'RA', pages: ['pendamping', 'kegiatan'] },
  konselor: { name: 'Konselor kampus', person: 'Ayu Pratama', initial: 'AP', pages: ['konselor', 'kegiatan'] },
  dosen: { name: 'Dosen PA', person: 'Dian Hapsari', initial: 'DH', pages: ['dosen', 'kegiatan'] },
  koordinator: { name: 'Koordinator prodi', person: 'Bagas Aditya', initial: 'BA', pages: ['laporan', 'kelola-kegiatan'] },
  etik: { name: 'Tim Etik', person: 'Tim Etik CUKUP', initial: 'TE', pages: ['etik'] },
  admin: { name: 'Admin sistem', person: 'Admin CUKUP', initial: 'AC', pages: ['admin'] },
  pimpinan: { name: 'Pimpinan kampus', person: 'Pimpinan Kampus', initial: 'PK', pages: ['laporan'] },
}

export const pages = {
  beranda: ['Beranda', 'layout-dashboard'],
  beban: ['Kartu Beban', 'layers'],
  skrining: ['Skrining', 'clipboard-list'],
  dukungan: ['Dukungan & Rujukan', 'hand-heart'],
  kegiatan: ['Kegiatan', 'calendar-days'],
  privasi: ['Privasi & Data', 'shield-check'],
  pendamping: ['Pendampingan', 'users-round'],
  konselor: ['Rujukan Konseling', 'hand-heart'],
  dosen: ['Beban Bimbingan', 'layers'],
  laporan: ['Laporan Agregat', 'chart-no-axes-column'],
  'kelola-kegiatan': ['Kelola Kegiatan', 'calendar-days'],
  etik: ['Permintaan & Keberatan', 'scale'],
  admin: ['Konfigurasi Demo', 'settings-2'],
}

export const events = [
  { id: 'jeda', day: '21', month: 'Des', date: '21–27 Desember 2026', type: 'Pekan Jeda', title: 'Pekan Jeda', location: 'Program studi', description: 'Jadwalkan ruang istirahat dan koordinasikan tenggat yang berhimpitan bersama program studi.', start: '20261221', end: '20261228' },
  { id: 'lokakarya', day: '23', month: 'Des', date: '23 Desember 2026', type: 'Lokakarya', title: 'Lokakarya Standar Cukup', location: 'Ruang Kolaborasi · 14.00 WIB', description: 'Sesi 1 dari 4. Kenali standar diri dan tentukan target kuliah yang masuk akal.', start: '20261223T070000Z', end: '20261223T083000Z' },
]

export const rounds = {
  awal: { name: 'Putaran 1', window: 'Minggu 7–12' },
  akhir: { name: 'Putaran 2', window: 'Minggu 24–26' },
}

export const statuses = {
  ditandai: 'Ditandai',
  dihubungi: 'Dihubungi',
  terjadwal: 'Terjadwal',
  terhubung: 'Terhubung',
  menolak: 'Tidak dilanjutkan',
}

export const resultLabels = {
  rutin: 'Pemantauan rutin',
  dukungan: 'Dukungan tersedia',
  prioritas: 'Tinjauan prioritas',
}

export const cohorts = [
  { id: 'sosial', name: 'Ilmu Sosial', enrolled: 168, screened: 118, marked: 24, connected: 14 },
  { id: 'teknologi', name: 'Teknologi', enrolled: 80, screened: 66, marked: 16, connected: 9 },
  { id: 'kecil', name: 'Kelas kecil', enrolled: 8, screened: 6, marked: 2, connected: 1 },
]

export function snapshot() {
  return {
    consent: '2026-12-14T02:15:00.000Z',
    consentHistory: [{ value: true, at: '2026-12-14T02:15:00.000Z' }],
    workload: {
      credits: 21, hours: 14,
      items: [
        { id: 'metode', name: 'Proposal Metode Penelitian', date: '2026-12-16', large: true },
        { id: 'statistik', name: 'Ujian Statistik Sosial', date: '2026-12-17', large: true },
        { id: 'komunitas', name: 'Laporan Proyek Komunitas', date: '2026-12-18', large: true },
      ],
    },
    suggestions: [],
    screenings: {},
    referral: null,
    events: {},
    requests: [],
    audit: [],
    config: { capacity: 25 },
  }
}

export function load() {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? snapshot()
  } catch {
    return snapshot()
  }
}

export function save(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' })
const longDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
export const date = (value) => shortDate.format(new Date(value))
export const stamp = (value) => longDate.format(new Date(value))
export const now = () => new Date().toISOString()
export const number = (value) => new Intl.NumberFormat('id-ID').format(value)

export function busyWeeks(items) {
  const weeks = new Map()
  for (const item of items.filter((entry) => entry.large)) {
    const monday = new Date(item.date + 'T00:00:00Z')
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
    const key = monday.toISOString().slice(0, 10)
    weeks.set(key, (weeks.get(key) ?? 0) + 1)
  }
  return [...weeks].sort().filter(([, count]) => count >= 3)
}

export function referralFor(outcome, capacity) {
  const priority = outcome === 'prioritas'
  const peers = [{ name: 'Rafi Akbar', active: 12 }, { name: 'Sari Dewi', active: 16 }]
  const peer = priority ? null : peers.find((person) => person.active < capacity)?.name ?? null
  return {
    priority, peer, status: 'ditandai', appointment: '', notes: [],
    history: [{ status: 'ditandai', at: now() }],
  }
}
