import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { watchlistApi, portfolioApi, stocksApi } from "@/src/lib/api";
import { TrendingUp, TrendingDown, Star, PieChart as PieChartIcon, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [wRes, pRes] = await Promise.all([watchlistApi.get(), portfolioApi.get()]);
        setWatchlist(wRes.data);
        setPortfolio(pRes.data);
      } catch (err) {
        console.error("Dashboard data fetch error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalPortfolioValue = portfolio.reduce((sum, p) => sum + p.shares * p.currentPrice, 0);
  const totalChange = portfolio.reduce((sum, p) => sum + (p.shares * p.currentPrice * (p.changePercent / 100)), 0);
  const avgChangePercent = totalPortfolioValue > 0 ? (totalChange / totalPortfolioValue) * 100 : 0;

  return (
    <div className="flex-1 overflow-auto p-6 space-y-8 bg-[#09090b]">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-white uppercase">Market Dashboard</h2>
          <p className="text-zinc-500 text-sm font-medium">Real-time AI insights and portfolio performance.</p>
        </div>
        <div className="flex gap-2">
           <Badge variant="outline" className="border-zinc-800 bg-zinc-900 text-zinc-400">V2.5 ENGINE</Badge>
           <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">LIVE DATA</Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#0c0c0e] border-zinc-800 shadow-xl overflow-hidden group">
          <div className="h-1 w-full bg-primary/20 group-hover:bg-primary transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Net Worth</CardTitle>
            <PieChartIcon className="h-4 w-4 text-zinc-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-white">${totalPortfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className={`flex items-center gap-1 text-xs font-bold mt-1 ${avgChangePercent >= 0 ? "text-primary" : "text-rose-500"}`}>
              {avgChangePercent >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {avgChangePercent >= 0 ? "+" : ""}{avgChangePercent.toFixed(2)}% TODAY
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0c0c0e] border-zinc-800 shadow-xl overflow-hidden group">
          <div className="h-1 w-full bg-zinc-800 group-hover:bg-zinc-600 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Watchlist</CardTitle>
            <Star className="h-4 w-4 text-zinc-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-white">{watchlist.length} Tickers</div>
            <p className="text-xs text-zinc-500 font-medium mt-1">Monitoring for AI triggers</p>
          </CardContent>
        </Card>

        <Card className="bg-[#0c0c0e] border-zinc-800 shadow-xl overflow-hidden group">
          <div className="h-1 w-full bg-indigo-500/20 group-hover:bg-indigo-500 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold text-zinc-500 uppercase tracking-widest">AI Sentiment</CardTitle>
            <TrendingUp className="h-4 w-4 text-zinc-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-primary uppercase">Bullish</div>
            <p className="text-xs text-zinc-500 font-medium mt-1">High confidence signal active</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Watchlist */}
        <section className="lg:col-span-5 space-y-4">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
            <Star className="h-4 w-4 text-primary fill-primary" />
            Watchlist Priority
          </h3>
          <div className="space-y-2">
            {watchlist.length === 0 ? (
              <div className="p-12 border-2 border-dashed border-zinc-800 rounded-xl text-center text-zinc-600">
                <Search className="h-8 w-8 mx-auto mb-4 opacity-20" />
                <p className="text-sm font-medium">Monitoring systems idle.</p>
              </div>
            ) : (
              watchlist.map((item) => (
                <Link
                  key={item.ticker}
                  to={`/stock/${item.ticker}`}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#0c0c0e] border border-zinc-800 hover:border-primary/50 hover:bg-zinc-800/30 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-lg font-black text-sm group-hover:text-primary transition-colors">
                      {item.ticker}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-white">${item.price?.toFixed(2)}</p>
                    <div className={`text-[10px] font-black px-2 py-0.5 rounded ${item.change >= 0 ? "bg-primary/10 text-primary" : "bg-rose-500/10 text-rose-500"}`}>
                      {item.change >= 0 ? "+" : ""}{item.change?.toFixed(2)}%
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Portfolio Mini Table */}
        <section className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
             <div className="h-4 w-1 bg-primary rounded-full"></div>
            Core Portfolio Positions
          </h3>
          <div className="bg-[#0c0c0e] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/50">
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Asset</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Shares</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Market Value</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">24H Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {portfolio.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-600 italic text-sm">
                        No positions found in the local repository.
                      </td>
                    </tr>
                  ) : (
                    portfolio.slice(0, 8).map((item) => (
                      <tr key={item.id} className="hover:bg-zinc-800/20 transition-colors">
                        <td className="px-6 py-4">
                          <Link to={`/stock/${item.ticker}`} className="font-black text-sm text-white hover:text-primary transition-colors">{item.ticker}</Link>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-sm text-zinc-400">{item.shares}</td>
                        <td className="px-6 py-4 text-right font-mono text-sm font-bold text-white">${(item.shares * item.currentPrice).toLocaleString()}</td>
                        <td className="px-6 py-4 text-right">
                           <span className={`text-[10px] font-black px-2 py-0.5 rounded ${item.changePercent >= 0 ? "bg-primary/10 text-primary" : "bg-rose-500/10 text-rose-500"}`}>
                            {item.changePercent >= 0 ? "+" : ""}{item.changePercent?.toFixed(2)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {portfolio.length > 8 && (
              <div className="px-6 py-3 bg-zinc-900/30 border-t border-zinc-800 text-center">
                 <Link to="/portfolio" className="text-[10px] font-black text-zinc-500 uppercase tracking-wider hover:text-primary transition-colors">View All {portfolio.length} Positions</Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function BriefcaseIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <rect width="20" height="14" x="2" y="6" rx="2" />
    </svg>
  );
}
