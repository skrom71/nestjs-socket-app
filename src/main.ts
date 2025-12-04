import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import cookieParser from 'cookie-parser'

import { AppModule } from './app.module'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	const config = app.get(ConfigService)

	// Swagger
	const swaggerCfg = new DocumentBuilder()
		.setTitle('API Docs')
		.setVersion('1.0')
		.addBearerAuth()
		.build()

	const swaggerDoc = SwaggerModule.createDocument(app, swaggerCfg)
	SwaggerModule.setup('docs', app, swaggerDoc)

	app.use(cookieParser(config.getOrThrow('COOKIES_SECRET')))

	app.useGlobalPipes(new ValidationPipe({ transform: true }))
	app.enableCors({
		origin: config.getOrThrow('ALLOWED_ORIGIN'),
		credentials: true,
		exposedHeaders: ['set-cookie']
	})

	await app.listen(config.getOrThrow<number>('APPLICATION_PORT'))
}
bootstrap()
