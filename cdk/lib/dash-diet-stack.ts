import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as iam from 'aws-cdk-lib/aws-iam';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import * as path from 'path';

export class DashDietStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ── DynamoDB Tables ──────────────────────────────────────────────────

    const usersTable = new dynamodb.Table(this, 'UsersTable', {
      tableName: 'DashDietUsers',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });
    usersTable.addGlobalSecondaryIndex({
      indexName: 'email-index',
      partitionKey: { name: 'email', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    const mealsTable = new dynamodb.Table(this, 'MealsTable', {
      tableName: 'DashDietMeals',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING }, // date#mealId
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const weightTable = new dynamodb.Table(this, 'WeightTable', {
      tableName: 'DashDietWeight',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'date', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const adviceTable = new dynamodb.Table(this, 'AdviceTable', {
      tableName: 'DashDietDailyAdvice',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'date', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // ── S3 Bucket for meal photos ─────────────────────────────────────────

    const photosBucket = new s3.Bucket(this, 'PhotosBucket', {
      bucketName: `dash-diet-photos-${this.account}`,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.PUT, s3.HttpMethods.GET],
          allowedOrigins: ['*'], // Tighten to GitHub Pages URL after first deploy
          allowedHeaders: ['*'],
        },
      ],
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      lifecycleRules: [
        {
          expiration: cdk.Duration.days(365),
        },
      ],
    });

    // ── SSM Parameters (must be created manually before deploy) ──────────

    const claudeApiKey = ssm.StringParameter.fromSecureStringParameterAttributes(
      this, 'ClaudeApiKey', { parameterName: '/dash-diet/claude-api-key' }
    );
    const jwtSecret = ssm.StringParameter.fromSecureStringParameterAttributes(
      this, 'JwtSecret', { parameterName: '/dash-diet/jwt-secret' }
    );

    // ── Shared Lambda environment ─────────────────────────────────────────

    const commonEnv = {
      USERS_TABLE: usersTable.tableName,
      MEALS_TABLE: mealsTable.tableName,
      WEIGHT_TABLE: weightTable.tableName,
      ADVICE_TABLE: adviceTable.tableName,
      PHOTOS_BUCKET: photosBucket.bucketName,
      REGION: this.region,
    };

    const lambdaDefaults: Partial<NodejsFunction['node']['defaultChild'] extends lambda.CfnFunction ? object : object> = {};

    // ── Lambda: JWT Authorizer ────────────────────────────────────────────

    const authorizerFn = new NodejsFunction(this, 'AuthorizerFn', {
      entry: path.join(__dirname, '../lambda/auth/authorizer.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(10),
      environment: {
        ...commonEnv,
        JWT_SECRET_PARAM: '/dash-diet/jwt-secret',
      },
    });
    jwtSecret.grantRead(authorizerFn);

    // ── Lambda: Auth handler ──────────────────────────────────────────────

    const authFn = new NodejsFunction(this, 'AuthFn', {
      entry: path.join(__dirname, '../lambda/auth/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(15),
      environment: {
        ...commonEnv,
        JWT_SECRET_PARAM: '/dash-diet/jwt-secret',
      },
      bundling: { externalModules: [] },
    });
    usersTable.grantReadWriteData(authFn);
    jwtSecret.grantRead(authFn);

    // ── Lambda: Meals handler ─────────────────────────────────────────────

    const mealsFn = new NodejsFunction(this, 'MealsFn', {
      entry: path.join(__dirname, '../lambda/meals/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(15),
      environment: commonEnv,
    });
    mealsTable.grantReadWriteData(mealsFn);

    // ── Lambda: Analyze Meal handler ──────────────────────────────────────

    const analyzeFn = new NodejsFunction(this, 'AnalyzeFn', {
      entry: path.join(__dirname, '../lambda/analyze-meal/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(60),
      memorySize: 512,
      environment: {
        ...commonEnv,
        CLAUDE_API_KEY_PARAM: '/dash-diet/claude-api-key',
      },
    });
    photosBucket.grantReadWrite(analyzeFn);
    claudeApiKey.grantRead(analyzeFn);

    // ── Lambda: Weight handler ────────────────────────────────────────────

    const weightFn = new NodejsFunction(this, 'WeightFn', {
      entry: path.join(__dirname, '../lambda/weight/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(15),
      environment: commonEnv,
    });
    weightTable.grantReadWriteData(weightFn);

    // ── Lambda: Dashboard handler ─────────────────────────────────────────

    const dashboardFn = new NodejsFunction(this, 'DashboardFn', {
      entry: path.join(__dirname, '../lambda/dashboard/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(15),
      environment: commonEnv,
    });
    mealsTable.grantReadData(dashboardFn);
    weightTable.grantReadData(dashboardFn);

    // ── Lambda: Advice handler ────────────────────────────────────────────

    const adviceFn = new NodejsFunction(this, 'AdviceFn', {
      entry: path.join(__dirname, '../lambda/advice/handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(60),
      memorySize: 512,
      environment: {
        ...commonEnv,
        CLAUDE_API_KEY_PARAM: '/dash-diet/claude-api-key',
      },
    });
    mealsTable.grantReadData(adviceFn);
    weightTable.grantReadData(adviceFn);
    usersTable.grantReadData(adviceFn);
    adviceTable.grantReadWriteData(adviceFn);
    claudeApiKey.grantRead(adviceFn);

    // ── API Gateway ───────────────────────────────────────────────────────

    const api = new apigateway.RestApi(this, 'DashDietApi', {
      restApiName: 'DashDietApi',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
      deployOptions: {
        stageName: 'prod',
      },
    });

    // JWT Authorizer
    const authorizer = new apigateway.TokenAuthorizer(this, 'JwtAuthorizer', {
      handler: authorizerFn,
      identitySource: 'method.request.header.Authorization',
      resultsCacheTtl: cdk.Duration.minutes(5),
    });

    const authRequired = { authorizer };

    // /auth routes (no authorizer)
    const authResource = api.root.addResource('auth');
    authResource.addResource('register').addMethod(
      'POST', new apigateway.LambdaIntegration(authFn)
    );
    authResource.addResource('login').addMethod(
      'POST', new apigateway.LambdaIntegration(authFn)
    );
    authResource.addResource('profile').addMethod(
      'PUT', new apigateway.LambdaIntegration(authFn), authRequired
    );

    // /meals routes
    const mealsResource = api.root.addResource('meals');
    mealsResource.addMethod('GET', new apigateway.LambdaIntegration(mealsFn), authRequired);
    mealsResource.addMethod('POST', new apigateway.LambdaIntegration(mealsFn), authRequired);

    const mealByIdResource = mealsResource.addResource('{mealId}');
    mealByIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(mealsFn), authRequired);

    const mealsRangeResource = mealsResource.addResource('range');
    mealsRangeResource.addMethod('GET', new apigateway.LambdaIntegration(mealsFn), authRequired);

    // /meals/analyze route
    const analyzeResource = mealsResource.addResource('analyze');
    analyzeResource.addMethod('POST', new apigateway.LambdaIntegration(analyzeFn), authRequired);

    // /weight routes
    const weightResource = api.root.addResource('weight');
    weightResource.addMethod('GET', new apigateway.LambdaIntegration(weightFn), authRequired);
    weightResource.addMethod('POST', new apigateway.LambdaIntegration(weightFn), authRequired);

    // /dashboard route
    const dashboardResource = api.root.addResource('dashboard');
    dashboardResource.addMethod('GET', new apigateway.LambdaIntegration(dashboardFn), authRequired);

    // /advice/daily route
    const adviceResource = api.root.addResource('advice');
    adviceResource.addResource('daily').addMethod(
      'GET', new apigateway.LambdaIntegration(adviceFn), authRequired
    );

    // ── Outputs ───────────────────────────────────────────────────────────

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway base URL — set as REACT_APP_API_URL in GitHub secrets',
    });

    new cdk.CfnOutput(this, 'PhotosBucketName', {
      value: photosBucket.bucketName,
    });
  }
}
