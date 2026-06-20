import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';
import {
  computeComplianceScore,
  DASH_STANDARD_TARGETS,
  DASH_STRICT_TARGETS,
  NutrientTotals,
} from '../shared/dash';
import * as R from '../shared/response';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.REGION }));
const MEALS_TABLE = process.env.MEALS_TABLE!;
const WEIGHT_TABLE = process.env.WEIGHT_TABLE!;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId as string;
  if (!userId) return R.unauthorized();

  const date = event.queryStringParameters?.date;
  if (!date) return R.badRequest('date query param required');
  const dashMode = event.queryStringParameters?.dashMode ?? 'standard';

  try {
    // Fetch meals for the day
    const mealsRes = await ddb.send(new QueryCommand({
      TableName: MEALS_TABLE,
      KeyConditionExpression: 'userId = :uid AND begins_with(sk, :prefix)',
      ExpressionAttributeValues: { ':uid': userId, ':prefix': `${date}#` },
    }));
    const meals = mealsRes.Items ?? [];

    // Aggregate nutrients
    const totals: NutrientTotals = meals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories ?? 0),
        protein_g: acc.protein_g + (m.protein_g ?? 0),
        carbs_g: acc.carbs_g + (m.carbs_g ?? 0),
        fat_g: acc.fat_g + (m.fat_g ?? 0),
        saturated_fat_g: acc.saturated_fat_g + (m.saturated_fat_g ?? 0),
        sodium_mg: acc.sodium_mg + (m.sodium_mg ?? 0),
        potassium_mg: acc.potassium_mg + (m.potassium_mg ?? 0),
        calcium_mg: acc.calcium_mg + (m.calcium_mg ?? 0),
        magnesium_mg: acc.magnesium_mg + (m.magnesium_mg ?? 0),
        fiber_g: acc.fiber_g + (m.fiber_g ?? 0),
      }),
      {
        calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, saturated_fat_g: 0,
        sodium_mg: 0, potassium_mg: 0, calcium_mg: 0, magnesium_mg: 0, fiber_g: 0,
      }
    );

    const targets = dashMode === 'strict' ? DASH_STRICT_TARGETS : DASH_STANDARD_TARGETS;
    const hasData = meals.length > 0;
    const { score, breakdown } = hasData
      ? computeComplianceScore(totals, targets)
      : { score: null, breakdown: {} };

    // Latest weight for the day
    const weightRes = await ddb.send(new QueryCommand({
      TableName: WEIGHT_TABLE,
      KeyConditionExpression: 'userId = :uid AND #d = :date',
      ExpressionAttributeNames: { '#d': 'date' },
      ExpressionAttributeValues: { ':uid': userId, ':date': date },
    }));
    const weight = weightRes.Items?.[0]?.weightLbs ?? null;

    return R.ok({ date, totals, targets, score, breakdown, meals, weight, hasData });
  } catch (err) {
    console.error(err);
    return R.serverError();
  }
}
