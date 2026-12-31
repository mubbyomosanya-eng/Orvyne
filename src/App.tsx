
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

function App() {
  const [activeStudio, setActiveStudio] = useState(false);

  if (activeStudio) {
    return (
      <RecordingStudio
        onBack={() => setActiveStudio(false)}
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

        <button className="rounded-full bg-[var(--color-surface-raised)] p-2">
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
            onClick={() => setActiveStudio(true)}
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
              onClick={() => setActiveStudio(true)}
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
              Recent projects
            </h2>

            <button className="text-sm text-[var(--color-primary)]">
              View all
            </button>
          </div>

          <div className="rounded-2xl border border-dashed border-[var(--color-border)] px-5 py-10 text-center">
            <FolderOpen
              className="mx-auto mb-3 text-[var(--color-muted)]"
              size={30}
            />

            <p className="font-medium">
              Your workspace is ready
            </p>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Your projects will appear here.
            </p>
          </div>
        </section>

      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex justify-around border-t border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-3">

        <button className="flex flex-col items-center gap-1 text-[var(--color-primary)]">
          <Home size={20} />
          <span className="text-xs">Home</span>
        </button>

        <button className="flex flex-col items-center gap-1 text-[var(--color-muted)]">
          <Library size={20} />
          <span className="text-xs">Library</span>
        </button>

        <button
          onClick={() => setActiveStudio(true)}
          className="flex flex-col items-center gap-1 text-[var(--color-muted)]"
        >
          <AudioWaveform size={20} />
          <span className="text-xs">Studio</span>
        </button>

        <button className="flex flex-col items-center gap-1 text-[var(--color-muted)]">
          <Sparkles size={20} />
          <span className="text-xs">AI</span>
        </button>

      </nav>

    </div>
  );
}

export default App;
