'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/supabase/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(email, password);

    setLoading(false);

    if (error) {
      setError('Ongeldige inloggegevens. Probeer opnieuw.');
    } else {
      router.replace(returnUrl);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white px-4">
      <div className="w-full max-w-md border border-white/10 rounded-2xl p-8 bg-white/[0.02]">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#c8102e]/10 mb-6 mx-auto">
          <Lock className="w-6 h-6 text-[#c8102e]" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">Admin login</h1>
        <p className="text-zinc-500 text-center text-sm mb-6">
          CarStore<span className="text-[#c8102e]">Parts</span> beheerpaneel
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">E-mail</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="info@carstoreparts.nl"
              className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">Wachtwoord</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c8102e] hover:bg-[#a00d24] text-black font-bold py-6"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Inloggen'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
