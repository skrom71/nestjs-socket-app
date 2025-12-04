import { ApiProperty } from '@nestjs/swagger'
import {
	IsBoolean,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString
} from 'class-validator'

export class CreateSymbolDto {
	@ApiProperty({ example: 'XAU' })
	@IsString({ message: 'Symbol must be a string' })
	@IsNotEmpty({ message: 'Symbol is required' })
	name: string

	@ApiProperty({ example: 'true' })
	@IsBoolean({ message: 'Public must be a boolean' })
	@IsOptional()
	public: boolean

	@ApiProperty({ example: '555.5' })
	@IsNumber({}, { message: 'Price must be a number' })
	price: number
}
