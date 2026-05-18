import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Briefcase, TrendingUp, LogOut, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { stocksApi } from "@/src/lib/api";

export default function Layout({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<any[]>([]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout();
    navigate("/auth");
  };

  const handleSearch = async (val: string) => {
    setSearch(val);
    if (val.length > 1) {
      try {
        const res = await stocksApi.search(val);
        setResults(res.data);
      } catch (e) {
        console.error(e);
      }
    } else {
      setResults([]);
    }
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    { icon: Briefcase, label: "Portfolio", path: "/portfolio" },
  ];

  return (
    <div className="min-h-screen bg-background text-zinc-100 font-sans flex flex-col">
      {/* Global Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-[#0c0c0e] sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-zinc-950" />
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase">
            STOCKSAGE <span className="text-primary font-black">AI</span>
          </h1>
        </div>

        <div className="flex-1 max-w-md mx-8 relative hidden md:block">
          <div className="relative group">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500 group-focus-within:text-primary transition-colors" />
            <input
              placeholder="Search ticker (e.g. NVDA)..."
              className="w-full bg-[#09090b] border border-zinc-800 rounded-md px-10 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <span className="absolute right-3 top-2.5 text-[10px] text-zinc-600 bg-zinc-900 border border-zinc-800 px-1 rounded">⌘K</span>
          </div>
          {results.length > 0 && (
            <div className="absolute top-12 left-0 right-0 bg-[#0c0c0e] border border-zinc-800 rounded-lg shadow-2xl z-50 overflow-hidden max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
              {results.map((r) => (
                <div
                  key={r.symbol}
                  className="p-3 hover:bg-zinc-800/50 cursor-pointer transition-colors border-b border-zinc-800/50 last:border-0"
                  onClick={() => {
                    navigate(`/stock/${r.symbol}`);
                    setResults([]);
                    setSearch("");
                  }}
                >
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-bold text-sm text-primary">{r.symbol}</span>
                    <span className="text-[10px] text-zinc-500 uppercase">{r.exchange}</span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">{r.shortname || r.longname}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <nav className="flex items-center gap-6">
          <div className="flex gap-4 text-sm font-medium">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`transition-colors hover:text-white ${
                  location.pathname === item.path ? "text-primary" : "text-zinc-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="h-4 w-[1px] bg-zinc-800 mx-2" />
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 hover:text-white" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto flex flex-col">
        <Outlet />
      </main>

      {/* Status Bar */}
      <footer className="h-8 bg-[#0c0c0e] border-t border-zinc-800 px-6 flex items-center justify-between text-[10px] text-zinc-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div> Market Open</span>
          <span className="hidden sm:inline">Gemini AI Analysis Ready</span>
          <span className="hidden sm:inline">LSTM Predictions v2.5</span>
        </div>
        <div className="flex gap-4">
          <span className="text-primary underline cursor-default">AI Disclaimer: Predictions are for informational use only</span>
        </div>
      </footer>
    </div>
  );
}
