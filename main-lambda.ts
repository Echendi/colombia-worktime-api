import { Handler } from 'aws-lambda'
import serverlessExpress from '@vendia/serverless-express'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './src/app.module'
import { ValidationPipe } from '@nestjs/common'
import { ValidationExceptionFilter } from './src/common/filters/http-exception.filter'

let server: Handler

async function bootstrap(): Promise<Handler> {
    const app = await NestFactory.create(AppModule)

    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))
    app.useGlobalFilters(new ValidationExceptionFilter())

    await app.init()
    const expressApp = app.getHttpAdapter().getInstance()
    return serverlessExpress({ app: expressApp })
}

export const handler: Handler = async (event, context, callback) => {
    if (!server) {
        server = await bootstrap()
    }
    return server(event, context, callback)
}
