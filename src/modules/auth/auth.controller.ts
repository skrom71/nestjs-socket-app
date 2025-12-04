import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Post,
	Put,
	Req,
	Res
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ApiBody, ApiOperation } from '@nestjs/swagger'
import type { Request, Response } from 'express'

import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Controller('auth')
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly configService: ConfigService
	) {}

	@ApiOperation({
		summary: 'Creates a new user account.',
		description:
			'Registers a new user using email and password. After successful registration, access and refresh tokens are generated and stored in HttpOnly cookies.'
	})
	@ApiBody({ type: RegisterDto })
	@Post('register')
	@HttpCode(HttpStatus.OK)
	async register(
		@Res({ passthrough: true }) res: Response,
		@Body() loginDto: RegisterDto
	) {
		return this.authService.register(res, loginDto)
	}

	@ApiOperation({
		summary: 'Authenticates a user.',
		description:
			'Validates user credentials and, if successful, issues a new access token and refresh token stored in cookies.'
	})
	@ApiBody({ type: LoginDto })
	@Post('login')
	@HttpCode(HttpStatus.OK)
	async login(
		@Res({ passthrough: true }) res: Response,
		@Body() loginDto: LoginDto
	) {
		return this.authService.login(res, loginDto)
	}

	@ApiOperation({
		summary: 'Logs out the user.',
		description:
			'Clears session cookies (access and refresh tokens) and invalidates the user’s refresh token in the database.'
	})
	@Put('logout')
	@HttpCode(HttpStatus.OK)
	async logout(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		return this.authService.logout(req, res)
	}

	@ApiOperation({
		summary: 'Refreshes authentication tokens.',
		description:
			'Reads the refresh token from cookies, validates it, and generates a fresh pair of access/refresh tokens. If the refresh token is missing or invalid, an error is returned.'
	})
	@Put('refresh')
	@HttpCode(HttpStatus.OK)
	async refresh(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		return this.authService.refreshTokens(req, res)
	}
}
