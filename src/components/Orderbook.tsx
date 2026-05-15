"use client";
import { useEffect, useState } from 'react';

type Order = { price: string; amount: string; total: string; depth: number };

export default function Orderbook() {
  const [bids, setBids] = useState<Order[]>([]);
  const [asks, setAsks] = useState<Order[]>([]);
  const [flashId, setFlashId] = useState(0);
  const [currentPrice, setCurrentPrice] = useState('0.00');

  useEffect(() => {
    // Connect to Binance live Orderbook Depth stream (20 levels, 100ms updates)
    const ws = new WebSocket('wss://stream.binance.com:9443/ws/ethusdt@depth20@100ms');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (!data.bids || !data.asks) return;

      const processOrders = (orders: string[][]) => {
        let currentTotal = 0;
        return orders.slice(0, 12).map(([priceStr, amountStr]) => {
          const price = parseFloat(priceStr);
          const amount = parseFloat(amountStr);
          currentTotal += amount;
          return {
            price: price.toFixed(2),
            amount: amount.toFixed(4),
            total: currentTotal.toFixed(4),
            depth: Math.min(100, (currentTotal / 50) * 100) // Using 50 ETH as an arbitrary full-bar depth
          };
        });
      };

      const parsedBids = processOrders(data.bids);
      const parsedAsks = processOrders(data.asks).reverse(); // Reverse asks to show lowest price right above spread

      setBids(parsedBids);
      setAsks(parsedAsks);
      
      // Approximate current price by taking the middle of the spread
      if (data.asks[0] && data.bids[0]) {
        const spreadCenter = (parseFloat(data.asks[0][0]) + parseFloat(data.bids[0][0])) / 2;
        setCurrentPrice(spreadCenter.toFixed(2));
      }
      
      setFlashId(prev => (prev + 1) % 100); // keep it small to prevent overflow
    };

    return () => ws.close();
  }, []);

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Orderbook</h3>
        <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--neon-green)', color: '#000', borderRadius: '4px', fontWeight: 'bold' }}>LIVE</span>
      </div>
      
      <div style={{ flex: 1, overflowY: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <table className="ob-table">
          <thead>
            <tr>
              <th>Price (USDT)</th>
              <th style={{ textAlign: 'right' }}>Amount (ETH)</th>
              <th style={{ textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
        </table>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {/* Asks (Red) */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <table className="ob-table">
              <tbody>
                {asks.map((ask, i) => (
                  <tr key={`ask-${i}`} className={flashId % 2 === 0 ? "ob-row flash-down" : "ob-row"}>
                    <td style={{ position: 'relative' }}>
                      <div className="depth-bar depth-red" style={{ width: `${ask.depth}%` }}></div>
                      <span className="text-red">{ask.price}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>{ask.amount}</td>
                    <td style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>{ask.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Spread / Current Price */}
          <div style={{ padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', margin: '5px 0', textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }} className={flashId % 2 === 0 ? "text-green flash-up" : "text-green"}>
            {currentPrice} <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>${currentPrice}</span>
          </div>

          {/* Bids (Green) */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <table className="ob-table">
              <tbody>
                {bids.map((bid, i) => (
                  <tr key={`bid-${i}`} className={flashId % 2 !== 0 ? "ob-row flash-up" : "ob-row"}>
                    <td style={{ position: 'relative' }}>
                      <div className="depth-bar depth-green" style={{ width: `${bid.depth}%` }}></div>
                      <span className="text-green">{bid.price}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>{bid.amount}</td>
                    <td style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>{bid.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
