import { NextRequest, NextResponse } from 'next/server';
import createMollieClient from '@mollie/api-client';

const mollieApiKey = process.env.MOLLIE_API_KEY;

export async function GET(request: NextRequest) {
  if (!mollieApiKey) {
    return NextResponse.json({ error: 'Mollie API key not configured' }, { status: 500 });
  }

  const id = request.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing payment id' }, { status: 400 });
  }

  try {
    const mollieClient = createMollieClient({ apiKey: mollieApiKey });
    const payment = await mollieClient.payments.get(id);

    return NextResponse.json({
      id: (payment as any).id,
      status: (payment as any).status,
      amount: (payment as any).amount,
      description: (payment as any).description,
      paidAt: (payment as any).paidAt,
    });
  } catch (error: any) {
    console.error('Mollie status check error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check payment status' },
      { status: 500 }
    );
  }
}
