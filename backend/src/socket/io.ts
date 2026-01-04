import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import { botState } from '../state/botState.js';

let io: Server;

export const initSocket = (httpServer: HttpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log('🔌 Cliente conectado ao WebSocket');

        // Autenticar usuário e adicionar à sala
        socket.on('authenticate', (data: { token: string }) => {
            // Validar token e adicionar à sala do usuário
            // Por enquanto, aceitar qualquer token (implementar validação depois)
            if (data.token) {
                const { prisma } = require('../services/finance.js');
                prisma.user.findUnique({
                    where: { dashboardToken: data.token },
                    select: { id: true }
                }).then((user: any) => {
                    if (user) {
                        socket.join(`user:${user.id}`);
                        socket.emit('authenticated', { success: true });
                    }
                }).catch(() => {});
            }
        });

        // Enviar estado atual quando cliente conecta
        socket.emit('connection-status', {
            connected: botState.connected,
            phoneNumber: botState.phoneNumber,
            uptime: botState.connectedAt ? Math.floor((Date.now() - botState.connectedAt.getTime()) / 1000) : 0
        });

        // Se houver QR code pendente, enviar
        if (botState.qrCode && !botState.connected) {
            socket.emit('qr', botState.qrCode);
        }

        socket.on('disconnect', () => {
            console.log('🔌 Cliente desconectado');
        });
    });

    return io;
};

export { io };
