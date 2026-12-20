import { Audio } from 'expo-av';

let currentSound: Audio.Sound | null = null;

/**
 * Play a reference tone at a given frequency
 * Uses a simple sine wave oscillator approach via expo-av
 */
export async function playReferenceTone(frequency: number, durationMs: number = 2000): Promise<void> {
  try {
    // Stop any currently playing tone
    await stopReferenceTone();

    // Set audio mode for playback
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    // Generate a simple tone using a data URI (Web Audio API style)
    // This is a workaround since expo-av doesn't have native oscillator support
    // We'll generate a WAV file in memory

    const sampleRate = 44100;
    const numSamples = Math.floor((sampleRate * durationMs) / 1000);
    const amplitude = 0.3; // Keep volume reasonable

    // Create WAV header and data
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    // WAV header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size
    view.setUint16(20, 1, true); // AudioFormat (PCM)
    view.setUint16(22, 1, true); // NumChannels
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    writeString(view, 36, 'data');
    view.setUint32(40, numSamples * 2, true);

    // Generate sine wave samples with fade in/out
    const fadeLength = Math.floor(sampleRate * 0.05); // 50ms fade
    for (let i = 0; i < numSamples; i++) {
      let sample = Math.sin((2 * Math.PI * frequency * i) / sampleRate) * amplitude;

      // Apply fade in
      if (i < fadeLength) {
        sample *= i / fadeLength;
      }
      // Apply fade out
      if (i > numSamples - fadeLength) {
        sample *= (numSamples - i) / fadeLength;
      }

      // Convert to 16-bit PCM
      const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
      view.setInt16(44 + i * 2, intSample, true);
    }

    // Convert to base64 data URI
    const base64 = arrayBufferToBase64(buffer);
    const dataUri = `data:audio/wav;base64,${base64}`;

    // Create and play the sound
    const { sound } = await Audio.Sound.createAsync(
      { uri: dataUri },
      { shouldPlay: true, volume: 0.7 }
    );
    currentSound = sound;

    // Auto-stop after duration
    setTimeout(() => {
      stopReferenceTone();
    }, durationMs);
  } catch (error) {
    console.warn('Could not play reference tone:', error);
  }
}

export async function stopReferenceTone(): Promise<void> {
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch {
      // Ignore errors during cleanup
    }
    currentSound = null;
  }
}

function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  // Use btoa if available (web), otherwise manual encoding
  if (typeof btoa !== 'undefined') {
    return btoa(binary);
  }
  // Simple base64 encoding for React Native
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
