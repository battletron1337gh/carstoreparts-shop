'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

interface Props {
  params: Promise<{ orderId: string }>;
}

export default function PaymentReturnPage({ params }: Props) {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then(({ orderId }) => {
      setOrderId(orderId);
      fetch(`/api/payments/status?id=${encodeURIComponent(orderId)}`)
        .then(async (res) => {
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Status ophalen mislukt');
          }
          return res.json();
        })
        .then((data) => {
          setStatus(data.status);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    });
  }, [params]);

  let icon = <Loader2 className="w-16 h-16 text-[#c8102e] animate-spin" />;
  let title = 'Betaling wordt verwerkt';
  let message = 'Even geduld, we controleren de status van je betaling.';

  if (!loading && status) {
    if (status === 'paid') {
      icon = <CheckCircle className="w-16 h-16 text-green-500" />;
      title = 'Betaling gelukt!';
      message = 'Bedankt voor je bestelling. Je ontvangt een bevestigingsmail zodra de bestelling is verwerkt.';
    } else if (status === 'canceled' || status === 'failed' || status === 'expired') {
      icon = <XCircle className="w-16 h-16 text-red-500" />;
      title = 'Betaling mislukt of geannuleerd';
      message = 'De betaling is niet voltooid. Probeer het opnieuw of kies een andere betaalmethode.';
    } else if (status === 'pending' || status === 'open') {
      icon = <AlertCircle className="w-16 h-16 text-yellow-500" />;
      title = 'Betaling in behandeling';
      message = 'Je betaling is nog niet bevestigd. Dit duurt meestal niet lang.';
    }
  }

  if (error) {
    icon = <AlertCircle className="w-16 h-16 text-red-500" />;
    title = 'Er is iets misgegaan';
    message = error;
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16 flex items-center justify-center">
        <div className="max-w-md w-full text-center border border-white/10 rounded-3xl p-8 bg-white/[0.02]">
          <div className="flex justify-center mb-6">{icon}</div>
          <h1 className="text-2xl font-bold mb-3">{title}</h1>
          <p className="text-zinc-400 mb-8">{message}</p>
          {orderId && (
            <p className="text-xs text-zinc-600 font-mono mb-6">Order ID: {orderId}</p>
          )}
          <div className="flex flex-col gap-3">
            <Link href="/">
              <Button className="w-full bg-[#c8102e] hover:bg-[#a00d24] text-black font-bold">
                Terug naar de shop
              </Button>
            </Link>
            {(status === 'canceled' || status === 'failed' || status === 'expired' || error) && (
              <Link href="/checkout">
                <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/5">
                  Opnieuw proberen
                </Button>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
