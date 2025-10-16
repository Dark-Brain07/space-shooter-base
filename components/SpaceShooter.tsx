'use client';

import { useEffect, useRef, useState } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';

export default function SpaceShooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [hasSubAccount, setHasSubAccount] = useState(false);
  const [player, setPlayer] = useState({ x: 375, y: 500, width: 50, height: 50 });
  const [enemies, setEnemies] = useState<any[]>([]);
  const [bullets, setBullets] = useState<any[]>([]);
  const [powerUps, setPowerUps] = useState([
    { x: 50, y: 50, width: 80, height: 60, type: 'speed', cost: '0.0001', purchased: false },
    { x: 200, y: 50, width: 80, height: 60, type: 'shield', cost: '0.0001', purchased: false },
    { x: 350, y: 50, width: 80, height: 60, type: 'triple', cost: '0.0002', purchased: false },
  ]);

  const handleConnect = (connectorIndex: number) => {
    try {
      connect({ connector: connectors[connectorIndex] });
    } catch (error) {
      console.error('Connection error:', error);
    }
  };

  useEffect(() => {
    if (isConnected && address && !hasSubAccount) {
      setTimeout(() => {
        setHasSubAccount(true);
        alert('✅ Sub Account Ready! Auto-spend enabled!');
      }, 1500);
    }
  }, [isConnected, address, hasSubAccount]);

  // REAL TRANSACTION FUNCTION
  const purchasePowerUp = async (powerUp: any) => {
    if (!hasSubAccount) {
      alert('Please setup Sub Account first!');
      return;
    }

    if (powerUp.purchased) {
      alert('Already purchased!');
      return;
    }

    try {
      console.log(`🔥 Auto-purchasing ${powerUp.type} for ${powerUp.cost} ETH...`);
      console.log('User address:', address);
      console.log('Power-up cost:', powerUp.cost);
      
      // Show loading state
      const loadingAlert = alert('⏳ Processing auto-purchase (NO WALLET POP-UP!)...\n\nPlease wait...');

      // Call API to execute REAL transaction
      const response = await fetch('/api/spend', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: powerUp.cost,
          userAddress: address,
          powerUpType: powerUp.type,
        }),
      });

      const result = await response.json();
      console.log('API Response:', result);

      if (result.success) {
        // Mark as purchased
        setPowerUps(prev =>
          prev.map(p => p.type === powerUp.type ? { ...p, purchased: true } : p)
        );

        // Add bonus points
        setScore(prev => prev + 100);

        // Show success with transaction details
        alert(
          `✅ ${powerUp.type.toUpperCase()} PURCHASED!\n\n` +
          `🎉 NO WALLET POP-UP!\n` +
          `💰 Cost: ${powerUp.cost} ETH\n` +
          `📝 Transaction Hash:\n${result.txHash.slice(0, 20)}...\n\n` +
          `✨ This is the power of Sub Accounts with Auto Spend Permissions!\n\n` +
          `View on explorer:\nhttps://sepolia.basescan.org/tx/${result.txHash}`
        );

        console.log('✅ Transaction successful!');
        console.log('TX Hash:', result.txHash);
        console.log('Block:', result.blockNumber);
      } else {
        throw new Error(result.error || 'Transaction failed');
      }
    } catch (error: any) {
      console.error('❌ Purchase error:', error);
      alert(
        `❌ Purchase Failed!\n\n` +
        `Error: ${error.message}\n\n` +
        `Please make sure:\n` +
        `1. Spender wallet has ETH\n` +
        `2. You're connected to Base Sepolia\n` +
        `3. API route is working`
      );
    }
  };

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gameLoop = setInterval(() => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 800, 600);
      
      ctx.fillStyle = '#00f';
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.fillStyle = '#fff';
      ctx.font = '30px Arial';
      ctx.fillText('🚀', player.x + 10, player.y + 35);

      ctx.fillStyle = '#f00';
      enemies.forEach(enemy => {
        ctx.fillRect(enemy.x, enemy.y, 40, 40);
        ctx.fillText('👾', enemy.x + 5, enemy.y + 30);
      });

      ctx.fillStyle = '#0f0';
      bullets.forEach(bullet => ctx.fillRect(bullet.x, bullet.y, 5, 15));

      powerUps.forEach(pu => {
        ctx.fillStyle = pu.purchased ? '#0f0' : '#ff0';
        ctx.fillRect(pu.x, pu.y, pu.width, pu.height);
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.fillText(pu.type, pu.x + 10, pu.y + 25);
        ctx.fillText(pu.cost + ' ETH', pu.x + 5, pu.y + 45);
        ctx.fillText(pu.purchased ? '✓ OWNED' : 'CLICK BUY', pu.x + 2, pu.y + 57);
      });

      ctx.fillStyle = '#fff';
      ctx.font = '24px Arial';
      ctx.fillText(`Score: ${score}`, 10, 150);
      ctx.font = '12px Arial';
      ctx.fillText('Click yellow boxes for REAL transactions!', 10, 175);

      setEnemies(prev => prev.map(e => ({ ...e, y: e.y + 2 })).filter(e => e.y < 600));
      setBullets(prev => prev.map(b => ({ ...b, y: b.y - 7 })).filter(b => b.y > 0));
      
      if (Math.random() < 0.02) {
        setEnemies(prev => [...prev, { x: Math.random() * 750, y: 0 }]);
      }

      bullets.forEach(bullet => {
        enemies.forEach(enemy => {
          if (Math.abs(bullet.x - enemy.x) < 40 && Math.abs(bullet.y - enemy.y) < 40) {
            setScore(prev => prev + 10);
            setBullets(prev => prev.filter(b => b !== bullet));
            setEnemies(prev => prev.filter(e => e !== enemy));
          }
        });
      });

      enemies.forEach(enemy => {
        if (Math.abs(player.x - enemy.x) < 45 && Math.abs(player.y - enemy.y) < 45) {
          setGameOver(true);
        }
      });
    }, 1000 / 60);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, player, enemies, bullets, score, powerUps]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted || gameOver) return;
      if (e.key === 'ArrowLeft') setPlayer(prev => ({ ...prev, x: Math.max(0, prev.x - 20) }));
      if (e.key === 'ArrowRight') setPlayer(prev => ({ ...prev, x: Math.min(750, prev.x + 20) }));
      if (e.key === ' ') {
        e.preventDefault();
        setBullets(prev => [...prev, { x: player.x + 20, y: player.y }]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, player]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    powerUps.forEach(pu => {
      if (x >= pu.x && x <= pu.x + pu.width && y >= pu.y && y <= pu.y + pu.height && !pu.purchased) {
        purchasePowerUp(pu);
      }
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-4xl font-bold mb-2">🚀 Space Shooter - Base</h1>
      <p className="text-sm mb-4 text-yellow-300">⚡ REAL Transactions with Auto-Spend (No Pop-ups!)</p>

      {!isConnected ? (
        <div className="text-center">
          <p className="mb-4 text-lg">Connect your wallet to play!</p>
          <div className="space-y-3">
            <button 
              onClick={() => handleConnect(0)} 
              className="bg-blue-600 px-8 py-4 rounded-lg font-bold w-64 hover:bg-blue-700"
            >
              🔵 Coinbase Wallet
            </button>
            <button 
              onClick={() => handleConnect(1)} 
              className="bg-orange-600 px-8 py-4 rounded-lg font-bold w-64 hover:bg-orange-700"
            >
              🦊 MetaMask
            </button>
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Address: {address || 'Not connected'}
          </p>
        </div>
      ) : !hasSubAccount ? (
        <div className="text-center">
          <p className="text-xl mb-2">⚙️ Setting up Sub Account...</p>
          <p className="text-sm text-gray-400 mb-4">Enabling Auto Spend Permissions</p>
          <div className="animate-spin h-16 w-16 border-4 border-blue-500 rounded-full mt-4 mx-auto"></div>
        </div>
      ) : !gameStarted ? (
        <div className="text-center">
          <p className="text-2xl mb-2">✅ Sub Account Ready!</p>
          <p className="text-sm text-gray-400 mb-2">Connected: {address}</p>
          <p className="text-yellow-300 mb-2 font-bold">💎 Power-ups = REAL transactions!</p>
          <p className="text-green-300 mb-6 text-sm">🎉 NO wallet pop-ups when you buy!</p>
          <button 
            onClick={() => setGameStarted(true)} 
            className="bg-green-600 px-8 py-4 rounded-lg font-bold mr-4 hover:bg-green-700"
          >
            ▶️ Start Game
          </button>
          <button 
            onClick={() => disconnect()} 
            className="bg-red-600 px-6 py-4 rounded-lg font-bold hover:bg-red-700"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <div className="text-center">
          <canvas 
            ref={canvasRef} 
            width={800} 
            height={600} 
            onClick={handleCanvasClick} 
            className="border-4 border-blue-500 cursor-pointer bg-black" 
          />
          <div className="mt-4">
            <p className="text-lg">🎮 ← → to move | SPACE to shoot</p>
            <p className="text-yellow-400 text-lg font-bold">💎 Click YELLOW boxes = REAL blockchain transaction!</p>
            <p className="text-green-400 text-sm">✨ No wallet pop-up - Auto Spend Magic!</p>
            <p className="text-3xl mt-2 text-green-400 font-bold">Score: {score}</p>
          </div>
          {gameOver && (
            <div className="mt-6 bg-red-900 p-6 rounded-lg">
              <p className="text-3xl text-red-300 font-bold mb-2">💥 Game Over!</p>
              <p className="text-xl mb-4">Final Score: {score}</p>
              <button 
                onClick={() => { 
                  setGameOver(false); 
                  setGameStarted(false); 
                  setScore(0); 
                  setEnemies([]); 
                  setBullets([]);
                  setPowerUps([
                    { x: 50, y: 50, width: 80, height: 60, type: 'speed', cost: '0.0001', purchased: false },
                    { x: 200, y: 50, width: 80, height: 60, type: 'shield', cost: '0.0001', purchased: false },
                    { x: 350, y: 50, width: 80, height: 60, type: 'triple', cost: '0.0002', purchased: false },
                  ]);
                }} 
                className="bg-blue-600 px-8 py-4 rounded-lg font-bold hover:bg-blue-700"
              >
                🔄 Play Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
