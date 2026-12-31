
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioWaveform,
  Download,
  Trash2,
  FolderOpen,
  CircleAlert,
  RefreshCw,
} from 'lucide-react';

import {
  getRecordings,
  deleteRecording,
  type StoredRecording,
} from '../audio/storage';

interface RecordingItem {
  recording: StoredRecording;
  url: string;
}

interface RecordingsLibraryProps {
  onBack: () => void;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining,
  ).padStart(2, '0')}`;
}

function getExtension(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'm4a';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('wav')) return 'wav';

  return 'webm';
}

export default function RecordingsLibrary({
  onBack,
}: RecordingsLibraryProps) {
  const [items, setItems] = useState<RecordingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const urlsRef = useRef<string[]>([]);

  async function loadRecordings() {
    setLoading(true);
    setError(null);

    try {
      const recordings = await getRecordings();

      const nextItems = recordings.map((recording) => ({
        recording,
        url: URL.createObjectURL(recording.blob),
      }));

      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = nextItems.map((item) => item.url);

      setItems(nextItems);
    } catch {
      setError('Unable to load your saved recordings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecordings();

    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
    };
  }, []);

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);

    try {
      await deleteRecording(id);

      const item = items.find(
        (entry) => entry.recording.id === id,
      );

      if (item) {
        URL.revokeObjectURL(item.url);
        urlsRef.current = urlsRef.current.filter(
          (url) => url !== item.url,
        );
      }

      setItems((current) =>
        current.filter((entry) => entry.recording.id !== id),
      );
    } catch {
      setError('Unable to delete this recording.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleDownload(item: RecordingItem) {
    const extension = getExtension(item.recording.mimeType);
    const link = document.createElement('a');

    link.href = item.url;
    link.download = `orvyne-recording-${item.recording.id}.${extension}`;
    link.click();
  }

  return (
    <main className="min-h-screen bg-[#101014] px-5 pb-10 pt-6 text-white">
      <header className="mx-auto flex w-full max-w-xl items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-white/10 p-3 hover:bg-white/5"
          aria-label="Back to home"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="flex-1">
          <h1 className="text-lg font-bold">My Recordings</h1>
          <p className="text-xs text-white/40">
            Your saved audio on this device
          </p>
        </div>

        <button
          onClick={() => void loadRecordings()}
          disabled={loading}
          className="rounded-xl border border-white/10 p-3 hover:bg-white/5 disabled:opacity-50"
          aria-label="Refresh recordings"
        >
          <RefreshCw size={18} />
        </button>
      </header>

      <section className="mx-auto mt-10 w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Saved audio</h2>
          <span className="text-sm text-white/40">
            {items.length} recordings
          </span>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-white/50">
            Loading your recordings...
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 px-5 py-12 text-center">
            <FolderOpen
              size={36}
              className="mx-auto mb-4 text-white/30"
            />
            <h3 className="font-semibold">No saved recordings yet</h3>
            <p className="mt-2 text-sm text-white/40">
              Record something in the studio and save it here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.recording.id}
                className="rounded-2xl border border-white/10 bg-[#19191f] p-4"
              >
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
                    <AudioWaveform size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                      {item.recording.name}
                    </h3>
                    <p className="mt-1 text-xs text-white/40">
                      {formatDuration(item.recording.duration)}
                      {' · '}
                      {new Date(
                        item.recording.createdAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <audio
                  controls
                  preload="metadata"
                  src={item.url}
                  className="w-full"
                />

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleDownload(item)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm hover:bg-white/5"
                  >
                    <Download size={16} />
                    Export
                  </button>

                  <button
                    onClick={() => void handleDelete(item.recording.id)}
                    disabled={deletingId === item.recording.id}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    aria-label="Delete recording"
                  >
                    <Trash2 size={16} />
                    {deletingId === item.recording.id
                      ? 'Deleting...'
                      : 'Delete'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
