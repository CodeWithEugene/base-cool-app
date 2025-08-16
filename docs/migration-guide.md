# Migration Guide: Mock to Real MiniKit Hooks

## Overview

This guide provides step-by-step instructions for migrating from mock MiniKit hooks to real Coinbase OnchainKit hooks for production deployment. Follow this guide to ensure a smooth transition from development to production.

## Table of Contents

1. [Pre-Migration Checklist](#pre-migration-checklist)
2. [Step-by-Step Migration](#step-by-step-migration)
3. [Code Changes Required](#code-changes-required)
4. [Testing Migration](#testing-migration)
5. [Deployment Strategy](#deployment-strategy)
6. [Rollback Plan](#rollback-plan)
7. [Post-Migration Validation](#post-migration-validation)

## Pre-Migration Checklist

### Prerequisites

Before starting the migration, ensure you have:

- [ ] **Coinbase Developer Account** with project created
- [ ] **API Keys** obtained from Coinbase Developer Dashboard
- [ ] **Farcaster Account** verified and ready
- [ ] **Production Domain** configured with HTTPS
- [ ] **Environment Variables** prepared for production
- [ ] **Database** setup (if using persistent storage)
- [ ] **Testing Plan** prepared
- [ ] **Rollback Strategy** documented

### Development Environment Validation

Verify your current setup:

```bash
# Check current dependencies
npm list @coinbase/onchainkit
npm list @farcaster/auth-kit

# Verify environment configuration
node -e "console.log('NODE_ENV:', process.env.NODE_ENV)"

# Test current mock implementation
npm run test
npm run build
```

## Step-by-Step Migration

### Step 1: Install Production Dependencies

```bash
# Install OnchainKit and related packages
npm install @coinbase/onchainkit@latest
npm install @farcaster/auth-kit @farcaster/core
npm install viem wagmi @tanstack/react-query

# Install additional production dependencies
npm install @next/bundle-analyzer
npm install @vercel/analytics
```

### Step 2: Configure Environment Variables

Create production environment configuration:

```bash
# .env.production
NODE_ENV=production

# Coinbase Configuration
NEXT_PUBLIC_COINBASE_PROJECT_ID=your_production_project_id
NEXT_PUBLIC_COINBASE_API_KEY=your_production_api_key
COINBASE_PROJECT_SECRET=your_production_secret

# Farcaster Configuration
NEXT_PUBLIC_FARCASTER_FRAME_URL=https://yourdomain.com/api/frame
FARCASTER_HUB_URL=https://nemes.farcaster.xyz:2281
FARCASTER_HUB_API_KEY=your_production_hub_key

# Base Network
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
NEXT_PUBLIC_BASE_CHAIN_ID=8453

# Security
NEXTAUTH_SECRET=your_secure_secret_here
NEXTAUTH_URL=https://yourdomain.com

# Feature Flags
FORCE_REAL_HOOKS=true
ENABLE_ANALYTICS=true
ENABLE_DEBUG_MODE=false
```

### Step 3: Update Configuration Files

Modify `src/config/minikit.ts`:

```typescript
// src/config/minikit.ts
const isDevelopment = process.env.NODE_ENV === 'development';
const forceRealHooks = process.env.FORCE_REAL_HOOKS === 'true';

export const MINIKIT_CONFIG = {
  // Environment detection
  useMockHooks: isDevelopment && !forceRealHooks,
  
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
  enableNotifications: process.env.ENABLE_NOTIFICATIONS !== 'false',
  enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',
  enableDebugMode: process.env.ENABLE_DEBUG_MODE === 'true'
};

// Validation with helpful error messages
const validateConfig = () => {
  const requiredVars = [
    { key: 'NEXT_PUBLIC_COINBASE_PROJECT_ID', value: MINIKIT_CONFIG.projectId },
    { key: 'NEXT_PUBLIC_COINBASE_API_KEY', value: MINIKIT_CONFIG.apiKey },
    { key: 'NEXT_PUBLIC_FARCASTER_FRAME_URL', value: MINIKIT_CONFIG.frameUrl }
  ];

  const missing = requiredVars.filter(({ value }) => !value);
  
  if (missing.length > 0) {
    const missingKeys = missing.map(({ key }) => key).join(', ');
    throw new Error(
      `Missing required environment variables: ${missingKeys}\n` +
      `Please check your .env.production file and ensure all variables are set.`
    );
  }

  // Validate URLs
  if (!MINIKIT_CONFIG.frameUrl.startsWith('https://')) {
    throw new Error('NEXT_PUBLIC_FARCASTER_FRAME_URL must use HTTPS in production');
  }
};

if (!MINIKIT_CONFIG.useMockHooks) {
  validateConfig();
}

console.log(`🔧 MiniKit Config: Using ${MINIKIT_CONFIG.useMockHooks ? 'MOCK' : 'REAL'} hooks`);
```

### Step 4: Create Hook Selector

Update `src/hooks/index.ts`:

```typescript
// src/hooks/index.ts
import { MINIKIT_CONFIG } from '../config/minikit';

// Type-safe hook exports
export interface MiniKitHooks {
  useMiniKit: () => any;
  useAddFrame: () => any;
  useOpenUrl: () => any;
  useClose: () => any;
  useViewProfile: () => any;
  useNotification: () => any;
  usePrimaryButton: (config: any, callback: any) => void;
}

let hooks: MiniKitHooks;

if (MINIKIT_CONFIG.useMockHooks) {
  console.log('🔧 Loading MOCK MiniKit hooks for development');
  hooks = require('./mockMiniKit');
} else {
  console.log('🚀 Loading REAL MiniKit hooks for production');
  hooks = require('./realMiniKit');
}

// Export all hooks
export const {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} = hooks;

// Export enhanced versions for production features
export * from './realMiniKit';

// Export migration utilities
export const migrationUtils = {
  getCurrentHookType: () => MINIKIT_CONFIG.useMockHooks ? 'mock' : 'real',
  isUsingMockHooks: () => MINIKIT_CONFIG.useMockHooks,
  isUsingRealHooks: () => !MINIKIT_CONFIG.useMockHooks
};
```

### Step 5: Add Provider Wrapper

Create `src/app/layout.tsx` or update existing:

```typescript
// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { OnchainProviders } from '../providers/OnchainKitProvider';
import { migrationUtils } from '../hooks';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Base Ecosystem Explorer',
  description: 'Discover amazing dApps built on Base blockchain',
  openGraph: {
    title: 'Base Ecosystem Explorer',
    description: 'Discover amazing dApps built on Base blockchain',
    images: ['/og-image.png'],
  },
  other: {
    'fc:frame': 'vNext',
    'fc:frame:image': 'https://yourdomain.com/api/frame/image',
    'fc:frame:button:1': 'Start Exploring',
    'fc:frame:post_url': 'https://yourdomain.com/api/frame',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isUsingRealHooks = migrationUtils.isUsingRealHooks();

  return (
    <html lang="en">
      <body className={inter.className}>
        {isUsingRealHooks ? (
          <OnchainProviders>
            {children}
          </OnchainProviders>
        ) : (
          children
        )}
        
        {/* Migration indicator for development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-2 left-2 bg-gray-800 text-white px-2 py-1 rounded text-xs">
            Hooks: {migrationUtils.getCurrentHookType().toUpperCase()}
          </div>
        )}
      </body>
    </html>
  );
}
```

### Step 6: Update Component Implementation

Modify your main component to handle both hook types:

```typescript
// src/components/BaseEcosystemExplorer.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, Zap, Coins, Users, Palette, Settings, Plus, X, Bell, User } from 'lucide-react';

// Import from our hook selector
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton,
  migrationUtils
} from '../hooks';

export default function BaseEcosystemExplorer() {
  const [currentDapp, setCurrentDapp] = useState(BASE_DAPPS[0]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [explorationInterval, setExplorationInterval] = useState<NodeJS.Timeout | null>(null);
  const [error, setError] = useState<string | null>(null);

  // MiniKit hooks with error handling
  const { setFrameReady, isFrameReady, context } = useMiniKit();
  const addFrame = useAddFrame();
  const openUrl = useOpenUrl();
  const close = useClose();
  const viewProfile = useViewProfile();
  const sendNotification = useNotification();

  // Enhanced primary button with error handling
  usePrimaryButton(
    { text: exploring ? 'STOP EXPLORING' : 'START EXPLORING' },
    async () => {
      try {
        if (exploring) {
          if (explorationInterval) {
            clearInterval(explorationInterval);
            setExplorationInterval(null);
          }
          setExploring(false);
          
          // Send notification for real hooks
          if (migrationUtils.isUsingRealHooks()) {
            await sendNotification({
              title: 'Exploration Stopped',
              body: 'Auto-discovery mode deactivated'
            });
          }
        } else {
          const interval = setInterval(() => {
            setCurrentDapp(getRandomDapp());
          }, 3000);
          setExplorationInterval(interval);
          setExploring(true);
          
          // Send notification for real hooks
          if (migrationUtils.isUsingRealHooks()) {
            await sendNotification({
              title: 'Exploration Started! 🚀',
              body: 'Auto-discovering amazing Base dApps'
            });
          }
        }
      } catch (error) {
        console.error('Primary button action failed:', error);
        setError('Failed to toggle exploration mode');
      }
    }
  );

  // Enhanced frame initialization with error handling
  useEffect(() => {
    const initializeFrame = async () => {
      try {
        if (!isFrameReady) {
          setFrameReady();
          console.log(`🚀 Frame initialized with ${migrationUtils.getCurrentHookType()} hooks`);
        }
      } catch (error) {
        console.error('Frame initialization failed:', error);
        setError('Failed to initialize frame');
      }
    };

    initializeFrame();
  }, [setFrameReady, isFrameReady]);

  // Enhanced add frame handler
  const handleAddFrame = async () => {
    try {
      const result = await addFrame();
      
      if (migrationUtils.isUsingRealHooks()) {
        console.log('Frame added successfully:', result.url, result.token);
        await sendNotification({
          title: 'Welcome to Base Explorer! 🔵',
          body: `Start discovering amazing dApps like ${currentDapp.name}!`
        });
      } else {
        console.log('Mock: Frame would be added');
      }
    } catch (error) {
      console.error('Failed to add frame:', error);
      setError('Failed to save frame');
    }
  };

  // Enhanced notification handler
  const handleSendNotification = async () => {
    try {
      await sendNotification({
        title: `Trending on Base! 🚀`,
        body: `${currentDapp.name} is gaining traction with ${currentDapp.tvl} TVL!`
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
      setError('Failed to send notification');
    }
  };

  // Error display component
  const ErrorDisplay = () => {
    if (!error) return null;
    
    return (
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg z-50">
        {error}
        <button 
          onClick={() => setError(null)}
          className="ml-2 text-white/80 hover:text-white"
        >
          ×
        </button>
      </div>
    );
  };

  // Rest of your component implementation...
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 p-4">
      <ErrorDisplay />
      
      {/* Development indicator */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-lg text-sm">
          {migrationUtils.getCurrentHookType().toUpperCase()} MODE
        </div>
      )}

      {/* Rest of your UI... */}
      <div className="max-w-md mx-auto">
        {/* Your existing component JSX */}
      </div>
    </div>
  );
}
```

## Code Changes Required

### Component-Level Changes

1. **Import Updates**: Change from direct mock imports to hook selector
2. **Error Handling**: Add try-catch blocks around all hook operations
3. **Conditional Features**: Use `migrationUtils` to enable/disable features
4. **Provider Wrapping**: Wrap app with OnchainProviders for real hooks

### API Route Changes

Create production-ready API routes:

```typescript
// src/app/api/frame/route.ts - Production version
import { NextRequest, NextResponse } from 'next/server';
import { getFrameMessage, getFrameHtmlResponse } from '@coinbase/onchainkit/frame';
import { MINIKIT_CONFIG } from '@/config/minikit';
import { errorHandler } from '@/utils/errorHandler';
import { security } from '@/utils/security';
import { analytics } from '@/utils/analytics';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const clientIP = req.ip || 'unknown';
    if (!security.checkRateLimit(clientIP, 30, 60000)) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await req.json();
    
    // Validate frame message with real verification
    const { isValid, message } = await getFrameMessage(body, {
      neynarApiKey: MINIKIT_CONFIG.hubApiKey
    });

    if (!isValid) {
      analytics.track('frame_message_invalid', { ip: clientIP });
      return NextResponse.json({ error: 'Invalid frame message' }, { status: 400 });
    }

    // Extract and validate user data
    const userFid = message.interactor.fid;
    const buttonIndex = message.button;
    
    // Track analytics
    analytics.frameEvents.dappDiscovered(
      BASE_DAPPS[currentDappIndex]?.name || 'unknown',
      userFid.toString()
    );

    // Your frame logic here...
    
    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff'
      }
    });

  } catch (error) {
    await errorHandler.handle(error as Error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Testing Migration

### Local Testing

Test the migration in your development environment:

```bash
# Test with mock hooks (default development)
npm run dev

# Test with real hooks in development
FORCE_REAL_HOOKS=true npm run dev

# Test production build locally
npm run build
npm start
```

### Testing Checklist

- [ ] **Frame Initialization**: Verify frame loads correctly
- [ ] **Button Interactions**: Test all button clicks work
- [ ] **External Links**: Confirm URLs open properly
- [ ] **Notifications**: Verify notifications send (real hooks only)
- [ ] **Error Handling**: Test error scenarios
- [ ] **Performance**: Check for performance regressions
- [ ] **Analytics**: Verify tracking works (real hooks only)

### Automated Testing

Update your test configuration:

```typescript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx,ts,tsx}'
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/hooks/mockMiniKit.ts', // Exclude mock hooks from coverage
  ],
};
```

```typescript
// src/setupTests.ts
import '@testing-library/jest-dom';

// Mock environment for tests
process.env.NODE_ENV = 'test';
process.env.FORCE_REAL_HOOKS = 'false'; // Use mocks in tests
```

## Deployment Strategy

### Blue-Green Deployment

1. **Green Environment**: Deploy new version with real hooks
2. **Smoke Tests**: Run basic functionality tests
3. **Traffic Split**: Route 10% traffic to green environment
4. **Monitor**: Watch for errors and performance issues
5. **Full Cutover**: Route 100% traffic if successful
6. **Blue Cleanup**: Remove old environment after verification

### Deployment Commands

```bash
# Production deployment to Vercel
vercel --prod

# Or deploy to other platforms
npm run build
docker build -t base-explorer .
docker push your-registry/base-explorer:latest
```

### Environment Variables for Production

```bash
# Set production environment variables
vercel env add NODE_ENV production
vercel env add FORCE_REAL_HOOKS true
vercel env add ENABLE_ANALYTICS true
vercel env add ENABLE_DEBUG_MODE false

# Add all required Coinbase and Farcaster keys
# (See earlier sections for complete list)
```

## Rollback Plan

### Immediate Rollback

If issues are detected after deployment:

```bash
# Option 1: Revert to previous deployment
vercel rollback

# Option 2: Quick fix - disable real hooks
vercel env add FORCE_REAL_HOOKS false
vercel --prod

# Option 3: Redeploy previous version
git checkout previous-stable-commit
vercel --prod
```

### Gradual Rollback

For partial rollbacks:

1. **Reduce Traffic**: Route traffic back to previous version
2. **Fix Issues**: Address problems in staging
3. **Redeploy**: Deploy fixed version
4. **Verify**: Test thoroughly before full traffic

### Rollback Triggers

Automatically rollback if:

- Error rate > 5%
- Response time > 10 seconds
- Frame initialization failure > 10%
- Critical functionality broken

## Post-Migration Validation

### Functionality Checklist

- [ ] **Frame Loading**: Frames load within 5 seconds
- [ ] **User Interactions**: All buttons work correctly
- [ ] **External Links**: URLs open in proper context
- [ ] **Notifications**: Push notifications deliver successfully
- [ ] **Frame Saving**: Users can save frames to collection
- [ ] **Analytics**: Events track properly
- [ ] **Error Handling**: Graceful error recovery

### Performance Validation

```typescript
// Monitor key metrics
const performanceMetrics = {
  frameLoadTime: 'target: <3s',
  apiResponseTime: 'target: <1s',
  errorRate: 'target: <1%',
  notificationDelivery: 'target: >95%',
  userEngagement: 'target: >previous baseline'
};
```

### Health Monitoring

Set up monitoring dashboards:

1. **Application Performance Monitoring (APM)**
2. **Error Tracking** (Sentry, Bugsnag)
3. **Analytics Dashboard** (Mixpanel, Amplitude)
4. **Infrastructure Monitoring** (DataDog, New Relic)

### Success Criteria

Migration is successful when:

- All functionality works as expected
- Performance metrics meet targets
- Error rates remain low
- User engagement maintains or improves
- No critical issues reported within 48 hours

This migration guide ensures a smooth transition from development mock hooks to production-ready Coinbase MiniKit hooks.