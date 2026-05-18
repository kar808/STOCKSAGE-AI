import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { stocksApi, watchlistApi } from "@/src/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, TrendingUp, TrendingDown, Info, AlertTriangle, Newspaper } from "lucide-react";
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area } from "recharts";
import { motion } from "motion/react";
import { format } from "date-fns";

export default function StockAnalysis() {
  const { ticker } = useParams<{ ticker: string }>();
  const [quote, setQuote] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [analysis, setAnalysis] = useState<any>(null);
  const [forecast, setForecast] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    if (!ticker) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [qRes, hRes, aRes, fRes, wRes] = await Promise.all([
          stocksApi.getQuote(ticker),
          stocksApi.getHistory(ticker, "90d"),
          stocksApi.getAnalysis(ticker),
          stocksApi.getForecast(ticker),
          watchlistApi.get()
        ]);
        setQuote(qRes.data);
        setHistory(hRes.data);
        setAnalysis(aRes.data);
        setForecast(fRes.data);
        setInWatchlist(wRes.data.some((i: any) => i.ticker === ticker));
      } catch (err) {
        console.error("Failed to fetch stock data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [ticker]);

  const handleWatchlist = async () => {
    if (inWatchlist) {
      await watchlistApi.remove(ticker!);
      setInWatchlist(false);
    } else {
      await watchlistApi.add(ticker!);
      setInWatchlist(true);
    }
  };

  if (loading) return <LoadingSkeleton />;

  const chartData = history.map((d: any) => ({
    date: format(new Date(d.date), "MMM dd"),
    price: d.close,
  }));

  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-[#09090b]">
      {/* Central Content: Chart & Technicals */}
      <section className="md:col-span-8 lg:col-span-9 flex flex-col border-r border-zinc-800">
        {/* Stock Overview Bar */}
        <div className="px-6 py-6 flex flex-col md:flex-row items-start md:items-end justify-between border-b border-zinc-800 bg-[#0c0c0e]/50">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-black tracking-tighter text-white">{ticker}</span>
              <span className="px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-black rounded uppercase">{quote?.exchange}</span>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-yellow-500" onClick={handleWatchlist}>
                <Star className={`h-5 w-5 ${inWatchlist ? "fill-yellow-500 text-yellow-500" : ""}`} />
              </Button>
            </div>
            <div className="text-sm font-medium text-zinc-400 mt-1">{quote?.longName || quote?.shortName} — {quote?.quoteType}</div>
          </div>
          
          <div className="flex gap-8 mt-4 md:mt-0">
            <div className="text-right">
              <div className="text-3xl font-black font-mono text-white">${quote?.regularMarketPrice?.toFixed(2)}</div>
              <div className={`flex items-center justify-end gap-1 text-sm font-bold ${quote?.regularMarketChangePercent >= 0 ? "text-primary" : "text-rose-500"}`}>
                {quote?.regularMarketChangePercent >= 0 ? "+" : ""}{quote?.regularMarketChangePercent?.toFixed(2)}%
              </div>
            </div>
            <div className="hidden lg:flex gap-6 border-l border-zinc-800 pl-6">
              <div className="text-right">
                <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">RSI (14)</div>
                <div className={`text-sm font-bold font-mono ${analysis?.rsi > 70 ? "text-rose-400" : analysis?.rsi < 30 ? "text-primary" : "text-zinc-300"}`}>
                  {analysis?.rsi?.toFixed(1)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">SMA (50)</div>
                <div className="text-sm font-bold font-mono text-zinc-300">
                  ${analysis?.sma50?.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Chart Area */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
          <Card className="bg-[#0c0c0e] border-zinc-800 shadow-2xl overflow-hidden min-h-[400px]">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/20">
               <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Historical Performance (90D)</span>
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-[10px] font-bold text-zinc-400">PRICE ACTION</span>
               </div>
            </div>
            <div className="h-[350px] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" vertical={false} />
                  <XAxis dataKey="date" stroke="#3f3f46" fontSize={10} tickMargin={10} minTickGap={30} axisLine={false} tickLine={false} />
                  <YAxis stroke="#3f3f46" fontSize={10} domain={['auto', 'auto']} axisLine={false} tickLine={false} mirror />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0c0c0e', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="price" stroke="var(--primary)" strokeWidth={3} fill="url(#colorPrice)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Forecast Grid */}
          <section className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  LSTM AI Forecast Matrix
                </h3>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {forecast.map((f, i) => (
                  <div key={i} className="bg-[#0c0c0e] border border-zinc-800 p-4 rounded-xl text-center group hover:border-indigo-500/50 transition-all shadow-lg">
                    <p className="text-[10px] text-zinc-500 font-black uppercase mb-2">T+{i+1} DAY</p>
                    <p className="font-mono text-base font-black text-indigo-400">${f.toFixed(2)}</p>
                    <div className="mt-2 h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500/50" style={{ width: `${60 + i * 5}%` }} />
                    </div>
                  </div>
                ))}
             </div>
          </section>
        </div>
      </section>

      {/* Right Sidebar: AI Analysis */}
      <aside className="md:col-span-4 lg:col-span-3 bg-[#0c0c0e] p-6 flex flex-col gap-8 overflow-y-auto border-l border-zinc-800">
        {/* Recommendation Badge */}
        <div className={`p-6 rounded-2xl border ${analysis?.recommendation.includes("Buy") ? "bg-primary/5 border-primary/20" : "bg-rose-500/5 border-rose-500/20"}`}>
          <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${analysis?.recommendation.includes("Buy") ? "text-primary" : "text-rose-500"}`}>AI Signal Strength</div>
          <div className="text-3xl font-black text-white">{analysis?.recommendation}</div>
          <div className="mt-4 flex justify-between items-center bg-black/20 p-2 rounded-lg border border-white/5">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Confidence</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded ${analysis?.confidence === "High" ? "bg-primary text-black" : "bg-zinc-800 text-zinc-300"}`}>
              {analysis?.confidence}
            </span>
          </div>
        </div>

        {/* Key Reasonings */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Critical Drivers</h3>
          <ul className="space-y-4">
            {analysis?.key_factors.map((f: string, i: number) => (
              <li key={i} className="flex gap-3">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <p className="text-xs text-zinc-300 leading-relaxed font-medium">{f}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Risk & Sentiment */}
        <div className="space-y-6">
           <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-black text-zinc-500 uppercase">Risk Level</span>
                <Badge variant="outline" className={`text-[10px] font-black ${analysis?.risk_level === "High" ? "border-rose-500 text-rose-500 bg-rose-500/10" : "border-zinc-700 text-zinc-400"}`}>
                  {analysis?.risk_level}
                </Badge>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed italic line-clamp-3">
                "{analysis?.summary}"
              </p>
           </div>

           <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-zinc-500 uppercase">Market Sentiment</span>
                <span className="text-[10px] font-bold text-primary">{analysis?.news_sentiment}</span>
              </div>
              <div className="flex gap-1 h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                 <div className="flex-1 bg-primary rounded-full" style={{ opacity: analysis?.news_sentiment === "Bullish" ? 1 : 0.2 }} />
                 <div className="flex-1 bg-zinc-700 rounded-full" />
                 <div className="flex-1 bg-rose-500 rounded-full" style={{ opacity: analysis?.news_sentiment === "Bearish" ? 1 : 0.2 }} />
              </div>
           </div>
        </div>
      </aside>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex-1 grid grid-cols-12 overflow-hidden bg-[#09090b]">
      <div className="col-span-9 p-8 space-y-8">
        <div className="flex justify-between items-end">
          <Skeleton className="h-12 w-64 bg-zinc-900" />
          <Skeleton className="h-12 w-48 bg-zinc-900" />
        </div>
        <Skeleton className="h-[500px] w-full bg-zinc-900 rounded-2xl" />
      </div>
      <div className="col-span-3 p-8 border-l border-zinc-800 space-y-8">
        <Skeleton className="h-32 w-full bg-zinc-900 rounded-2xl" />
        <Skeleton className="h-64 w-full bg-zinc-900 rounded-2xl" />
      </div>
    </div>
  );
}
