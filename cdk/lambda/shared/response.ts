const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Content-Type': 'application/json',
};

export const ok = (body: unknown) => ({
  statusCode: 200,
  headers: CORS_HEADERS,
  body: JSON.stringify(body),
});

export const created = (body: unknown) => ({
  statusCode: 201,
  headers: CORS_HEADERS,
  body: JSON.stringify(body),
});

export const badRequest = (message: string) => ({
  statusCode: 400,
  headers: CORS_HEADERS,
  body: JSON.stringify({ error: message }),
});

export const unauthorized = (message = 'Unauthorized') => ({
  statusCode: 401,
  headers: CORS_HEADERS,
  body: JSON.stringify({ error: message }),
});

export const notFound = (message = 'Not found') => ({
  statusCode: 404,
  headers: CORS_HEADERS,
  body: JSON.stringify({ error: message }),
});

export const serverError = (message = 'Internal server error') => ({
  statusCode: 500,
  headers: CORS_HEADERS,
  body: JSON.stringify({ error: message }),
});
