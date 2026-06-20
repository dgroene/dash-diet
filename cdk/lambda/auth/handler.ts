import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getSecret } from '../shared/ssm';
import * as R from '../shared/response';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.REGION }));
const USERS_TABLE = process.env.USERS_TABLE!;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const { httpMethod, path, body, requestContext } = event;
  const parsed = body ? JSON.parse(body) : {};

  try {
    if (path.endsWith('/auth/register') && httpMethod === 'POST') {
      return register(parsed);
    }
    if (path.endsWith('/auth/login') && httpMethod === 'POST') {
      return login(parsed);
    }
    if (path.endsWith('/auth/profile') && httpMethod === 'PUT') {
      const userId = requestContext.authorizer?.userId as string;
      return updateProfile(userId, parsed);
    }
    return R.notFound();
  } catch (err) {
    console.error(err);
    return R.serverError();
  }
}

async function register(body: { email: string; password: string; targetWeight?: number }) {
  const { email, password, targetWeight } = body;
  if (!email || !password) return R.badRequest('email and password required');

  // Check if email exists
  const existing = await ddb.send(new QueryCommand({
    TableName: USERS_TABLE,
    IndexName: 'email-index',
    KeyConditionExpression: 'email = :e',
    ExpressionAttributeValues: { ':e': email.toLowerCase() },
    Limit: 1,
  }));
  if (existing.Items?.length) return R.badRequest('Email already registered');

  const userId = uuidv4();
  const passwordHash = await bcrypt.hash(password, 12);

  await ddb.send(new PutCommand({
    TableName: USERS_TABLE,
    Item: {
      userId,
      email: email.toLowerCase(),
      passwordHash,
      targetWeight: targetWeight ?? null,
      dashMode: 'standard',
      createdAt: new Date().toISOString(),
    },
  }));

  const token = await signToken(userId);
  return R.created({ token, userId });
}

async function login(body: { email: string; password: string }) {
  const { email, password } = body;
  if (!email || !password) return R.badRequest('email and password required');

  const res = await ddb.send(new QueryCommand({
    TableName: USERS_TABLE,
    IndexName: 'email-index',
    KeyConditionExpression: 'email = :e',
    ExpressionAttributeValues: { ':e': email.toLowerCase() },
    Limit: 1,
  }));

  const user = res.Items?.[0];
  if (!user) return R.unauthorized('Invalid credentials');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return R.unauthorized('Invalid credentials');

  const token = await signToken(user.userId);
  return R.ok({ token, userId: user.userId, targetWeight: user.targetWeight, dashMode: user.dashMode });
}

async function updateProfile(userId: string, body: { targetWeight?: number; dashMode?: string }) {
  if (!userId) return R.unauthorized();
  const { targetWeight, dashMode } = body;

  await ddb.send(new UpdateCommand({
    TableName: USERS_TABLE,
    Key: { userId },
    UpdateExpression: 'SET targetWeight = :tw, dashMode = :dm',
    ExpressionAttributeValues: {
      ':tw': targetWeight ?? null,
      ':dm': dashMode ?? 'standard',
    },
  }));

  return R.ok({ success: true });
}

async function signToken(userId: string): Promise<string> {
  const secret = await getSecret(process.env.JWT_SECRET_PARAM!);
  return jwt.sign({ userId }, secret, { expiresIn: '90d' });
}
