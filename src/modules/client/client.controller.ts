import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import type { Request } from 'express'

import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { SymbolService } from '../symbol/symbol.service'
import { UserService } from '../user/user.service'

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
@Controller('clients')
export class ClientController {
	constructor(
		private readonly userService: UserService,
		private readonly symbolService: SymbolService
	) {}

	@ApiOperation({
		summary: 'Returns authenticated client profile.',
		description:
			'Fetches information about the currently authenticated client. The data is extracted from the JWT contained in cookies. Accessible only to users with the **client** role.'
	})
	@Get('me')
	async getMe(@Req() req: Request) {
		return this.userService.getMe(req)
	}

	@ApiOperation({
		summary: 'Returns a list of public trading symbols.',
		description:
			'Returns all publicly available symbols that the client can subscribe to. This endpoint is available only to authenticated clients.'
	})
	@Get('symbols')
	findPublic() {
		return this.symbolService.findPublic()
	}
}
