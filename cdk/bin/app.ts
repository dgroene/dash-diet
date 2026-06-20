#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { DashDietStack } from '../lib/dash-diet-stack';

const app = new cdk.App();
new DashDietStack(app, 'DashDietStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: 'us-east-1',
  },
});
