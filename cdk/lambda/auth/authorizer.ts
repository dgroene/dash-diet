import { APIGatewayTokenAuthorizerEvent, APIGatewayAuthorizerResult } from 'aws-lambda';
import * as jwt from 'jsonwebtoken';
import { getSecret } from '../shared/ssm';

export async function handler(event: APIGatewayTokenAuthorizerEvent): Promise<APIGatewayAuthorizerResult> {
  const token = event.authorizationToken?.replace(/^Bearer\s+/i, '');
  const methodArn = event.methodArn;

  try {
    const secret = await getSecret(process.env.JWT_SECRET_PARAM!);
    const decoded = jwt.verify(token, secret) as { userId: string };
    return allow(decoded.userId, methodArn);
  } catch {
    return deny(methodArn);
  }
}

function allow(userId: string, methodArn: string): APIGatewayAuthorizerResult {
  const arnParts = methodArn.split(':');
  const region = arnParts[3];
  const accountId = arnParts[4];
  const apiParts = arnParts[5].split('/');
  const apiId = apiParts[0];
  const stage = apiParts[1];
  const wildcardArn = `arn:aws:execute-api:${region}:${accountId}:${apiId}/${stage}/*/*`;

  return {
    principalId: userId,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [{ Action: 'execute-api:Invoke', Effect: 'Allow', Resource: wildcardArn }],
    },
    context: { userId },
  };
}

function deny(methodArn: string): APIGatewayAuthorizerResult {
  return {
    principalId: 'anonymous',
    policyDocument: {
      Version: '2012-10-17',
      Statement: [{ Action: 'execute-api:Invoke', Effect: 'Deny', Resource: methodArn }],
    },
  };
}
