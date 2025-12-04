import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
	await prisma.symbol.deleteMany()

	const symbols = [
		{ name: 'GOLD', public: true, price: 2200 },
		{ name: 'SILVER', public: true, price: 25 },
		{ name: 'PLATINUM', public: true, price: 950 },
		{ name: 'PALLADIUM', public: true, price: 1050 },
		{ name: 'RHODIUM', public: true, price: 4800 },
		{ name: 'IRIDIUM', public: true, price: 4300 },
		{ name: 'NICKEL', public: true, price: 7.5 },
		{ name: 'COPPER', public: true, price: 4.3 },
		{ name: 'ALUMINUM', public: true, price: 1.1 }
	]

	for (const s of symbols) {
		await prisma.symbol.create({ data: s })
	}

	console.log('Seed completed.')
}

main()
	.catch(e => {
		console.error(e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
