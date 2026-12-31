
import { useEffect, useRef, useState } from 'react';

import {
  createRecordingSession,
  startRecording,
  stopRecording,
  type RecordingSession,
} from './recorder';

type RecordingStatus =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'processing'
  | 'ready'
  | 'error';

export function useRecorder() {
  const sessionRef = useRef<RecordingSession | null>(null);
  const timerRef = useRef<number | null>(null);

  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function clearPreviousRecording() {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioUrl(null);
    setAudioBlob(null);
    setDuration(0);
  }

  async function start() {
    if (status === 'requesting' || status === 'recording' || status === 'processing') {
      return;
    }

    setError(null);
    clearPreviousRecording();
    setStatus('requesting');

    try {
      const session = await createRecordingSession();

      sessionRef.current = session;
      startRecording(session);

      setDuration(0);
      setStatus('recording');

      timerRef.current = window.setInterval(() => {
        setDuration((current) => current + 1);
      }, 1000);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to start recording.';

      setError(message);
      setStatus('error');
    }
  }

  async function stop() {
    const session = sessionRef.current;

    if (!session || status !== 'recording') {
      return;
    }

    clearTimer();
    setStatus('processing');

    try {
      const recording = await stopRecording(session);

      const url = URL.createObjectURL(recording);

      setAudioBlob(recording);
      setAudioUrl(url);
      setStatus('ready');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to finish recording.';

      setError(message);
      setStatus('error');
    } finally {
      sessionRef.current = null;
    }
  }

  function reset() {
    clearTimer();

    const session = sessionRef.current;

    if (session) {
      if (session.recorder.state !== 'inactive') {
        session.recorder.stop();
      }

      session.stream.getTracks().forEach((track) => track.stop());
      sessionRef.current = null;
    }

    clearPreviousRecording();
    setError(null);
    setStatus('idle');
  }

  useEffect(() => {
    return () => {
      clearTimer();

      const session = sessionRef.current;

      if (session) {
        if (session.recorder.state !== 'inactive') {
          session.recorder.stop();
        }

        session.stream.getTracks().forEach((track) => track.stop());
      }

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  return {
    status,
    duration,
    audioUrl,
    audioBlob,
    error,
    start,
    stop,
    reset,
  };
}
