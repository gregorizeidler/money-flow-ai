/**
 * Utilitários para geração e validação de API Keys
 */

export function generateSecureApiKey(): string {
  // Gera uma API key no formato sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
  const prefix = 'sk-';
  const chars =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const length = 32;

  let result = prefix;
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

export function isValidApiKeyFormat(key: string): boolean {
  return key.startsWith('sk-') && key.length === 36; // sk- + 32 caracteres
}

