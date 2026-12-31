

import { useState } from 'react';

import {
  ArrowLeft,
  Mic,
  Square,
  RotateCcw,
  Download,
  AudioWaveform,
  CircleAlert,
  Save,
  CheckCircle2,
} from 'lucide-react';

import { useRecorder } from '../audio/useRecorder';
import { saveRecording } from '../audio/storage';

interface RecordingStudioProps {
  onBack: () => void;
  projectId?: string;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds,
  ).padStart(2, '0')}`;
}

function getAudioExtension(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'm4a';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('wav')) return 'wav';

  return 'webm';
}

export default function RecordingStudio({
  onBack,
  projectId,
}: RecordingStudioProps) {
  const {
    status,
    duration,
    audioUrl,
    audioBlob,
    error,
    start,
    stop,
    reset,
  } = useRecorder();

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleSave() {
    if (!audioBlob || isSaving || saved) return;

    setIsSaving(true);
    setSaveError(null);

    try {
      await saveRecording(audioBlob, duration, projectId);
      setSaved(true);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Unable to save your recording.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleDownload() {
    if (!audioBlob || !audioUrl) return;

    const extension = getAudioExtension(audioBlob.type);
    const link = document.createElement('a');

    link.href = audioUrl;
    link.download = `orvyne-recording.${extension}`;
    link.click();
  }

  function handleReset() {
    reset();
    setSaved(false);
    setSaveError(null);
  }

  const isRecording = status === 'recording';
  const isRequesting = status === 'requesting';
  const isProcessing = status === 'processing';
  const isReady = status === 'ready';

  return (
    <main className="min-h-screen bg-[#101014] px-5 pb-10 pt-6 text-white">

      <header className="mx-auto flex w-full max-w-xl items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-white/10 p-3 transition hover:bg-white/5"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-lg font-bold">Recording Studio</h1>
          <p className="text-xs text-white/40">
            {projectId ? 'Project recording session' : 'Capture your original sound'}
          </p>
        </div>
      </header>

      <section className="mx-auto mt-16 flex w-full max-w-xl flex-col items-center">

        <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full border border-violet-400/20 bg-violet-400/10">
          <AudioWaveform size={38} className="text-violet-300" />
        </div>

        <p className="text-sm text-white/40">
          {isRecording
            ? 'Recording in progress'
            : isRequesting
              ? 'Requesting microphone access...'
              : isProcessing
                ? 'Processing recording...'
                : isReady
                  ? 'Recording complete'
                  : 'Ready to record'}
        </p>

        <h2 className="mt-3 font-mono text-6xl font-semibold tracking-wider">
          {formatTime(duration)}
        </h2>

        {isRecording && (
          <div className="mt-5 flex items-center gap-2 text-sm text-red-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
            Recording
          </div>
        )}

        <div className="mt-12">
          {isRecording ? (
            <button
              onClick={stop}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500 text-white shadow-lg shadow-red-500/20 transition hover:bg-red-600"
              aria-label="Stop recording"
            >
              <Square size={28} fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={start}
              disabled={isRequesting || isProcessing}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Start recording"
            >
              <Mic size={32} />
            </button>
          )}
        </div>

        {error && (
          <div className="mt-8 flex max-w-sm items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {isReady && audioUrl && audioBlob && (
          <div className="mt-12 w-full rounded-2xl border border-white/10 bg-[#19191f] p-5">

            <h3 className="mb-4 font-semibold">Your Recording</h3>

            <audio
              controls
              src={audioUrl}
              className="w-full"
            />

            <div className="mt-5 grid grid-cols-2 gap-3">

              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm transition hover:bg-white/5"
              >
                <RotateCcw size={16} />
                Record Again
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm transition hover:bg-white/5"
              >
                <Download size={16} />
                Download
              </button>

            </div>

            <button
              onClick={handleSave}
              disabled={isSaving || saved}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 py-3 font-semibold transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saved ? (
                <>
                  <CheckCircle2 size={18} />
                  Saved to Device
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isSaving ? 'Saving...' : 'Save Audio'}
                </>
              )}
            </button>

            {saved && (
              <p className="mt-3 text-center text-sm text-green-400">
                Your recording has been saved on this device.
              </p>
            )}

            {saveError && (
              <p className="mt-3 text-center text-sm text-red-400">
                {saveError}
              </p>
            )}

          </div>
        )}

      </section>
    </main>
  );
}
