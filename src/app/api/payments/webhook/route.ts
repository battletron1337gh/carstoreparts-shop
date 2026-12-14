import { NextRequest, NextResponse } from 'next/server';
import createMollieClient from '@mollie/api-client';

const mollieApiKey = process.env.MOLLIE_API_KEY;

export async function POST(request: NextRequest) {
  if (!mollieApiKey) {
    return NextResponse.json({ error: 'Mollie API key not configured' }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const id = formData.get('id') as string;

    if (!id) {
      return NextResponse.json({ error: 'Missing payment id' }, { status: 400 });
    }

    const mollieClient = createMollieClient({ apiKey: mollieApiKey });
    const payment = await mollieClient.payments.get(id);

    // TODO: store payment status in database / send confirmation email
    console.log('Webhook received for payment', (payment as any).id, 'status:', (payment as any).status);

    return NextResponse.json({ received: true, status: (payment as any).status });
  } catch (error: any) {
    console.error('Mollie webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
