import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';

const client = new SSMClient({ region: process.env.REGION ?? 'us-east-1' });
const cache: Record<string, string> = {};

export async function getSecret(name: string): Promise<string> {
  if (cache[name]) return cache[name];
  const res = await client.send(new GetParameterCommand({ Name: name, WithDecryption: true }));
  const value = res.Parameter?.Value;
  if (!value) throw new Error(`SSM parameter not found: ${name}`);
  cache[name] = value;
  return value;
}
