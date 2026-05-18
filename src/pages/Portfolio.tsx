import { useEffect, useState } from "react";
import { portfolioApi, stocksApi } from "@/src/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Plus, Trash2, AlertTriangle, Briefcase, TrendingUp, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newTicker, setNewTicker] = useState("");
  const [newShares, setNewShares] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const fetchPortfolio = async () => {
    setLoading(true);
    try {
      const [pRes, aRes] = await Promise.all([portfolioApi.get(), portfolioApi.getAnalysis()]);
      setPortfolio(pRes.data);
      setAnalysis(aRes.data);
    } catch (err) {
      console.error("Portfolio fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleSearch = async (val: string) => {
    setNewTicker(val);
    if (val.length > 1) {
      const res = await stocksApi.search(val);
      setSearchResults(res.data);
    } else {
      setSearchResults([]);
    }
  };

  const handleAdd = async () => {
    await portfolioApi.add({
      ticker: newTicker,
      shares: parseFloat(newShares),
      buyPrice: parseFloat(newPrice),
    });
    setNewTicker("");
    setNewShares("");
    setNewPrice("");
    setSearchResults([]);
    fetchPortfolio();
  };

  const handleRemove = async (id: number) => {
    await portfolioApi.remove(id);
    fetchPortfolio();
  };

  const COLORS = ["#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#3b82f6", "#06b6d4"];

  const pieData = analysis?.allocation?.map((a: any) => ({
    name: a.ticker,
    value: a.weight,
  })) || [];

  return (
    <div className="flex-1 overflow-auto p-6 space-y-8 bg-[#09090b]">
      <div className="flex justify-between items-center bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 shadow-2xl">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">Vault Portfolio</h1>
          <p className="text-zinc-500 text-sm font-medium">Manage your institutional-grade positions.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="font-black bg-primary text-black hover:bg-primary/90 rounded-full px-6">
              <Plus className="h-4 w-4 mr-2" />
              Allocate Capital
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#0c0c0e] border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-black uppercase">Open New Position</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="relative">
                <Input
                  placeholder="Ticker (e.g. AAPL)"
                  className="bg-zinc-900 border-zinc-800 focus:ring-primary"
                  value={newTicker}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                {searchResults.length > 0 && (
                   <div className="absolute top-12 left-0 right-0 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 max-h-40 overflow-y-auto">
                      {searchResults.map(r => (
                        <div 
                          key={r.symbol} 
                          className="p-3 hover:bg-zinc-800 cursor-pointer text-sm border-b border-zinc-800/50 last:border-0"
                          onClick={() => { setNewTicker(r.symbol); setSearchResults([]); }}
                        >
                          <span className="font-bold text-primary">{r.symbol}</span> - <span className="text-zinc-400">{r.shortname}</span>
                        </div>
                      ))}
                   </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Volume (Shares)"
                  className="bg-zinc-900 border-zinc-800 focus:ring-primary"
                  value={newShares}
                  onChange={(e) => setNewShares(e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Cost Basis ($)"
                  className="bg-zinc-900 border-zinc-800 focus:ring-primary"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </div>
              <Button className="w-full bg-primary text-black font-black uppercase h-12 rounded-xl" onClick={handleAdd}>Confirm Position</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <Card className="bg-[#0c0c0e] border-zinc-800 shadow-2xl overflow-hidden rounded-2xl">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-xs font-black text-zinc-500 uppercase tracking-widest">Active Ledger</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-zinc-800 bg-zinc-900/20">
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Asset</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Shares</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Price</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Total</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Profit/Loss</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {portfolio.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center text-zinc-600 italic text-sm">
                        No active positions in the ledger. Use "Allocate Capital" to begin.
                      </td>
                    </tr>
                  ) : (
                    portfolio.map((p) => {
                      const currentVal = p.shares * p.currentPrice;
                      const costBasis = p.shares * p.buyPrice;
                      const totalReturn = currentVal - costBasis;
                      const returnPercent = (totalReturn / costBasis) * 100;
                      return (
                        <tr key={p.id} className="hover:bg-zinc-800/10 transition-colors group">
                          <td className="px-6 py-4 font-black text-white group-hover:text-primary transition-colors">{p.ticker}</td>
                          <td className="px-6 py-4 text-right font-mono text-sm text-zinc-400">{p.shares}</td>
                          <td className="px-6 py-4 text-right font-mono text-sm text-zinc-400">${p.currentPrice?.toFixed(2)}</td>
                          <td className="px-6 py-4 text-right font-mono text-sm font-bold text-white">${currentVal.toLocaleString()}</td>
                          <td className="px-6 py-4 text-right">
                             <div className={`inline-flex items-center gap-1 font-black px-2 py-0.5 rounded text-[10px] ${totalReturn >= 0 ? "bg-primary/10 text-primary" : "bg-rose-500/10 text-rose-500"}`}>
                                {totalReturn >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                {returnPercent.toFixed(2)}%
                             </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-full" onClick={() => handleRemove(p.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-[#0c0c0e] border-zinc-800 shadow-2xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-xs font-black text-zinc-500 uppercase tracking-widest">Asset Allocation</CardTitle>
            </CardHeader>
            <CardContent className="h-64 pt-6">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      stroke="none"
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0c0c0e', border: '1px solid #27272a', borderRadius: '12px' }}
                      itemStyle={{ fontSize: '12px' }}
                      formatter={(val: number) => [`${val.toFixed(2)}%`, 'Weight']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-600 text-xs text-center border-2 border-dashed border-zinc-800 rounded-xl">
                  Add assets to generate<br/>allocation intelligence.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#0c0c0e] border-zinc-800 shadow-2xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-xs font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                AI REBALANCING SIGNAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {analysis?.recommendations.length > 0 ? (
                analysis.recommendations.map((rec: any, i: number) => (
                  <div key={i} className="p-4 bg-primary/5 border border-primary/20 rounded-xl text-xs text-primary font-medium leading-relaxed flex gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary mt-1 shrink-0 animate-pulse" />
                    {rec.message}
                  </div>
                ))
              ) : (
                <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl text-xs text-zinc-500 font-medium leading-relaxed italic">
                  Portfolio architecture is currently optimal. No algorithmic rebalancing required.
                </div>
              )}

              <div className="pt-6 border-t border-zinc-800">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-zinc-500 uppercase">Capital value</span>
                  <span className="text-xl font-black font-mono text-white">${analysis?.totalValue?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
