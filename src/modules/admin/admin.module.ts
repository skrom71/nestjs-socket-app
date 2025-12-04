import { Module } from '@nestjs/common'

import { SymbolStreamingModule } from '../symbol-streaming/symbol-streaming.module'
import { UserModule } from '../user/user.module'

import { AdminController } from './admin.controller'
import { AdminService } from './admin.service'

@Module({
	imports: [UserModule, SymbolStreamingModule],
	controllers: [AdminController],
	providers: [AdminService]
})
export class AdminModule {}
