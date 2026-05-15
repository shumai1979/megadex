"use client";
import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useAccount, useChainId, useSwitchChain } from 'wagmi';
import { parseUnits } from 'viem';
import { DEX_ADDRESS, DEX_ABI } from '@/config/contracts';
import { megaEthTestnet } from './Providers';

export default function TradingForm() {
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [price, setPrice] = useState('3452.50');
  const [amount, setAmount] = useState('');
  
  const { isConnected, chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  
  const { data: hash, writeContract, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const isWrongNetwork = isConnected && chainId !== megaEthTestnet.id;

  const handleTrade = () => {
    if (!isConnected) return;
    
    if (isWrongNetwork) {
      switchChain({ chainId: megaEthTestnet.id });
      return;
    }

    if (!amount) return;
    
    // Convert to smart contract readable uint256
    const priceWei = parseUnits(price, 18);
    const amountWei = parseUnits(amount, 18);
    
    writeContract({
      address: DEX_ADDRESS,
      abi: DEX_ABI,
      functionName: 'placeLimitOrder',
      args: [side === 'buy', priceWei, amountWei],
    });
  };

  const total = (parseFloat(price || '0') * parseFloat(amount || '0')).toFixed(2);

  // Determine button text and styles
  let btnText = side === 'buy' ? 'Buy ETH' : 'Sell ETH';
  let btnDisabled = isPending || isConfirming || !isConnected;
  let btnOpacity = (isPending || isConfirming || !isConnected) ? 0.5 : 1;
  let btnBg = side === 'buy' ? 'var(--neon-green)' : 'var(--neon-red)';
  let btnColor = '#000';

  if (!isConnected) {
    btnText = 'Connect Wallet First';
  } else if (isWrongNetwork) {
    btnText = 'Switch to MegaETH to Trade';
    btnBg = 'transparent';
    btnColor = 'var(--neon-red)';
    btnDisabled = false; // Allow clicking to switch network
    btnOpacity = 1;
  } else if (isPending) {
    btnText = 'Confirm in Wallet...';
  } else if (isConfirming) {
    btnText = 'Waiting for 10ms block...';
  }

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button 
          style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', background: side === 'buy' ? 'rgba(0, 255, 136, 0.2)' : 'transparent', color: side === 'buy' ? 'var(--neon-green)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 'bold' }}
          onClick={() => setSide('buy')}
        >
          Buy
        </button>
        <button 
          style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', background: side === 'sell' ? 'rgba(255, 51, 102, 0.2)' : 'transparent', color: side === 'sell' ? 'var(--neon-red)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 'bold' }}
          onClick={() => setSide('sell')}
        >
          Sell
        </button>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        <span style={{ cursor: 'pointer', color: orderType === 'limit' ? '#fff' : '' }} onClick={() => setOrderType('limit')}>Limit</span>
        <span style={{ cursor: 'pointer', color: orderType === 'market' ? '#fff' : '' }} onClick={() => setOrderType('market')}>Market</span>
      </div>

      <div style={{ marginBottom: '20px' }}>
        {orderType === 'limit' && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Price (USDT)</label>
            <input 
              type="text" 
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: '6px', color: '#fff', fontSize: '1rem', outline: 'none' }} 
            />
          </div>
        )}
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Amount (ETH)</label>
          <input 
            type="number" 
            placeholder="0.00" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: '6px', color: '#fff', fontSize: '1rem', outline: 'none' }} 
          />
        </div>

        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>
            <span>Total</span>
            <span>{total} USDT</span>
          </div>
        </div>
      </div>

      <button 
        className={isWrongNetwork ? "btn-primary wrong-network" : "btn-primary"} 
        onClick={handleTrade}
        disabled={btnDisabled}
        style={{ width: '100%', padding: '15px', background: btnBg, color: btnColor, border: isWrongNetwork ? '1px solid var(--neon-red)' : 'none', fontSize: '1rem', opacity: btnOpacity }}
      >
        {btnText}
      </button>

      {isConfirmed && !isWrongNetwork && (
        <div style={{ marginTop: '15px', fontSize: '0.85rem', color: 'var(--neon-green)', textAlign: 'center' }} className="flash-up">
          ✓ Order confirmed on MegaETH!
        </div>
      )}
    </div>
  );
}
