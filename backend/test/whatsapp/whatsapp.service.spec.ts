import { normalizePhone, WhatsappService } from '../../src/modules/whatsapp/whatsapp.service';

describe('normalizePhone', () => {
    it('should convert 08123456789 to 628123456789', () => {
        expect(normalizePhone('08123456789')).toBe('628123456789');
    });

    it('should convert +628123456789 to 628123456789', () => {
        expect(normalizePhone('+628123456789')).toBe('628123456789');
    });

    it('should leave 628123456789 unchanged', () => {
        expect(normalizePhone('628123456789')).toBe('628123456789');
    });
});
