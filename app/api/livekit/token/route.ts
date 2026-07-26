import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { NextRequest, NextResponse } from 'next/server';

const livekitHost = process.env.LIVEKIT_URL;
const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;

if (!livekitHost || !apiKey || !apiSecret) {
  throw new Error('Missing LiveKit environment variables');
}

const roomService = new RoomServiceClient(livekitHost, apiKey, apiSecret);

export async function GET(req: NextRequest) {
  const roomName = req.nextUrl.searchParams.get('roomName');
  const participantName = req.nextUrl.searchParams.get('participantName');

  if (!roomName || !participantName) {
    return NextResponse.json(
      { error: 'Missing roomName or participantName' },
      { status: 400 }
    );
  }

  // Check if room exists. If not, create it.
  const rooms = await roomService.listRooms([roomName]);
  if (rooms.length === 0) {
    try {
      await roomService.createRoom({ name: roomName, maxParticipants: 2 });
    } catch (e: any) {
      console.error('Error creating room:', e);
      return NextResponse.json({ error: 'Failed to create LiveKit room' }, { status: 500 });
    }
  }

  const at = new AccessToken(apiKey, apiSecret, {
    identity: participantName,
    name: participantName,
  });

  at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });

  return NextResponse.json({ token: at.toJwt() });
}
