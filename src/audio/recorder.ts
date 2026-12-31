
export interface RecordingSession {
  recorder: MediaRecorder;
  stream: MediaStream;
  chunks: Blob[];
}

export async function createRecordingSession(): Promise<RecordingSession> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone recording is not supported in this browser.');
  }

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Audio recording is not supported in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });

  try {
    const mimeTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
    ];

    const mimeType = mimeTypes.find((type) =>
      MediaRecorder.isTypeSupported(type)
    );

    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    const chunks: Blob[] = [];

    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    return { recorder, stream, chunks };
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw error;
  }
}

export function startRecording(session: RecordingSession): void {
  if (session.recorder.state !== 'inactive') {
    throw new Error('Recorder is already running.');
  }

  session.recorder.start(1000);
}

export function stopRecording(
  session: RecordingSession
): Promise<Blob> {
  const { recorder, stream, chunks } = session;

  if (recorder.state === 'inactive') {
    throw new Error('There is no active recording.');
  }

  return new Promise((resolve, reject) => {
    recorder.addEventListener(
      'stop',
      () => {
        const recording = new Blob(chunks, {
          type: recorder.mimeType || 'audio/webm',
        });

        stream.getTracks().forEach((track) => track.stop());
        resolve(recording);
      },
      { once: true }
    );

    recorder.addEventListener(
      'error',
      (event) => {
        stream.getTracks().forEach((track) => track.stop());

        const error = event as Event & { error?: DOMException };
        reject(error.error ?? new Error('Recording failed.'));
      },
      { once: true }
    );

    recorder.stop();
  });
}
