import { Truck, Clock, Package, ShieldCheck } from 'lucide-react';

interface DeliveryInfoProps {
  variant?: 'compact' | 'full';
}

export function DeliveryInfo({ variant = 'compact' }: DeliveryInfoProps) {
  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#c8102e]" />
          Voor 15:00 besteld, vandaag verzonden
        </span>
        <span className="flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-[#c8102e]" />
          PostNL of DHL
        </span>
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#c8102e]" />
          Gratis retour
        </span>
      </div>
    );
  }

  return (
    <div className="border border-white/10 rounded-2xl p-5 bg-white/[0.02]">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Truck className="w-5 h-5 text-[#c8102e]" />
        Levering
      </h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c8102e]/10 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-[#c8102e]" />
          </div>
          <div>
            <p className="font-medium text-white">Voor 15:00 besteld</p>
            <p className="text-sm text-zinc-400">Zelfde dag verzonden</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c8102e]/10 flex items-center justify-center flex-shrink-0">
            <Package className="w-5 h-5 text-[#c8102e]" />
          </div>
          <div>
            <p className="font-medium text-white">PostNL of DHL</p>
            <p className="text-sm text-zinc-400">Vertrouwde vervoerders</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c8102e]/10 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#c8102e]" />
          </div>
          <div>
            <p className="font-medium text-white">Gratis retour</p>
            <p className="text-sm text-zinc-400">30 dagen retourrecht</p>
          </div>
        </div>
      </div>
    </div>
  );
}
