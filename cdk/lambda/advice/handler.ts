import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import Anthropic from '@anthropic-ai/sdk';
import { getSecret } from '../shared/ssm';
import { computeComplianceScore, DASH_STANDARD_TARGETS, DASH_STRICT_TARGETS, NutrientTotals } from '../shared/dash';
import * as R from '../shared/response';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.REGION }));
const MEALS_TABLE = process.env.MEALS_TABLE!;
const WEIGHT_TABLE = process.env.WEIGHT_TABLE!;
const USERS_TABLE = process.env.USERS_TABLE!;
const ADVICE_TABLE = process.env.ADVICE_TABLE!;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId as string;
  if (!userId) return R.unauthorized();

  const today = new Date().toISOString().slice(0, 10);

  try {
    // Return cached advice if already generated today
    const cached = await ddb.send(new GetCommand({
      TableName: ADVICE_TABLE,
      Key: { userId, date: today },
    }));
    if (cached.Item) {
      return R.ok({ advice: cached.Item.advice, encouragement: cached.Item.encouragement, date: today });
    }

    // Fetch user profile for target weight
    const userRes = await ddb.send(new GetCommand({
      TableName: USERS_TABLE,
      Key: { userId },
    }));
    const user = userRes.Item ?? {};
    const targetWeight = user.targetWeight ?? null;
    const dashMode = user.dashMode ?? 'standard';
    const targets = dashMode === 'strict' ? DASH_STRICT_TARGETS : DASH_STANDARD_TARGETS;

    // Fetch last 30 days of meals
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const mealsRes = await ddb.send(new QueryCommand({
      TableName: MEALS_TABLE,
      KeyConditionExpression: 'userId = :uid AND sk BETWEEN :start AND :end',
      ExpressionAttributeValues: {
        ':uid': userId,
        ':start': `${thirtyDaysAgo}#`,
        ':end': `${today}#￿`,
      },
    }));
    const meals = mealsRes.Items ?? [];

    // Fetch last 30 days of weight
    const weightRes = await ddb.send(new QueryCommand({
      TableName: WEIGHT_TABLE,
      KeyConditionExpression: 'userId = :uid AND #d BETWEEN :start AND :end',
      ExpressionAttributeNames: { '#d': 'date' },
      ExpressionAttributeValues: { ':uid': userId, ':start': thirtyDaysAgo, ':end': today },
      ScanIndexForward: false,
    }));
    const weights = weightRes.Items ?? [];

    // Build daily summaries for the prompt
    const dailySummaries = buildDailySummaries(meals, targets);
    const weightSummary = weights.map(w => `${w.date}: ${w.weightLbs} lbs`).join('\n');

    const prompt = `You are a compassionate, expert DASH diet coach. Analyze this user's nutrition and weight data from the past 30 days and provide personalized guidance.

User context:
- Target weight: ${targetWeight ? `${targetWeight} lbs` : 'not set'}
- DASH mode: ${dashMode} (sodium target: ${targets.sodium_mg}mg)

Daily DASH compliance scores and key nutrients (last 30 days):
${dailySummaries || 'No meals logged yet.'}

Weight history (last 30 days):
${weightSummary || 'No weight entries yet.'}

Please provide TWO separate items:

1. PERSONALIZED_ADVICE: A specific, actionable tip (2-4 sentences) based on patterns you notice in their data. Be concrete — mention actual numbers from their data. If data is sparse, give foundational DASH diet advice relevant to getting started.

2. DAILY_ENCOURAGEMENT: A warm, motivating message (1-2 sentences) that acknowledges their journey. Make it feel personal, not generic.

Format your response EXACTLY as:
PERSONALIZED_ADVICE: <your advice here>
DAILY_ENCOURAGEMENT: <your encouragement here>`;

    const apiKey = await getSecret(process.env.CLAUDE_API_KEY_PARAM!);
    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const adviceMatch = text.match(/PERSONALIZED_ADVICE:\s*(.+?)(?=DAILY_ENCOURAGEMENT:|$)/s);
    const encouragementMatch = text.match(/DAILY_ENCOURAGEMENT:\s*(.+?)$/s);

    const advice = adviceMatch?.[1]?.trim() ?? 'Focus on including more vegetables and fruits rich in potassium today.';
    const encouragement = encouragementMatch?.[1]?.trim() ?? 'Every healthy choice you make is a step toward your goals. Keep going!';

    // Cache for the day
    await ddb.send(new PutCommand({
      TableName: ADVICE_TABLE,
      Item: { userId, date: today, advice, encouragement, generatedAt: new Date().toISOString() },
    }));

    return R.ok({ advice, encouragement, date: today });
  } catch (err) {
    console.error(err);
    return R.serverError('Failed to generate advice');
  }
}

function buildDailySummaries(meals: Record<string, unknown>[], targets: typeof DASH_STANDARD_TARGETS): string {
  const byDate: Record<string, NutrientTotals> = {};

  for (const m of meals) {
    const date = (m.sk as string).split('#')[0];
    if (!byDate[date]) {
      byDate[date] = { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, saturated_fat_g: 0, sodium_mg: 0, potassium_mg: 0, calcium_mg: 0, magnesium_mg: 0, fiber_g: 0 };
    }
    const t = byDate[date];
    t.calories += (m.calories as number) ?? 0;
    t.sodium_mg += (m.sodium_mg as number) ?? 0;
    t.potassium_mg += (m.potassium_mg as number) ?? 0;
    t.fiber_g += (m.fiber_g as number) ?? 0;
    t.saturated_fat_g += (m.saturated_fat_g as number) ?? 0;
  }

  return Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, totals]) => {
      const { score } = computeComplianceScore(totals, targets);
      return `${date}: score=${score}, cal=${Math.round(totals.calories)}, sodium=${Math.round(totals.sodium_mg)}mg, potassium=${Math.round(totals.potassium_mg)}mg, fiber=${totals.fiber_g.toFixed(1)}g`;
    })
    .join('\n');
}
