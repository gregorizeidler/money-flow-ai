import express from 'express';
import { prisma } from '../services/finance.js';
import { AuthenticationError, AuthorizationError, handleError } from '../utils/errors.js';

// Middleware de autenticação (Header ou Query Param)
export const authenticate = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        let token = req.headers.authorization?.split(' ')[1]; // Bearer <token>

        // Fallback para query param (para compatibilidade/magic link)
        if (!token && req.query.token) {
            token = req.query.token as string;
        }

        if (!token) {
            const error = new AuthenticationError('Token de autenticação não fornecido');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        const user = await prisma.user.findUnique({
            where: { dashboardToken: token },
            include: { familyGroup: true }
        });

        if (!user) {
            const error = new AuthenticationError('Token inválido ou expirado');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        // Verificar se usuário está autorizado
        if (!user.isAuthorized) {
            const error = new AuthorizationError('Usuário não autorizado. Entre em contato com o suporte.');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        // Anexar usuário ao request
        (req as any).user = user;
        next();
    } catch (error) {
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};

// Middleware de Admin - Verifica role do usuário autenticado OU secret seguro
export const authenticateAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        // Primeiro, tentar autenticar como usuário normal
        const user = (req as any).user;
        
        // Se já autenticado como usuário e tem role ADMIN, permitir
        if (user && user.role === 'ADMIN') {
            return next();
        }

        // Caso contrário, verificar secret de admin (para acesso direto)
        const adminSecret = process.env.ADMIN_SECRET;
        
        if (!adminSecret) {
            const error = new AuthorizationError('Configuração de admin não encontrada');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        const requestSecret = req.headers['x-admin-secret'];
        
        if (!requestSecret || requestSecret !== adminSecret) {
            const error = new AuthorizationError('Acesso de administrador negado');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        next();
    } catch (error) {
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};

// Middleware para validar requisições do Bot/Chat - Seguro e validado
export const validateBotRequest = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const botSecret = process.env.BOT_SECRET;
        
        if (!botSecret) {
            const error = new AuthorizationError('Configuração de bot não encontrada');
            return res.status(error.statusCode).json(handleError(error, req));
        }

        const requestSecret = req.headers['x-bot-secret'];
        
        // Em produção, NÃO permitir localhost sem secret
        const isProduction = process.env.NODE_ENV === 'production';
        const remoteAddress = req.socket.remoteAddress;
        const isLocalhost = remoteAddress === '::1' || remoteAddress === '127.0.0.1' || remoteAddress === '::ffff:127.0.0.1';

        // Em produção, sempre exigir secret válido
        if (isProduction) {
            if (!requestSecret || requestSecret !== botSecret) {
                const error = new AuthorizationError('Requisição de bot inválida');
                return res.status(error.statusCode).json(handleError(error, req));
            }
        } else {
            // Em desenvolvimento, permitir localhost OU secret válido
            if (!isLocalhost && (!requestSecret || requestSecret !== botSecret)) {
                const error = new AuthorizationError('Requisição de bot inválida');
                return res.status(error.statusCode).json(handleError(error, req));
            }
        }

        next();
    } catch (error) {
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};
