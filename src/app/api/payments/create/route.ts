import { NextRequest, NextResponse } from 'next/server';
import createMollieClient, { PaymentMethod } from '@mollie/api-client';

const mollieApiKey = process.env.MOLLIE_API_KEY;

export async function POST(request: NextRequest) {
  if (!mollieApiKey) {
    return NextResponse.json(
      { error: 'Mollie API key is not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { amount, description, redirectUrl, webhookUrl, metadata } = body;

    if (!amount || !amount.value || !amount.currency) {
      return NextResponse.json(
        { error: 'Amount with value and currency is required' },
        { status: 400 }
      );
    }

    const mollieClient = createMollieClient({ apiKey: mollieApiKey });

    const payment = await mollieClient.payments.create({
      amount: {
        currency: amount.currency,
        value: amount.value,
      },
      description: description || 'Bestelling CarStore Parts',
      redirectUrl: redirectUrl || `${process.env.NEXT_PUBLIC_SITE_URL || ''}/betalen/placeholder`,
      webhookUrl: webhookUrl || `${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/payments/webhook`,
      method: PaymentMethod.ideal,
      metadata: metadata || {},
    });

    const checkoutUrl = (payment as any)._links?.checkout?.href || (payment as any).getCheckoutUrl?.() || null;

    return NextResponse.json({
      id: (payment as any).id,
      status: (payment as any).status,
      checkoutUrl,
    });
  } catch (error: any) {
    console.error('Mollie payment creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create payment' },
      { status: 500 }
    );
  }
}
