import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString, MinLength } from 'class-validator'

export class LoginDto {
	@ApiProperty({ example: 'some-login' })
	@IsString({ message: 'Login must be a string.' })
	@IsNotEmpty({ message: 'Login is required.' })
	login: string

	@ApiProperty({ example: 'Qwerty123' })
	@IsString({ message: 'Password must be a string.' })
	@IsNotEmpty({ message: 'Password field cannot be empty.' })
	@MinLength(8, { message: 'Password must be at least 8 characters long.' })
	password: string
}
