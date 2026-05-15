import 'dotenv/config';

function normalizePhone(input?: string): string {
    if (!input) throw new Error('Invalid phone');
    let s = input.replace(/\s|\-|\(|\)/g, '');
    if (s.startsWith('+')) s = s.slice(1);
    if (s.startsWith('0')) s = '62' + s.slice(1);
    return s;
}

async function main() {
    const token = process.env.FONNTE_TOKEN;
    const base = process.env.FONNTE_BASE_URL || 'https://api.fonnte.com';
    if (!token) {
        console.error('FONNTE_TOKEN not set in env');
        process.exit(1);
    }

    const phone = process.argv[2] || process.env.TEST_PHONE || '082126093567';
    const message = process.argv[3] || process.env.TEST_MESSAGE || 'Halo, ini pesan tes dari PawCare (direct)';
    if (!phone) {
        console.error('Phone required as arg or TEST_PHONE env');
        process.exit(1);
    }

    const target = normalizePhone(phone);
    const url = `${base.replace(/\/$/, '')}/send`;

    const body = new URLSearchParams();
    body.append('target', target);
    body.append('message', message);

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                Authorization: token,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });

        const json = await res.json().catch(() => null);
        console.log('status', res.status);
        console.log('response', json);
        if (!res.ok) process.exit(2);
    } catch (err) {
        console.error('send error', err);
        process.exit(3);
    }
}

main();
