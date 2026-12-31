
import {
  ArrowLeft,
  Mic,
  Square,
  RotateCcw,
  Download,
  AudioWaveform,
  CircleAlert,
} from 'lucide-react';

import { useRecorder } from '../audio/useRecorder';

interface RecordingStudioProps {
  onBack: () => void;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`;
}

export default function RecordingStudio({
  onBack,
}: RecordingStudioProps) {
  const {
    status,
    duration,
    audioUrl,
    error,
    start,
    stop,
    reset,
  } = useRecorder();

  const isRecording = status === 'recording';
  const isBusy = status === 'requesting' || status === 'processing';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <header className="flex items-center gap-4 border-b border-[var(--color-border)] px-5 py-4">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="rounded-full bg-[var(--color-surface-raised)] p-2"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="font-bold">Recording Studio</h1>
          <p className="text-xs text-[var(--color-muted)]">
            Capture your original sound
          </p>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col items-center px-5 py-12">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--color-surface)]">
          <AudioWaveform
            size={38}
            className="text-[var(--color-primary)]"
          />
        </div>

        <p className="text-sm text-[var(--color-muted)]">
          {isRecording
            ? 'RECORDING IN PROGRESS'
            : status === 'ready'
              ? 'RECORDING COMPLETE'
              : status === 'requesting'
                ? 'REQUESTING MICROPHONE'
                : status === 'processing'
                  ? 'PROCESSING RECORDING'
                  : 'READY TO RECORD'}
        </p>

        <h2 className="my-5 text-6xl font-bold tabular-nums tracking-tight">
          {formatTime(duration)}
        </h2>

        <p className="mb-12 text-center text-sm text-[var(--color-muted)]">
          {isRecording
            ? 'Your performance is being captured.'
            : status === 'ready'
              ? 'Your recording is ready for playback.'
              : 'Find your sound. Take your time.'}
        </p>

        <div className="mb-12 flex items-center justify-center">
          {isRecording ? (
            <button
              onClick={stop}
              aria-label="Stop recording"
              className="flex h-24 w-24 items-center justify-center rounded-full bg-red-500 shadow-lg shadow-red-500/20"
            >
              <Square size={30} fill="white" color="white" />
            </button>
          ) : (
            <button
              onClick={start}
              disabled={isBusy}
              aria-label="Start recording"
              className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-primary)] text-[#17131f] shadow-lg shadow-violet-500/20 disabled:opacity-50"
            >
              <Mic size={36} />
            </button>
          )}
        </div>

        <p className="mb-8 text-sm text-[var(--color-muted)]">
          {isRecording
            ? 'Tap the square button to finish'
            : isBusy
              ? 'Please wait...'
              : 'Tap the microphone to start'}
        </p>

        {error && (
          <div className="mb-6 flex w-full items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {audioUrl && (
          <section className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h3 className="mb-4 font-semibold">Your recording</h3>

            <audio
              controls
              src={audioUrl}
              className="w-full"
            />

            <div className="mt-5 flex gap-3">
              <button
                onClick={reset}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-surface-raised)] px-4 py-3 text-sm font-medium"
              >
                <RotateCcw size={17} />
                Record again
              </button>

              <a
                href={audioUrl}
                download={`orvyne-recording-${Date.now()}.webm`}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[#17131f]"
              >
                <Download size={17} />
                Save audio
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
