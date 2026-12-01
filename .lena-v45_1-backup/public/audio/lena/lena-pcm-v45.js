// 16 kHz mono PCM, independent of the hardware audio rate.
class LenaPcm extends AudioWorkletProcessor {
  constructor() {
    super(); this.phase = 0; this.sum = 0; this.count = 0;
    this.buffer = new Int16Array(1600); this.pos = 0;
  }
  process(inputs) {
    const data = inputs[0]?.[0]; if (!data) return true;
    for (const sample of data) {
      this.sum += sample; this.count++; this.phase += 16000;
      if (this.phase >= sampleRate) {
        this.phase -= sampleRate;
        const v = Math.max(-1, Math.min(1, this.sum / this.count));
        this.sum = 0; this.count = 0;
        this.buffer[this.pos++] = v < 0 ? v * 32768 : v * 32767;
        if (this.pos === this.buffer.length) {
          this.port.postMessage(this.buffer.buffer, [this.buffer.buffer]);
          this.buffer = new Int16Array(1600); this.pos = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('lena-pcm-v45', LenaPcm);
