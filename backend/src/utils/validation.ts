// Validação de dados com funções reutilizáveis

export function validatePhoneNumber(phone: string): boolean {
  // Remove caracteres não numéricos
  const cleaned = phone.replace(/\D/g, '');
  // Valida formato brasileiro (11 dígitos) ou internacional (10-15 dígitos)
  return cleaned.length >= 10 && cleaned.length <= 15;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateAmount(amount: number | string): { valid: boolean; value?: number; error?: string } {
  const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(',', '.').replace(/[^\d.-]/g, '')) : amount;
  
  if (isNaN(numAmount) || !isFinite(numAmount)) {
    return { valid: false, error: 'Valor inválido' };
  }
  
  if (numAmount <= 0) {
    return { valid: false, error: 'Valor deve ser maior que zero' };
  }
  
  if (numAmount > 1000000000) { // 1 bilhão
    return { valid: false, error: 'Valor muito alto' };
  }
  
  return { valid: true, value: Math.round(numAmount * 100) / 100 }; // Arredonda para 2 casas decimais
}

export function validateCategory(category: string, allowedCategories: string[]): boolean {
  return allowedCategories.some(
    allowed => allowed.toLowerCase() === category.toLowerCase()
  );
}

export function sanitizeString(input: string, maxLength: number = 500): string {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, ''); // Remove HTML básico
}

export function validateDate(date: Date | string): { valid: boolean; value?: Date; error?: string } {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return { valid: false, error: 'Data inválida' };
  }
  
  // Não permite datas futuras muito distantes ou muito antigas
  const now = new Date();
  const minDate = new Date('2000-01-01');
  const maxDate = new Date();
  maxDate.setFullYear(now.getFullYear() + 1);
  
  if (dateObj < minDate || dateObj > maxDate) {
    return { valid: false, error: 'Data fora do intervalo permitido' };
  }
  
  return { valid: true, value: dateObj };
}

