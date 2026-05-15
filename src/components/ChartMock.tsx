"use client";
import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CrosshairMode, CandlestickSeries } from 'lightweight-charts';

export default function ChartMock() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [currentPrice, setCurrentPrice] = useState<string>('0.00');
  const [priceChange, setPriceChange] = useState<string>('0.00');
  const [isPositive, setIsPositive] = useState<boolean>(true);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#888899',
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
        secondsVisible: false,
      },
      autoSize: true,
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff88',
      downColor: '#ff3366',
      borderVisible: false,
      wickUpColor: '#00ff88',
      wickDownColor: '#ff3366',
    });

    // 1. Fetch historical data to populate the chart initially
    fetch('https://api.binance.com/api/v3/klines?symbol=ETHUSDT&interval=1m&limit=100')
      .then(res => res.json())
      .then(data => {
        const cdata = data.map((d: any) => ({
          time: d[0] / 1000,
          open: parseFloat(d[1]),
          high: parseFloat(d[2]),
          low: parseFloat(d[3]),
          close: parseFloat(d[4]),
        }));
        candlestickSeries.setData(cdata);
        setCurrentPrice(parseFloat(data[data.length - 1][4]).toFixed(2));
      })
      .catch(err => console.error("Failed to fetch historical data", err));

    // 2. Connect to Binance WebSocket for REAL-TIME live updates
    const ws = new WebSocket('wss://stream.binance.com:9443/ws/ethusdt@kline_1m');

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const kline = message.k;

      candlestickSeries.update({
        time: kline.t / 1000 as any,
        open: parseFloat(kline.o),
        high: parseFloat(kline.h),
        low: parseFloat(kline.l),
        close: parseFloat(kline.c),
      });

      setCurrentPrice(parseFloat(kline.c).toFixed(2));
      
      // Calculate 24h change (approximation based on current vs open of the day, but we'll just show the difference between current and open of the current candle for visual effect, or better yet, fetch the 24hr ticker)
    };

    // 3. Fetch 24hr stats for the header
    fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT')
      .then(res => res.json())
      .then(data => {
        const change = parseFloat(data.priceChangePercent);
        setIsPositive(change >= 0);
        setPriceChange((change >= 0 ? '+' : '') + change.toFixed(2) + '%');
      });

    return () => {
      ws.close();
      chart.remove();
    };
  }, []);

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flex: 1 }}>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>ETH/USDT</h2>
          <span className={isPositive ? "text-green" : "text-red"} style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
            ${currentPrice}
          </span>
          <span style={{ fontSize: '0.8rem', padding: '2px 6px', background: 'var(--neon-green)', color: '#000', borderRadius: '4px', fontWeight: 'bold' }}>LIVE</span>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '20px' }}>
          <div>
            <div>24h Change</div>
            <div className={isPositive ? "text-green" : "text-red"}>{priceChange}</div>
          </div>
          <div>
            <div>Source</div>
            <div style={{ color: '#fff' }}>Binance API</div>
          </div>
        </div>
      </div>
      
      {/* Container for the TradingView Lightweight Chart */}
      <div 
        ref={chartContainerRef} 
        style={{ flex: 1, borderRadius: '8px', overflow: 'hidden' }} 
      />
    </div>
  );
}
