
import { useEffect, useRef, useState } from 'react';

import {
  ArrowLeft,
  AudioWaveform,
  Mic,
  Download,
  Trash2,
  RefreshCw,
  CircleAlert,
  FolderOpen,
  Pencil,
  Check,
  X,
  Copy,
  Info,
} from 'lucide-react';

import {
  getRecordings,
  deleteRecording,
  renameRecording,
  duplicateRecording,
  type StoredRecording,
} from '../audio/storage';

import type { MusicProject } from '../projects/storage';

interface ProjectWorkspaceProps {
  project: MusicProject;
  onBack: () => void;
  onOpenStudio: () => void;
}

interface RecordingItem {
  recording: StoredRecording;
  url: string;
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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ProjectWorkspace({
  project,
  onBack,
  onOpenStudio,
}: ProjectWorkspaceProps) {
  const [items, setItems] = useState<RecordingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const [detailsId, setDetailsId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [renaming, setRenaming] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const urlsRef = useRef<string[]>([]);

  async function loadRecordings() {
    setLoading(true);
    setError(null);

    try {
      const recordings = await getRecordings(project.id);

      const nextItems = recordings.map((recording) => ({
        recording,
        url: URL.createObjectURL(recording.blob),
      }));

      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = nextItems.map((item) => item.url);

      setItems(nextItems);
    } catch {
      setError('Unable to load this project’s recordings.');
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
  }, [project.id]);

  async function handleRename(id: string) {
    if (!editingName.trim() || renaming) return;

    setRenaming(true);
    setError(null);

    try {
      await renameRecording(id, editingName);

      setItems((current) =>
        current.map((item) =>
          item.recording.id === id
            ? {
                ...item,
                recording: {
                  ...item.recording,
                  name: editingName.trim(),
                },
              }
            : item,
        ),
      );

      setEditingId(null);
      setEditingName('');
    } catch {
      setError('Unable to rename this recording.');
    } finally {
      setRenaming(false);
    }
  }

  async function handleDuplicate(id: string) {
    if (duplicatingId) return;

    setDuplicatingId(id);
    setError(null);

    try {
      const duplicate = await duplicateRecording(id);

      const newItem = {
        recording: duplicate,
        url: URL.createObjectURL(duplicate.blob),
      };

      urlsRef.current.push(newItem.url);

      setItems((current) => [newItem, ...current]);
    } catch {
      setError('Unable to duplicate this recording.');
    } finally {
      setDuplicatingId(null);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Delete this recording permanently?',
    );

    if (!confirmed) return;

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

      if (detailsId === id) {
        setDetailsId(null);
      }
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
    link.download = `orvyne-${project.name}-${item.recording.id}.${extension}`;
    link.click();
  }

  const filteredItems = items.filter((item) =>
    item.recording.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-[#101014] px-5 pb-12 pt-6 text-white">

      <header className="mx-auto flex w-full max-w-xl items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-white/10 p-3 hover:bg-white/5"
          aria-label="Back to projects"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-xs text-white/40">
            PROJECT WORKSPACE
          </p>

          <h1 className="truncate text-lg font-bold">
            {project.name}
          </h1>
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

      <section className="mx-auto mt-9 w-full max-w-xl">

        <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-400/15 p-3 text-violet-300">
              <FolderOpen size={25} />
            </div>

            <div>
              <h2 className="font-semibold">
                Your workspace
              </h2>

              <p className="mt-1 text-sm text-white/50">
                Your recordings for this project.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenStudio}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-400 py-3 font-semibold text-black transition hover:bg-violet-300"
          >
            <Mic size={18} />
            Open Recording Studio
          </button>
        </div>

        <div className="mb-5 mt-9 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Project Recordings
          </h2>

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

        {!loading && items.length > 0 && (
          <div className="mb-5">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search recordings..."
              aria-label="Search recordings"
              className="w-full rounded-xl border border-white/10 bg-[#19191f] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400"
            />
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-white/50">
            Loading project recordings...
          </p>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 px-5 py-12 text-center">
            <AudioWaveform
              size={38}
              className="mx-auto mb-4 text-white/30"
            />

            <h3 className="font-semibold">
              {searchQuery.trim()
                ? 'No matching recordings'
                : 'No recordings in this project'}
            </h3>

            <p className="mt-2 text-sm text-white/40">
              {searchQuery.trim()
                ? 'Try another recording name.'
                : 'Open the studio and record your first audio.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <article
                key={item.recording.id}
                className="rounded-2xl border border-white/10 bg-[#19191f] p-4"
              >
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
                    <AudioWaveform size={22} />
                  </div>

                  <div className="min-w-0 flex-1">

                    {editingId === item.recording.id ? (
                      <input
                        value={editingName}
                        onChange={(event) =>
                          setEditingName(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            void handleRename(item.recording.id);
                          }
                        }}
                        maxLength={80}
                        autoFocus
                        className="w-full rounded-lg border border-white/20 bg-[#101014] px-3 py-2 text-sm outline-none focus:border-violet-400"
                        placeholder="Recording name"
                      />
                    ) : (
                      <h3 className="truncate text-sm font-semibold">
                        {item.recording.name}
                      </h3>
                    )}

                    <p className="mt-1 text-xs text-white/40">
                      {formatDuration(item.recording.duration)}
                      {' · '}
                      {new Date(
                        item.recording.createdAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  {editingId === item.recording.id ? (
                    <>
                      <button
                        onClick={() => void handleRename(item.recording.id)}
                        disabled={!editingName.trim() || renaming}
                        className="rounded-lg p-2 text-green-400 disabled:opacity-40"
                        aria-label="Save recording name"
                      >
                        <Check size={18} />
                      </button>

                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditingName('');
                        }}
                        className="rounded-lg p-2 text-white/50"
                        aria-label="Cancel rename"
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(item.recording.id);
                        setEditingName(item.recording.name);
                      }}
                      className="rounded-lg p-2 text-white/50 hover:bg-white/5"
                      aria-label="Rename recording"
                    >
                      <Pencil size={17} />
                    </button>
                  )}
                </div>

                <audio
                  controls
                  preload="metadata"
                  src={item.url}
                  className="w-full"
                />

                <button
                  onClick={() =>
                    setDetailsId(
                      detailsId === item.recording.id
                        ? null
                        : item.recording.id,
                    )
                  }
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm text-white/70 hover:bg-white/5"
                >
                  <Info size={16} />
                  {detailsId === item.recording.id
                    ? 'Hide details'
                    : 'Recording details'}
                </button>

                {detailsId === item.recording.id && (
                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#101014] p-4">
                    <div>
                      <p className="text-xs text-white/40">File format</p>
                      <p className="mt-1 text-sm font-medium">
                        {item.recording.mimeType.split(';')[0].split('/').pop()?.toUpperCase() || 'Unknown'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40">File size</p>
                      <p className="mt-1 text-sm font-medium">
                        {formatFileSize(item.recording.blob.size)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40">Duration</p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDuration(item.recording.duration)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40">Created</p>
                      <p className="mt-1 text-sm font-medium">
                        {new Date(item.recording.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => void handleDuplicate(item.recording.id)}
                    disabled={duplicatingId !== null}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-violet-400/20 py-3 text-sm text-violet-300 hover:bg-violet-400/10 disabled:opacity-50"
                  >
                    <Copy size={16} />
                    {duplicatingId === item.recording.id
                      ? 'Duplicating...'
                      : 'Duplicate'}
                  </button>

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
