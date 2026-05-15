import 'dotenv/config';
import Redis from 'ioredis';
import { Queue } from 'bullmq';

async function main() {
    const redis = new Redis({
        host: process.env.REDIS_HOST ?? '127.0.0.1',
        port: Number(process.env.REDIS_PORT ?? 6379),
        password: process.env.REDIS_PASSWORD || undefined,
    });

    const queue = new Queue('whatsapp-notification', { connection: redis });

    const phone = process.argv[2] || process.env.TEST_PHONE || '082126093567';
    const message = process.argv[3] || process.env.TEST_MESSAGE || 'Halo, ini pesan tes dari PawCare.';

    const payload = {
        type: 'grooming_reminder',
        customerId: 'test-customer',
        petId: 'test-pet',
        phone,
        message,
    };

    console.log('Enqueuing test whatsapp job', payload);
    await queue.add('grooming-reminder', payload, { attempts: 3, backoff: { type: 'exponential', delay: 1000 } });
    console.log('Enqueued.');
    await queue.close();
    await redis.quit();
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
