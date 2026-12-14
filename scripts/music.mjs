import {harbourBreeze} from '../src/score.ts'
import {writeFileSync} from 'node:fs'
const {l,r,rate}=harbourBreeze(44100)
const bytes=l.length*4, out=Buffer.alloc(bytes+44)
out.write('RIFF');out.writeUInt32LE(bytes+36,4);out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*4,28);out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(bytes,40)
let power=0
for(let i=0;i<l.length;i++){
 out.writeInt16LE(Math.round(l[i]*32767),44+4*i)
 out.writeInt16LE(Math.round(r[i]*32767),46+4*i)
 power+=l[i]**2
}
console.log(l.length/rate,Math.sqrt(power/l.length))
writeFileSync(process.argv[2]||'Harbour-Breeze.wav',out)
