export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

type ShareTarget = { title: string; url: string };

type ShareTools = {
  share?: (target: ShareTarget) => Promise<void>;
  copy?: (text: string) => Promise<void>;
  // Phones only offer the two above over HTTPS, and some in-app browsers offer neither.
  legacyCopy: (text: string) => boolean;
};

export async function shareLink(target: ShareTarget, tools: ShareTools): Promise<ShareOutcome> {
  if (tools.share) {
    try {
      await tools.share(target);
      return "shared";
    } catch (error) {
      if ((error as Error).name === "AbortError") return "cancelled";
    }
  }
  const copied = tools.copy ? await tools.copy(target.url).then(() => true, () => false) : false;
  return copied || tools.legacyCopy(target.url) ? "copied" : "failed";
}
