'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { lookupRdwVehicle, normalizeKenteken, RdwVehicle } from '@/lib/rdw';
import { Search, Car, Wrench } from 'lucide-react';
import { gsap } from 'gsap';

interface KentekenSearchProps {
  variant?: 'hero' | 'compact';
}

export function KentekenSearch({ variant = 'compact' }: KentekenSearchProps) {
  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [vehicle, setVehicle] = useState<RdwVehicle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wrapperRef.current && variant === 'hero') {
      gsap.fromTo(
        wrapperRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.4 }
      );
    }
  }, [variant]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setVehicle(null);

    const normalized = normalizeKenteken(plate);
    if (normalized.length < 4) {
      setError('Voer een geldig kenteken in');
      return;
    }

    setLoading(true);
    try {
      const result = await lookupRdwVehicle(plate);
      if (!result) {
        setError('Geen voertuig gevonden voor dit kenteken');
      } else {
        setVehicle(result);
      }
    } catch (err) {
      setError('Kenteken lookup mislukt. Probeer het later opnieuw.');
    } finally {
      setLoading(false);
    }
  }

  const isHero = variant === 'hero';

  return (
    <div ref={wrapperRef} className={`w-full ${isHero ? 'max-w-2xl' : 'max-w-xl'}`}>
      <form
        onSubmit={handleSearch}
        className={`relative flex items-center gap-2 p-2 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm shadow-2xl shadow-black/40 ${
          isHero ? 'ring-1 ring-[#c8102e]/20' : ''
        }`}
      >
        <div className="relative flex-1">
          <Car className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c8102e]" />
          <Input
            placeholder="AB-123-CD"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            className={`pl-12 pr-4 border-0 bg-zinc-900/50 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-[#c8102e]/50 focus-visible:ring-offset-0 uppercase font-bold tracking-widest caret-[#c8102e] ${
              isHero ? 'text-xl py-6' : 'text-base py-5'
            }`}
            maxLength={10}
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className={`bg-[#c8102e] hover:bg-[#a00d24] text-black font-bold transition-all hover:scale-105 ${
            isHero ? 'px-8 py-6 text-lg rounded-xl' : 'px-6 py-5 rounded-xl'
          }`}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Wrench className="w-4 h-4 animate-spin" />
              Zoeken
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Zoeken
            </span>
          )}
        </Button>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-400 bg-red-950/50 border border-red-900/50 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {vehicle && (
        <div className="mt-4 bg-zinc-900/90 border border-[#c8102e]/30 rounded-xl p-5 text-left shadow-lg shadow-black/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#c8102e]/10 flex items-center justify-center">
              <Car className="w-5 h-5 text-[#c8102e]" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Gevonden voertuig</p>
              <p className="text-lg font-bold text-white">
                {vehicle.brand} {vehicle.model}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="bg-black/40 rounded-lg p-3">
              <p className="text-zinc-500 text-xs">Bouwjaar</p>
              <p className="font-semibold text-white">{vehicle.year}</p>
            </div>
            <div className="bg-black/40 rounded-lg p-3">
              <p className="text-zinc-500 text-xs">Brandstof</p>
              <p className="font-semibold text-white capitalize">{vehicle.fuelType}</p>
            </div>
            <div className="bg-black/40 rounded-lg p-3">
              <p className="text-zinc-500 text-xs">Motor</p>
              <p className="font-semibold text-white">{vehicle.engineCapacity ? `${vehicle.engineCapacity} cc` : '-'}</p>
            </div>
            <div className="bg-black/40 rounded-lg p-3">
              <p className="text-zinc-500 text-xs">Type</p>
              <p className="font-semibold text-white">{vehicle.vehicleType || '-'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
