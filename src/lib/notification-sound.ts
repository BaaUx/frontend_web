let audioContext: AudioContext | null = null;

interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioContext) return audioContext;
  const AudioCtor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext = new AudioCtor();
  return audioContext;
}

/** Reanuda el contexto de audio después de una interacción del usuario. */
export function primeNotificationSound(): void {
  const context = getAudioContext();
  if (context?.state === "suspended") {
    void context.resume().catch(() => null);
  }
}

/** Reproduce un timbre breve de dos notas usando Web Audio API, sin archivos externos. */
export function playNotificationSound(): void {
  const context = getAudioContext();
  if (!context) return;

  const play = () => {
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    gain.connect(context.destination);

    const first = context.createOscillator();
    first.type = "sine";
    first.frequency.setValueAtTime(880, now);
    first.connect(gain);
    first.start(now);
    first.stop(now + 0.24);

    const second = context.createOscillator();
    second.type = "sine";
    second.frequency.setValueAtTime(1174.66, now + 0.2);
    second.connect(gain);
    second.start(now + 0.2);
    second.stop(now + 0.55);
  };

  if (context.state === "suspended") {
    void context.resume().then(play).catch(() => null);
  } else {
    play();
  }
}
