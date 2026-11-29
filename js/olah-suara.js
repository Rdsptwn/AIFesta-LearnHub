// Pengolah rekaman. Tanpa DOM, supaya bisa dites dengan node.
export const RATE = 22050;

// buang hening di awal dan akhir lalu samakan volumenya; null kalau tidak ada suara
export function rapikan(samples, rate = RATE) {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  if (peak < .02) return null;
  const loud = v => Math.abs(v) > peak * .04;
  let a = 0, b = samples.length - 1;
  while (!loud(samples[a])) a++;
  while (!loud(samples[b])) b--;
  const pad = Math.round(rate * .08);
  return samples.slice(Math.max(0, a - pad), b + pad + 1).map(v => v * .9 / peak);
}

// faktor di atas 1 menaikkan nada sekaligus mempercepat, seperti suara kartun
export function ubahNada(samples, factor) {
  if (factor === 1) return samples;
  const out = new Float32Array(Math.floor(samples.length / factor));
  for (let i = 0; i < out.length; i++) {
    const at = i * factor, k = Math.floor(at), next = samples[k + 1] ?? samples[k];
    out[i] = samples[k] + (next - samples[k]) * (at - k);
  }
  return out;
}

export function wav(samples, rate = RATE) {
  const v = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  text(36, 'data'); v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Uint8Array(v.buffer);
}
