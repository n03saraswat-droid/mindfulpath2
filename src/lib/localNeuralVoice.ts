/**
 * MindfulAI Natural voice — Kokoro 82M neural TTS running fully on-device.
 *
 * The model is ~92 MB and is cached by the browser after the first download,
 * so later narration is instant, private, and works offline.
 */
export const LOCAL_VOICE_ID = "af_heart";
export const LOCAL_VOICE_NAME = "Heart — warm, natural female";

export type VoiceProgress = { loaded: number; total: number };

type PendingRequest = {
  resolve: (blob: Blob) => void;
  reject: (error: Error) => void;
  onProgress?: ((progress: VoiceProgress) => void) | undefined;
};

type WorkerMessage =
  | { id: number; type: "progress"; loaded: number; total: number; file?: string }
  | { id: number; type: "ready" }
  | { id: number; type: "audio"; blob: Blob }
  | { id: number; type: "error"; message?: string };

let worker: Worker | null = null;
let nextRequestId = 1;
let ready = false;
let initPromise: Promise<void> | null = null;
const pending = new Map<number, PendingRequest>();

function rejectAll(message: string) {
  pending.forEach(request => request.reject(new Error(message)));
  pending.clear();
}

function getWorker(): Worker {
  if (worker) return worker;

  worker = new Worker(new URL("../workers/kokoro.worker.ts", import.meta.url), {
    type: "module",
  });

  worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const message = event.data;
    const request = pending.get(message.id);
    if (!request) return;

    if (message.type === "progress") {
      // Only report the main model file so the percentage is monotonic.
      if (/\.onnx$/i.test(message.file ?? "")) {
        request.onProgress?.({ loaded: message.loaded, total: message.total });
      }
      return;
    }

    pending.delete(message.id);
    if (message.type === "audio") request.resolve(message.blob);
    else if (message.type === "ready") request.resolve(new Blob());
    else request.reject(new Error(message.message || "Natural voice failed"));
  };

  worker.onerror = event => {
    rejectAll(event.message || "The natural voice worker crashed");
    worker?.terminate();
    worker = null;
    ready = false;
    initPromise = null;
  };

  return worker;
}

export function isLocalVoiceReady(): boolean {
  return ready;
}

export function prepareLocalVoice(onProgress?: (progress: VoiceProgress) => void): Promise<void> {
  if (ready) return Promise.resolve();

  if (!initPromise) {
    const id = nextRequestId++;
    initPromise = new Promise<void>((resolve, reject) => {
      pending.set(id, {
        resolve: () => resolve(),
        reject,
        onProgress,
      });
      getWorker().postMessage({ id, type: "init" });
    })
      .then(() => {
        ready = true;
      })
      .catch(error => {
        initPromise = null;
        throw error;
      });
  }

  return initPromise;
}

export async function synthesizeLocally(
  text: string,
  onProgress?: (progress: VoiceProgress) => void,
  speed = 1,
): Promise<Blob> {
  await prepareLocalVoice(onProgress);
  const id = nextRequestId++;

  return new Promise<Blob>((resolve, reject) => {
    pending.set(id, { resolve, reject, onProgress });
    getWorker().postMessage({
      id,
      type: "speak",
      text,
      voice: LOCAL_VOICE_ID,
      speed: Math.min(1.5, Math.max(0.5, speed)),
    });
  });
}
