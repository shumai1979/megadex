"use client";

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';
import { http, createConfig, WagmiProvider } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { defineChain } from 'viem';
import { mainnet } from 'viem/chains';

export const megaEthTestnet = defineChain({
  id: 6343, // Official MegaETH Testnet Chain ID
  name: 'MegaETH Testnet',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://carrot.megaeth.com/rpc'] },
  },
  blockExplorers: {
    default: { name: 'MegaScan', url: 'https://megaeth-testnet-v2.blockscout.com' },
  },
  testnet: true,
});

export const config = createConfig({
  chains: [megaEthTestnet, mainnet],
  connectors: [injected()],
  transports: {
    [megaEthTestnet.id]: http(),
    [mainnet.id]: http(),
  },
});

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
