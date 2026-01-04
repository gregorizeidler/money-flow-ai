// Serviço de assinaturas com Stripe real (ou mock para desenvolvimento)

import Stripe from 'stripe';
import { prisma } from './finance.js';
import { ExternalAPIError } from '../utils/errors.js';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const isDevelopment = process.env.NODE_ENV !== 'production';

// Inicializar Stripe apenas se tiver chave, senão usar modo mock
let stripe: Stripe | null = null;

if (stripeSecretKey && stripeSecretKey.startsWith('sk_')) {
  stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-12-18.acacia',
  });
} else if (!isDevelopment) {
  console.warn('⚠️ STRIPE_SECRET_KEY não configurada em produção!');
}

const PLAN_PRICES: Record<string, number> = {
  PREMIUM: 2990, // R$ 29,90 em centavos
  FAMILY: 4990, // R$ 49,90 em centavos
};

export async function createCheckoutSession(userId: string, plan: 'PREMIUM' | 'FAMILY', frontendUrl: string) {
  const priceId = process.env[`STRIPE_PRICE_ID_${plan}`];
  
  // Se tiver Stripe configurado e price ID, usar Stripe real
  if (stripe && priceId) {
    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${frontendUrl}/pricing?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${frontendUrl}/pricing?canceled=true`,
        client_reference_id: userId,
        metadata: {
          userId,
          plan,
        },
      });

      return { url: session.url, sessionId: session.id };
    } catch (error: any) {
      throw new ExternalAPIError('Stripe', error.message || 'Erro ao criar sessão de checkout');
    }
  }

  // Modo desenvolvimento/mock
  if (isDevelopment) {
    console.warn('⚠️ Usando modo mock de pagamento (Stripe não configurado)');
    return {
      url: `${frontendUrl}/pricing?mock_checkout=true&plan=${plan}&userId=${userId}`,
      sessionId: `mock_${Date.now()}`,
    };
  }

  throw new ExternalAPIError('Stripe', 'Serviço de pagamento não configurado');
}

export async function verifyWebhookSignature(req: any, signature: string, secret: string): Promise<Stripe.Event | null> {
  if (!stripe) {
    return null;
  }

  try {
    const event = stripe.webhooks.constructEvent(req.body, signature, secret);
    return event;
  } catch (error: any) {
    console.error('Erro ao verificar webhook do Stripe:', error.message);
    return null;
  }
}

export async function activatePlan(userId: string, plan: 'PREMIUM' | 'FAMILY', stripeSubscriptionId?: string) {
  const planExpiresAt = new Date();
  planExpiresAt.setDate(planExpiresAt.getDate() + 30); // 30 dias

  await prisma.user.update({
    where: { id: userId },
    data: {
      plan,
      planExpiresAt,
      stripeId: stripeSubscriptionId || null,
    },
  });
}

export async function cancelPlan(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeId: true },
  });

  // Cancelar no Stripe se tiver subscription
  if (stripe && user?.stripeId) {
    try {
      await stripe.subscriptions.cancel(user.stripeId);
    } catch (error: any) {
      console.error('Erro ao cancelar subscription no Stripe:', error.message);
    }
  }

  // Atualizar no banco
  await prisma.user.update({
    where: { id: userId },
    data: {
      plan: 'FREE',
      planExpiresAt: null,
      stripeId: null,
    },
  });
}

