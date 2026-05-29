import Anthropic from '@anthropic-ai/sdk';
import { getDb } from '../db';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface Habit {
  id: number;
  name: string;
  icon: string;
  unit: string | null;
}

export interface ParsedEntry {
  habit_id: number | null;
  habit_name: string;
  confidence: number;
  extracted: {
    duration_minutes?: number;
    quantity?: number;
    activity_type?: string;
    time?: string;
    notes?: string;
    weight_kg?: number;
    pages?: number;
    liters?: number;
    quality?: number;
  };
  confirmation_message: string;
}

export async function parseEntry(rawText: string): Promise<ParsedEntry> {
  const db = getDb();
  const habits = db.prepare('SELECT id, name, icon, unit FROM habits WHERE active = 1').all() as Habit[];

  const habitsJson = habits.map(h => `- id:${h.id} "${h.name}" (${h.icon})`).join('\n');

  const systemPrompt = `Você é um assistente de saúde e bem-estar que ajuda a classificar registros diários de hábitos.

Hábitos cadastrados:
${habitsJson}

Analise o texto em português informal do usuário e retorne um JSON com:
- habit_id: número do ID do hábito mais relevante (ou null se não identificar)
- habit_name: nome do hábito identificado (ou "Geral" se não identificar)
- confidence: de 0 a 1, confiança na classificação
- extracted: objeto com dados extraídos (use apenas os campos relevantes):
  - duration_minutes: duração em minutos (se mencionado)
  - quantity: quantidade genérica
  - activity_type: tipo de atividade (ex: "caminhada", "ciclismo")
  - time: horário mencionado (ex: "06:00")
  - notes: observações relevantes
  - weight_kg: peso em kg (se mencionado)
  - pages: páginas lidas (se mencionado)
  - liters: litros de água (se mencionado)
  - quality: avaliação subjetiva de 1 a 5
- confirmation_message: mensagem curta e encorajadora em português, amigável, máx 100 caracteres, use emoji

Responda APENAS com JSON válido, sem markdown.`;

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: 'user', content: rawText }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '{}';

  try {
    return JSON.parse(text) as ParsedEntry;
  } catch {
    return {
      habit_id: null,
      habit_name: 'Geral',
      confidence: 0,
      extracted: { notes: rawText },
      confirmation_message: 'Registro salvo! Continue assim 💪',
    };
  }
}

export async function generateInsights(periodStart: string, periodEnd: string): Promise<string> {
  const db = getDb();

  const entries = db.prepare(`
    SELECT e.raw_text, e.entry_date, e.parsed_data, h.name as habit_name
    FROM entries e
    LEFT JOIN habits h ON e.habit_id = h.id
    WHERE e.entry_date BETWEEN ? AND ?
    ORDER BY e.entry_date ASC
  `).all(periodStart, periodEnd) as Array<{
    raw_text: string;
    entry_date: string;
    parsed_data: string | null;
    habit_name: string | null;
  }>;

  if (entries.length === 0) {
    return 'Sem registros no período para análise. Comece a registrar seus hábitos para receber insights personalizados! 🌟';
  }

  const summary = entries.map(e => {
    const parsed = e.parsed_data ? JSON.parse(e.parsed_data) : {};
    return `${e.entry_date} [${e.habit_name || 'Geral'}]: ${e.raw_text}${parsed.extracted?.duration_minutes ? ` (${parsed.extracted.duration_minutes}min)` : ''}`;
  }).join('\n');

  const systemPrompt = `Você é um coach de saúde e bem-estar pessoal, empático e motivador.
Analise os registros de hábitos abaixo de um usuário de 62 anos que está em jornada de emagrecimento e saúde.
Ele usa Wegovy e é acompanhado por cardiologista. Saiu de 130kg e está em 115kg, meta de 85kg.
Está desenvolvendo hábito de atividade física começando com caminhadas.

Escreva um resumo pessoal e motivador em português brasileiro (máx 300 palavras) com:
1. Reconhecimento do que foi feito (seja específico)
2. Tendências positivas observadas
3. Uma dica prática para a próxima semana
4. Mensagem de encorajamento final

Use linguagem calorosa e pessoal. Mencione conquistas específicas dos registros.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 600,
    system: systemPrompt,
    messages: [{ role: 'user', content: `Registros de ${periodStart} a ${periodEnd}:\n\n${summary}` }],
  });

  return response.content[0].type === 'text' ? response.content[0].text : 'Erro ao gerar insights.';
}
