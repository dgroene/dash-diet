import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as R from '../shared/response';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.REGION }));
const MEALS_TABLE = process.env.MEALS_TABLE!;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId as string;
  if (!userId) return R.unauthorized();

  const { httpMethod, path, queryStringParameters, body, pathParameters } = event;
  const parsed = body ? JSON.parse(body) : {};

  try {
    // GET /meals/range
    if (httpMethod === 'GET' && path.includes('/meals/range')) {
      return getMealsRange(userId, queryStringParameters?.start, queryStringParameters?.end);
    }
    // GET /meals
    if (httpMethod === 'GET' && path.endsWith('/meals')) {
      const date = queryStringParameters?.date;
      if (!date) return R.badRequest('date query param required');
      return getMealsForDate(userId, date);
    }
    // POST /meals
    if (httpMethod === 'POST' && path.endsWith('/meals')) {
      return logMeal(userId, parsed);
    }
    // DELETE /meals/{mealId}
    if (httpMethod === 'DELETE' && pathParameters?.mealId) {
      return deleteMeal(userId, pathParameters.mealId, queryStringParameters?.date ?? '');
    }
    return R.notFound();
  } catch (err) {
    console.error(err);
    return R.serverError();
  }
}

async function getMealsForDate(userId: string, date: string) {
  const res = await ddb.send(new QueryCommand({
    TableName: MEALS_TABLE,
    KeyConditionExpression: 'userId = :uid AND begins_with(sk, :prefix)',
    ExpressionAttributeValues: {
      ':uid': userId,
      ':prefix': `${date}#`,
    },
  }));
  return R.ok(res.Items ?? []);
}

async function getMealsRange(userId: string, start?: string, end?: string) {
  if (!start || !end) return R.badRequest('start and end query params required');
  const res = await ddb.send(new QueryCommand({
    TableName: MEALS_TABLE,
    KeyConditionExpression: 'userId = :uid AND sk BETWEEN :start AND :end',
    ExpressionAttributeValues: {
      ':uid': userId,
      ':start': `${start}#`,
      ':end': `${end}#￿`,
    },
  }));
  return R.ok(res.Items ?? []);
}

async function logMeal(userId: string, body: {
  date: string;
  description: string;
  photoS3Key?: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
}) {
  const { date, description } = body;
  if (!date || !description) return R.badRequest('date and description required');

  const mealId = uuidv4();
  const item = {
    userId,
    sk: `${date}#${mealId}`,
    mealId,
    date,
    description,
    photoS3Key: body.photoS3Key ?? null,
    calories: body.calories,
    protein_g: body.protein_g,
    carbs_g: body.carbs_g,
    fat_g: body.fat_g,
    saturated_fat_g: body.saturated_fat_g,
    sodium_mg: body.sodium_mg,
    potassium_mg: body.potassium_mg,
    calcium_mg: body.calcium_mg,
    magnesium_mg: body.magnesium_mg,
    fiber_g: body.fiber_g,
    loggedAt: new Date().toISOString(),
  };

  await ddb.send(new PutCommand({ TableName: MEALS_TABLE, Item: item }));
  return R.created(item);
}

async function deleteMeal(userId: string, mealId: string, date: string) {
  await ddb.send(new DeleteCommand({
    TableName: MEALS_TABLE,
    Key: { userId, sk: `${date}#${mealId}` },
  }));
  return R.ok({ success: true });
}
