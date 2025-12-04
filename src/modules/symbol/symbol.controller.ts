import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Query,
	UseGuards
} from '@nestjs/common'
import { ApiBody, ApiOperation } from '@nestjs/swagger'

import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'

import { CreateSymbolDto } from './dto/create-symbol.dto'
import { PaginationSymbolsDto } from './dto/pagination-symbols.dto'
import { UpdateSymbolDto } from './dto/update-symbol.dto'
import { SymbolService } from './symbol.service'

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('symbols')
export class SymbolController {
	constructor(private readonly symbolService: SymbolService) {}

	@ApiOperation({
		summary: 'Returns all symbols (admin only).',
		description:
			'Provides a paginated list of all trading symbols in the system. Available only to administrators.'
	})
	@Get('all')
	@Roles('admin')
	findAll(@Query() dto: PaginationSymbolsDto) {
		return this.symbolService.findAll(dto)
	}

	@ApiOperation({
		summary: 'Creates a new trading symbol.',
		description:
			'Allows administrators to create a new symbol by providing full symbol configuration (name, visibility, metadata, etc.).'
	})
	@ApiBody({ type: CreateSymbolDto })
	@Post('create')
	@Roles('admin')
	create(@Body() dto: CreateSymbolDto) {
		return this.symbolService.create(dto)
	}

	@ApiOperation({
		summary: 'Updates an existing symbol.',
		description:
			'Allows administrators to update symbol data by its ID. Fields may include name, visibility, price settings, and other metadata.'
	})
	@ApiBody({ type: UpdateSymbolDto })
	@Put('update/:id')
	@Roles('admin')
	update(@Param('id') id: string, @Body() dto: UpdateSymbolDto) {
		return this.symbolService.update(id, dto)
	}

	@ApiOperation({
		summary: 'Removes a symbol from the system.',
		description:
			'Deletes a symbol by its ID. Available only to administrators. Removing a symbol may affect subscriptions or pricing streams.'
	})
	@Delete('remove/:id')
	@Roles('admin')
	remove(@Param('id') id: string) {
		return this.symbolService.remove(id)
	}
}
