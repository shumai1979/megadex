import Orderbook from "@/components/Orderbook";
import TradingForm from "@/components/TradingForm";
import ChartMock from "@/components/ChartMock";

export default function Home() {
  return (
    <main className="dex-grid">
      <section>
        <Orderbook />
      </section>
      
      <section>
        <ChartMock />
      </section>
      
      <section>
        <TradingForm />
      </section>
    </main>
  );
}
