import { Handler, Context, APIGatewayProxyEvent, Callback } from 'aws-lambda';
import serverlessExpress from '@vendia/serverless-express';
import { bootstrap } from './main';

let server: any;

export const handler: Handler = async (
    event: APIGatewayProxyEvent,
    context: Context,
    callback: Callback
) => {
    if (!server) {
        const expressApp = await bootstrap();
        server = serverlessExpress({ app: expressApp });
    }
    return server(event, context, callback);
};