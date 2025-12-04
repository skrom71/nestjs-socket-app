import { Injectable } from '@nestjs/common'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { Socket } from 'socket.io'

import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class SymbolStreamingService {
	private clients = new Map<string, Socket>()

	constructor(
		private readonly prismaService: PrismaService,
		private events: EventEmitter2
	) {
		setInterval(() => this.broadcastPrices(), 1000)
	}

	registerClient(client: Socket) {
		this.clients.set(client.data.userId, client)
	}

	removeClient(client: Socket) {
		this.clients.delete(client.data.userId)
	}

	disconnectUser(userId: string) {
		const client = this.clients.get(userId)
		if (client) {
			client.disconnect()
			this.clients.delete(userId)
		}
	}

	private async broadcastPrices() {
		const updatedSymbols = await this.prismaService.$transaction(
			async prisma => {
				const symbols = await prisma.symbol.findMany({
					where: { public: true }
				})

				const updates = symbols.map(symbol =>
					prisma.symbol.update({
						where: { id: symbol.id },
						data: { price: this.randomPrice(symbol.price) }
					})
				)

				return Promise.all(updates)
			}
		)

		this.events.emit('prices_update', {
			symbols: updatedSymbols
		})
	}

	private randomPrice(oldPrice: number): number {
		const delta = oldPrice * (Math.random() * 0.1 - 0.05)
		return Number((oldPrice + delta).toFixed(2))
	}
}
