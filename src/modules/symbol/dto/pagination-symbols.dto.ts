import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsInt, IsOptional, Min } from 'class-validator'

export class PaginationSymbolsDto {
	@ApiPropertyOptional({ example: 1 })
	@IsOptional()
	@IsInt({ message: 'Page must be an integer number' })
	@Min(1, { message: 'Page must be at least 1' })
	page?: number

	@ApiPropertyOptional({ example: 10 })
	@IsOptional()
	@IsInt({ message: 'Limit must be an integer number' })
	@Min(1, { message: 'Limit must be at least 1' })
	limit?: number
}
