import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'

import { AdminModule } from './modules/admin/admin.module'
import { AuthModule } from './modules/auth/auth.module'
import { ClientModule } from './modules/client/client.module'
import { PrismaModule } from './modules/prisma/prisma.module'
import { SymbolStreamingModule } from './modules/symbol-streaming/symbol-streaming.module'
import { SymbolModule } from './modules/symbol/symbol.module'
import { UserModule } from './modules/user/user.module'
import { IS_DEV_ENV } from './shared/utils/is-dev.util'

@Module({
	imports: [
		ConfigModule.forRoot({
			ignoreEnvFile: !IS_DEV_ENV,
			isGlobal: true
		}),
		PrismaModule,
		AuthModule,
		UserModule,
		SymbolModule,
		ClientModule,
		AdminModule,
		SymbolStreamingModule,
		SymbolStreamingModule
	]
})
export class AppModule {}
