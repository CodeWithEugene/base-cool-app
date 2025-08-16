# Building Mini Apps with MiniKit: Complete Developer Guide

## Table of Contents

1. [Introduction](#introduction)
2. [What is MiniKit?](#what-is-minikit)
3. [Getting Started](#getting-started)
4. [Development with Mock Hooks](#development-with-mock-hooks)
5. [Production with Real Hooks](#production-with-real-hooks)
6. [Migration Guide](#migration-guide)
7. [Common Issues & Solutions](#common-issues--solutions)
8. [Best Practices](#best-practices)
9. [Resources](#resources)

## Introduction

MiniKit is Coinbase's framework for building mini-applications that run inside Farcaster frames. This comprehensive guide covers everything you need to know about building, testing, and deploying MiniKit applications, from initial development with mock hooks to production deployment with real Coinbase OnchainKit hooks.

## What is MiniKit?

### Overview

MiniKit enables developers to create interactive applications that run inside Farcaster clients like Warpcast. These applications appear as interactive cards in users' social feeds and can:

- Display dynamic UI components
- Respond to user interactions
- Integrate with Web3 functionality
- Send notifications
- Access user context and social data

### How Farcaster Frames Work

Farcaster Frames are interactive posts containing embedded applications. The frame lifecycle:

1. **Frame Load**: Initial HTML/metadata is served
2. **User Interaction**: User clicks buttons or performs actions
3. **Server Response**: Your server processes the action and returns new frame data
4. **Frame Update**: The frame updates with new content

### Key Benefits

- **Native Integration**: Seamless experience within Farcaster clients
- **Web3 Ready**: Built-in wallet and blockchain integration
- **Social Context**: Access to user's social graph and activity
- **Cross-Platform**: Works across all Farcaster clients

## Getting Started

### Prerequisites

- Node.js 18+
- TypeScript support
- Next.js 14+ (recommended)
- Basic understanding of React and Web3

### Project Setup

```bash
# Create new Next.js project
npx create-next-app@latest my-minikit-app --typescript --tailwind --eslint

# Navigate to project
cd my-minikit-app

# Install core dependencies
npm install @coinbase/onchainkit viem wagmi @tanstack/react-query

# Install Lucide icons for UI
npm install lucide-react
```

### Project Structure

```
my-minikit-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── frame/
│   │   │       ├── route.ts
│   │   │       ├── image/
│   │   │       │   └── route.ts
│   │   │       └── save/
│   │   │           └── route.ts
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── BaseEcosystemExplorer.tsx
│   │   └── ErrorBoundary.tsx
│   ├── hooks/
│   │   ├── index.ts
│   │   ├── mockMiniKit.ts
│   │   └── realMiniKit.ts
│   ├── providers/
│   │   └── OnchainKitProvider.tsx
│   ├── config/
│   │   └── minikit.ts
│   ├── utils/
│   │   ├── mockData.ts
│   │   └── analytics.ts
│   └── types/
│       └── minikit.ts
├── docs/
└── package.json
```

## Development with Mock Hooks

### Why Use Mock Hooks?

During development, mock hooks provide:
- **Fast Development**: No external dependencies
- **Offline Development**: Work without internet connection
- **Easy Testing**: Predictable behavior
- **Cost-Effective**: No API calls during development

### Setting Up Mock Hooks

#### 1. Create Type Definitions

```typescript
// src/types/minikit.ts
export interface MiniKitUser {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl?: string;
  followerCount?: number;
  followingCount?: number;
  bio?: string;
}

export interface MiniKitClient {
  added: boolean;
  clientType: 'warpcast' | 'supercast' | 'other';
  version: string;
  permissions: {
    notifications: boolean;
    camera: boolean;
    location: boolean;
  };
}

export interface MiniKitFrame {
  frameId: string;
  parentFrameId?: string;
  url: string;
  title?: string;
  description?: string;
}

export interface MiniKitContext {
  user: MiniKitUser;
  client: MiniKitClient;
  frame: MiniKitFrame;
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  actions?: Array<{
    title: string;
    url: string;
  }>;
}

export interface PrimaryButtonConfig {
  text: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}
```

#### 2. Create Mock Data Generator

```typescript
// src/utils/mockData.ts
import { MiniKitUser, MiniKitClient, MiniKitFrame, MiniKitContext } from '../types/minikit';

const MOCK_USERS: MiniKitUser[] = [
  {
    fid: 12345,
    username: 'alice_dev',
    displayName: 'Alice Developer',
    pfpUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    followerCount: 1250,
    followingCount: 800,
    bio: 'Building cool stuff on Base 🔵'
  },
  {
    fid: 67890,
    username: 'bob_builder',
    displayName: 'Bob Builder',
    pfpUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    followerCount: 500,
    followingCount: 300,
    bio: 'Web3 enthusiast and DeFi explorer'
  }
];

export const generateMockUser = (index = 0): MiniKitUser => {
  return MOCK_USERS[index % MOCK_USERS.length];
};

export const generateMockClient = (): MiniKitClient => ({
  added: Math.random() > 0.5,
  clientType: ['warpcast', 'supercast', 'other'][Math.floor(Math.random() * 3)] as any,
  version: '1.0.0',
  permissions: {
    notifications: true,
    camera: Math.random() > 0.3,
    location: Math.random() > 0.7
  }
});

export const generateMockFrame = (): MiniKitFrame => ({
  frameId: `frame_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  parentFrameId: Math.random() > 0.5 ? `parent_${Date.now()}` : undefined,
  url: 'https://localhost:3000/api/frame',
  title: 'Base Ecosystem Explorer',
  description: 'Discover amazing dApps built on Base'
});

export const generateMockContext = (): MiniKitContext => ({
  user: generateMockUser(),
  client: generateMockClient(),
  frame: generateMockFrame()
});
```

#### 3. Implement Mock Hooks

```typescript
// src/hooks/mockMiniKit.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  MiniKitContext, 
  NotificationPayload, 
  PrimaryButtonConfig 
} from '../types/minikit';
import { generateMockContext } from '../utils/mockData';

// Global state for mock persistence
let globalMockContext: MiniKitContext | null = null;
let globalFrameReady = false;

export const useMiniKit = () => {
  const [isFrameReady, setIsFrameReady] = useState(globalFrameReady);
  const [context, setContext] = useState<MiniKitContext | null>(globalMockContext);

  const setFrameReady = useCallback(() => {
    console.log('🔧 Mock: Setting frame ready');
    globalFrameReady = true;
    setIsFrameReady(true);
    
    // Simulate context loading delay
    setTimeout(() => {
      if (!globalMockContext) {
        globalMockContext = generateMockContext();
      }
      setContext(globalMockContext);
      console.log('🔧 Mock: Context loaded', globalMockContext);
    }, 100);
  }, []);

  return {
    setFrameReady,
    isFrameReady,
    context
  };
};

export const useAddFrame = () => {
  return useCallback(async () => {
    console.log('🔧 Mock: Adding frame to user collection');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const result = {
      url: `https://localhost:3000/frame/${Date.now()}`,
      token: `mock_token_${Math.random().toString(36).substr(2, 16)}`,
      frameId: `frame_${Date.now()}`
    };
    
    // Update global context to mark frame as added
    if (globalMockContext) {
      globalMockContext.client.added = true;
    }
    
    console.log('🔧 Mock: Frame added successfully', result);
    return result;
  }, []);
};

export const useOpenUrl = () => {
  return useCallback((url: string, options?: { newTab?: boolean }) => {
    console.log(`🔧 Mock: Opening URL - ${url}`, options);
    window.open(url, '_blank');
  }, []);
};

export const useClose = () => {
  return useCallback(() => {
    console.log('🔧 Mock: Closing frame');
    const shouldSimulateClose = confirm('Mock: Frame would close. Simulate this action?');
    if (shouldSimulateClose) {
      globalFrameReady = false;
      globalMockContext = null;
      window.location.reload();
    }
  }, []);
};

export const useViewProfile = () => {
  return useCallback(() => {
    console.log('🔧 Mock: Viewing user profile');
    
    if (globalMockContext?.user) {
      const profileData = {
        ...globalMockContext.user,
        isFollowing: Math.random() > 0.5,
        mutualFollowers: Math.floor(Math.random() * 50)
      };
      
      console.log('🔧 Mock: Profile data', profileData);
      alert(`Profile: ${profileData.displayName} (@${profileData.username})\nFollowers: ${profileData.followerCount}`);
    }
  }, []);
};

export const useNotification = () => {
  return useCallback(async (notification: NotificationPayload) => {
    console.log('🔧 Mock: Sending notification', notification);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = {
      success: Math.random() > 0.1, // 90% success rate
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
      deliveredAt: new Date()
    };
    
    if (result.success) {
      console.log('🔧 Mock: Notification sent successfully', result);
      
      // Show browser notification for visual feedback
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.body,
          icon: notification.icon || '/favicon.ico'
        });
      }
    } else {
      console.error('🔧 Mock: Notification failed to send');
      throw new Error('Mock notification delivery failed');
    }
    
    return result;
  }, []);
};

export const usePrimaryButton = (config: PrimaryButtonConfig, callback: () => void) => {
  const callbackRef = useRef(callback);
  const configRef = useRef(config);
  
  useEffect(() => {
    callbackRef.current = callback;
    configRef.current = config;
  }, [callback, config]);
  
  useEffect(() => {
    console.log('🔧 Mock: Primary button configured', config);
    
    // Create visual indicator for development
    const createMockButton = () => {
      const existing = document.getElementById('mock-primary-button');
      if (existing) existing.remove();
      
      const button = document.createElement('button');
      button.id = 'mock-primary-button';
      button.textContent = config.text;
      button.disabled = config.disabled || false;
      
      Object.assign(button.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        padding: '12px 24px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: config.variant === 'secondary' ? '#6b7280' : '#3b82f6',
        color: 'white',
        fontWeight: 'bold',
        fontSize: '14px',
        cursor: config.disabled ? 'not-allowed' : 'pointer',
        opacity: config.disabled ? '0.5' : '1',
        zIndex: '9999',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      });
      
      button.onclick = () => {
        if (!config.disabled) {
          console.log('🔧 Mock: Primary button clicked');
          callbackRef.current();
        }
      };
      
      document.body.appendChild(button);
    };
    
    createMockButton();
    
    // Keyboard shortcut for testing
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && event.ctrlKey && !config.disabled) {
        console.log('🔧 Mock: Primary button triggered via Ctrl+Enter');
        callbackRef.current();
      }
    };
    
    window.addEventListener('keydown', handleKeyboard);
    
    return () => {
      window.removeEventListener('keydown', handleKeyboard);
      const button = document.getElementById('mock-primary-button');
      if (button) button.remove();
    };
  }, [config.text, config.disabled, config.variant]);
};
```

#### 4. Create Your MiniKit App Component

```typescript
// src/components/BaseEcosystemExplorer.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, Plus, X, Bell, User } from 'lucide-react';

// Import from mock hooks during development
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} from '../hooks/mockMiniKit';

const BASE_DAPPS = [
  {
    id: 1,
    name: "Uniswap V3",
    category: "DeFi",
    icon: "💱",
    tvl: "$2.1B",
    description: "Leading decentralized exchange with concentrated liquidity",
    website: "https://app.uniswap.org",
    color: "from-pink-500 to-purple-600"
  },
  {
    id: 2,
    name: "Aerodrome",
    category: "DeFi", 
    icon: "✈️",
    tvl: "$890M",
    description: "Next-generation AMM designed for Base ecosystem",
    website: "https://aerodrome.finance",
    color: "from-blue-500 to-cyan-600"
  },
  // Add more dApps...
];

export default function BaseEcosystemExplorer() {
  const [currentDapp, setCurrentDapp] = useState(BASE_DAPPS[0]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [explorationInterval, setExplorationInterval] = useState<NodeJS.Timeout | null>(null);

  // MiniKit hooks
  const { setFrameReady, isFrameReady, context } = useMiniKit();
  const addFrame = useAddFrame();
  const openUrl = useOpenUrl();
  const close = useClose();
  const viewProfile = useViewProfile();
  const sendNotification = useNotification();

  // Configure primary button
  usePrimaryButton(
    { text: exploring ? 'STOP EXPLORING' : 'START EXPLORING' },
    async () => {
      if (exploring) {
        if (explorationInterval) {
          clearInterval(explorationInterval);
          setExplorationInterval(null);
        }
        setExploring(false);
      } else {
        const interval = setInterval(() => {
          setCurrentDapp(getRandomDapp());
        }, 3000);
        setExplorationInterval(interval);
        setExploring(true);
        
        await sendNotification({
          title: 'Exploration Started! 🚀',
          body: 'Auto-discovering amazing Base dApps'
        });
      }
    }
  );

  // Initialize frame
  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  const getRandomDapp = () => {
    let newDapp;
    do {
      const randomIndex = Math.floor(Math.random() * BASE_DAPPS.length);
      newDapp = BASE_DAPPS[randomIndex];
    } while (newDapp.id === currentDapp.id && BASE_DAPPS.length > 1);
    return newDapp;
  };

  const discoverAnother = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentDapp(getRandomDapp());
      setIsAnimating(false);
    }, 300);
  };

  const visitDapp = () => {
    openUrl(currentDapp.website);
  };

  const handleAddFrame = async () => {
    const result = await addFrame();
    console.log('Frame added:', result);
    await sendNotification({
      title: 'Welcome to Base Explorer! 🔵',
      body: `Start discovering amazing dApps like ${currentDapp.name}!`
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 p-4">
      <div className="max-w-md mx-auto">
        {/* Header with MiniKit controls */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={handleAddFrame}
            className="bg-white/10 text-white px-3 py-1 rounded-lg font-semibold text-sm flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>SAVE</span>
          </button>
          
          <div className="flex items-center space-x-2">
            {context?.client.added && (
              <button
                onClick={() => sendNotification({
                  title: `Trending on Base! 🚀`,
                  body: `${currentDapp.name} is gaining traction!`
                })}
                className="bg-white/10 text-white px-2 py-1 rounded-lg"
              >
                <Bell className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={viewProfile}
              className="bg-white/10 text-white px-2 py-1 rounded-lg"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              onClick={close}
              className="bg-white/10 text-white px-2 py-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* App Title */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            Base Ecosystem Explorer 🔵
          </h1>
          <p className="text-blue-200 text-sm">
            Discover amazing dApps built on Base
          </p>
          {exploring && (
            <div className="mt-2 text-yellow-300 text-xs flex items-center justify-center space-x-1">
              <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse"></div>
              <span>Auto-exploring mode active</span>
            </div>
          )}
        </div>

        {/* Main Card */}
        <div className={`bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 transform ${
          isAnimating ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
        }`}>
          {/* Card Header */}
          <div className={`bg-gradient-to-r ${currentDapp.color} p-6 text-white`}>
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-4xl">{currentDapp.icon}</span>
              <div>
                <h2 className="text-2xl font-bold">{currentDapp.name}</h2>
                <span className="text-sm opacity-90">{currentDapp.category}</span>
              </div>
            </div>
            
            {currentDapp.tvl !== "N/A" && (
              <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
                <div className="text-sm opacity-90">Total Value Locked</div>
                <div className="text-xl font-bold">{currentDapp.tvl}</div>
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="p-6">
            <p className="text-gray-700 text-lg leading-relaxed mb-6">
              {currentDapp.description}
            </p>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={visitDapp}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-blue-700 hover:to-purple-700 transition-all"
              >
                <ExternalLink className="w-5 h-5" />
                <span>Visit dApp</span>
              </button>
              
              <button
                onClick={discoverAnother}
                disabled={isAnimating || exploring}
                className="w-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 py-4 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-gray-200 hover:to-gray-300 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${isAnimating ? 'animate-spin' : ''}`} />
                <span>Discover Another</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Stats */}
        <div className="mt-6 text-center">
          <p className="text-blue-200 text-sm">
            Exploring {BASE_DAPPS.length} dApps in the Base ecosystem
          </p>
          <div className="flex justify-center space-x-4 mt-2 text-xs text-blue-300">
            <span>🔷 Built on Base</span>
            <span>⚡ Lightning Fast</span>
            <span>💰 Low Fees</span>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## Production with Real Hooks

### Installation & Setup

```bash
# Install OnchainKit and dependencies
npm install @coinbase/onchainkit @farcaster/auth-kit viem wagmi @tanstack/react-query
```

### Environment Configuration

Create `.env.local`:

```env
# Coinbase Configuration
NEXT_PUBLIC_COINBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_COINBASE_API_KEY=your_api_key
COINBASE_PROJECT_SECRET=your_project_secret

# Farcaster Configuration
NEXT_PUBLIC_FARCASTER_FRAME_URL=https://yourdomain.com/api/frame
FARCASTER_HUB_URL=https://nemes.farcaster.xyz:2281
FARCASTER_HUB_API_KEY=your_hub_api_key

# Base Network
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
NEXT_PUBLIC_BASE_CHAIN_ID=8453

# Feature Flags
FORCE_REAL_HOOKS=true
```

### Configuration File

```typescript
// src/config/minikit.ts
export const MINIKIT_CONFIG = {
  // Environment detection
  useMockHooks: process.env.NODE_ENV === 'development' && process.env.FORCE_REAL_HOOKS !== 'true',
  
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
  baseChainId: parseInt(process.env.NEXT_PUBLIC_BASE_CHAIN_ID!) as 8453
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

### OnchainKit Provider Setup

```typescript
// src/providers/OnchainKitProvider.tsx
'use client';

import { OnchainKitProvider } from '@coinbase/onchainkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { base } from 'viem/chains';
import { WagmiProvider, createConfig, http } from 'wagmi';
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
        >
          {children}
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

### Real Hook Implementation

```typescript
// src/hooks/realMiniKit.ts
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} from '@coinbase/onchainkit/minikit';

// Re-export real hooks
export {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
};
```

### Hook Selector

```typescript
// src/hooks/index.ts
import { MINIKIT_CONFIG } from '../config/minikit';

let hooks;

if (MINIKIT_CONFIG.useMockHooks) {
  console.log('🔧 Loading MOCK MiniKit hooks for development');
  hooks = require('./mockMiniKit');
} else {
  console.log('🚀 Loading REAL MiniKit hooks for production');
  hooks = require('./realMiniKit');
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

export const migrationUtils = {
  getCurrentHookType: () => MINIKIT_CONFIG.useMockHooks ? 'mock' : 'real',
  isUsingMockHooks: () => MINIKIT_CONFIG.useMockHooks,
  isUsingRealHooks: () => !MINIKIT_CONFIG.useMockHooks
};
```

### API Routes for Production

#### Frame Handler

```typescript
// src/app/api/frame/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getFrameMessage, getFrameHtmlResponse } from '@coinbase/onchainkit/frame';
import { MINIKIT_CONFIG } from '@/config/minikit';

const BASE_DAPPS = [
  // Your dApps array
];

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
    const buttonIndex = message.button;

    // Handle button interactions
    let currentDappIndex = 0;
    switch (buttonIndex) {
      case 1: // Discover Another
        currentDappIndex = Math.floor(Math.random() * BASE_DAPPS.length);
        break;
      // Handle other buttons...
    }

    const currentDapp = BASE_DAPPS[currentDappIndex];

    const frameHtml = getFrameHtmlResponse({
      buttons: [
        { label: 'Discover Another', action: 'post' },
        { label: 'Visit dApp', action: 'link', target: currentDapp.website },
        { label: 'Start Exploring', action: 'post' },
        { label: '💾 Save', action: 'post' }
      ],
      image: {
        src: `${MINIKIT_CONFIG.frameUrl}/image?dapp=${currentDappIndex}`,
        aspectRatio: '1.91:1'
      },
      post_url: MINIKIT_CONFIG.frameUrl
    });

    return new NextResponse(frameHtml, {
      headers: { 'Content-Type': 'text/html' }
    });

  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  const initialFrameHtml = getFrameHtmlResponse({
    buttons: [{ label: 'Start Exploring', action: 'post' }],
    image: { src: `${MINIKIT_CONFIG.frameUrl}/image`, aspectRatio: '1.91:1' },
    post_url: MINIKIT_CONFIG.frameUrl
  });

  return new NextResponse(initialFrameHtml, {
    headers: { 'Content-Type': 'text/html' }
  });
}
```

#### Dynamic Image Generation

```typescript
// src/app/api/frame/image/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ImageResponse } from 'next/og';

const BASE_DAPPS = [
  // Your dApps array
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dappIndex = parseInt(searchParams.get('dapp') || '0');
    const currentDapp = BASE_DAPPS[dappIndex] || BASE_DAPPS[0];

    return new ImageResponse(
      (
        <div style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#1e40af',
          backgroundImage: 'linear-gradient(45deg, #1e40af 0%, #7c3aed 100%)',
          color: 'white'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 30 }}>
            <span style={{ fontSize: 48, marginRight: 15 }}>🔵</span>
            <span style={{ fontSize: 32, fontWeight: 600 }}>Base Ecosystem Explorer</span>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: 20,
            padding: 40,
            color: '#1f2937',
            textAlign: 'center',
            maxWidth: 600
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 64, marginRight: 20 }}>{currentDapp.icon}</span>
              <div>
                <div style={{ fontSize: 36, fontWeight: 'bold' }}>{currentDapp.name}</div>
                <div style={{ fontSize: 18, color: '#6b7280' }}>{currentDapp.category}</div>
              </div>
            </div>

            {currentDapp.tvl !== "N/A" && (
              <div style={{ backgroundColor: '#dbeafe', padding: 15, borderRadius: 10, marginBottom: 20 }}>
                <div style={{ fontSize: 16, color: '#6b7280' }}>Total Value Locked</div>
                <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1e40af' }}>{currentDapp.tvl}</div>
              </div>
            )}

            <div style={{ fontSize: 20, color: '#4b5563' }}>
              {currentDapp.description}
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  } catch (error) {
    return new NextResponse('Error generating image', { status: 500 });
  }
}
```

## Migration Guide

### Step 1: Install Production Dependencies

```bash
npm install @coinbase/onchainkit @farcaster/auth-kit viem wagmi @tanstack/react-query
```

### Step 2: Environment Configuration

Create production environment variables and update your configuration to detect environment.

### Step 3: Update Component Imports

Change your component to use the hook selector:

```typescript
// Change from direct import
import { useMiniKit } from '../hooks/mockMiniKit';

// To hook selector import
import { useMiniKit, migrationUtils } from '../hooks';
```

### Step 4: Add Provider Wrapper

Update your `layout.tsx`:

```typescript
// src/app/layout.tsx
import { OnchainProviders } from '../providers/OnchainKitProvider';
import { migrationUtils } from '../hooks';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isUsingRealHooks = migrationUtils.isUsingRealHooks();

  return (
    <html lang="en">
      <body>
        {isUsingRealHooks ? (
          <OnchainProviders>{children}</OnchainProviders>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
```

### Step 5: Test Migration

```bash
# Test with mock hooks (development)
npm run dev

# Test with real hooks (development)
FORCE_REAL_HOOKS=true npm run dev

# Production build
npm run build && npm start
```

### Step 6: Deploy

```bash
# Deploy to Vercel
vercel --prod

# Set environment variables
vercel env add NODE_ENV production
vercel env add FORCE_REAL_HOOKS true
```

## Common Issues & Solutions

### Frame Loading Issues

**Problem**: Frame doesn't load or shows error
**Solutions**:
- Ensure HTTPS URLs for all frame endpoints
- Add required meta tags: `fc:frame`, `fc:frame:image`, `fc:frame:button:1`
- Check CORS headers in API responses
- Validate frame message format

### Hook Issues

**Problem**: MiniKit hooks not working
**Solutions**:
- Wrap app with OnchainProviders for real hooks
- Verify environment variables are set
- Call `setFrameReady()` in useEffect, not immediately
- Check user permissions for notifications

### API Errors

**Problem**: 500 errors from frame API
**Solutions**:
- Add comprehensive error handling
- Validate request body structure
- Return 200 with error frame instead of 500
- Use proper frame message validation

### Image Generation Failures

**Problem**: Broken images in frames
**Solutions**:
- Add timeout for image generation
- Use absolute URLs for all resources
- Add caching headers
- Provide fallback images

## Best Practices

### Development

1. **Use Mock Hooks**: Start with mock hooks for rapid development
2. **Environment Detection**: Use configuration to switch between mock/real hooks
3. **Error Boundaries**: Wrap components in error boundaries
4. **Debug Mode**: Add debug logging and visual indicators

### Production

1. **Input Validation**: Sanitize all user inputs
2. **Rate Limiting**: Implement rate limiting on API routes
3. **Error Handling**: Comprehensive error handling with fallbacks
4. **Monitoring**: Set up health checks and error tracking
5. **Caching**: Cache generated images and API responses

### Security

1. **HTTPS Only**: All URLs must use HTTPS in production
2. **Validate Messages**: Verify frame message signatures
3. **Sanitize Input**: Clean user input to prevent XSS
4. **Environment Secrets**: Keep API keys secure

### Performance

1. **Image Optimization**: Optimize frame images for fast loading
2. **Bundle Size**: Use tree shaking and code splitting
3. **Caching**: Implement response caching
4. **Preloading**: Preload critical resources

## Resources

- [Coinbase OnchainKit Documentation](https://onchainkit.xyz/)
- [Farcaster Frames Specification](https://docs.farcaster.xyz/learn/what-is-farcaster/frames)
- [Base Network Documentation](https://docs.base.org/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)

## Example Project Structure

```
my-minikit-app/
├── src/
│   ├── app/
│   │   ├── api/frame/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── hooks/
│   ├── providers/
│   ├── config/
│   ├── utils/
│   └── types/
├── docs/
├── .env.local
├── .env.example
├── package.json
├── next.config.js
└── vercel.json
```

This comprehensive guide provides everything you need to build, test, and deploy MiniKit applications successfully, from initial development with mock hooks to production deployment with real Coinbase OnchainKit integration.