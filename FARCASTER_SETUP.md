# Farcaster Manifest Setup for Next.js App

This document outlines the process to set up a Farcaster manifest endpoint.

## Prerequisites

- Next.js application with App Router (`app/` directory)
- ngrok tunnel set up for local development
- Farcaster account association credentials

## Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME=my-mini-app
NEXT_PUBLIC_ONCHAINKIT_API_KEY=your-api-key
FARCASTER_HEADER=your-farcaster-header
FARCASTER_PAYLOAD=your-farcaster-payload  
FARCASTER_SIGNATURE=your-farcaster-signature
NEXT_PUBLIC_URL=https://your-ngrok-domain.ngrok-free.app
```

## Implementation Steps

### 1. Create the Manifest Endpoint

For App Router, create the following file structure:
```
app/.well-known/farcaster.json/route.ts
```

File content:
```typescript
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
```

### 2. Create Required Static Assets

Create a `public/` directory with the following images:

- `public/icon.png` - App icon (512x512px recommended)
- `public/image.png` - Default frame image (1200x630px recommended)

### 3. Start Development Server

```bash
npm run dev
```

The server will typically start on `http://localhost:3000`, 

### 4. Test the Endpoint

Test locally:
```bash
curl http://localhost:3001/.well-known/farcaster.json
```

Test via ngrok:
```bash
curl https://your-ngrok-domain.ngrok-free.app/.well-known/farcaster.json
```

## Expected Response

The endpoint should return a JSON response like:

```json
{
  "accountAssociation": {
    "header": "eyJmaWQiOjg2MzA2MCwidHlwZSI6ImN1c3RvZHkiLCJrZXkiOiIweDYyMEJCMkQ2MGE1MjAzQjNiMjg4QmZmQTNjOTIzOUZEMGM5NjhDMzkifQ",
    "payload": "eyJkb21haW4iOiJleGNpdGluZy1saW9uZXNzLWV2b2x2aW5nLm5ncm9rLWZyZWUuYXBwIn0",
    "signature": "MHhlY2M0Yzc0NDRiODg4ZTFkZTRlNGIzMWU2ODNhZDZmYjE4YmYzNjFlYmMxZjg0MjU2YmM1ZmZjMTU4MDdmNmIyMjg3NzhjODljMDkzMmRkOTc1YjA2N2I0YTFhYTc3OGM1YTU4YzY4MTRkNTg4NGRmM2I2NmU3ZTBhOTc5M2RhYzFi"
  },
  "frame": {
    "version": "1",
    "name": "my-mini-app",
    "iconUrl": "https://your-ngrok-domain.ngrok-free.app/icon.png",
    "homeUrl": "https://your-ngrok-domain.ngrok-free.app",
    "imageUrl": "https://your-ngrok-domain.ngrok-free.app/image.png"
  }
}
```

## Troubleshooting

### Port Issues
- If port 3000 is occupied, Next.js will automatically use the next available port (e.g., 3001)
- Update your curl commands to use the correct port

### ngrok Connection Issues
- Ensure your Next.js development server is running before testing the ngrok URL
- Verify the ngrok tunnel is active and pointing to the correct port

### Missing Environment Variables
- Check that all required environment variables are properly set in `.env.local`
- Restart the development server after adding new environment variables

## Files Created

- `.env.local` - Environment variables
- `app/.well-known/farcaster.json/route.ts` - Manifest endpoint
- `public/icon.png` - App icon
- `public/image.png` - Default frame image