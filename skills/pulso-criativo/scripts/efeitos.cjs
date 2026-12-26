'use strict';
// Foley sintético de interface. Um evento, um envelope curto. Sem amostras.
const types = ['pop','click','swipe','impact','tick','drop','sparkle'];
const rate = 48000;
function wave(duration, cues) {
  const samples = Math.round(duration * rate);
  const mix = new Float32Array(samples);
  for (const {at, type, gain} of cues) {
    const start = Math.round(at * rate);
    const len = Math.round(rate * [0.145,0.052,0.34,0.265,0.05,0.18,0.21][types.indexOf(type)]);
    const end = Math.min(len, samples-start);
    let phase = 0, low = 0, high = 0, seed = (start+1) | 0;
    for (let j=0; j<end; j++) {
      const u = j/len;
      seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5;
      const noise = seed/2147483648;
      low += 0.075 * (noise-low);
      high += 0.42 * (noise-high);
      let value, hz;
      switch (type) {
        case 'swipe':
          value = (3*low + .45*(high-low)) * Math.sin(Math.PI*u)**2 * (.4+u);
          break;
        case 'click': case 'tick':
          hz = type==='click' ? 850 : 1850;
          value = (.53*Math.sin(2*Math.PI*hz*j/rate) + high) * Math.exp(-6*u);
          break;
        case 'impact':
          phase += 2*Math.PI*(54 + 230*Math.exp(-u*16))/rate;
          value = (Math.sin(phase) + .55*low) * Math.exp(-5*u);
          break;
        default:
          hz = type==='pop' ? 360 + 490*u : type==='drop' ? 98 + 430*Math.exp(-u*5) : 1450 + 900*u;
          phase += 2*Math.PI*hz/rate;
          value = (Math.sin(phase)+.19*Math.sin(2.43*phase))*Math.exp(-5*u);
      }
      // Fondu também quando o corte final atravessa um evento.
      mix[start+j] += value * gain * Math.min(1,j/62,(end-j-1)/180);
    }
  }
  const wav = Buffer.alloc(44+samples*2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24); wav.writeUInt32LE(2*rate,28);
  wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(samples*2,40);
  for(let i=0;i<samples;i++) wav.writeInt16LE(Math.round(Math.tanh(mix[i])*26500),44+i*2);
  return wav;
}
module.exports = {types, wave};
