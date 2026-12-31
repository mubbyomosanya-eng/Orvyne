
export interface MusicProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

const DB_NAME = 'orvyne-projects';
const STORE_NAME = 'projects';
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

export async function createProject(
  name: string,
): Promise<MusicProject> {
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error('Project name cannot be empty.');
  }

  const database = await openDatabase();

  const project: MusicProject = {
    id: crypto.randomUUID(),
    name: cleanName,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      'readwrite',
    );

    transaction.objectStore(STORE_NAME).add(project);

    transaction.oncomplete = () => {
      database.close();
      resolve(project);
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

export async function getProjects(): Promise<MusicProject[]> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      'readonly',
    );

    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      database.close();

      const projects = request.result as MusicProject[];

      resolve(
        projects.sort((a, b) => b.updatedAt - a.updatedAt),
      );
    };

    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
}

export async function renameProject(
  id: string,
  name: string,
): Promise<void> {
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error('Project name cannot be empty.');
  }

  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      'readwrite',
    );

    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      const project = request.result as MusicProject | undefined;

      if (!project) {
        transaction.abort();
        return;
      }

      store.put({
        ...project,
        name: cleanName,
        updatedAt: Date.now(),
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
        transaction.error ??
        new Error('Project could not be renamed.'),
      );
    };
  });
}

export async function deleteProject(id: string): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      'readwrite',
    );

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
