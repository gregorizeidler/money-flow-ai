import { Request, Response } from 'express';
import { createCheckoutSession, verifyWebhookSignature, activatePlan } from '../services/subscription.service.js';
import { ValidationError, handleError } from '../utils/errors.js';

export const createCheckoutSessionController = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { plan } = req.body;

        // Validação
        if (!plan || !['PREMIUM', 'FAMILY'].includes(plan)) {
            const error = new ValidationError('Plano inválido. Use PREMIUM ou FAMILY');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const { url, sessionId } = await createCheckoutSession(userId, plan, frontendUrl);

        res.json({ url, sessionId });
    } catch (error) {
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};

export const handleWebhook = async (req: Request, res: Response) => {
    try {
        const signature = req.headers['stripe-signature'] as string;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

        // Verificar assinatura do Stripe se configurado
        let event = null;
        if (webhookSecret && signature) {
            event = await verifyWebhookSignature(req, signature, webhookSecret);
            
            if (!event) {
                return res.status(400).send('Assinatura inválida');
            }
        }

        // Processar eventos do Stripe
        if (event) {
            if (event.type === 'checkout.session.completed') {
                const session = event.data.object as any;
                const userId = session.client_reference_id || session.metadata?.userId;
                const plan = session.metadata?.plan;

                if (userId && plan) {
                    await activatePlan(userId, plan, session.subscription);
                }
            } else if (event.type === 'customer.subscription.deleted') {
                const subscription = event.data.object as any;
                // Cancelar plano do usuário
                // Implementar busca por stripeId se necessário
            }
        } else {
            // Modo desenvolvimento - aceitar dados diretos (apenas em dev)
            if (process.env.NODE_ENV === 'development') {
                const { userId, plan } = req.body;
                if (userId && plan) {
                    await activatePlan(userId, plan);
                }
            } else {
                return res.status(400).send('Webhook inválido');
            }
        }

        res.status(200).send('Webhook processado');
    } catch (error) {
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};

