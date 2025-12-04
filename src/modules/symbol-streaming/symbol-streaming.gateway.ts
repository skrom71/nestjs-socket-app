import { ConfigService } from '@nestjs/config'
import { OnEvent } from '@nestjs/event-emitter'
import { JwtService } from '@nestjs/jwt'
import {
	ConnectedSocket,
	OnGatewayConnection,
	OnGatewayDisconnect,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { isDev } from 'src/shared/utils/is-dev.util'

import { UserService } from '../user/user.service'

import { SymbolStreamingService } from './symbol-streaming.service'

/**
 * @summary WebSocket gateway for real-time symbol price streaming.
 * @description
 * Establishes a websocket connection for authenticated users.
 * Clients may subscribe to live symbol updates and receive
 * price updates every second. Authentication is performed either using
 * the `login` query param (DEV mode) or JWT token (PROD mode).
 *
 * Namespace: **`/symbols`**
 *
 * Events:
 * - **subscribe** — start receiving real-time prices
 * - **unsubscribe** — stop receiving prices
 * - **prices_update** — server push with updated prices
 */
@WebSocketGateway({ namespace: '/symbols', cors: { origin: '*' } })
export class SymbolStreamingGateway
	implements OnGatewayConnection, OnGatewayDisconnect
{
	@WebSocketServer()
	server: Server

	constructor(
		private readonly jwtService: JwtService,
		private readonly symbolStreamingService: SymbolStreamingService,
		private readonly configService: ConfigService,
		private readonly userService: UserService
	) {}

	/**
	 * @summary Handles new WebSocket connections.
	 * @description
	 * Validates user access using:
	 * - DEV mode: `?login=admin`
	 * - PROD mode: `?token=JWT_ACCESS_TOKEN`
	 *
	 * If authentication fails — the socket is immediately disconnected.
	 *
	 * Saves:
	 * - `client.data.userId` — authenticated user ID
	 * - `client.data.isSubscribed` — subscription flag
	 */
	async handleConnection(client: Socket) {
		try {
			if (isDev(this.configService)) {
				const login = client.handshake.query?.login as string
				if (!login) throw new Error('No login')

				const user = await this.userService.findByLogin(login)
				if (!user) throw new Error('No user')

				client.data.userId = user.id
				client.data.isSubscribed = false
			} else {
				const token = client.handshake.query?.token as string
				if (!token) throw new Error('No token')

				const payload = this.jwtService.verify(token, {
					secret: this.configService.get('JWT_ACCESS_SECRET')
				})

				client.data.userId = payload.sub
				client.data.isSubscribed = false
			}

			this.symbolStreamingService.registerClient(client)
		} catch {
			client.disconnect()
		}
	}

	/**
	 * @summary Handles WebSocket disconnection.
	 * @description
	 * Removes the client from active stream registry.
	 */
	handleDisconnect(client: Socket) {
		this.symbolStreamingService.removeClient(client)
	}

	/**
	 * @summary Subscribes client to price updates.
	 * @description
	 * Flags the client as active listener.
	 * After subscribing, the client will receive `prices_update` events.
	 *
	 * Client → Server:
	 * ```json
	 * { "event": "subscribe" }
	 * ```
	 *
	 * Server → Client:
	 * ```json
	 * { "ok": true }
	 * ```
	 */
	@SubscribeMessage('subscribe')
	handleSubscribe(@ConnectedSocket() client: Socket) {
		client.data.isSubscribed = true
		return { ok: true }
	}

	/**
	 * @summary Unsubscribes client from price updates.
	 * @description
	 * Disables streaming for the current client.
	 *
	 * Client → Server:
	 * ```json
	 * { "event": "unsubscribe" }
	 * ```
	 *
	 * Server → Client:
	 * ```json
	 * { "ok": true }
	 * ```
	 */
	@SubscribeMessage('unsubscribe')
	handleUnsubscribe(@ConnectedSocket() client: Socket) {
		client.data.isSubscribed = false
		return { ok: true }
	}

	/**
	 * @summary Broadcasts updated symbol prices to subscribed clients.
	 * @description
	 * Triggered automatically by `prices_update` event
	 * (emitted every second from SymbolStreamingService).
	 *
	 * Sends:
	 * ```json
	 * {
	 *   "event": "prices_update",
	 *   "data": { "symbols": [...] }
	 * }
	 * ```
	 *
	 * Only clients with `isSubscribed = true` receive the update.
	 */
	@OnEvent('prices_update')
	async handlePricesUpdate(payload: { symbols: any[] }) {
		const sockets = await this.server.fetchSockets()

		for (const socket of sockets) {
			if (socket.data.isSubscribed) {
				socket.emit('prices_update', payload)
			}
		}
	}
}
