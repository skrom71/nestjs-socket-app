import {
	Injectable,
	NotFoundException,
	Req,
	Res,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { Role } from '@prisma/client'
import { hash, verify } from 'argon2'
import type { Request, Response } from 'express'

import { UserService } from '../user/user.service'

import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Injectable()
export class AuthService {
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
		private readonly jwtService: JwtService
	) {}

	public async register(res: Response, dto: RegisterDto) {
		const user = await this.userService.findByLogin(dto.login)

		if (user) {
			throw new UnauthorizedException('User already exists')
		}

		const newUser = await this.userService.create(dto)

		return newUser
	}

	public async login(res: Response, dto: LoginDto) {
		const user = await this.userService.findByLogin(dto.login)

		if (!user) {
			throw new UnauthorizedException(
				'User with this login does not exist'
			)
		}

		const isValidPassword = await verify(user.password, dto.password)

		if (!isValidPassword) {
			throw new UnauthorizedException(
				'Incorrect password. Please try again or reset your password if you’ve forgotten it.'
			)
		}

		const { accessToken, refreshToken } = await this.generateTokens(
			user.id,
			user.login,
			user.role
		)

		const hashedToken = await hash(refreshToken)
		await this.userService.setRefreshTokenHash(user.id, hashedToken)

		res.cookie(
			'access_token',
			accessToken,
			this.cookieOptions(this.getAccessExpireSec())
		)

		res.cookie(
			'refresh_token',
			refreshToken,
			this.cookieOptions(this.getRefreshExpireSec())
		)

		return user
	}

	public async logout(req: Request, res: Response) {
		if (!req.user) {
			throw new NotFoundException('User not found')
		}

		res.clearCookie('access_token', { path: '/' })
		res.clearCookie('refresh_token', { path: '/' })

		return { ok: true }
	}

	public async refreshTokens(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const refreshToken = req.cookies?.['refresh_token']

		if (!refreshToken) {
			throw new UnauthorizedException('Access denied2')
		}

		const payload = await this.jwtService.verifyAsync(refreshToken, {
			secret: this.getRefreshSecret()
		})

		const userId = payload.sub
		const user = await this.userService.findById(userId)

		const storedHash = user.hashedRefreshToken

		if (!storedHash) throw new UnauthorizedException('Access denied1')

		const isValidToken = await verify(storedHash, refreshToken)

		if (!isValidToken) {
			throw new UnauthorizedException('Invalid refresh token')
		}

		const updatedToken = await this.generateTokens(
			user.id,
			user.login,
			user.role
		)

		const hashedToken = await hash(updatedToken.refreshToken)
		await this.userService.setRefreshTokenHash(user.id, hashedToken)

		res.cookie(
			'access_token',
			updatedToken.accessToken,
			this.cookieOptions(this.getAccessExpireSec())
		)

		res.cookie(
			'refresh_token',
			updatedToken.refreshToken,
			this.cookieOptions(this.getRefreshExpireSec())
		)

		return { data: true }
	}

	public async generateTokens(userId: string, login: string, role: Role) {
		const accessToken = await this.jwtService.signAsync(
			{ sub: userId, login, role },
			{
				secret: this.getAccessSecret(),
				expiresIn: this.getAccessExpireSec()
			}
		)

		const refreshToken = await this.jwtService.signAsync(
			{ sub: userId },
			{
				secret: this.getRefreshSecret(),
				expiresIn: this.getRefreshExpireSec()
			}
		)

		return { accessToken, refreshToken }
	}

	private cookieOptions(maxAgeSec: number) {
		const isProd =
			this.configService.get<string>('NODE_ENV') === 'production'
		const domain =
			this.configService.get<string>('COOKIE_DOMAIN') || undefined
		return {
			httpOnly: true,
			sameSite: 'lax' as const,
			secure: isProd,
			maxAge: maxAgeSec * 1000,
			domain,
			path: '/'
		}
	}

	private getAccessSecret() {
		return this.configService.getOrThrow<string>('JWT_ACCESS_SECRET')
	}

	private getRefreshSecret() {
		return this.configService.getOrThrow<string>('JWT_REFRESH_SECRET')
	}

	private getAccessExpireSec(): number {
		return parseInt(
			this.configService.getOrThrow<string>(
				'ACCESS_TOKEN_EXPIRES_IN',
				'900'
			),
			10
		)
	}

	private getRefreshExpireSec(): number {
		return parseInt(
			this.configService.getOrThrow<string>(
				'REFRESH_TOKEN_EXPIRES_IN',
				'604800'
			),
			10
		)
	}
}
