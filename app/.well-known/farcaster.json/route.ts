import { NextResponse } from 'next/server';

export async function GET() {
  const manifest = {
    accountAssociation: {
      header: process.env.FARCASTER_HEADER,
      payload: process.env.FARCASTER_PAYLOAD,
      signature: process.env.FARCASTER_SIGNATURE,
    },
    frame: {
      version: "1",
      name: process.env.NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME || "My Mini App",
      iconUrl: `${process.env.NEXT_PUBLIC_URL}/icon.png`,
      homeUrl: process.env.NEXT_PUBLIC_URL,
      imageUrl: `${process.env.NEXT_PUBLIC_URL}/image.png`,
    }
  };

  return NextResponse.json(manifest);
}