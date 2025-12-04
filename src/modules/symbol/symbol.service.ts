import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service'

import { CreateSymbolDto } from './dto/create-symbol.dto'
import { PaginationSymbolsDto } from './dto/pagination-symbols.dto'
import { UpdateSymbolDto } from './dto/update-symbol.dto'

@Injectable()
export class SymbolService {
	constructor(private readonly prismaService: PrismaService) {}

	async findPublic() {
		const symbols = await this.prismaService.symbol.findMany({
			where: { public: true }
		})

		return symbols
	}

	async findAll(pagination: PaginationSymbolsDto) {
		const page = pagination.page ?? 1
		const limit = pagination.limit ?? 10

		const skip = (page - 1) * limit

		const [items, total] = await this.prismaService.$transaction([
			this.prismaService.symbol.findMany({
				skip,
				take: limit
			}),
			this.prismaService.symbol.count()
		])

		return {
			data: items,
			meta: {
				total,
				page,
				limit,
				totalPages: Math.ceil(total / limit)
			}
		}
	}

	async create(dto: CreateSymbolDto) {
		const isExists = await this.findByName(dto.name)

		if (isExists) {
			throw new ConflictException('Symbol with this name already exists')
		}

		const symbol = await this.prismaService.symbol.create({
			data: {
				name: dto.name,
				public: dto.public,
				price: dto.price
			}
		})

		return symbol
	}

	async update(id: string, dto: UpdateSymbolDto) {
		const symbol = await this.findById(id)

		if (!symbol) {
			throw new NotFoundException('Symbol not found')
		}

		return this.prismaService.symbol.update({
			where: { id },
			data: dto
		})
	}

	async remove(id: string) {
		const symbol = await this.findById(id)

		if (!symbol) {
			throw new NotFoundException('Symbol not found')
		}

		return this.prismaService.symbol.delete({ where: { id } })
	}

	private async findByName(name: string) {
		const symbol = await this.prismaService.symbol.findUnique({
			where: { name }
		})

		return symbol
	}

	private async findById(id: string) {
		const symbol = await this.prismaService.symbol.findUnique({
			where: { id }
		})

		return symbol
	}
}
