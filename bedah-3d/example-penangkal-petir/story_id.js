// Story timing (guide timing from the script; re-timed to the user's recording later)
export const DUR = 70.5;
export const T = { resume: 14.5, flow0: 14.6, flowG: 20.4, soil: 21.5, flow2: 23.0, flow1: 24.2, rings: 24.0, strikeB: 36.4, splitB: 38.6, wild: 39.8, tvPop: 45.2, safe: 55.0 };
// narration lines: id, spoken text, start/end (s), caption chunks (*key* in orange)
export const LINES = [
  { id: 'L01', t0: .3, t1: 2.2, say: 'Rumah ini barusan disambar petir.', cap: ['Rumah ini barusan', '*disambar petir*'] },
  { id: 'L02', t0: 2.4, t1: 6.8, say: 'Arusnya bisa tiga puluh ribu ampere, panasnya lima kali permukaan matahari.', cap: ['Arusnya bisa', '*30.000 ampere*', 'panasnya *5x*', 'permukaan matahari'] },
  { id: 'L03', t0: 7.0, t1: 8.9, say: 'Tapi kok rumahnya aman-aman aja?', cap: ['Tapi kok rumahnya', '*aman-aman aja?*'] },
  { id: 'L04', t0: 9.2, t1: 12.9, say: 'Rahasianya ada di besi kecil di atas genteng ini: penangkal petir.', cap: ['Rahasianya ada di', 'besi kecil ini:', '*penangkal petir*'] },
  { id: 'L05', t0: 13.2, t1: 16.1, say: 'Petir itu selalu cari jalan paling gampang ke tanah.', cap: ['Petir selalu cari', '*jalan paling gampang*', 'ke tanah'] },
  { id: 'L06', t0: 16.4, t1: 19.8, say: 'Besi ini titik paling tinggi, dan nyambung ke kabel tembaga tebal,', cap: ['Titik *paling tinggi*', 'nyambung ke', '*kabel tembaga*'] },
  { id: 'L07', t0: 20.0, t1: 23.3, say: 'yang turun lewat samping rumah, terus masuk ke dalam tanah.', cap: ['turun lewat samping', 'masuk ke *dalam tanah*'] },
  { id: 'L08', t0: 23.6, t1: 26.7, say: 'Di bawah sini ada batang tembaga yang ditanam beberapa meter.', cap: ['Ada *batang tembaga*', 'ditanam beberapa meter'] },
  { id: 'L09', t0: 27.0, t1: 29.7, say: 'Arusnya disebar ke tanah, sampai habis.', cap: ['Arusnya *disebar*', 'ke tanah, sampai habis'] },
  { id: 'L10', t0: 30.0, t1: 34.8, say: 'Jadi listrik segede itu nggak pernah lewat tembok, kabel, atau TV di rumahmu.', cap: ['Nggak pernah lewat', 'tembok, kabel,', 'atau *TV di rumahmu*'] },
  { id: 'L11', t0: 35.2, t1: 38.6, say: 'Sekarang lihat rumah sebelah, yang nggak punya penangkal petir.', cap: ['Rumah sebelah', '*tanpa* penangkal petir'] },
  { id: 'L12', t0: 39.0, t1: 43.7, say: 'Petirnya cari jalan sendiri: lewat genteng, kayu, sampai kabel listrik.', cap: ['Cari jalan *sendiri*', 'genteng, kayu,', 'sampai *kabel listrik*'] },
  { id: 'L13', t0: 44.0, t1: 48.8, say: 'Hasilnya? Genteng pecah, elektronik rusak, bahkan bisa kebakaran.', cap: ['Genteng *pecah*', 'elektronik *rusak*', 'bisa *kebakaran*'] },
  { id: 'L14', t0: 50.0, t1: 53.0, say: 'Terus, bener nggak penangkal petir malah narik petir?', cap: ['Bener nggak', '*narik petir?*'] },
  { id: 'L15', t0: 53.5, t1: 60.0, say: 'Nggak. Dia cuma nangkep petir yang memang mau nyambar, terus dibuang ke tanah.', cap: ['*Nggak.*', 'Cuma *nangkep*', 'yang mau nyambar', 'terus *dibuang ke tanah*'] },
  { id: 'L16', t0: 60.5, t1: 65.5, say: 'Yang penting: kabel sama grounding-nya harus nyambung bener.', cap: ['Yang penting:', 'kabel & *grounding*', 'harus *nyambung bener*'] },
  { id: 'L17', t0: 66.0, t1: 69.0, say: 'Udah dicek belum, punya rumahmu?', cap: ['Udah dicek belum,', '*punya rumahmu?*'] },
];
// caption cues: each line's chunks share its time by length; the last chunk holds a little past the line end
export const CAP = [];
for (const L of LINES) {
  const len = L.cap.map(c => c.replace(/\*/g, '').length + 6), tot = len.reduce((a, b) => a + b, 0); let t = L.t0;
  L.cap.forEach((c, i) => { const d = (L.t1 - L.t0) * len[i] / tot; CAP.push({ t0: t, t1: i === L.cap.length - 1 ? L.t1 + .25 : t + d, text: c }); t += d; });
}
// world tags
export const TAGS = [
  { text: 'penangkal petir', at: [3.3, 6.15, 0], off: [-300, 150], t0: 9.6, t1: 13.0 },
  { text: 'kabel tembaga', at: [3.69, 3.4, .02], off: [-320, -120], t0: 12.6, t1: 16.0 },
  { text: 'batang grounding', at: [4.9, -1.6, 0], off: [-250, -240], t0: 24.0, t1: 27.6 },
  { text: 'tanpa penangkal', at: [11.5, 5.0, 0], off: [-200, -260], t0: 35.8, t1: 38.6 },
  { text: 'arus dibuang ke tanah', at: [4.9, 0, 0], off: [60, -330], t0: 56.5, t1: 61.5, bg: 'rgba(30,70,95,.82)' },
];
