import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';
import { getSecret } from '../shared/ssm';
import * as R from '../shared/response';

const s3 = new S3Client({ region: process.env.REGION });
const PHOTOS_BUCKET = process.env.PHOTOS_BUCKET!;

const NUTRIENT_PROMPT = `You are a nutrition expert. Analyze the food described and return ONLY a JSON object with these exact fields (no markdown, no explanation):
{
  "description": "brief description of what was identified",
  "items": ["list", "of", "food", "items"],
  "calories": <number>,
  "protein_g": <number>,
  "carbs_g": <number>,
  "fat_g": <number>,
  "saturated_fat_g": <number>,
  "sodium_mg": <number>,
  "potassium_mg": <number>,
  "calcium_mg": <number>,
  "magnesium_mg": <number>,
  "fiber_g": <number>,
  "confidence": "high" | "medium" | "low",
  "notes": "any important assumptions or caveats"
}
Use realistic average portion sizes if not specified. All numbers should be realistic estimates for a typical serving.`;

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.requestContext.authorizer?.userId as string;
  if (!userId) return R.unauthorized();

  const body = event.body ? JSON.parse(event.body) : {};
  const { description, photoBase64, mimeType } = body;

  if (!description && !photoBase64) {
    return R.badRequest('Either description or photoBase64 is required');
  }

  try {
    const apiKey = await getSecret(process.env.CLAUDE_API_KEY_PARAM!);
    const client = new Anthropic({ apiKey });

    let photoS3Key: string | undefined;
    let messageContent: Anthropic.MessageParam['content'];

    if (photoBase64) {
      // Upload photo to S3
      const key = `photos/${userId}/${uuidv4()}`;
      const buffer = Buffer.from(photoBase64, 'base64');
      await s3.send(new PutObjectCommand({
        Bucket: PHOTOS_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: mimeType ?? 'image/jpeg',
      }));
      photoS3Key = key;

      messageContent = [
        {
          type: 'image',
          source: { type: 'base64', media_type: mimeType ?? 'image/jpeg', data: photoBase64 },
        },
        {
          type: 'text',
          text: description
            ? `This is a photo of food I ate. Additional context: ${description}\n\n${NUTRIENT_PROMPT}`
            : `This is a photo of food I ate. Please identify all visible food items and estimate the nutritional content.\n\n${NUTRIENT_PROMPT}`,
        },
      ];
    } else {
      messageContent = `I ate the following: ${description}\n\n${NUTRIENT_PROMPT}`;
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: messageContent }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Claude did not return valid JSON');

    const nutrients = JSON.parse(jsonMatch[0]);
    return R.ok({ ...nutrients, photoS3Key });
  } catch (err) {
    console.error(err);
    return R.serverError('Failed to analyze meal');
  }
}
