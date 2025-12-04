import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

const cookieExtractor = function (req: any) {
	let token = null
	if (req && req.cookies) token = req.cookies['access_token']
	return token
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(readonly configService: ConfigService) {
		super({
			jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
			ignoreExpiration: false,
			secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET')
		})
	}

	async validate(payload: any) {
		return { id: payload.sub, login: payload.login, role: payload.role }
	}
}
