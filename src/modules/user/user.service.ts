import {
	Injectable,
	InternalServerErrorException,
	NotFoundException
} from '@nestjs/common'
import { hash } from 'argon2'
import type { Request } from 'express'

import { PrismaService } from '../prisma/prisma.service'

import { CreateUserDto } from './dto/create-user.dto'

@Injectable()
export class UserService {
	constructor(private readonly prismaService: PrismaService) {}

	async findById(id: string) {
		const user = await this.prismaService.user.findUnique({
			where: { id }
		})

		if (!user) {
			throw new NotFoundException('User not found')
		}

		return user
	}

	async findByLogin(login: string) {
		const user = await this.prismaService.user.findUnique({
			where: { login }
		})

		return user
	}

	async create(dto: CreateUserDto) {
		const existingUser = await this.findByLogin(dto.login)

		if (existingUser) {
			throw new InternalServerErrorException(
				'User with this login already exists'
			)
		}

		const user = await this.prismaService.user.create({
			data: {
				login: dto.login,
				password: await hash(dto.password)
			}
		})

		return user
	}

	async delete(req: Request, id: string) {
		const user = await this.prismaService.user.findUnique({
			where: { id }
		})

		if (!user || !req.user) {
			throw new NotFoundException('User not found')
		}

		if (req.user.id === id) {
			throw new InternalServerErrorException(
				'You cannot delete your own account'
			)
		}

		return this.prismaService.user.delete({
			where: { id }
		})
	}

	async getMe(req: Request) {
		if (!req.user) {
			throw new NotFoundException('User not found')
		}

		const user = await this.findById(req.user.id)
		return user
	}

	async setRefreshTokenHash(userId: string, refreshTokenHash: string | null) {
		return this.prismaService.user.update({
			where: { id: userId },
			data: { hashedRefreshToken: refreshTokenHash }
		})
	}
}
