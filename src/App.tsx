
import { useState } from 'react';

import {
  AudioWaveform,
  FolderOpen,
  Home,
  Library,
  Mic2,
  Plus,
  Settings,
  Sparkles,
} from 'lucide-react';

import RecordingStudio from './components/RecordingStudio';
import RecordingsLibrary from './components/RecordingsLibrary';
import ProjectsLibrary from './components/ProjectsLibrary';
import ProjectWorkspace from './components/ProjectWorkspace';

import type { MusicProject } from './projects/storage';

type AppScreen =
  | 'home'
  | 'studio'
  | 'library'
  | 'projects'
  | 'workspace';

function App() {
  const [screen, setScreen] = useState<AppScreen>('home');

  const [selectedProject, setSelectedProject] =
    useState<MusicProject | null>(null);

  function openProject(project: MusicProject) {
    setSelectedProject(project);
    setScreen('workspace');
  }

  function openProjectStudio() {
    setScreen('studio');
  }

  if (screen === 'studio') {
    return (
      <RecordingStudio
        onBack={() =>
          setScreen(selectedProject ? 'workspace' : 'home')
        }
        projectId={selectedProject?.id}
      />
    );
  }

  if (screen === 'workspace' && selectedProject) {
    return (
      <ProjectWorkspace
        project={selectedProject}
        onBack={() => setScreen('projects')}
        onOpenStudio={openProjectStudio}
      />
    );
  }

  if (screen === 'library') {
    return (
      <RecordingsLibrary
        onBack={() => setScreen('home')}
      />
    );
  }

  if (screen === 'projects') {
    return (
      <ProjectsLibrary
        onBack={() => setScreen('home')}
        onOpenProject={openProject}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">

      <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
        <div className="flex items-center gap-2">
          <AudioWaveform className="h-7 w-7 text-[var(--color-primary)]" />

          <span className="text-xl font-extrabold tracking-wider">
            ORVYNE
          </span>
        </div>

        <button
          className="rounded-full bg-[var(--color-surface-raised)] p-2"
          aria-label="Settings"
        >
          <Settings size={19} />
        </button>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8">

        <section className="mb-8">
          <p className="mb-2 text-sm text-[var(--color-muted)]">
            YOUR CREATIVE SPACE
          </p>

          <h1 className="text-3xl font-bold">
            Make something
            <span className="text-[var(--color-primary)]">
              {' '}extraordinary.
            </span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--color-muted)]">
            Your ideas, your recordings, your sound.
            Create music with an AI-powered production studio.
          </p>
        </section>

        <section className="mb-8">
          <button
            onClick={() => setScreen('projects')}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[var(--color-primary)] px-5 py-5 font-semibold text-[#17131f] transition hover:bg-[var(--color-primary-hover)]"
          >
            <Plus size={22} />
            Create New Project
          </button>
        </section>

        <section className="mb-9">
          <h2 className="mb-4 text-lg font-semibold">
            Start creating
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <button
              onClick={() => {
                setSelectedProject(null);
                setScreen('studio');
              }}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left transition hover:border-[var(--color-primary)]"
            >
              <Mic2
                className="mb-4 text-[var(--color-primary)]"
                size={26}
              />

              <h3 className="font-semibold">
                Record & Produce
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
                Record your vocals and build an instrumental around your performance.
              </p>
            </button>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <Sparkles
                className="mb-4 text-[var(--color-primary)]"
                size={26}
              />

              <h3 className="font-semibold">
                AI Production
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
                Explore musical ideas and develop arrangements with AI assistance.
              </p>

              <span className="mt-3 inline-block text-xs text-[var(--color-muted)]">
                Coming soon
              </span>
            </div>

          </div>
        </section>

        <section className="mb-20">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              My projects
            </h2>

            <button
              onClick={() => setScreen('projects')}
              className="text-sm text-[var(--color-primary)]"
            >
              View projects
            </button>
          </div>

          <button
            onClick={() => setScreen('projects')}
            className="w-full rounded-2xl border border-dashed border-[var(--color-border)] px-5 py-10 text-center"
          >
            <FolderOpen
              className="mx-auto mb-3 text-[var(--color-muted)]"
              size={30}
            />

            <p className="font-medium">
              Open My Projects
            </p>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Create, manage and open your music projects.
            </p>
          </button>
        </section>

      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex justify-around border-t border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-3">

        <button
          onClick={() => setScreen('home')}
          className="flex flex-col items-center gap-1 text-[var(--color-primary)]"
        >
          <Home size={20} />
          <span className="text-xs">Home</span>
        </button>

        <button
          onClick={() => setScreen('projects')}
          className="flex flex-col items-center gap-1 text-[var(--color-muted)]"
        >
          <FolderOpen size={20} />
          <span className="text-xs">Projects</span>
        </button>

        <button
          onClick={() => setScreen('library')}
          className="flex flex-col items-center gap-1 text-[var(--color-muted)]"
        >
          <Library size={20} />
          <span className="text-xs">Recordings</span>
        </button>

        <button
          onClick={() => {
            setSelectedProject(null);
            setScreen('studio');
          }}
          className="flex flex-col items-center gap-1 text-[var(--color-muted)]"
        >
          <AudioWaveform size={20} />
          <span className="text-xs">Studio</span>
        </button>

      </nav>

    </div>
  );
}

export default App;
