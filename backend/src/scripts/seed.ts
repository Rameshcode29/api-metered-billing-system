import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding started...');

  for (let i = 0; i < 5; i++) {
    // Create customer
    const customer = await prisma.customer.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
      },
    });

    console.log(`Created customer: ${customer.name}`);

    // Create API key
    const apiKey = await prisma.apiKey.create({
      data: {
        key: faker.string.uuid(),
        customerId: customer.id,
      },
    });

    // Create usage events
    const events: any[] = [];

    for (let j = 0; j < 100; j++) {
      events.push({
        requestId: faker.string.uuid(),
        customerId: customer.id,
        apiKeyId: apiKey.id,
        endpoint: faker.helpers.arrayElement([
          '/v1/chat',
          '/v1/search',
          '/v1/embed',
        ]),
        unitsConsumed: faker.number.int({
          min: 1,
          max: 100,
        }),
        timestamp: faker.date.recent({
          days: 30,
        }),
      });
    }

    await prisma.usageEvent.createMany({
      data: events,
      skipDuplicates: true,
    });

    console.log(`Created ${events.length} events`);
  }

  console.log('Seeding completed');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });