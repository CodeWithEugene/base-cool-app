# MiniKit Integration Guide

## Overview

MiniKit is Coinbase's framework for building mini-applications that run inside Farcaster frames. This guide covers everything you need to know about integrating MiniKit hooks in your application, from development with mock hooks to production deployment with real Coinbase hooks.

## Table of Contents

1. [What is MiniKit?](#what-is-minikit)
2. [Farcaster Frames Explained](#farcaster-frames-explained)
3. [Mock Hooks for Development](#mock-hooks-for-development)
4. [Real Coinbase Hooks](#real-coinbase-hooks)
5. [Migration Guide](#migration-guide)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

## What is MiniKit?

MiniKit is a development framework that allows you to create interactive applications that run inside Farcaster clients. These applications appear as interactive cards in users' social feeds and can:

- Display dynamic UI components
- Respond to user interactions
- Integrate with Web3 functionality
- Send notifications
- Access user context and social data

### Key Benefits

- **Native Integration**: Seamless experience within Farcaster clients
- **Web3 Ready**: Built-in wallet and blockchain integration
- **Social Context**: Access to user's social graph and activity
- **Cross-Platform**: Works across all Farcaster clients (Warpcast, etc.)

## Farcaster Frames Explained

Farcaster Frames are interactive posts that contain embedded applications. Unlike traditional social media posts, frames can:

### Frame Lifecycle

1. **Frame Load**: Initial HTML/metadata is served
2. **User Interaction**: User clicks buttons or performs actions
3. **Server Response**: Your server processes the action and returns new frame data
4. **Frame Update**: The frame updates with new content

### Frame Components

- **Image**: Visual representation of your app
- **Buttons**: Interactive elements (up to 4 buttons)
- **Input Fields**: Text input for user data
- **Metadata**: Title, description, and other meta information

## Mock Hooks for Development

During development, you can use mock hooks to build and test your MiniKit app without requiring a full Farcaster integration setup.

### Setting Up Mock Hooks

Create a `hooks/mockMiniKit.ts` file:

```typescript
// hooks/mockMiniKit.ts
export const useMiniKit = () => ({
  setFrameReady: () => {
    console.log('Mock: Frame ready signal sent');
  },
  isFrameReady: true,
  context: { 
    client: { added: false },
    user: {
      fid: 12345,
      username: 'testuser',
      displayName: 'Test User'
    }
  }
});

export const useAddFrame = () => async () => {
  console.log('Mock: Adding frame to user collection');
  return { 
    url: 'https://example.com/frame/test-url', 
    token: 'mock-auth-token-12345' 
  };
};

export const useOpenUrl = () => (url: string) => {
  console.log(`Mock: Opening URL - ${url}`);
  window.open(url, '_blank');
};

export const useClose = () => () => {
  console.log('Mock: Closing frame');
  // In development, you might want to navigate back or show a message
};

export const useViewProfile = () => () => {
  console.log('Mock: Viewing user profile');
  // Mock profile data
  const mockProfile = {
    fid: 12345,
    username: 'testuser',
    displayName: 'Test User',
    followers: 1234,
    following: 567
  };
  console.log('Mock profile data:', mockProfile);
};

export const useNotification = () => async (notification: {
  title: string;
  body: string;
  icon?: string;
}) => {
  console.log('Mock: Sending notification:', notification);
  
  // Simulate browser notification for testing
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(notification.title, {
      body: notification.body,
      icon: notification.icon || '/favicon.ico'
    });
  }
  
  return { success: true, id: `mock-notification-${Date.now()}` };
};

export const usePrimaryButton = (
  config: { text: string; disabled?: boolean }, 
  callback: () => void
) => {
  console.log('Mock: Primary button configured:', config);
  
  // In development, you might want to create an actual button element
  // or bind to existing UI elements for testing
  
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && event.ctrlKey) {
        console.log('Mock: Primary button triggered via Ctrl+Enter');
        callback();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [callback]);
};
```

### Using Mock Hooks in Your Component

```typescript
// components/BaseEcosystemExplorer.tsx
import React, { useState, useEffect } from 'react';

// Import mock hooks during development
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} from '../hooks/mockMiniKit';

export default function BaseEcosystemExplorer() {
  const [exploring, setExploring] = useState(false);
  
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
    () => {
      setExploring(!exploring);
      sendNotification({
        title: exploring ? 'Exploration Stopped' : 'Exploration Started',
        body: exploring ? 'Stopped auto-discovery mode' : 'Now auto-discovering dApps'
      });
    }
  );

  // Initialize frame
  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  // Rest of your component...
}
```

### Mock Hook Benefits

- **Fast Development**: No need for Farcaster setup
- **Offline Testing**: Work without internet connection
- **UI Focus**: Concentrate on user interface and experience
- **Debugging**: Easy to add console logs and debug information

## Real Coinbase Hooks

For production deployment, you'll need to use the actual Coinbase OnchainKit MiniKit hooks.

### Installation

```bash
npm install @coinbase/onchainkit
```

### Environment Setup

Create a `.env.local` file:

```env
# Coinbase API Configuration
NEXT_PUBLIC_COINBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_COINBASE_API_KEY=your_api_key

# Farcaster Configuration
NEXT_PUBLIC_FARCASTER_FRAME_URL=https://your-domain.com/api/frame
```

### Real Hook Implementation

```typescript
// hooks/realMiniKit.ts
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} from '@coinbase/onchainkit/minikit';

// These are the actual hooks - no mock implementation needed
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

### Real Hook Features

#### `useMiniKit()`
```typescript
const { setFrameReady, isFrameReady, context } = useMiniKit();

// context includes:
// - user: { fid, username, displayName, pfpUrl, followerCount }
// - client: { added, clientType, version }
// - frame: { frameId, parentFrameId }
```

#### `useAddFrame()`
```typescript
const addFrame = useAddFrame();

const handleSave = async () => {
  try {
    const result = await addFrame();
    console.log('Frame saved:', result.url, result.token);
  } catch (error) {
    console.error('Failed to save frame:', error);
  }
};
```

#### `useOpenUrl()`
```typescript
const openUrl = useOpenUrl();

const handleExternalLink = () => {
  openUrl('https://example.com', {
    // Options
    newTab: true,
    preserveFrame: true
  });
};
```

#### `useNotification()`
```typescript
const sendNotification = useNotification();

const handleNotify = async () => {
  try {
    await sendNotification({
      title: 'New Update Available!',
      body: 'Check out the latest features',
      icon: 'https://yourapp.com/icon.png',
      actions: [
        { title: 'View', url: 'https://yourapp.com/updates' }
      ]
    });
  } catch (error) {
    console.error('Notification failed:', error);
  }
};
```

#### `usePrimaryButton()`
```typescript
usePrimaryButton(
  { 
    text: 'Take Action',
    disabled: false,
    variant: 'primary' // or 'secondary'
  },
  () => {
    // Button click handler
    console.log('Primary button clicked');
  }
);
```

### API Route Setup

Create frame API routes for handling Farcaster interactions:

```typescript
// app/api/frame/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getFrameMessage, getFrameHtmlResponse } from '@coinbase/onchainkit/frame';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { isValid, message } = await getFrameMessage(body);

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid frame message' }, { status: 400 });
    }

    // Handle button clicks and user interactions
    const buttonIndex = message.button;
    
    // Your app logic here based on buttonIndex
    let frameHtml;
    
    switch (buttonIndex) {
      case 1:
        frameHtml = getFrameHtmlResponse({
          image: 'https://yourapp.com/image1.png',
          buttons: [
            { label: 'Next', action: 'post' },
            { label: 'Visit Site', action: 'link', target: 'https://yourapp.com' }
          ]
        });
        break;
      default:
        frameHtml = getFrameHtmlResponse({
          image: 'https://yourapp.com/default.png',
          buttons: [{ label: 'Start', action: 'post' }]
        });
    }

    return new NextResponse(frameHtml, {
      headers: { 'Content-Type': 'text/html' }
    });
  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

## Migration Guide

### Step 1: Update Dependencies

```bash
npm install @coinbase/onchainkit
```

### Step 2: Create Environment Configuration

```typescript
// config/minikit.ts
const isDevelopment = process.env.NODE_ENV === 'development';

export const MINIKIT_CONFIG = {
  projectId: process.env.NEXT_PUBLIC_COINBASE_PROJECT_ID,
  apiKey: process.env.NEXT_PUBLIC_COINBASE_API_KEY,
  frameUrl: process.env.NEXT_PUBLIC_FARCASTER_FRAME_URL,
  useMocks: isDevelopment && !process.env.FORCE_REAL_HOOKS
};
```

### Step 3: Create Hook Selector

```typescript
// hooks/useMiniKitHooks.ts
import { MINIKIT_CONFIG } from '../config/minikit';

// Import both mock and real hooks
import * as mockHooks from './mockMiniKit';
import * as realHooks from '@coinbase/onchainkit/minikit';

// Export the appropriate hooks based on configuration
export const {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} = MINIKIT_CONFIG.useMocks ? mockHooks : realHooks;
```

### Step 4: Update Your Components

```typescript
// components/BaseEcosystemExplorer.tsx
import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
  useClose,
  useViewProfile,
  useNotification,
  usePrimaryButton
} from '../hooks/useMiniKitHooks';

// Your component code remains the same!
```

### Step 5: Deploy and Test

1. **Development**: Test with mock hooks locally
2. **Staging**: Test with real hooks in a staging environment
3. **Production**: Deploy with real hooks to production

## Best Practices

### 1. Error Handling

Always wrap MiniKit operations in try-catch blocks:

```typescript
const handleAddFrame = async () => {
  try {
    const result = await addFrame();
    setSuccessMessage('Frame saved successfully!');
  } catch (error) {
    console.error('Failed to save frame:', error);
    setErrorMessage('Failed to save frame. Please try again.');
  }
};
```

### 2. Loading States

Show loading indicators for async operations:

```typescript
const [isLoading, setIsLoading] = useState(false);

const handleNotification = async () => {
  setIsLoading(true);
  try {
    await sendNotification({
      title: 'Update',
      body: 'New content available'
    });
  } finally {
    setIsLoading(false);
  }
};
```

### 3. User Permissions

Check user context before performing actions:

```typescript
const { context } = useMiniKit();

const canSendNotifications = context?.client?.permissions?.notifications;
const isFrameAdded = context?.client?.added;

if (canSendNotifications) {
  // Send notification
}
```

### 4. Frame State Management

Keep track of frame state for better UX:

```typescript
const [frameState, setFrameState] = useState({
  isReady: false,
  userInteracted: false,
  lastAction: null
});

useEffect(() => {
  if (isFrameReady) {
    setFrameState(prev => ({ ...prev, isReady: true }));
  }
}, [isFrameReady]);
```

### 5. Performance Optimization

Debounce frequent operations:

```typescript
import { useCallback, useRef } from 'react';

const debounceRef = useRef<NodeJS.Timeout>();

const debouncedNotification = useCallback(async (message: string) => {
  if (debounceRef.current) {
    clearTimeout(debounceRef.current);
  }
  
  debounceRef.current = setTimeout(async () => {
    await sendNotification({
      title: 'Update',
      body: message
    });
  }, 1000);
}, [sendNotification]);
```

## Troubleshooting

### Common Issues

#### 1. Frame Not Loading
- Check `setFrameReady()` is called after component mount
- Verify frame URL is correctly configured
- Check browser console for errors

#### 2. Notifications Not Working
- Verify user has granted notification permissions
- Check that the notification payload is valid
- Ensure user context is available

#### 3. Button Actions Not Responding
- Verify button configuration in `usePrimaryButton`
- Check callback function is properly defined
- Ensure button is not disabled

#### 4. Context Data Missing
- Wait for `isFrameReady` before accessing context
- Check user is properly authenticated
- Verify frame permissions

### Debug Mode

Enable debug logging:

```typescript
const DEBUG = process.env.NODE_ENV === 'development';

const debugLog = (message: string, data?: any) => {
  if (DEBUG) {
    console.log(`[MiniKit Debug] ${message}`, data);
  }
};

// Use throughout your app
debugLog('Frame ready state changed', { isFrameReady });
```

### Testing Checklist

- [ ] Frame loads correctly in development
- [ ] All buttons respond to clicks
- [ ] External URLs open properly
- [ ] Notifications send successfully
- [ ] Frame can be saved/added
- [ ] User context is accessible
- [ ] Error states are handled gracefully
- [ ] Loading states are shown appropriately

## Resources

- [Coinbase OnchainKit Documentation](https://onchainkit.xyz/)
- [Farcaster Frames Specification](https://docs.farcaster.xyz/learn/what-is-farcaster/frames)
- [MiniKit Examples](https://github.com/coinbase/onchainkit/tree/main/playground)
- [Base Ecosystem](https://base.org/)

## Support

For issues and questions:
- [OnchainKit GitHub Issues](https://github.com/coinbase/onchainkit/issues)
- [Farcaster Developer Discord](https://discord.gg/farcaster)
- [Base Developer Community](https://base.org/discord)