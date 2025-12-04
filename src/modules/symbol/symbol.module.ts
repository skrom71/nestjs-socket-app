import { Module } from '@nestjs/common'

import { SymbolController } from './symbol.controller'
import { SymbolService } from './symbol.service'

@Module({
	controllers: [SymbolController],
	providers: [SymbolService],
	exports: [SymbolService]
})
export class SymbolModule {}
