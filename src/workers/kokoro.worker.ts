import { KokoroTTS } from "kokoro-js";

/**
 * Dedicated worker so model loading and speech synthesis never freeze the UI.
 * Kokoro is an 82M-parameter neural TTS model with very human prosody.
 */
const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";

type InitRequest = { id: number; type: "init" };
type SpeakRequest = { id: number; type: "speak"; text: string; voice: string; speed?: number };
type WorkerRequest = InitRequest | SpeakRequest;

let modelPromise: Promise<KokoroTTS> | null = null;

function loadModel(id: number): Promise<KokoroTTS> {
  if (!modelPromise) {
    modelPromise = KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: "q8",
      device: "wasm",
      progress_callback: progress => {
        const update = progress as {
          status?: string;
          loaded?: number;
          total?: number;
          file?: string;
        };
        if (update.status === "progress" && update.total) {
          self.postMessage({
            id,
            type: "progress",
            loaded: update.loaded ?? 0,
            total: update.total,
            file: update.file ?? "",
          });
        }
      },
    }).catch(error => {
      // Allow a retry on the next request if the download/init failed.
      modelPromise = null;
      throw error;
    });
  }
  return modelPromise;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  if (!request || typeof request.id !== "number") return;

  try {
    const tts = await loadModel(request.id);

    if (request.type === "init") {
      self.postMessage({ id: request.id, type: "ready" });
      return;
    }

    const audio = await tts.generate(request.text, {
      voice: request.voice as never,
      speed: request.speed ?? 1,
    });

    self.postMessage({ id: request.id, type: "audio", blob: audio.toBlob() });
  } catch (error) {
    self.postMessage({
      id: request.id,
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
