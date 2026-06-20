import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import * as R from '../shared/response';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.REGION }));
const WEIGHT_TABLE = process.env.WEIGHT_TABLE!;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId as string;
  if (!userId) return R.unauthorized();

  const { httpMethod, queryStringParameters, body } = event;

  try {
    if (httpMethod === 'POST') {
      const { weightLbs, date } = JSON.parse(body ?? '{}');
      if (!weightLbs || !date) return R.badRequest('weightLbs and date required');

      await ddb.send(new PutCommand({
        TableName: WEIGHT_TABLE,
        Item: {
          userId,
          date,
          weightLbs: Number(weightLbs),
          loggedAt: new Date().toISOString(),
        },
      }));
      return R.created({ success: true });
    }

    if (httpMethod === 'GET') {
      const start = queryStringParameters?.start;
      const end = queryStringParameters?.end;

      let query: Parameters<typeof ddb.send>[0];
      if (start && end) {
        query = new QueryCommand({
          TableName: WEIGHT_TABLE,
          KeyConditionExpression: 'userId = :uid AND #d BETWEEN :start AND :end',
          ExpressionAttributeNames: { '#d': 'date' },
          ExpressionAttributeValues: { ':uid': userId, ':start': start, ':end': end },
        });
      } else {
        query = new QueryCommand({
          TableName: WEIGHT_TABLE,
          KeyConditionExpression: 'userId = :uid',
          ExpressionAttributeValues: { ':uid': userId },
          ScanIndexForward: false,
          Limit: 90,
        });
      }

      const res = await ddb.send(query);
      return R.ok(res.Items ?? []);
    }

    return R.notFound();
  } catch (err) {
    console.error(err);
    return R.serverError();
  }
}
