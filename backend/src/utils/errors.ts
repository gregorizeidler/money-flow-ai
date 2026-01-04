// Tratamento de erros estruturado

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, 'VALIDATION_ERROR', details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Não autenticado') {
    super(401, message, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Acesso negado') {
    super(403, message, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Recurso') {
    super(404, `${resource} não encontrado`, 'NOT_FOUND');
  }
}

export class ExternalAPIError extends AppError {
  constructor(service: string, message: string, details?: any) {
    super(502, `Erro ao comunicar com ${service}: ${message}`, 'EXTERNAL_API_ERROR', details);
  }
}

export function handleError(error: unknown, req?: any): { statusCode: number; message: string; code?: string; details?: any } {
  // Log estruturado
  const errorDetails = {
    message: error instanceof Error ? error.message : 'Erro desconhecido',
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    path: req?.path,
    method: req?.method,
  };

  console.error('Error:', errorDetails);

  // Retorna resposta apropriada
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      code: error.code,
      details: error.details,
    };
  }

  // Erro não esperado
  return {
    statusCode: 500,
    message: 'Erro interno do servidor',
    code: 'INTERNAL_ERROR',
  };
}

