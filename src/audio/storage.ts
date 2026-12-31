
export interface StoredRecording {
  id: string;
  name: string;
  blob: Blob;
  duration: number;
  createdAt: number;
  mimeType: string;
  projectId?: string;
}

const DB_NAME = 'orvyne-audio';
const STORE_NAME = 'recordings';
const DB_VERSION = 1;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: 'id',
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveRecording(
  blob: Blob,
  duration: number,
  projectId?: string,
): Promise<StoredRecording> {
  const database = await openDatabase();

  const recording: StoredRecording = {
    id: crypto.randomUUID(),
    name: `Recording ${new Date().toLocaleString()}`,
    blob,
    duration,
    createdAt: Date.now(),
    mimeType: blob.type || 'audio/webm',
    projectId,
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');

    transaction.objectStore(STORE_NAME).add(recording);

    transaction.oncomplete = () => {
      database.close();
      resolve(recording);
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

export async function getRecordings(
  projectId?: string,
): Promise<StoredRecording[]> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      database.close();

      const recordings = request.result as StoredRecording[];

      const filtered = projectId
        ? recordings.filter((recording) => recording.projectId === projectId)
        : recordings;

      resolve(
        filtered.sort((a, b) => b.createdAt - a.createdAt),
      );
    };

    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
}

export async function renameRecording(
  id: string,
  newName: string,
): Promise<void> {
  const name = newName.trim();

  if (!name) {
    throw new Error('Recording name cannot be empty.');
  }

  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      const recording = request.result as StoredRecording | undefined;

      if (!recording) {
        transaction.abort();
        return;
      }

      store.put({
        ...recording,
        name,
      });
    };

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      database.close();
      reject(
        transaction.error || new Error('Recording not found.'),
      );
    };
  });
}

export async function deleteRecording(id: string): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');

    transaction.objectStore(STORE_NAME).delete(id);

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

export async function duplicateRecording(
  id: string,
): Promise<StoredRecording> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    let duplicate: StoredRecording | null = null;

    request.onsuccess = () => {
      const original = request.result as StoredRecording | undefined;

      if (!original) {
        transaction.abort();
        return;
      }

      duplicate = {
        ...original,
        id: crypto.randomUUID(),
        name: `Copy of ${original.name}`,
        createdAt: Date.now(),
      };

      store.add(duplicate);
    };

    transaction.oncomplete = () => {
      database.close();

      if (duplicate) {
        resolve(duplicate);
      } else {
        reject(new Error('Unable to duplicate recording.'));
      }
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error('Recording not found.'));
    };
  });
}