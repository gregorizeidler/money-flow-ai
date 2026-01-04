import OpenAI from 'openai';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import os from 'os';

// ============ CONFIGURATION ============

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// ============ CONSTANTS & PROMPTS ============

export interface TransactionData {
  amount: number;
  category: string;
  type: 'INCOME' | 'EXPENSE';
  description?: string;
}

const CATEGORIES = {
  'aluguel': 'Pagamento de aluguel residencial.',
  'condomínio': 'Taxa de condomínio.',
  'saúde': 'Farmácia, consultas, exames, plano de saúde.',
  'mercado': 'Supermercado, feira, compras de mantimentos.',
  'celular': 'Conta de celular, recarga, plano de telefone.',
  'contas residenciais': 'Energia elétrica (luz), água, gás, internet.',
  'manutenção veículo': 'Oficina, peças, consertos de carro ou moto.',
  'combustivel': 'Posto de gasolina, álcool, diesel, abastecimento.',
  'obrigações veículo': 'IPVA, licenciamento, seguro obrigatório, multas.',
  'padaria': 'Gastos em padarias, pães, lanches rápidos.',
  'galão de agua': 'Compra de água mineral em galão.',
  'manuella': 'Gastos específicos relacionados à Manuella.',
  'capoeira': 'Mensalidades ou equipamentos de capoeira.',
  'bares e restaurantes': 'Comer fora, restaurantes, bares, iFood, lanchonetes.',
  'lazer': 'Cinema, shows, passeios, entretenimento.',
  'compras': 'Vestuário, eletrônicos, presentes (geral), itens para casa.',
  'cuidados pessoais': 'Cabeleireiro, barbearia, estética, cosméticos.',
  'viagem': 'Passagens, hospedagem, gastos em viagens.',
  'presentes': 'Compra de presentes para outras pessoas.',
  'família': 'Gastos gerais de manutenção da família.',
  'filhos': 'Escola, brinquedos, roupas e outros gastos com filhos.',
  'outros gastos': 'Despesas diversas que não se encaixam nas demais.',
  'serviços': 'Assinaturas de streaming, serviços prestados, reparos domésticos.',
  'colégio': 'Mensalidade escolar, materiais didáticos, uniformes.',
  'thiago': 'Gastos específicos relacionados ao Thiago.',
  'roberta': 'Gastos específicos relacionados à Roberta.',
  'rafaella': 'Gastos específicos relacionados à Rafaella.',
  'impostos': 'IPVA (se não em obrigações), IPTU, IRPF, taxas diversas.',
  'renda': 'Salário, bônus, recebimentos, vendas, dividendos.'
};

const JSON_FORMAT = `{
  "amount": number,
  "type": "INCOME" | "EXPENSE",
  "category": "string (one of the allowed categories)",
  "description": "string"
}`;

function buildTransactionPrompt(userInput: string): string {
  const categoriesList = Object.entries(CATEGORIES)
    .map(([cat, desc]) => `- "${cat}": ${desc}`)
    .join('\n');

  return `Você é um assistente financeiro especialista em categorização de gastos brasileiros.
Analise a seguinte mensagem e extraia os dados financeiros com precisão.

CATEGORIAS PERMITIDAS (Use EXATAMENTE um destes nomes):
${categoriesList}

REGRAS:
1. Responda APENAS com um JSON válido no formato:
${JSON_FORMAT}
2. O campo "amount" deve ser um número puro (ex: 50.50), sem símbolos de moeda.
3. Se for entrada de dinheiro, type="INCOME". Se for saída, type="EXPENSE".
4. Se não identificar valor financeiro, retorne: { "error": "Não identifiquei um gasto ou receita válido" }

Mensagem do usuário: "${userInput}"`;
}

function buildReceiptPrompt(): string {
  const categoriesList = Object.entries(CATEGORIES)
    .map(([cat, desc]) => `- "${cat}": ${desc}`)
    .join('\n');

  return `Analise esta imagem de nota fiscal ou comprovante e extraia os itens detalhadamente.
  
REGRAS:
1. Extraia o valor total.
2. Extraia uma lista de itens (nome do produto e valor unitário).
3. Sugira a melhor categoria para o gasto total.
4. Identifique o nome do estabelecimento (merchant).

CATEGORIAS PERMITIDAS:
${categoriesList}

Responda APENAS com JSON no formato:
{
  "amount": number,
  "category": "string",
  "description": "string (nome do estabelecimento)",
  "items": [
    { "name": "string", "price": number }
  ]
}

Se não for possível ler, retorne erro.`;
}

// ============ HELPERS ============

function parseResponse(responseText: string): TransactionData | null {
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn('AI Response did not contain JSON:', responseText);
      return null;
    }

    const data = JSON.parse(jsonMatch[0]);

    if (data.error) return null;

    return {
      amount: parseFloat(data.amount),
      type: data.type,
      category: data.category?.toLowerCase() || 'outros',
      description: data.description
    };
  } catch (e) {
    console.error('Error parsing AI response:', e);
    return null;
  }
}

// ============ OPENAI IMPLEMENTATION ============

async function parseTransactionOpenAI(text: string): Promise<TransactionData | null> {
  try {
    const prompt = buildTransactionPrompt(text);
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });
    return parseResponse(completion.choices[0].message.content || '');
  } catch (error) {
    console.error('OpenAI Parse Error:', error);
    return null;
  }
}

async function transcribeAudioOpenAI(audioBuffer: Buffer): Promise<string | null> {
  try {
    const tempFilePath = path.join(os.tmpdir(), `audio_${Date.now()}.ogg`);
    fs.writeFileSync(tempFilePath, audioBuffer);
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(tempFilePath),
      model: 'whisper-1',
      language: 'pt',
    });
    fs.unlinkSync(tempFilePath);
    return transcription.text;
  } catch (error) {
    console.error('OpenAI Transcription Error:', error);
    return null;
  }
}

async function analyzeReceiptOpenAI(imageBuffer: Buffer): Promise<TransactionData | null> {
  try {
    const base64Image = imageBuffer.toString('base64');
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: buildReceiptPrompt() },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
          ]
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // Lower temperature for extraction tasks
    });
    return parseResponse(completion.choices[0].message.content || '');
  } catch (error) {
    console.error('OpenAI Receipt Error:', error);
    return null;
  }
}

export async function generateInsights(
  transactions: any[],
  userContext?: {
    totalIncome?: number;
    totalExpense?: number;
    topCategories?: Array<{ category: string; total: number }>;
    goals?: Array<{ name: string; targetAmount: number; currentAmount: number }>;
  }
): Promise<string[]> {
  try {
    // Agrupar transações por categoria
    const byCategory: Record<string, number> = {};
    const byType: { income: number; expense: number } = { income: 0, expense: 0 };
    
    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        byType.income += t.amount;
      } else {
        byType.expense += t.amount;
        byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
      }
    });

    const topCategories = Object.entries(byCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([cat, total]) => ({ category: cat, total }));

    const balance = byType.income - byType.expense;
    const savingsRate = byType.income > 0 ? (balance / byType.income) * 100 : 0;

    // Construir prompt mais rico
    let prompt = `Você é um consultor financeiro especialista. Analise os dados financeiros abaixo e forneça 2-3 conselhos práticos, específicos e acionáveis em português brasileiro.\n\n`;
    
    prompt += `DADOS DO PERÍODO:\n`;
    prompt += `- Receitas: R$ ${byType.income.toFixed(2)}\n`;
    prompt += `- Despesas: R$ ${byType.expense.toFixed(2)}\n`;
    prompt += `- Saldo: R$ ${balance.toFixed(2)} ${balance >= 0 ? '(positivo)' : '(negativo)'}\n`;
    prompt += `- Taxa de poupança: ${savingsRate.toFixed(1)}%\n\n`;
    
    if (topCategories.length > 0) {
      prompt += `TOP CATEGORIAS DE GASTOS:\n`;
      topCategories.forEach((cat, i) => {
        const percentage = (cat.total / byType.expense) * 100;
        prompt += `${i + 1}. ${cat.category}: R$ ${cat.total.toFixed(2)} (${percentage.toFixed(1)}%)\n`;
      });
      prompt += `\n`;
    }

    if (userContext?.goals && userContext.goals.length > 0) {
      prompt += `METAS FINANCEIRAS:\n`;
      userContext.goals.forEach(goal => {
        const progress = (goal.currentAmount / goal.targetAmount) * 100;
        prompt += `- ${goal.name}: R$ ${goal.currentAmount.toFixed(2)} / R$ ${goal.targetAmount.toFixed(2)} (${progress.toFixed(1)}%)\n`;
      });
      prompt += `\n`;
    }

    prompt += `INSTRUÇÕES:\n`;
    prompt += `- Seja específico e cite números reais quando relevante\n`;
    prompt += `- Foque em ações práticas que o usuário pode tomar\n`;
    prompt += `- Seja encorajador mas honesto\n`;
    prompt += `- Máximo de 2-3 conselhos\n`;
    prompt += `- Responda APENAS com JSON no formato: {"insights": ["conselho 1", "conselho 2"]}\n`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.7, // Mais criativo mas ainda focado
    });

    const content = completion.choices[0].message.content || '{"insights": []}';
    const data = JSON.parse(content);
    
    const insights = Array.isArray(data.insights) ? data.insights : [];
    
    // Validar e garantir pelo menos 2 insights
    if (insights.length === 0) {
      return [
        balance >= 0 
          ? `Parabéns! Você está operando no azul com saldo positivo de R$ ${balance.toFixed(2)}.`
          : `Atenção: Suas despesas superaram suas receitas em R$ ${Math.abs(balance).toFixed(2)}. Considere revisar seus gastos.`,
        savingsRate > 20 
          ? `Excelente taxa de poupança de ${savingsRate.toFixed(1)}%! Continue assim.`
          : `Sua taxa de poupança está em ${savingsRate.toFixed(1)}%. Tente aumentar para pelo menos 20%.`
      ];
    }

    return insights.slice(0, 3); // Máximo 3 insights
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return [
      "Mantenha o controle de seus gastos para economizar mais!",
      "Registre suas despesas diariamente para melhores insights."
    ];
  }
}

// ============ PUBLIC API ============

export async function parseTransaction(text: string): Promise<TransactionData | null> {
  console.log(`🤖 AI Provider: OpenAI`);
  return parseTransactionOpenAI(text);
}

export async function transcribeAudio(audioBuffer: Buffer): Promise<string | null> {
  return transcribeAudioOpenAI(audioBuffer);
}

export async function analyzeReceipt(imageBuffer: Buffer): Promise<TransactionData | null> {
  return analyzeReceiptOpenAI(imageBuffer);
}

export async function speak(text: string): Promise<Buffer | null> {
  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "alloy",
      input: text,
    });
    return Buffer.from(await mp3.arrayBuffer());
  } catch (error) {
    console.error('TTS Error:', error);
    return null;
  }
}
