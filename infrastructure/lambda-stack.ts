import * as cdk from 'aws-cdk-lib'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import { NodejsFunction, NodejsFunctionProps } from 'aws-cdk-lib/aws-lambda-nodejs'
import * as apigateway from 'aws-cdk-lib/aws-apigateway'
import { Construct } from 'constructs'
import * as path from 'path'

export class NestJsLambdaStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props)

        // Configuración de la función Lambda con NodejsFunction
        const nodejsProps: NodejsFunctionProps = {
            runtime: lambda.Runtime.NODEJS_20_X,
            entry: path.join(__dirname, '..', 'src', 'lambda.ts'),
            handler: 'handler',
            bundling: {
                minify: false,
                sourceMap: true,
                externalModules: [
                    'aws-sdk', // Provisto por Lambda
                    // Módulos opcionales de NestJS que no se usan
                    '@nestjs/websockets',
                    '@nestjs/microservices',
                    '@nestjs/platform-socket.io',
                    'cache-manager',
                    'class-transformer',
                    'class-validator',
                ],
                nodeModules: [
                    // Dependencias que SÍ se necesitan en runtime
                    '@vendia/serverless-express',
                    '@nestjs/core',
                    '@nestjs/common',
                    '@nestjs/platform-express',
                    '@nestjs/axios',
                    '@nestjs/config',
                    'express',
                    'reflect-metadata',
                    'rxjs',
                    'axios',
                    'date-fns',
                    'date-fns-tz',
                ],
            },
            memorySize: 512,
            timeout: cdk.Duration.seconds(30),
            environment: {
                NODE_ENV: 'production',
                WORKING_DAYS_SOURCE_URL: 'https://content.capta.co/Recruitment/WorkingDays.json',
            },
        }

        const nestjsLambda = new NodejsFunction(this, 'NestJsFunction', nodejsProps)

        // Crear API Gateway
        const api = new apigateway.RestApi(this, 'NestJsApi', {
            restApiName: 'Colombia Worktime Api',
            description: 'API Gateway para Worktime-api en Lambda',
            deployOptions: {
                stageName: 'prod',
            },
        })

        // Integrar Lambda con API Gateway
        const lambdaIntegration = new apigateway.LambdaIntegration(nestjsLambda, {
            proxy: true,
        })

        // Configurar proxy para todas las rutas
        api.root.addProxy({
            defaultIntegration: lambdaIntegration,
            anyMethod: true,
        })

        // Outputs
        new cdk.CfnOutput(this, 'ApiUrl', {
            value: api.url,
            description: 'URL de la API',
        })

        new cdk.CfnOutput(this, 'LambdaFunctionName', {
            value: nestjsLambda.functionName,
            description: 'Worktime Lambda',
        })
    }
}