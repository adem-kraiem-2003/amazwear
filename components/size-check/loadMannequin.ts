import { readMannequin, type MannequinModel } from "@/lib/mannequin";

const MANNEQUIN_URL = "/media/size-check/mannequin.bin?v=1";

let loading: Promise<MannequinModel> | null = null;

async function fetchModel(): Promise<MannequinModel> {
  const response = await fetch(MANNEQUIN_URL);
  if (!response.ok || !response.body) throw new Error(`Mannequin not loaded: ${response.status}`);
  const unzipped = response.body.pipeThrough(new DecompressionStream("gzip"));
  return readMannequin(await new Response(unzipped).arrayBuffer());
}

// One download per visit; a failed one is tried again the next time the panel opens.
export function loadMannequin(): Promise<MannequinModel> {
  loading ??= fetchModel().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}
