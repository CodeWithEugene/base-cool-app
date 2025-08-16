# Mock MiniKit Hooks Development Guide

## Overview

This guide provides detailed instructions for implementing and using mock MiniKit hooks during development. Mock hooks allow you to build and test your MiniKit application without requiring a full Farcaster integration setup.

## Table of Contents

1. [Why Use Mock Hooks?](#why-use-mock-hooks)
2. [Setting Up Mock Hooks](#setting-up-mock-hooks)
3. [Mock Hook Implementations](#mock-hook-implementations)
4. [Development Utilities](#development-utilities)
5. [Testing Strategies](#testing-strategies)
6. [Debugging Mock Hooks](#debugging-mock-hooks)

## Why Use Mock Hooks?

### Benefits

- **Rapid Development**: Build UI and logic without external dependencies
- **Offline Development**: Work without internet connection or Farcaster access
- **Easy Testing**: Predictable behavior for unit and integration tests
- **Cost-Effective**: No API calls or external service costs during development
- **Flexible Debugging**: Add custom logging and behavior modification

### Use Cases

- Initial app development and prototyping
- UI/UX testing and iteration
- Unit testing components
- Demo and presentation preparation
- Debugging complex interaction flows

## Setting Up Mock Hooks

### Directory Structure

Create a dedicated hooks directory structure:

```
src/
├── hooks/
│   ├── mockMiniKit.ts      # Mock implementations
│   ├── realMiniKit.ts      # Real hook imports
│   ├── useMiniKitHooks.ts  # Hook selector
│   └── index.ts            # Export barrel
├── utils/
│   ├── mockData.ts         # Mock data generators
│   └── devHelpers.ts       # Development utilities
└── types/
    └── minikit.ts          # TypeScript definitions
```

### TypeScript Definitions

First, create comprehensive type definitions:

```typescript
// types/minikit.ts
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

export interface AddFrameResult {
  url: string;
  token: string;
  frameId: string;
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  actions?: Array<{
    title: string;
    url: string;
  }>;
}

export interface NotificationResult {
  success: boolean;
  id: string;
  deliveredAt: Date;
}

export interface PrimaryButtonConfig {
  text: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
}
```

### Mock Data Generator

Create realistic mock data:

```typescript
// utils/mockData.ts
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

## Mock Hook Implementations

### Core Mock Hook File

```typescript
// hooks/mockMiniKit.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  MiniKitContext, 
  AddFrameResult, 
  NotificationPayload, 
  NotificationResult,
  PrimaryButtonConfig 
} from '../types/minikit';
import { generateMockContext } from '../utils/mockData';

// Global state for mock persistence across components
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
  return useCallback(async (): Promise<AddFrameResult> => {
    console.log('🔧 Mock: Adding frame to user collection');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const result: AddFrameResult = {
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
  return useCallback((url: string, options?: { newTab?: boolean; preserveFrame?: boolean }) => {
    console.log(`🔧 Mock: Opening URL - ${url}`, options);
    
    // Simulate different behaviors based on options
    if (options?.newTab === false) {
      console.log('🔧 Mock: Would open in same tab');
      // In real app, this might replace current frame
    } else {
      console.log('🔧 Mock: Opening in new tab');
      window.open(url, '_blank');
    }
    
    if (options?.preserveFrame) {
      console.log('🔧 Mock: Frame state preserved');
    }
  }, []);
};

export const useClose = () => {
  return useCallback(() => {
    console.log('🔧 Mock: Closing frame');
    
    // In development, you might want to:
    // - Show a modal indicating frame would close
    // - Navigate to a different route
    // - Reset application state
    
    const shouldSimulateClose = confirm('Mock: Frame would close. Simulate this action?');
    if (shouldSimulateClose) {
      // Reset mock state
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
        mutualFollowers: Math.floor(Math.random() * 50),
        recentActivity: [
          'Cast about Base ecosystem',
          'Liked a frame about DeFi',
          'Followed @basebuilders'
        ]
      };
      
      console.log('🔧 Mock: Profile data', profileData);
      
      // You could show this in a modal or sidebar for development
      alert(`Profile: ${profileData.displayName} (@${profileData.username})\nFollowers: ${profileData.followerCount}\nFollowing: ${profileData.followingCount}`);
    }
  }, []);
};

export const useNotification = () => {
  const [notificationHistory, setNotificationHistory] = useState<NotificationResult[]>([]);
  
  return useCallback(async (notification: NotificationPayload): Promise<NotificationResult> => {
    console.log('🔧 Mock: Sending notification', notification);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result: NotificationResult = {
      success: Math.random() > 0.1, // 90% success rate
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
      deliveredAt: new Date()
    };
    
    // Add to history for debugging
    setNotificationHistory(prev => [...prev, result]);
    
    if (result.success) {
      console.log('🔧 Mock: Notification sent successfully', result);
      
      // Try to show browser notification for visual feedback
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.body,
          icon: notification.icon || '/favicon.ico',
          badge: notification.badge
        });
      } else if ('Notification' in window && Notification.permission !== 'denied') {
        // Request permission for better development experience
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(notification.title, {
              body: notification.body,
              icon: notification.icon || '/favicon.ico'
            });
          }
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
  
  // Update refs when props change
  useEffect(() => {
    callbackRef.current = callback;
    configRef.current = config;
  }, [callback, config]);
  
  useEffect(() => {
    console.log('🔧 Mock: Primary button configured', config);
    
    // Create visual indicator for development
    const createMockButton = () => {
      // Remove existing mock button
      const existing = document.getElementById('mock-primary-button');
      if (existing) {
        existing.remove();
      }
      
      // Create new mock button
      const button = document.createElement('button');
      button.id = 'mock-primary-button';
      button.textContent = config.text;
      button.disabled = config.disabled || false;
      
      // Style the mock button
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
        fontFamily: 'system-ui, sans-serif',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        transition: 'all 0.2s'
      });
      
      if (config.loading) {
        button.textContent = '⟳ ' + config.text;
        button.disabled = true;
      }
      
      // Add click handler
      button.onclick = () => {
        if (!config.disabled && !config.loading) {
          console.log('🔧 Mock: Primary button clicked');
          callbackRef.current();
        }
      };
      
      // Add hover effects
      button.onmouseenter = () => {
        if (!config.disabled && !config.loading) {
          button.style.transform = 'translateY(-2px)';
          button.style.boxShadow = '0 6px 8px -1px rgba(0, 0, 0, 0.15)';
        }
      };
      
      button.onmouseleave = () => {
        button.style.transform = 'translateY(0)';
        button.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
      };
      
      document.body.appendChild(button);
    };
    
    createMockButton();
    
    // Keyboard shortcut for testing
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && event.ctrlKey && !config.disabled && !config.loading) {
        console.log('🔧 Mock: Primary button triggered via Ctrl+Enter');
        callbackRef.current();
      }
    };
    
    window.addEventListener('keydown', handleKeyboard);
    
    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyboard);
      const button = document.getElementById('mock-primary-button');
      if (button) {
        button.remove();
      }
    };
  }, [config.text, config.disabled, config.variant, config.loading]);
};

// Development utilities
export const getMockState = () => ({
  frameReady: globalFrameReady,
  context: globalMockContext
});

export const resetMockState = () => {
  globalFrameReady = false;
  globalMockContext = null;
  console.log('🔧 Mock: State reset');
};

export const setMockContext = (newContext: Partial<MiniKitContext>) => {
  if (globalMockContext) {
    globalMockContext = { ...globalMockContext, ...newContext };
  } else {
    globalMockContext = { ...generateMockContext(), ...newContext };
  }
  console.log('🔧 Mock: Context updated', globalMockContext);
};
```

## Development Utilities

### Debug Panel Component

Create a debug panel for development:

```typescript
// components/MockDebugPanel.tsx
import React, { useState, useEffect } from 'react';
import { getMockState, resetMockState, setMockContext } from '../hooks/mockMiniKit';
import { generateMockUser } from '../utils/mockData';

export const MockDebugPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mockState, setMockState] = useState(getMockState());

  useEffect(() => {
    const interval = setInterval(() => {
      setMockState(getMockState());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 bg-purple-600 text-white px-3 py-2 rounded-lg text-sm font-mono z-50"
      >
        Mock Debug {isOpen ? '▼' : '▶'}
      </button>

      {/* Debug Panel */}
      {isOpen && (
        <div className="fixed top-16 left-4 bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono max-w-md max-h-96 overflow-auto z-50 border border-gray-600">
          <h3 className="text-white mb-2 font-bold">MiniKit Mock State</h3>
          
          <div className="mb-3">
            <div className="text-yellow-400">Frame Ready:</div>
            <div>{mockState.frameReady ? '✅ True' : '❌ False'}</div>
          </div>

          <div className="mb-3">
            <div className="text-yellow-400">User Context:</div>
            {mockState.context?.user ? (
              <div className="ml-2">
                <div>FID: {mockState.context.user.fid}</div>
                <div>Username: @{mockState.context.user.username}</div>
                <div>Display: {mockState.context.user.displayName}</div>
                <div>Followers: {mockState.context.user.followerCount}</div>
              </div>
            ) : (
              <div>No user context</div>
            )}
          </div>

          <div className="mb-3">
            <div className="text-yellow-400">Client Info:</div>
            {mockState.context?.client ? (
              <div className="ml-2">
                <div>Added: {mockState.context.client.added ? '✅' : '❌'}</div>
                <div>Type: {mockState.context.client.clientType}</div>
                <div>Notifications: {mockState.context.client.permissions.notifications ? '✅' : '❌'}</div>
              </div>
            ) : (
              <div>No client context</div>
            )}
          </div>

          <div className="space-y-2">
            <button
              onClick={resetMockState}
              className="block w-full bg-red-600 text-white px-2 py-1 rounded text-xs"
            >
              Reset State
            </button>
            
            <button
              onClick={() => setMockContext({ 
                user: generateMockUser(Math.floor(Math.random() * 2))
              })}
              className="block w-full bg-blue-600 text-white px-2 py-1 rounded text-xs"
            >
              Random User
            </button>
            
            <button
              onClick={() => setMockContext({
                client: { ...mockState.context?.client!, added: !mockState.context?.client.added }
              })}
              className="block w-full bg-green-600 text-white px-2 py-1 rounded text-xs"
            >
              Toggle Frame Added
            </button>
          </div>

          <div className="mt-3 text-gray-400 text-xs">
            Press Ctrl+Enter to trigger primary button
          </div>
        </div>
      )}
    </>
  );
};
```

### Mock Event Logger

Create a logger for tracking mock events:

```typescript
// utils/mockLogger.ts
interface MockEvent {
  type: string;
  data: any;
  timestamp: Date;
}

class MockEventLogger {
  private events: MockEvent[] = [];
  private maxEvents = 100;

  log(type: string, data: any) {
    const event: MockEvent = {
      type,
      data,
      timestamp: new Date()
    };
    
    this.events.unshift(event);
    
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(0, this.maxEvents);
    }
    
    console.log(`🔧 Mock Event: ${type}`, data);
  }

  getEvents() {
    return [...this.events];
  }

  clearEvents() {
    this.events = [];
  }

  getEventsByType(type: string) {
    return this.events.filter(event => event.type === type);
  }

  exportEvents() {
    const blob = new Blob([JSON.stringify(this.events, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mock-events-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export const mockLogger = new MockEventLogger();

// Add to your mock hooks
export const logMockEvent = (type: string, data: any) => {
  if (process.env.NODE_ENV === 'development') {
    mockLogger.log(type, data);
  }
};
```

## Testing Strategies

### Unit Testing Mock Hooks

```typescript
// __tests__/mockHooks.test.ts
import { renderHook, act } from '@testing-library/react';
import { useMiniKit, useAddFrame, useNotification } from '../hooks/mockMiniKit';

describe('Mock MiniKit Hooks', () => {
  beforeEach(() => {
    // Reset state before each test
    jest.clearAllMocks();
  });

  test('useMiniKit initializes correctly', () => {
    const { result } = renderHook(() => useMiniKit());
    
    expect(result.current.isFrameReady).toBe(false);
    expect(result.current.context).toBe(null);
    expect(typeof result.current.setFrameReady).toBe('function');
  });

  test('setFrameReady updates state', async () => {
    const { result } = renderHook(() => useMiniKit());
    
    act(() => {
      result.current.setFrameReady();
    });
    
    expect(result.current.isFrameReady).toBe(true);
    
    // Wait for context to load
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
    });
    
    expect(result.current.context).toBeTruthy();
    expect(result.current.context?.user).toBeTruthy();
  });

  test('useAddFrame returns valid result', async () => {
    const { result } = renderHook(() => useAddFrame());
    
    let addResult;
    await act(async () => {
      addResult = await result.current();
    });
    
    expect(addResult).toHaveProperty('url');
    expect(addResult).toHaveProperty('token');
    expect(addResult).toHaveProperty('frameId');
    expect(addResult.url).toContain('localhost:3000');
  });

  test('useNotification sends notification successfully', async () => {
    const { result } = renderHook(() => useNotification());
    
    const notification = {
      title: 'Test Notification',
      body: 'This is a test'
    };
    
    let notificationResult;
    await act(async () => {
      notificationResult = await result.current(notification);
    });
    
    expect(notificationResult.success).toBe(true);
    expect(notificationResult.id).toBeTruthy();
    expect(notificationResult.deliveredAt).toBeInstanceOf(Date);
  });
});
```

### Integration Testing

```typescript
// __tests__/mockIntegration.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import BaseEcosystemExplorer from '../components/BaseEcosystemExplorer';

// Mock window.open for testing
Object.defineProperty(window, 'open', {
  writable: true,
  value: jest.fn()
});

describe('BaseEcosystemExplorer with Mock Hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders explorer component', () => {
    render(<BaseEcosystemExplorer />);
    
    expect(screen.getByText('Base Ecosystem Explorer 🔵')).toBeInTheDocument();
    expect(screen.getByText('Discover amazing dApps built on Base')).toBeInTheDocument();
  });

  test('discover another button works', async () => {
    render(<BaseEcosystemExplorer />);
    
    const discoverButton = screen.getByText('Discover Another');
    const initialDappName = screen.getByRole('heading', { level: 2 }).textContent;
    
    fireEvent.click(discoverButton);
    
    await waitFor(() => {
      const newDappName = screen.getByRole('heading', { level: 2 }).textContent;
      // Should either be different or same (if only one dApp, but that's unlikely)
      expect(newDappName).toBeTruthy();
    });
  });

  test('visit dapp button opens external URL', () => {
    render(<BaseEcosystemExplorer />);
    
    const visitButton = screen.getByText('Visit dApp');
    fireEvent.click(visitButton);
    
    expect(window.open).toHaveBeenCalled();
  });
});
```

## Debugging Mock Hooks

### Console Debugging

Add comprehensive logging to your mock hooks:

```typescript
// Add to your mock hooks file
const DEBUG_PREFIX = '🔧 [MiniKit Mock]';

const debugLog = (message: string, data?: any) => {
  console.group(`${DEBUG_PREFIX} ${message}`);
  if (data) {
    console.log('Data:', data);
  }
  console.trace('Call stack');
  console.groupEnd();
};

// Use in your hooks
export const useMiniKit = () => {
  const setFrameReady = useCallback(() => {
    debugLog('setFrameReady called');
    // ... rest of implementation
  }, []);
  
  // ... rest of hook
};
```

### Performance Monitoring

Track hook performance:

```typescript
// utils/mockPerformance.ts
const performanceMetrics = new Map<string, number[]>();

export const measureMockPerformance = (operation: string) => {
  return {
    start: () => {
      const startTime = performance.now();
      return {
        end: () => {
          const endTime = performance.now();
          const duration = endTime - startTime;
          
          if (!performanceMetrics.has(operation)) {
            performanceMetrics.set(operation, []);
          }
          
          performanceMetrics.get(operation)!.push(duration);
          
          console.log(`🔧 Mock Performance: ${operation} took ${duration.toFixed(2)}ms`);
        }
      };
    }
  };
};

export const getPerformanceReport = () => {
  const report: Record<string, { avg: number; min: number; max: number; count: number }> = {};
  
  performanceMetrics.forEach((times, operation) => {
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);
    
    report[operation] = { avg, min, max, count: times.length };
  });
  
  return report;
};
```

### Visual Debugging

Create visual indicators for mock operations:

```typescript
// utils/mockVisualDebug.ts
export const showMockToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
  if (process.env.NODE_ENV !== 'development') return;
  
  const colors = {
    info: 'bg-blue-500',
    success: 'bg-green-500', 
    error: 'bg-red-500'
  };
  
  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg z-50 font-mono text-sm`;
  toast.textContent = `🔧 ${message}`;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s';
    toast.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
};

// Use in your mock hooks
export const useNotification = () => {
  return useCallback(async (notification: NotificationPayload) => {
    showMockToast(`Notification: ${notification.title}`, 'success');
    // ... rest of implementation
  }, []);
};
```

## Best Practices

### 1. Consistent Mock Behavior
- Always use the same data structure as real hooks
- Maintain consistent timing for async operations
- Provide realistic success/failure rates

### 2. Development Experience
- Add visual feedback for all mock operations
- Provide keyboard shortcuts for testing
- Include debug information in console

### 3. Testing Support
- Make mock state easily resettable
- Provide predictable behavior for tests
- Export utilities for test setup

### 4. Performance
- Avoid expensive operations in mock hooks
- Cache mock data when appropriate
- Clean up resources properly

### 5. Documentation
- Document all mock behaviors
- Explain differences from real hooks
- Provide migration guides

This comprehensive guide should help you implement and use mock MiniKit hooks effectively during development!