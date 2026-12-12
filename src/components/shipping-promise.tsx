'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, Home, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface ShippingInfo {
  sameDay: boolean;
  shipToday: boolean;
  shipDate: string;
  deliveryDate: string;
  cutoffHours: number;
  cutoffMinutes: number;
  cutoffSeconds: number;
  isWeekend: boolean;
}

function getShippingInfo(): ShippingInfo {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday, 6 = Saturday
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();

  const isWeekend = day === 0 || day === 6;
  const isFriday = day === 5;
  const cutoffHour = 15;
  const cutoffPassed = hour > cutoffHour || (hour === cutoffHour && (minute > 0 || second > 0));

  let shipToday = false;
  let shipDateLabel = '';
  let deliveryDateLabel = '';
  let sameDay = false;

  const formatDate = (date: Date) =>
    date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'short' });

  const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  const nextBusinessDay = (date: Date) => {
    let result = new Date(date);
    result.setDate(result.getDate() + 1);
    while (result.getDay() === 0 || result.getDay() === 6) {
      result.setDate(result.getDate() + 1);
    }
    return result;
  };

  if (isWeekend) {
    const monday = nextBusinessDay(now);
    shipToday = false;
    shipDateLabel = formatDate(monday);
    deliveryDateLabel = formatDate(nextBusinessDay(monday));
    sameDay = false;
  } else if (cutoffPassed) {
    const shipDate = nextBusinessDay(now);
    shipToday = false;
    shipDateLabel = formatDate(shipDate);
    deliveryDateLabel = formatDate(nextBusinessDay(shipDate));
    sameDay = false;
  } else {
    shipToday = true;
    shipDateLabel = formatDate(now);
    deliveryDateLabel = formatDate(nextBusinessDay(now));
    sameDay = true;
  }

  // Calculate time remaining until 15:00 today
  const cutoff = new Date(now);
  cutoff.setHours(cutoffHour, 0, 0, 0);
  if (cutoff <= now) {
    cutoff.setDate(cutoff.getDate() + 1);
  }
  const diffMs = cutoff.getTime() - now.getTime();
  const cutoffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const cutoffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const cutoffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);

  return {
    sameDay,
    shipToday,
    shipDate: shipDateLabel,
    deliveryDate: deliveryDateLabel,
    cutoffHours,
    cutoffMinutes,
    cutoffSeconds,
    isWeekend,
  };
}

export function ShippingPromise() {
  const [info, setInfo] = useState<ShippingInfo | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setInfo(getShippingInfo());
    const interval = setInterval(() => {
      setInfo(getShippingInfo());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted || !info) {
    return (
      <div className="mt-4 p-5 rounded-2xl border border-white/10 bg-white/[0.02] animate-pulse h-32" />
    );
  }

  const steps = [
    {
      icon: CheckCircle2,
      label: 'Bestelling geplaatst',
      sublabel: info.shipToday ? 'Vandaag' : info.shipDate,
      status: 'done' as const,
    },
    {
      icon: Truck,
      label: 'Verzonden met PostNL',
      sublabel: info.shipDate,
      status: info.shipToday ? 'active' : 'pending' as const,
    },
    {
      icon: Home,
      label: 'Bezorgd',
      sublabel: info.deliveryDate,
      status: 'pending' as const,
    },
  ];

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-[#c8102e]/20 bg-gradient-to-br from-[#c8102e]/10 to-black/40 backdrop-blur-sm">
      {/* Header */}
      <div className="relative px-5 py-4 border-b border-white/10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              >
                <Truck className="w-5 h-5 text-[#c8102e]" />
              </motion.div>
              <h3 className="font-semibold text-white text-sm md:text-base">
                {info.sameDay
                  ? '🚚 Voor 15:00 besteld = vandaag verzonden!'
                  : info.isWeekend
                  ? '📦 Maandag verzonden'
                  : '📦 Morgen verzonden'}
              </h3>
            </div>
            <p className="text-xs md:text-sm text-zinc-400">
              {info.sameDay
                ? `⚡ Morgen in huis!`
                : `⚡ ${info.deliveryDate} in huis!`}
            </p>
          </div>

          {info.sameDay && (
            <div className="flex-shrink-0 text-center">
              <div className="inline-flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-[#c8102e]/20 border border-[#c8102e]/30">
                <Clock className="w-4 h-4 text-[#c8102e] mb-1" />
                <span className="text-lg font-bold text-white leading-none">
                  {String(info.cutoffHours).padStart(2, '0')}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {String(info.cutoffMinutes).padStart(2, '0')}:{String(info.cutoffSeconds).padStart(2, '0')}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">tot 15:00</p>
            </div>
          )}
        </div>
      </div>

      {/* Animated Timeline */}
      <div className="px-5 py-5">
        <div className="relative">
          {/* Progress line background */}
          <div className="absolute top-5 left-0 right-0 h-1 bg-white/10 rounded-full" />

          {/* Animated progress fill */}
          <motion.div
            className="absolute top-5 left-0 h-1 bg-gradient-to-r from-[#c8102e] to-[#ff4757] rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: info.shipToday ? '50%' : '16%' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />

          {/* Moving truck on the line */}
          {info.shipToday && (
            <motion.div
              className="absolute top-2.5 z-10"
              initial={{ left: '0%' }}
              animate={{ left: '50%' }}
              transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse', repeatDelay: 1 }}
            >
              <div className="w-8 h-8 -ml-4 rounded-full bg-[#c8102e] flex items-center justify-center shadow-lg shadow-[#c8102e]/30">
                <Truck className="w-4 h-4 text-white" />
              </div>
            </motion.div>
          )}

          {/* Steps */}
          <div className="relative grid grid-cols-3 gap-2">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.2, duration: 0.4 }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-3 ${
                    step.status === 'done'
                      ? 'bg-[#c8102e] border-[#c8102e] text-white'
                      : step.status === 'active'
                      ? 'bg-black border-[#c8102e] text-[#c8102e]'
                      : 'bg-black/50 border-white/20 text-zinc-500'
                  }`}
                >
                  {step.status === 'done' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </motion.div>
                <p
                  className={`text-xs md:text-sm font-medium ${
                    step.status === 'pending' ? 'text-zinc-500' : 'text-white'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[10px] md:text-xs text-zinc-500 mt-0.5">{step.sublabel}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Package packing micro-animation */}
      <div className="px-5 pb-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-black/30 border border-white/5">
          <div className="relative w-10 h-10 flex-shrink-0">
            <motion.div
              animate={info.shipToday ? { y: [0, -3, 0], rotate: [0, -5, 5, 0] } : {}}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <Package className="w-6 h-6 text-[#c8102e]" />
            </motion.div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {info.shipToday ? 'Je pakket wordt vandaag ingepakt en verzonden' : 'Je pakket wordt de eerstvolgende werkdag verzonden'}
            </p>
            <p className="text-xs text-zinc-500">
              {info.shipToday
                ? `Nog ${String(info.cutoffHours).padStart(2, '0')}:${String(info.cutoffMinutes).padStart(2, '0')} uur om same-day shipping te halen`
                : 'Bestel nu en we verwerken het direct op de eerstvolgende werkdag'}
            </p>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="px-5 pb-5">
        <div className="flex flex-wrap items-center gap-3 text-[10px] md:text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" /> Gratis verzending vanaf €75
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" /> Track & trace via PostNL
          </span>
        </div>
      </div>
    </div>
  );
}
