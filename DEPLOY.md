# Deployment Guide

## Prerequisites

- Node.js 18+ installed
- AWS CLI configured (`aws configure`) with your credentials
- AWS CDK CLI installed: `npm install -g aws-cdk`

## Step 1 — Store secrets in SSM (one-time)

```bash
# Replace values with your actual Claude API key and a random JWT secret
aws ssm put-parameter \
  --name /dash-diet/claude-api-key \
  --value "sk-ant-..." \
  --type SecureString \
  --region us-east-1

aws ssm put-parameter \
  --name /dash-diet/jwt-secret \
  --value "$(openssl rand -base64 32)" \
  --type SecureString \
  --region us-east-1
```

## Step 2 — Bootstrap CDK (one-time per account/region)

```bash
cd cdk
npm install
cdk bootstrap aws://YOUR_ACCOUNT_ID/us-east-1
```

## Step 3 — Deploy the stack

```bash
cdk deploy
```

At the end of the deploy, you will see output like:
```
DashDietStack.ApiUrl = https://xxxxxxxx.execute-api.us-east-1.amazonaws.com/prod/
DashDietStack.PhotosBucketName = dash-diet-photos-123456789012
```

Save the `ApiUrl` — you'll need it in the next step.

## Step 4 — Configure GitHub repository

1. Push this project to a GitHub repository.
2. Go to **Settings → Secrets and variables → Actions**.
3. Add a new repository secret:
   - Name: `API_GATEWAY_URL`
   - Value: the `ApiUrl` from Step 3 (e.g. `https://xxxxxxxx.execute-api.us-east-1.amazonaws.com/prod`)
4. Enable **GitHub Pages** in Settings → Pages, set source to `gh-pages` branch.

## Step 5 — Deploy the frontend

Push any change to `main` — GitHub Actions will automatically build and deploy the React app to GitHub Pages.

Or trigger it manually from the Actions tab.

## Re-deploying after CDK changes

```bash
cd cdk
cdk deploy
```

## Tearing down

```bash
cdk destroy
```

> Note: DynamoDB tables and S3 bucket have `RemovalPolicy.RETAIN` — they will NOT be deleted. Delete manually if needed.
