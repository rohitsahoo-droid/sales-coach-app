const LIVEKIT_URL = process.env.NEXT_PUBLIC_LIVEKIT_URL ?? "";
const TOKEN_ENDPOINT = "/api/livekit/token";

export async function getLiveKitToken(roomName: string, participantName: string): Promise<string> {
  const url = new URL(TOKEN_ENDPOINT, window.location.origin);
  url.searchParams.set("roomName", roomName);
  url.searchParams.set("participantName", participantName);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Failed to get LiveKit token: ${res.statusText}`);
  }
  const data = await res.json();
  return data.token;
}

export function getLiveKitUrl(): string {
  return LIVEKIT_URL;
}
