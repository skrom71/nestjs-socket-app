import { Module } from '@nestjs/common'
import { EventEmitterModule } from '@nestjs/event-emitter'

import { AuthModule } from '../auth/auth.module'
import { UserModule } from '../user/user.module'

import { SymbolStreamingGateway } from './symbol-streaming.gateway'
import { SymbolStreamingService } from './symbol-streaming.service'

@Module({
	imports: [AuthModule, EventEmitterModule.forRoot(), UserModule],
	providers: [SymbolStreamingGateway, SymbolStreamingService],
	exports: [SymbolStreamingService]
})
export class SymbolStreamingModule {}
