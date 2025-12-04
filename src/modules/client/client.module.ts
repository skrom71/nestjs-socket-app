import { Module } from '@nestjs/common'

import { SymbolModule } from '../symbol/symbol.module'
import { UserModule } from '../user/user.module'

import { ClientController } from './client.controller'
import { ClientService } from './client.service'

@Module({
	imports: [SymbolModule, UserModule],
	controllers: [ClientController],
	providers: [ClientService]
})
export class ClientModule {}
