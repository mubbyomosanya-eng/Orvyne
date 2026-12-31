
import { useEffect, useState } from 'react';

import {
  ArrowLeft,
  FolderOpen,
  Plus,
  Music2,
  Pencil,
  Trash2,
  X,
  Check,
  CircleAlert,
  Play,
} from 'lucide-react';

import {
  createProject,
  getProjects,
  renameProject,
  deleteProject,
  type MusicProject,
} from '../projects/storage';

interface ProjectsLibraryProps {
  onBack: () => void;
  onOpenProject: (project: MusicProject) => void;
}

export default function ProjectsLibrary({
  onBack,
  onOpenProject,
}: ProjectsLibraryProps) {
  const [projects, setProjects] = useState<MusicProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  async function loadProjects() {
    setLoading(true);
    setError(null);

    try {
      const result = await getProjects();
      setProjects(result);
    } catch {
      setError('Unable to load your projects.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  async function handleCreate() {
    if (!projectName.trim() || saving) return;

    setSaving(true);
    setError(null);

    try {
      const project = await createProject(projectName);

      setProjects((current) => [project, ...current]);
      setProjectName('');
      setShowCreate(false);
    } catch {
      setError('Unable to create this project.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRename(id: string) {
    if (!editingName.trim()) return;

    try {
      await renameProject(id, editingName);

      setProjects((current) =>
        current.map((project) =>
          project.id === id
            ? {
                ...project,
                name: editingName.trim(),
                updatedAt: Date.now(),
              }
            : project,
        ).sort((a, b) => b.updatedAt - a.updatedAt),
      );

      setEditingId(null);
      setEditingName('');
    } catch {
      setError('Unable to rename this project.');
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Delete this project? This cannot be undone.',
    );

    if (!confirmed) return;

    try {
      await deleteProject(id);

      setProjects((current) =>
        current.filter((project) => project.id !== id),
      );
    } catch {
      setError('Unable to delete this project.');
    }
  }

  return (
    <main className="min-h-screen bg-[#101014] px-5 pb-12 pt-6 text-white">

      <header className="mx-auto flex w-full max-w-xl items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-white/10 p-3"
          aria-label="Back to home"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="flex-1">
          <h1 className="text-lg font-bold">My Projects</h1>
          <p className="text-xs text-white/40">
            Your music production workspace
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-violet-400 px-4 py-3 text-sm font-semibold text-black"
        >
          <Plus size={17} />
          New
        </button>
      </header>

      <section className="mx-auto mt-10 w-full max-w-xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Your projects
          </h2>

          <span className="text-sm text-white/40">
            {projects.length} projects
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
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 px-5 py-12 text-center">
            <FolderOpen
              size={38}
              className="mx-auto mb-4 text-white/30"
            />

            <h3 className="font-semibold">
              No projects yet
            </h3>

            <p className="mt-2 text-sm text-white/40">
              Create your first music project to get started.
            </p>

            <button
              onClick={() => setShowCreate(true)}
              className="mt-6 rounded-xl bg-violet-400 px-5 py-3 text-sm font-semibold text-black"
            >
              Create a project
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-white/10 bg-[#19191f] p-4"
              >
                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
                    <Music2 size={23} />
                  </div>

                  <div className="min-w-0 flex-1">

                    {editingId === project.id ? (
                      <input
                        value={editingName}
                        onChange={(event) =>
                          setEditingName(event.target.value)
                        }
                        className="w-full rounded-lg border border-white/20 bg-[#101014] px-3 py-2 text-sm outline-none focus:border-violet-400"
                        autoFocus
                      />
                    ) : (
                      <h3 className="truncate text-sm font-semibold">
                        {project.name}
                      </h3>
                    )}

                    <p className="mt-1 text-xs text-white/40">
                      Updated{' '}
                      {new Date(
                        project.updatedAt,
                      ).toLocaleDateString()}
                    </p>

                  </div>

                  {editingId === project.id ? (
                    <>
                      <button
                        onClick={() => void handleRename(project.id)}
                        className="rounded-lg p-2 text-green-400"
                        aria-label="Save project name"
                      >
                        <Check size={18} />
                      </button>

                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded-lg p-2 text-white/50"
                        aria-label="Cancel rename"
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(project.id);
                          setEditingName(project.name);
                        }}
                        className="rounded-lg p-2 text-white/50 hover:bg-white/5"
                        aria-label="Rename project"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => void handleDelete(project.id)}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        aria-label="Delete project"
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}

                </div>

                <button
                  onClick={() => onOpenProject(project)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-400/10 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-400/20"
                >
                  <Play size={16} />
                  Open Project
                </button>

              </article>
            ))}
          </div>
        )}

      </section>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5">

          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#19191f] p-5">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                New Project
              </h2>

              <button
                onClick={() => {
                  setShowCreate(false);
                  setProjectName('');
                }}
                className="rounded-lg p-2 text-white/50"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm text-white/60">
              Project name
            </label>

            <input
              value={projectName}
              onChange={(event) =>
                setProjectName(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void handleCreate();
                }
              }}
              placeholder="e.g. My First Song"
              maxLength={80}
              className="w-full rounded-xl border border-white/10 bg-[#101014] px-4 py-3 text-sm outline-none focus:border-violet-400"
              autoFocus
            />

            <button
              onClick={() => void handleCreate()}
              disabled={!projectName.trim() || saving}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-400 py-3 font-semibold text-black disabled:opacity-40"
            >
              <Plus size={18} />
              {saving ? 'Creating...' : 'Create Project'}
            </button>

          </div>
        </div>
      )}

    </main>
  );
}
