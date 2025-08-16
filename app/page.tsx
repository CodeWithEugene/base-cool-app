'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, Zap, Coins, Users, Palette, Settings, Plus, X, Bell, User } from 'lucide-react';

// Mock MiniKit hooks for demo (in real app, import from @coinbase/onchainkit/minikit)
const useMiniKit = () => ({
  setFrameReady: () => {},
  isFrameReady: true,
  context: { client: { added: false } }
});

const useAddFrame = () => async () => ({ url: 'test-url', token: 'test-token' });
const useOpenUrl = () => (url: string) => window.open(url, '_blank');
const useClose = () => () => console.log('Close frame');
const useViewProfile = () => () => console.log('View profile');
const useNotification = () => async (notification: any) => console.log('Notification sent:', notification);
const usePrimaryButton = (config: any, callback: any) => {
  // In real app, this would set the primary button
  console.log('Primary button configured:', config);
};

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
  {
    id: 3,
    name: "Compound",
    category: "DeFi",
    icon: "🏦",
    tvl: "$456M", 
    description: "Autonomous money markets for lending and borrowing",
    website: "https://compound.finance",
    color: "from-green-500 to-emerald-600"
  },
  {
    id: 4,
    name: "Friend.tech",
    category: "Social",
    icon: "👥",
    tvl: "$50M",
    description: "Tokenized social network where you can buy/sell shares",
    website: "https://friend.tech",
    color: "from-purple-500 to-pink-600"
  },
  {
    id: 5,
    name: "Base Paint",
    category: "NFT",
    icon: "🎨",
    tvl: "$12M",
    description: "Collaborative pixel art canvas on Base blockchain",
    website: "https://basepaint.xyz",
    color: "from-orange-500 to-red-600"
  },
  {
    id: 6,
    name: "Zora",
    category: "NFT",
    icon: "🖼️",
    tvl: "$89M",
    description: "Creator economy protocol for minting and collecting",
    website: "https://zora.co",
    color: "from-indigo-500 to-blue-600"
  },
   {
    id: 6,
    name: "Base East Africa",
    category: "Community",
    icon: "🖼️",
    tvl: "$89M",
    description: "Builder habits die hard",
    website: "https://zora.co",
    color: "from-indigo-500 to-blue-600"
  },
  {
    id: 8,
    name: "Farcaster",
    category: "Social",
    icon: "📡",
    tvl: "$25M",
    description: "Decentralized social network protocol",
    website: "https://farcaster.xyz",
    color: "from-violet-500 to-purple-600"
  },
  {
    id: 9,
    name: "Parallel",
    category: "Gaming",
    icon: "🎮",
    tvl: "$18M",
    description: "TCG and metaverse gaming ecosystem",
    website: "https://parallel.life",
    color: "from-gray-600 to-gray-800"
  },
  {
    id: 10,
    name: "Rainbow Wallet",
    category: "Infrastructure",
    icon: "🌈",
    tvl: "N/A",
    description: "Beautiful and user-friendly Ethereum wallet",
    website: "https://rainbow.me",
    color: "from-red-400 via-yellow-400 to-blue-500"
  },
  {
    id: 11,
    name: "Coinbase Wallet",
    category: "Infrastructure", 
    icon: "🔷",
    tvl: "N/A",
    description: "Self-custody wallet with Web3 dApp browser",
    website: "https://wallet.coinbase.com",
    color: "from-blue-600 to-blue-800"
  },
  {
    id: 12,
    name: "Across Protocol",
    category: "Bridge",
    icon: "🌉",
    tvl: "$180M",
    description: "Fast and secure cross-chain bridge",
    website: "https://across.to",
    color: "from-teal-500 to-green-600"
  },
  {
    id: 13,
    name: "Moonwell",
    category: "DeFi",
    icon: "🌙",
    tvl: "$234M",
    description: "Open lending and borrowing protocol",
    website: "https://moonwell.fi",
    color: "from-blue-400 to-purple-600"
  }
];

const CATEGORY_ICONS: Record<string, React.ReactElement> = {
  "DeFi": <Coins className="w-4 h-4" />,
  "Gaming": <Zap className="w-4 h-4" />,
  "Social": <Users className="w-4 h-4" />,
  "NFT": <Palette className="w-4 h-4" />,
  "Infrastructure": <Settings className="w-4 h-4" />,
  "Bridge": <Zap className="w-4 h-4" />
};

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

  // Set up primary button for exploration mode
  usePrimaryButton(
    { text: exploring ? 'STOP EXPLORING' : 'START EXPLORING' },
    () => {
      if (exploring) {
        // Stop exploring
        if (explorationInterval) {
          clearInterval(explorationInterval);
          setExplorationInterval(null);
        }
        setExploring(false);
      } else {
        // Start exploring
        const interval = setInterval(() => {
          setCurrentDapp(getRandomDapp());
        }, 3000);
        setExplorationInterval(interval);
        setExploring(true);
      }
    }
  );

  // Initialize frame
  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (explorationInterval) {
        clearInterval(explorationInterval);
      }
    };
  }, [explorationInterval]);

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
    if (result) {
      console.log('Frame added:', result.url, result.token);
      await sendNotification({
        title: 'Welcome to Base Explorer! 🔵',
        body: `Start discovering amazing dApps like ${currentDapp.name}!`
      });
    }
  };

  const handleSendNotification = async () => {
    try {
      await sendNotification({
        title: `Trending on Base! 🚀`,
        body: `${currentDapp.name} is gaining traction with ${currentDapp.tvl} TVL!`
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 p-4">
      <div className="max-w-md mx-auto">
        {/* MiniKit Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              className="cursor-pointer bg-white/10 text-white px-3 py-1 rounded-lg font-semibold text-sm flex items-center space-x-1"
              onClick={handleAddFrame}
            >
              <Plus className="w-4 h-4" />
              <span>SAVE</span>
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            {context?.client.added && (
              <button
                type="button"
                onClick={handleSendNotification}
                className="cursor-pointer bg-white/10 text-white px-2 py-1 rounded-lg font-semibold text-sm"
              >
                <Bell className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={viewProfile}
              className="cursor-pointer bg-white/10 text-white px-2 py-1 rounded-lg font-semibold text-sm"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer bg-white/10 text-white px-2 py-1 rounded-lg font-semibold text-sm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Header */}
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
          {/* Card Header with Gradient */}
          <div className={`bg-gradient-to-r ${currentDapp.color} p-6 text-white`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <span className="text-4xl">{currentDapp.icon}</span>
                <div>
                  <h2 className="text-2xl font-bold">{currentDapp.name}</h2>
                  <div className="flex items-center space-x-2 mt-1">
                    {CATEGORY_ICONS[currentDapp.category]}
                    <span className="text-sm font-medium opacity-90">
                      {currentDapp.category}
                    </span>
                  </div>
                </div>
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
          <div className="p-6 pb-20">
            <p className="text-gray-700 text-lg leading-relaxed mb-6">
              {currentDapp.description}
            </p>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={visitDapp}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 active:scale-95"
              >
                <ExternalLink className="w-5 h-5" />
                <span>Visit dApp</span>
              </button>
              
              <button
                onClick={discoverAnother}
                disabled={isAnimating || exploring}
                className="w-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 py-4 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-gray-200 hover:to-gray-300 transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${isAnimating ? 'animate-spin' : ''}`} />
                <span>Discover Another</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Footer */}
        <div className="mt-6 text-center mb-16">
          <p className="text-blue-200 text-sm">
            Exploring {BASE_DAPPS.length} dApps in the Base ecosystem
          </p>
          <div className="flex justify-center space-x-4 mt-2 text-xs text-blue-300">
            <span>🔷 Built on Base</span>
            <span>⚡ Lightning Fast</span>
            <span>💰 Low Fees</span>
          </div>
        </div>

        {/* MiniKit Footer */}
        <footer className="fixed bottom-4 left-0 right-0 flex items-center justify-center">
          <button
            type="button"
            className="px-4 py-2 bg-black/20 backdrop-blur-sm rounded-full text-white/60 text-xs font-medium"
            onClick={() => openUrl('https://base.org/builders/minikit')}
          >
            BUILT WITH MINIKIT
          </button>
        </footer>
      </div>
    </div>
  );
}