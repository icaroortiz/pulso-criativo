'use strict';
// Foley de interface e efeitos locais da marca. A saída é mono a 48 kHz.
const types = ['pop','click','swipe','impact','tick','drop','sparkle'];
const rate = 48000;
function decodeSample(buf) {
  const fail=()=>{throw new Error('WAV inválido. Use PCM 16 bits mono ou estéreo a 44100 ou 48000 Hz.')};
  const tag=i=>buf.toString('latin1',i,i+4);
  if(buf.length<44 || tag(0)!=='RIFF' || buf.readUInt32LE(4)!==buf.length-8 || tag(8)!=='WAVE')fail();
  // Exports de editores podem conter LIST, JUNK e outros blocos com padding.
  let hz,channels,data;
  for(let i=12;i<buf.length;){
    if(buf.length-i<8)fail();
    const type=tag(i),size=buf.readUInt32LE(i+4),start=i+8;
    i=start+size+(size%2);
    if(i>buf.length)fail();
    if(type==='fmt '){
      if(hz || size<16 || buf.readUInt16LE(start)!==1 || buf.readUInt16LE(start+14)!==16)fail();
      channels=buf.readUInt16LE(start+2);
      hz=buf.readUInt32LE(start+4);
      if(![1,2].includes(channels)||![44100,rate].includes(hz)||
          buf.readUInt16LE(start+12)!==channels*2||buf.readUInt32LE(start+8)!==hz*channels*2)fail();
    }else if(type==='data'){
      if(data || !hz || !size || size%(2*channels))fail();
      data=buf.subarray(start,start+size);
    }
  }
  if(!data)fail();
  const frames=data.length/(2*channels);
  const mono=i=>channels===1?data.readInt16LE(i*2):(data.readInt16LE(i*4)+data.readInt16LE(i*4+2))/2;
  const out=new Float32Array(Math.round(frames*rate/hz));
  for(let i=0;i<out.length;i++){
    const src=i*hz/rate, j=Math.floor(src), a=mono(j);
    out[i]=a+(mono(Math.min(j+1,frames-1))-a)*(src-j);
  }
  return out;
}
function wave(duration, cues, bank=new Map()) {
  const samples = Math.round(duration * rate);
  const mix = new Float32Array(samples);
  let recorded;
  for (const {at, type, gain, sample} of cues) {
    const start = Math.round(at * rate);
    if(type==='sample'){
      const source=bank.get(sample);
      if(!source)throw new Error('Amostra WAV ausente.');
      recorded??=new Float32Array(samples);
      const count=Math.min(source.length,samples-start);
      for(let i=0;i<count;i++){
        const fade=count<source.length?Math.min(1,(count-i-1)/180):1;
        recorded[start+i]+=source[i]*gain*fade;
      }
      continue;
    }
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
  // Preserve o timbre e o ganho das gravações. Abaixe a faixa inteira só se exceder o pico.
  let peak=32767;
  if(recorded)for(let i=0;i<samples;i++){
    recorded[i]+=Math.tanh(mix[i])*26500;
    peak=Math.max(peak,Math.abs(recorded[i]));
  }
  const gain=32767/peak;
  for(let i=0;i<samples;i++) wav.writeInt16LE(Math.round(recorded?recorded[i]*gain:Math.tanh(mix[i])*26500),44+i*2);
  return wav;
}
module.exports = {types, wave, decodeSample};
