"use client";

import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { megaEthTestnet } from './Providers';

export default function ConnectButton() {
  const { address, isConnected, chainId } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();

  if (isConnected && address) {
    if (chainId !== megaEthTestnet.id) {
      return (
        <button 
          className="btn-primary" 
          style={{ borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }}
          onClick={() => switchChain({ chainId: megaEthTestnet.id })}
        >
          Switch to MegaETH
        </button>
      );
    }

    return (
      <button 
        className="btn-primary" 
        style={{ borderColor: 'var(--neon-green)', color: 'var(--neon-green)' }}
        onClick={() => disconnect()}
      >
        {address.slice(0, 6)}...{address.slice(-4)}
      </button>
    );
  }

  return (
    <button 
      className="btn-primary"
      onClick={() => connect({ connector: injected() })}
    >
      Connect Wallet
    </button>
  );
}
