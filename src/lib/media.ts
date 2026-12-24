/* Turns what the phone records into what the server accepts. */

const RATE = 16_000;
export const MAX_SECONDS = 30; // SRS FR-2
const MAX_PHOTO_BYTES = 300_000; // SRS 6.2

const toBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(",")[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export type Recording = { stop: () => Promise<string | null>; cancel: () => void };

/** Records the microphone. `stop` returns a 16 kHz mono WAV, because Gemini does not take the browser's own format. */
export async function record(onLevel: (level: number) => void): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const wave = new Uint8Array(analyser.fftSize);
  const meter = setInterval(() => {
    analyser.getByteTimeDomainData(wave);
    onLevel(Math.min(1, wave.reduce((max, v) => Math.max(max, Math.abs(v - 128)), 0) / 70));
  }, 90);

  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.start();

  const close = () => { clearInterval(meter); stream.getTracks().forEach((t) => t.stop()); };
  return {
    stop: async () => {
      await new Promise((done) => {
        recorder.onstop = done;
        if (recorder.state === "inactive") done(null); else recorder.stop();
      });
      close();
      try {
        const sound = await context.decodeAudioData(await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer());
        return await toBase64(await toWav(sound));
      } catch {
        return null;
      } finally {
        context.close();
      }
    },
    cancel: () => { if (recorder.state !== "inactive") recorder.stop(); close(); context.close(); },
  };
}

async function toWav(sound: AudioBuffer) {
  const length = Math.ceil(Math.min(sound.duration, MAX_SECONDS) * RATE);
  const offline = new OfflineAudioContext(1, length, RATE);
  const source = offline.createBufferSource();
  source.buffer = sound;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);

  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at: number, value: string) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); text(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  return new Blob([view.buffer], { type: "audio/wav" });
}

/** Shrinks a photo until it is a JPEG under 300 KB. This also drops its location and camera data. */
export async function shrinkPhoto(file: Blob): Promise<string> {
  const image = await createImageBitmap(file);
  for (const [side, quality] of [[1280, 0.75], [1024, 0.65], [800, 0.55], [640, 0.45]]) {
    const scale = Math.min(1, side / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PHOTO_BYTES) return toBase64(blob);
  }
  throw new Error("photo too large");
}
