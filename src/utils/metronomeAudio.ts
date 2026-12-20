import { Audio } from 'expo-av';

let clickSound: Audio.Sound | null = null;
let accentSound: Audio.Sound | null = null;
let isInitialized = false;

/**
 * Generate a click sound as a WAV data URI
 */
function generateClickSound(isAccent: boolean = false): string {
  const sampleRate = 44100;
  const duration = 0.03; // 30ms click
  const numSamples = Math.floor(sampleRate * duration);
  const frequency = isAccent ? 1200 : 800; // Higher pitch for accent
  const amplitude = isAccent ? 0.6 : 0.4;

  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  // WAV header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  // Generate a short percussive click with quick decay
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp(-t * 150); // Quick exponential decay
    let sample = Math.sin(2 * Math.PI * frequency * t) * amplitude * envelope;

    // Add some harmonics for a crisper sound
    sample += Math.sin(4 * Math.PI * frequency * t) * amplitude * 0.3 * envelope;
    sample += Math.sin(6 * Math.PI * frequency * t) * amplitude * 0.1 * envelope;

    const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    view.setInt16(44 + i * 2, intSample, true);
  }

  return `data:audio/wav;base64,${arrayBufferToBase64(buffer)}`;
}

function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  if (typeof btoa !== 'undefined') {
    return btoa(binary);
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  while (i < binary.length) {
    const a = binary.charCodeAt(i++);
    const b = i < binary.length ? binary.charCodeAt(i++) : 0;
    const c = i < binary.length ? binary.charCodeAt(i++) : 0;
    const triplet = (a << 16) | (b << 8) | c;
    result += chars[(triplet >> 18) & 0x3f];
    result += chars[(triplet >> 12) & 0x3f];
    result += i - 2 < binary.length ? chars[(triplet >> 6) & 0x3f] : '=';
    result += i - 1 < binary.length ? chars[triplet & 0x3f] : '=';
  }
  return result;
}

/**
 * Initialize metronome sounds
 */
export async function initMetronome(): Promise<void> {
  if (isInitialized) return;

  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    const clickUri = generateClickSound(false);
    const accentUri = generateClickSound(true);

    const { sound: click } = await Audio.Sound.createAsync(
      { uri: clickUri },
      { shouldPlay: false, volume: 0.8 }
    );
    clickSound = click;

    const { sound: accent } = await Audio.Sound.createAsync(
      { uri: accentUri },
      { shouldPlay: false, volume: 1.0 }
    );
    accentSound = accent;

    isInitialized = true;
  } catch (error) {
    console.warn('Could not initialize metronome sounds:', error);
  }
}

/**
 * Play a metronome click
 */
export async function playClick(isAccent: boolean = false): Promise<void> {
  try {
    if (!isInitialized) {
      await initMetronome();
    }

    const sound = isAccent ? accentSound : clickSound;
    if (sound) {
      await sound.setPositionAsync(0);
      await sound.playAsync();
    }
  } catch (error) {
    console.warn('Could not play metronome click:', error);
  }
}

/**
 * Cleanup metronome sounds
 */
export async function cleanupMetronome(): Promise<void> {
  try {
    if (clickSound) {
      await clickSound.unloadAsync();
      clickSound = null;
    }
    if (accentSound) {
      await accentSound.unloadAsync();
      accentSound = null;
    }
    isInitialized = false;
  } catch {
    // Ignore cleanup errors
  }
}
