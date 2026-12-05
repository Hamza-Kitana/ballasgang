export type StreamPlatform = "youtube" | "kick" | "tiktok" | "twitch" | "unknown";

export type StreamEmbedOptions = {
  muted?: boolean;
  autoplay?: boolean;
};

/** Detect which streaming platform a URL belongs to. */
export function detectStreamPlatform(streamUrl: string | undefined): StreamPlatform {
  if (!streamUrl) return "unknown";
  try {
    const host = new URL(streamUrl).hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com")) {
      return "youtube";
    }
    if (host === "kick.com" || host.endsWith(".kick.com")) {
      return "kick";
    }
    if (host === "tiktok.com" || host.endsWith(".tiktok.com") || host === "vm.tiktok.com") {
      return "tiktok";
    }
    if (host === "twitch.tv" || host.endsWith(".twitch.tv")) {
      return "twitch";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

/** Build an in-page embed URL for known stream hosts. */
export function getStreamEmbedUrl(
  streamUrl: string | undefined,
  parentHost: string,
  opts?: StreamEmbedOptions,
): string | null {
  if (!streamUrl) return null;
  const muted = opts?.muted ?? true;
  const autoplay = opts?.autoplay ?? true;

  try {
    const url = new URL(streamUrl);
    const host = url.hostname.replace(/^www\./, "");
    const parts = url.pathname.split("/").filter(Boolean);

    if (host === "twitch.tv" || host.endsWith("twitch.tv")) {
      const channel = parts[0];
      if (!channel || ["directory", "videos", "settings", "p"].includes(channel.toLowerCase())) {
        return null;
      }
      return `https://player.twitch.tv/?channel=${encodeURIComponent(channel)}&parent=${encodeURIComponent(parentHost)}&muted=${muted ? "true" : "false"}&autoplay=${autoplay ? "true" : "false"}`;
    }

    if (host === "youtube.com" || host === "youtu.be" || host.endsWith("youtube.com")) {
      let id = host === "youtu.be" ? parts[0] : null;
      if (!id && url.searchParams.get("v")) id = url.searchParams.get("v");
      if (!id && parts[0] === "live" && parts[1]) id = parts[1];
      if (!id && parts[0] === "embed" && parts[1]) id = parts[1];
      if (!id && parts[0] === "channel") return null;
      if (!id && parts[0]?.startsWith("@")) return null;
      if (!id) return null;
      return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=${autoplay ? 1 : 0}&mute=${muted ? 1 : 0}&playsinline=1&rel=0`;
    }

    if (host === "kick.com") {
      const channel = parts[0];
      if (!channel) return null;
      const params = new URLSearchParams({
        muted: muted ? "true" : "false",
        autoplay: autoplay ? "true" : "false",
      });
      return `https://player.kick.com/${encodeURIComponent(channel)}?${params.toString()}`;
    }

    // TikTok live rarely allows iframe embeds — open externally via badge/link.
    return null;
  } catch {
    return null;
  }
}
