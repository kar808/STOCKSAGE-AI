import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authApi } from "@/src/lib/api";
import { TrendingUp, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function Auth({ onAuthChange }: { onAuthChange: () => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = isLogin ? await authApi.login({ email, password }) : await authApi.register({ email, password });
      localStorage.setItem("token", res.data.token);
      onAuthChange();
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4 overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/20 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0c0c0e] border border-zinc-800 rounded-2xl mb-4 shadow-2xl">
            <TrendingUp className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">StockSage <span className="text-primary NOT-italic">AI</span></h1>
          <p className="text-zinc-500 text-sm mt-2 font-medium tracking-wide">Next-gen algorithmic trading interface.</p>
        </div>

        <Card className="border-zinc-800 bg-[#0c0c0e]/80 backdrop-blur-3xl shadow-2xl rounded-3xl overflow-hidden">
          <div className="h-1.5 w-full bg-primary" />
          <CardHeader className="pt-8 text-center">
            <CardTitle className="text-xl font-black uppercase text-white">
              {isLogin ? "Neural Entry" : "Register Node"}
            </CardTitle>
            <CardDescription className="text-zinc-500">
              {isLogin ? "Authenticate to synchronize your portfolio." : "Begin your deep-learning market journey."}
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Protocol Handle</label>
                  <Input
                    type="email"
                    placeholder="email@terminal.com"
                    className="bg-zinc-900/50 border-zinc-800 focus:ring-primary h-12 rounded-xl text-white px-4"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Access Cipher</label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="bg-zinc-900/50 border-zinc-800 focus:ring-primary h-12 rounded-xl text-white px-4"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              {error && (
                <motion.p 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs text-rose-500 text-center font-bold bg-rose-500/10 p-3 rounded-lg border border-rose-500/20"
                >
                  {error}
                </motion.p>
              )}
              <Button type="submit" className="w-full group bg-primary text-black font-black uppercase h-12 rounded-xl shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] hover:shadow-primary/40 transition-all" disabled={loading}>
                {loading ? "Decrypting..." : isLogin ? "Initialize Session" : "Deploy Account"}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </form>

            <div className="mt-8 text-center border-t border-zinc-800/50 pt-6">
              <button
                type="button"
                className="text-xs font-black text-zinc-500 hover:text-primary transition-colors uppercase tracking-widest"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? "New user? Create terminal access" : "Existing node? Return to entry"}
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
