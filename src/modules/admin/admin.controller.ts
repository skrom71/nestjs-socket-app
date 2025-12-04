import {
	Body,
	Controller,
	Delete,
	Param,
	Post,
	Put,
	Req,
	UseGuards
} from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import type { Request } from 'express'

import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { SymbolStreamingService } from '../symbol-streaming/symbol-streaming.service'
import { CreateUserDto } from '../user/dto/create-user.dto'
import { UserService } from '../user/user.service'

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
	constructor(
		private readonly userService: UserService,
		private readonly symbolStreamingService: SymbolStreamingService
	) {}

	@ApiOperation({
		summary: 'Creates a new user.',
		description:
			'Allows an admin to create a new user account. Supports setting user roles (client/admin). ' +
			'The request body must include valid user registration data.'
	})
	@ApiBody({ type: CreateUserDto })
	@Post('create')
	async createUser(@Body() createUserDto: CreateUserDto) {
		return this.userService.create(createUserDto)
	}

	@ApiOperation({
		summary: 'Removes a user by ID.',
		description:
			'Deletes a user from the system. This action is irreversible. ' +
			'Requires admin access and a valid user ID.'
	})
	@ApiParam({
		name: 'id',
		description: 'User ID to remove',
		required: true,
		example: '42'
	})
	@Delete('remove/:id')
	async removeUser(@Req() req: Request, @Param('id') id: string) {
		return this.userService.delete(req, id)
	}

	@ApiOperation({
		summary: 'Force disconnects a user from WebSocket.',
		description:
			'If a user is currently connected to the price streaming WebSocket, ' +
			'this endpoint forcibly disconnects them (e.g., in case of suspicious activity or admin moderation).'
	})
	@ApiParam({
		name: 'id',
		description: 'User ID whose WebSocket connection should be disabled',
		required: true,
		example: '15'
	})
	@Put('disable-socket/:id')
	async disableUserSocket(@Param('id') id: string) {
		return this.symbolStreamingService.disconnectUser(id)
	}
}
