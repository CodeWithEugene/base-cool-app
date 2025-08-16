# Coinbase MiniKit Hooks Implementation Guide

## Overview

This guide provides comprehensive instructions for implementing real Coinbase MiniKit hooks in production. It covers installation, configuration, API setup, and best practices for deploying MiniKit applications to Farcaster.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation & Setup](#installation--setup)
3. [Environment Configuration](#environment-configuration)
4. [Real Hook Implementation](#real-hook-implementation)
5. [API Routes Setup](#api-routes-setup)
6. [Deployment Guide](#deployment-guide)
7. [Production Best Practices](#production-best-practices)
8. [Monitoring & Analytics](#monitoring--analytics)

## Prerequisites

### Required Accounts & Services

1. **Coinbase Developer Account**
   - Sign up at [developers.coinbase.com](https://developers.coinbase.com)
   - Create a new project for your MiniKit app

2. **Farcaster Account**
   - Create an account on [Warpcast](https://warpcast.com) or other Farcaster client
   - Verify your identity (required for frame creation)

3. **Base Network Access**
   - Set up Base network in your wallet
   - Obtain Base ETH for gas fees (if needed)

4. **Domain & Hosting**
   - Secure domain for your frame URLs
   - HTTPS-enabled hosting (required for Farcaster frames)

### Technical Requirements

- Node.js 18+
- TypeScript support
- Next.js 14+ (recommended)
- PostgreSQL or MongoDB (for user data persistence)

## Installation & Setup

### 1. Install Dependencies

```bash
# Core OnchainKit package
npm install @coinbase/onchainkit

# Additional dependencies for full functionality
npm install @farcaster/auth-kit @farcaster/core
npm install viem wagmi

# Development dependencies
npm install -D @types/node
```

### 2. Configure TypeScript

Update your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "es2020",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/components/*": ["./src/components/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

## Environment Configuration

### 1. Environment Variables

Create `.env.local`:

```env
# Coinbase Configuration
NEXT_PUBLIC_COINBASE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_COINBASE_API_KEY=your_api_key_here
COINBASE_PROJECT_SECRET=your_project_secret_here

# Farcaster Configuration
NEXT_PUBLIC_FARCASTER_FRAME_URL=https://yourdomain.com/api/frame
FARCASTER_HUB_URL=https://nemes.farcaster.xyz:2281
FARCASTER_HUB_API_KEY=your_hub_api_key

# Base Network Configuration
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
NEXT_PUBLIC_BASE_CHAIN_ID=8453

# Database Configuration (optional)
DATABASE_URL=postgresql://user:password@localhost:5432/minikit_app

# Security
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=https://yourdomain.com

# Development
NODE_ENV=production
```

### 2. Configuration File

Create `src/config/minikit.ts`:

```typescript
// src/config/minikit.ts
export const MINIKIT_CONFIG = {
  // Coinbase OnchainKit
  projectId: process.env.NEXT_PUBLIC_COINBASE_PROJECT_ID!,
  apiKey: process.env.NEXT_PUBLIC_COINBASE_API_KEY!,
  projectSecret: process.env.COINBASE_PROJECT_SECRET!,

  // Farcaster
  frameUrl: process.env.NEXT_PUBLIC_FARCASTER_FRAME_URL!,
  hubUrl: process.env.FARCASTER_HUB_URL!,
  hubApiKey: process.env.FARCASTER_HUB_API_KEY,

  // Base Network
  baseRpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL!,
  baseChainId: parseInt(process.env.NEXT_PUBLIC_BASE_CHAIN_ID!) as 8453,

  // Feature flags
  enableNotifications: true,
  enableAnalytics: true,
  enableDebugMode: process.env.NODE_ENV === 'development'
};

// Validation
const requiredEnvVars = [
  'NEXT_PUBLIC_COINBASE_PROJECT_ID',
  'NEXT_PUBLIC_COINBASE_API_KEY',
  'NEXT_PUBLIC_FARCASTER_FRAME_URL'
];

requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});
```

## Real Hook Implementation

### 1. OnchainKit Provider Setup

Create `src/providers/OnchainKitProvider.tsx`:

```typescript
// src/providers/OnchainKitProvider.tsx
'use client';

import { OnchainKitProvider } from '@coinbase/onchainkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { base } from 'viem/chains';
import { WagmiProvider } from 'wagmi';
import { createConfig, http } from 'wagmi';
import { MINIKIT_CONFIG } from '../config/minikit';

const config = createConfig({
  chains: [base],
  transports: {
    [base.id]: http(MINIKIT_CONFIG.baseRpcUrl),
  },
});

const queryClient = new QueryClient();

export function OnchainProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          apiKey={MINIKIT_CONFIG.apiKey}
          chain={base}
          projectId={MINIKIT_CONFIG.projectId}
          config={{
            appearance: {
              name: 'Base Ecosystem Explorer',
              logo: 'https://yourdomain.com/logo.png',
              mode: 'auto', // or 'light' | 'dark'
              theme: 'base', // or 'default' | 'cyberpunk'
            },
            wallet: {
              display: 'modal', // or 'embedded'
            },
          }}
        >
          {children}
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

### 2. Real Hook Implementations

Create `src/hooks/realMiniKit.ts`:

```typescript
// src/hooks/realMiniKit.ts
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton,
  type MiniKitUser,
  type MiniKitClient,
  type MiniKitFrame,
  type NotificationPayload
} from '@coinbase/onchainkit/minikit';

import { useCallback, useEffect } from 'react';
import { MINIKIT_CONFIG } from '../config/minikit';

// Enhanced useMiniKit with error handling
export const useEnhancedMiniKit = () => {
  const miniKit = useMiniKit();
  
  const setFrameReady = useCallback(() => {
    try {
      miniKit.setFrameReady();
      
      if (MINIKIT_CONFIG.enableAnalytics) {
        // Track frame initialization
        console.log('Frame initialized successfully');
        // Add your analytics tracking here
      }
    } catch (error) {
      console.error('Failed to set frame ready:', error);
    }
  }, [miniKit]);

  return {
    ...miniKit,
    setFrameReady
  };
};

// Enhanced useAddFrame with error handling and analytics
export const useEnhancedAddFrame = () => {
  const addFrame = useAddFrame();
  
  return useCallback(async () => {
    try {
      const result = await addFrame();
      
      if (MINIKIT_CONFIG.enableAnalytics) {
        // Track frame saves
        console.log('Frame saved successfully', result);
      }
      
      return result;
    } catch (error) {
      console.error('Failed to add frame:', error);
      throw error;
    }
  }, [addFrame]);
};

// Enhanced useOpenUrl with tracking
export const useEnhancedOpenUrl = () => {
  const openUrl = useOpenUrl();
  
  return useCallback((url: string, options?: { newTab?: boolean }) => {
    try {
      if (MINIKIT_CONFIG.enableAnalytics) {
        // Track external URL opens
        console.log('Opening external URL:', url);
      }
      
      openUrl(url, options);
    } catch (error) {
      console.error('Failed to open URL:', error);
    }
  }, [openUrl]);
};

// Enhanced useNotification with retry logic
export const useEnhancedNotification = () => {
  const notification = useNotification();
  
  return useCallback(async (payload: NotificationPayload, retries = 3) => {
    let lastError;
    
    for (let i = 0; i < retries; i++) {
      try {
        const result = await notification(payload);
        
        if (MINIKIT_CONFIG.enableAnalytics) {
          console.log('Notification sent successfully:', result);
        }
        
        return result;
      } catch (error) {
        lastError = error;
        console.warn(`Notification attempt ${i + 1} failed:`, error);
        
        if (i < retries - 1) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    }
    
    throw lastError;
  }, [notification]);
};

// Re-export other hooks as-is
export {
  useClose,
  useViewProfile,
  usePrimaryButton
} from '@coinbase/onchainkit/minikit';
```

### 3. Hook Integration

Create `src/hooks/index.ts`:

```typescript
// src/hooks/index.ts
import { MINIKIT_CONFIG } from '../config/minikit';

// Conditional import based on environment
let hooks;

if (process.env.NODE_ENV === 'production' || process.env.FORCE_REAL_HOOKS === 'true') {
  // Use real Coinbase hooks in production
  hooks = require('./realMiniKit');
} else {
  // Use mock hooks in development
  hooks = require('./mockMiniKit');
}

export const {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} = hooks;

// Export enhanced versions for production
export const {
  useEnhancedMiniKit,
  useEnhancedAddFrame,
  useEnhancedOpenUrl,
  useEnhancedNotification
} = hooks;
```

## API Routes Setup

### 1. Frame Handler API Route

Create `src/app/api/frame/route.ts`:

```typescript
// src/app/api/frame/route.ts
import { NextRequest, NextResponse } from 'next/server';
import {
  getFrameMessage,
  getFrameHtmlResponse,
  type FrameRequest
} from '@coinbase/onchainkit/frame';
import { MINIKIT_CONFIG } from '@/config/minikit';

// Frame state management
interface FrameState {
  currentDappIndex: number;
  isExploring: boolean;
  userInteractions: number;
}

const BASE_DAPPS = [
  {
    id: 1,
    name: "Uniswap V3",
    category: "DeFi",
    icon: "💱",
    tvl: "$2.1B",
    description: "Leading decentralized exchange with concentrated liquidity",
    website: "https://app.uniswap.org",
    imageUrl: "https://yourdomain.com/images/uniswap.png"
  },
  // ... add other dApps
];

export async function POST(req: NextRequest) {
  try {
    const body: FrameRequest = await req.json();
    const { isValid, message } = await getFrameMessage(body, {
      neynarApiKey: MINIKIT_CONFIG.hubApiKey
    });

    if (!isValid) {
      console.error('Invalid frame message');
      return NextResponse.json({ error: 'Invalid frame message' }, { status: 400 });
    }

    // Extract user data
    const userFid = message.interactor.fid;
    const buttonIndex = message.button;
    const inputText = message.input;

    // Parse frame state from URL or use defaults
    const url = new URL(req.url);
    const currentDappIndex = parseInt(url.searchParams.get('dapp') || '0');
    const isExploring = url.searchParams.get('exploring') === 'true';
    const userInteractions = parseInt(url.searchParams.get('interactions') || '0');

    let newState: FrameState = {
      currentDappIndex,
      isExploring,
      userInteractions: userInteractions + 1
    };

    let currentDapp = BASE_DAPPS[currentDappIndex];

    // Handle button interactions
    switch (buttonIndex) {
      case 1: // Discover Another
        newState.currentDappIndex = Math.floor(Math.random() * BASE_DAPPS.length);
        currentDapp = BASE_DAPPS[newState.currentDappIndex];
        break;
        
      case 2: // Visit dApp
        // This will be handled by link button, but we track it
        console.log(`User ${userFid} visited ${currentDapp.website}`);
        break;
        
      case 3: // Start/Stop Exploring
        newState.isExploring = !isExploring;
        if (newState.isExploring) {
          // Start with a random dApp
          newState.currentDappIndex = Math.floor(Math.random() * BASE_DAPPS.length);
          currentDapp = BASE_DAPPS[newState.currentDappIndex];
        }
        break;
        
      case 4: // Save Frame
        // This will trigger useAddFrame on client side
        console.log(`User ${userFid} saved the frame`);
        break;
    }

    // Build state URL parameters
    const stateParams = new URLSearchParams({
      dapp: newState.currentDappIndex.toString(),
      exploring: newState.isExploring.toString(),
      interactions: newState.userInteractions.toString()
    });

    // Generate frame response
    const frameHtml = getFrameHtmlResponse({
      buttons: [
        {
          label: 'Discover Another',
          action: 'post',
          target: `${MINIKIT_CONFIG.frameUrl}?${stateParams}`
        },
        {
          label: 'Visit dApp',
          action: 'link',
          target: currentDapp.website
        },
        {
          label: newState.isExploring ? 'Stop Exploring' : 'Start Exploring',
          action: 'post',
          target: `${MINIKIT_CONFIG.frameUrl}?${stateParams}`
        },
        {
          label: '💾 Save',
          action: 'post',
          target: `${MINIKIT_CONFIG.frameUrl}/save`
        }
      ],
      image: {
        src: `${MINIKIT_CONFIG.frameUrl}/image?${stateParams}`,
        aspectRatio: '1.91:1'
      },
      post_url: `${MINIKIT_CONFIG.frameUrl}?${stateParams}`,
      ogTitle: `${currentDapp.name} - Base Ecosystem Explorer`,
      ogDescription: currentDapp.description,
      ogImage: currentDapp.imageUrl
    });

    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });

  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  // Return initial frame HTML
  const initialFrameHtml = getFrameHtmlResponse({
    buttons: [
      {
        label: 'Start Exploring',
        action: 'post',
        target: MINIKIT_CONFIG.frameUrl
      }
    ],
    image: {
      src: `${MINIKIT_CONFIG.frameUrl}/image`,
      aspectRatio: '1.91:1'
    },
    post_url: MINIKIT_CONFIG.frameUrl,
    ogTitle: 'Base Ecosystem Explorer',
    ogDescription: 'Discover amazing dApps built on Base blockchain'
  });

  return new NextResponse(initialFrameHtml, {
    headers: {
      'Content-Type': 'text/html'
    }
  });
}
```

### 2. Dynamic Image Generation

Create `src/app/api/frame/image/route.ts`:

```typescript
// src/app/api/frame/image/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ImageResponse } from 'next/og';

const BASE_DAPPS = [
  // ... same dApps array as above
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dappIndex = parseInt(searchParams.get('dapp') || '0');
    const isExploring = searchParams.get('exploring') === 'true';
    
    const currentDapp = BASE_DAPPS[dappIndex] || BASE_DAPPS[0];

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1e40af',
            backgroundImage: 'linear-gradient(45deg, #1e40af 0%, #7c3aed 100%)',
            fontSize: 32,
            fontWeight: 600,
            color: 'white',
            fontFamily: 'Inter'
          }}
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: 30
          }}>
            <span style={{ fontSize: 48, marginRight: 15 }}>🔵</span>
            <span>Base Ecosystem Explorer</span>
          </div>

          {/* Main Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: 20,
            padding: 40,
            color: '#1f2937',
            textAlign: 'center',
            maxWidth: 600,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            {/* dApp Icon and Name */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20
            }}>
              <span style={{ fontSize: 64, marginRight: 20 }}>{currentDapp.icon}</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 36, fontWeight: 'bold', marginBottom: 5 }}>
                  {currentDapp.name}
                </div>
                <div style={{ 
                  fontSize: 18, 
                  color: '#6b7280',
                  backgroundColor: '#f3f4f6',
                  padding: '4px 12px',
                  borderRadius: 20,
                  display: 'inline-block'
                }}>
                  {currentDapp.category}
                </div>
              </div>
            </div>

            {/* TVL */}
            {currentDapp.tvl !== "N/A" && (
              <div style={{
                backgroundColor: '#dbeafe',
                padding: 15,
                borderRadius: 10,
                marginBottom: 20
              }}>
                <div style={{ fontSize: 16, color: '#6b7280', marginBottom: 5 }}>
                  Total Value Locked
                </div>
                <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1e40af' }}>
                  {currentDapp.tvl}
                </div>
              </div>
            )}

            {/* Description */}
            <div style={{
              fontSize: 20,
              color: '#4b5563',
              lineHeight: 1.4,
              marginBottom: 20
            }}>
              {currentDapp.description}
            </div>

            {/* Exploring indicator */}
            {isExploring && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f59e0b',
                fontSize: 16
              }}>
                <span style={{ marginRight: 8 }}>⚡</span>
                Auto-exploring mode active
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{
            marginTop: 30,
            fontSize: 18,
            color: '#bfdbfe'
          }}>
            Discover {BASE_DAPPS.length} dApps in the Base ecosystem
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630
      }
    );
  } catch (error) {
    console.error('Image generation error:', error);
    return new NextResponse('Error generating image', { status: 500 });
  }
}
```

### 3. Save Frame Handler

Create `src/app/api/frame/save/route.ts`:

```typescript
// src/app/api/frame/save/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getFrameMessage, getFrameHtmlResponse } from '@coinbase/onchainkit/frame';
import { MINIKIT_CONFIG } from '@/config/minikit';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { isValid, message } = await getFrameMessage(body, {
      neynarApiKey: MINIKIT_CONFIG.hubApiKey
    });

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid frame message' }, { status: 400 });
    }

    const userFid = message.interactor.fid;
    
    // Here you would typically save to your database
    // For now, we'll just log it
    console.log(`User ${userFid} saved the frame`);

    // Return success frame
    const frameHtml = getFrameHtmlResponse({
      buttons: [
        {
          label: 'Continue Exploring',
          action: 'post',
          target: MINIKIT_CONFIG.frameUrl
        }
      ],
      image: {
        src: `${MINIKIT_CONFIG.frameUrl}/image/saved`,
        aspectRatio: '1.91:1'
      },
      post_url: MINIKIT_CONFIG.frameUrl,
      ogTitle: 'Frame Saved!',
      ogDescription: 'Base Ecosystem Explorer saved to your collection'
    });

    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html'
      }
    });

  } catch (error) {
    console.error('Save frame error:', error);
    return NextResponse.json({ error: 'Failed to save frame' }, { status: 500 });
  }
}
```

## Deployment Guide

### 1. Vercel Deployment

Create `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_COINBASE_PROJECT_ID": "@coinbase-project-id",
    "NEXT_PUBLIC_COINBASE_API_KEY": "@coinbase-api-key",
    "COINBASE_PROJECT_SECRET": "@coinbase-project-secret",
    "NEXT_PUBLIC_FARCASTER_FRAME_URL": "@farcaster-frame-url",
    "FARCASTER_HUB_API_KEY": "@farcaster-hub-api-key"
  },
  "functions": {
    "src/app/api/frame/route.ts": {
      "maxDuration": 30
    },
    "src/app/api/frame/image/route.ts": {
      "maxDuration": 30
    }
  }
}
```

### 2. Environment Setup Commands

```bash
# Add environment variables to Vercel
vercel env add NEXT_PUBLIC_COINBASE_PROJECT_ID
vercel env add NEXT_PUBLIC_COINBASE_API_KEY
vercel env add COINBASE_PROJECT_SECRET
vercel env add NEXT_PUBLIC_FARCASTER_FRAME_URL
vercel env add FARCASTER_HUB_API_KEY

# Deploy
vercel --prod
```

### 3. Domain Configuration

After deployment:

1. Set up custom domain in Vercel dashboard
2. Configure SSL certificate
3. Update `NEXT_PUBLIC_FARCASTER_FRAME_URL` to use your domain
4. Test frame URLs are accessible

## Production Best Practices

### 1. Error Handling & Monitoring

Create `src/utils/errorHandler.ts`:

```typescript
// src/utils/errorHandler.ts
import { MINIKIT_CONFIG } from '@/config/minikit';

export class MiniKitError extends Error {
  constructor(
    message: string,
    public code: string,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'MiniKitError';
  }
}

export const errorHandler = {
  log: (error: Error, context?: Record<string, any>) => {
    console.error('MiniKit Error:', {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    });

    // In production, send to your error tracking service
    if (MINIKIT_CONFIG.enableAnalytics && process.env.NODE_ENV === 'production') {
      // Send to Sentry, DataDog, etc.
    }
  },

  handle: async (error: Error, fallback?: () => void) => {
    errorHandler.log(error);
    
    if (fallback) {
      try {
        await fallback();
      } catch (fallbackError) {
        errorHandler.log(fallbackError as Error, { 
          originalError: error.message 
        });
      }
    }
  }
};
```

### 2. Performance Optimization

Create `src/utils/performance.ts`:

```typescript
// src/utils/performance.ts
export const performanceOptimizations = {
  // Preload critical resources
  preloadFrameImages: () => {
    const imageUrls = [
      '/images/uniswap.png',
      '/images/aerodrome.png',
      // ... other images
    ];

    imageUrls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.appendChild(link);
    });
  },

  // Debounce frequent operations
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): ((...args: Parameters<T>) => void) => {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  },

  // Throttle expensive operations
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};
```

### 3. Security Measures

Create `src/utils/security.ts`:

```typescript
// src/utils/security.ts
import { createHash, randomBytes } from 'crypto';

export const security = {
  // Validate frame message signatures
  validateFrameSignature: (message: any, signature: string): boolean => {
    // Implement signature validation logic
    // This is critical for production security
    return true; // Placeholder
  },

  // Rate limiting for API routes
  rateLimiter: new Map<string, { count: number; resetTime: number }>(),

  checkRateLimit: (identifier: string, limit = 10, window = 60000): boolean => {
    const now = Date.now();
    const key = identifier;
    const current = security.rateLimiter.get(key);

    if (!current || now > current.resetTime) {
      security.rateLimiter.set(key, { count: 1, resetTime: now + window });
      return true;
    }

    if (current.count >= limit) {
      return false;
    }

    current.count++;
    return true;
  },

  // Sanitize user inputs
  sanitizeInput: (input: string): string => {
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 280); // Limit length
  },

  // Generate secure tokens
  generateSecureToken: (): string => {
    return randomBytes(32).toString('hex');
  }
};
```

## Monitoring & Analytics

### 1. Analytics Setup

Create `src/utils/analytics.ts`:

```typescript
// src/utils/analytics.ts
import { MINIKIT_CONFIG } from '@/config/minikit';

interface AnalyticsEvent {
  name: string;
  properties: Record<string, any>;
  userId?: string;
  timestamp: Date;
}

class Analytics {
  private events: AnalyticsEvent[] = [];

  track(name: string, properties: Record<string, any> = {}, userId?: string) {
    if (!MINIKIT_CONFIG.enableAnalytics) return;

    const event: AnalyticsEvent = {
      name,
      properties,
      userId,
      timestamp: new Date()
    };

    this.events.push(event);

    // In production, send to your analytics service
    if (process.env.NODE_ENV === 'production') {
      this.sendToService(event);
    } else {
      console.log('📊 Analytics Event:', event);
    }
  }

  private async sendToService(event: AnalyticsEvent) {
    try {
      // Send to your analytics service (Mixpanel, Amplitude, etc.)
      await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.error('Failed to send analytics event:', error);
    }
  }

  // Frame-specific events
  frameEvents = {
    initialized: (userId?: string) => this.track('frame_initialized', {}, userId),
    dappDiscovered: (dappName: string, userId?: string) => 
      this.track('dapp_discovered', { dappName }, userId),
    externalLinkClicked: (url: string, userId?: string) => 
      this.track('external_link_clicked', { url }, userId),
    frameSaved: (userId?: string) => this.track('frame_saved', {}, userId),
    explorationStarted: (userId?: string) => this.track('exploration_started', {}, userId),
    notificationSent: (type: string, userId?: string) => 
      this.track('notification_sent', { type }, userId)
  };
}

export const analytics = new Analytics();
```

### 2. Health Monitoring

Create `src/app/api/health/route.ts`:

```typescript
// src/app/api/health/route.ts
import { NextResponse } from 'next/server';
import { MINIKIT_CONFIG } from '@/config/minikit';

export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV,
    checks: {
      database: true, // Add actual database check
      farcaster: true, // Add Farcaster hub connectivity check
      coinbase: true // Add Coinbase API connectivity check
    }
  };

  // Perform actual health checks
  try {
    // Check Farcaster hub connectivity
    if (MINIKIT_CONFIG.hubUrl) {
      const response = await fetch(`${MINIKIT_CONFIG.hubUrl}/health`, { 
        method: 'GET',
        timeout: 5000 
      });
      health.checks.farcaster = response.ok;
    }

    // Check Coinbase API
    // Add your Coinbase API health check here

  } catch (error) {
    health.status = 'degraded';
    console.error('Health check failed:', error);
  }

  const statusCode = health.status === 'healthy' ? 200 : 503;
  
  return NextResponse.json(health, { status: statusCode });
}
```

This comprehensive guide provides everything needed to implement real Coinbase MiniKit hooks in production, from initial setup to deployment and monitoring.