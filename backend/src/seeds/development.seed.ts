import { connect, disconnect, model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { UserSchema } from '../database/schemas/user.schema';
import {
  GroomingServiceSchema,
  type GroomingCategory,
  type GroomingPetType,
  type GroomingPricingType,
  type GroomingStatus,
} from '../modules/groomings/schemas/grooming-service.schema';

async function run() {
  config();
  config({ path: `.env.${process.env.NODE_ENV ?? 'development'}` });

  const uri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/pawcare_dev';
  await connect(uri);

  const UserModel = model('User', UserSchema);
  const GroomingServiceModel = model('GroomingService', GroomingServiceSchema);
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const roles = [
    'Super Admin',
    'Admin',
    'Kasir',
    'Groomer',
    'Staff Gudang',
    'Customer',
  ];

  for (const role of roles) {
    await UserModel.updateOne(
      { email: `${role.toLowerCase().replace(/\s+/g, '.')}@pawcare.local` },
      {
        $set: {
          fullName: role,
          username: role.toLowerCase().replace(/\s+/g, '_'),
          email: `${role.toLowerCase().replace(/\s+/g, '.')}@pawcare.local`,
          passwordHash,
          roles: [role],
          isActive: true,
        },
      },
      { upsert: true },
    );
  }

  const groomingServices: Array<{
    name: string;
    category: GroomingCategory;
    petType: GroomingPetType;
    shortDescription: string;
    description: string;
    durationMinutes: number;
    pricingType: GroomingPricingType;
    prices: Array<{
      label: string;
      condition: string;
      price: number;
      durationMinutes: number;
    }>;
    status?: GroomingStatus;
    isPackageEligible?: boolean;
    sortOrder: number;
  }> = [
    {
      name: 'Basic Grooming',
      category: 'grooming',
      petType: 'dog',
      shortDescription: 'Mandi, blow dry, sisir, parfum, bersihkan telinga',
      description:
        'Layanan grooming dasar untuk anjing dengan mandi, pengeringan, sisir, parfum, dan pembersihan telinga.',
      durationMinutes: 60,
      pricingType: 'by_size',
      prices: [
        {
          label: 'Small',
          condition: '< 5 kg',
          price: 80000,
          durationMinutes: 60,
        },
        {
          label: 'Medium',
          condition: '5 - 15 kg',
          price: 120000,
          durationMinutes: 90,
        },
        {
          label: 'Large',
          condition: '15 - 30 kg',
          price: 180000,
          durationMinutes: 120,
        },
      ],
      sortOrder: 1,
    },
    {
      name: 'Full Grooming',
      category: 'grooming',
      petType: 'dog',
      shortDescription: 'Mandi, potong bulu, kuku, sanitary trim, parfum',
      description:
        'Layanan grooming lengkap untuk anjing, termasuk mandi, potong bulu, potong kuku, sanitary trim, dan parfum.',
      durationMinutes: 90,
      pricingType: 'by_size',
      prices: [
        {
          label: 'Small',
          condition: '< 5 kg',
          price: 100000,
          durationMinutes: 90,
        },
        {
          label: 'Medium',
          condition: '5 - 15 kg',
          price: 150000,
          durationMinutes: 120,
        },
        {
          label: 'Large',
          condition: '15 - 30 kg',
          price: 220000,
          durationMinutes: 150,
        },
        {
          label: 'Extra Large',
          condition: '> 30 kg',
          price: 280000,
          durationMinutes: 180,
        },
      ],
      isPackageEligible: true,
      sortOrder: 2,
    },
    {
      name: 'Basic Cat Grooming',
      category: 'grooming',
      petType: 'cat',
      shortDescription: 'Mandi, blow dry, sisir, parfum',
      description:
        'Layanan grooming dasar untuk kucing dengan mandi, pengeringan, sisir, dan parfum.',
      durationMinutes: 60,
      pricingType: 'by_coat',
      prices: [
        {
          label: 'Short Hair',
          condition: 'Bulu pendek',
          price: 60000,
          durationMinutes: 60,
        },
        {
          label: 'Long Hair',
          condition: 'Bulu panjang',
          price: 90000,
          durationMinutes: 90,
        },
      ],
      sortOrder: 3,
    },
    {
      name: 'Full Cat Grooming',
      category: 'grooming',
      petType: 'cat',
      shortDescription: 'Mandi, cukur bulu, kuku, sanitary',
      description:
        'Layanan grooming lengkap untuk kucing, termasuk mandi, cukur bulu, potong kuku, dan sanitary trim.',
      durationMinutes: 90,
      pricingType: 'by_coat',
      prices: [
        {
          label: 'Short Hair',
          condition: 'Bulu pendek',
          price: 100000,
          durationMinutes: 90,
        },
        {
          label: 'Long Hair',
          condition: 'Bulu panjang',
          price: 150000,
          durationMinutes: 120,
        },
        {
          label: 'Persian',
          condition: 'Persia / special coat',
          price: 180000,
          durationMinutes: 150,
        },
      ],
      isPackageEligible: true,
      sortOrder: 4,
    },
    {
      name: 'Medicated Bath',
      category: 'treatment',
      petType: 'dog',
      shortDescription: 'Perawatan kulit sensitif, jamur, kutu',
      description:
        'Treatment mandi menggunakan produk khusus untuk kulit sensitif, jamur, atau kutu.',
      durationMinutes: 45,
      pricingType: 'fixed',
      prices: [
        {
          label: 'Treatment',
          condition: '',
          price: 85000,
          durationMinutes: 45,
        },
      ],
      sortOrder: 5,
    },
    {
      name: 'Hair Mask',
      category: 'treatment',
      petType: 'both',
      shortDescription: 'Masker bulu untuk hasil lebih lembut dan sehat',
      description:
        'Treatment masker bulu tambahan setelah grooming untuk menjaga kelembutan bulu.',
      durationMinutes: 30,
      pricingType: 'fixed',
      prices: [
        {
          label: 'Treatment',
          condition: '',
          price: 35000,
          durationMinutes: 30,
        },
      ],
      sortOrder: 6,
    },
    {
      name: 'Ozone Treatment',
      category: 'treatment',
      petType: 'both',
      shortDescription: 'Treatment ozone untuk kebersihan kulit dan bulu',
      description:
        'Perawatan ozone sebagai treatment tambahan untuk membantu menjaga kebersihan kulit dan bulu.',
      durationMinutes: 30,
      pricingType: 'fixed',
      prices: [
        {
          label: 'Treatment',
          condition: '',
          price: 50000,
          durationMinutes: 30,
        },
      ],
      sortOrder: 7,
    },
    {
      name: 'Nail Trimming',
      category: 'addon',
      petType: 'both',
      shortDescription: 'Potong kuku',
      description: 'Add on potong kuku untuk anjing dan kucing.',
      durationMinutes: 15,
      pricingType: 'fixed',
      prices: [
        { label: 'Add On', condition: '', price: 20000, durationMinutes: 15 },
      ],
      sortOrder: 8,
    },
    {
      name: 'Ear Cleaning',
      category: 'addon',
      petType: 'both',
      shortDescription: 'Pembersihan telinga',
      description: 'Add on pembersihan telinga untuk anjing dan kucing.',
      durationMinutes: 15,
      pricingType: 'fixed',
      prices: [
        { label: 'Add On', condition: '', price: 20000, durationMinutes: 15 },
      ],
      status: 'inactive',
      sortOrder: 9,
    },
    {
      name: 'Teeth Brushing',
      category: 'addon',
      petType: 'both',
      shortDescription: 'Sikat gigi hewan',
      description:
        'Add on sikat gigi untuk membantu menjaga kebersihan mulut hewan.',
      durationMinutes: 15,
      pricingType: 'fixed',
      prices: [
        { label: 'Add On', condition: '', price: 25000, durationMinutes: 15 },
      ],
      sortOrder: 10,
    },
    {
      name: 'Persian Grooming',
      category: 'grooming',
      petType: 'cat',
      shortDescription: 'Perawatan khusus kucing persia',
      description:
        'Paket grooming khusus kucing persia dan long hair dengan penanganan bulu lebih detail.',
      durationMinutes: 120,
      pricingType: 'fixed',
      prices: [
        {
          label: 'Persian Grooming',
          condition: 'Kucing persia',
          price: 150000,
          durationMinutes: 120,
        },
      ],
      sortOrder: 11,
    },
    {
      name: 'Paket Full Grooming + Hair Mask',
      category: 'package',
      petType: 'both',
      shortDescription: 'Bundling full grooming dengan hair mask',
      description:
        'Paket bundling untuk upselling layanan full grooming ditambah hair mask.',
      durationMinutes: 120,
      pricingType: 'fixed',
      prices: [
        { label: 'Paket', condition: '', price: 180000, durationMinutes: 120 },
      ],
      isPackageEligible: true,
      sortOrder: 12,
    },
  ];

  for (const service of groomingServices) {
    await GroomingServiceModel.updateOne(
      { name: service.name, petType: service.petType },
      {
        $set: {
          status: 'active',
          isPackageEligible: false,
          isPromoEligible: true,
          galleryUrls: [],
          internalNote:
            'Harga dapat berbeda tergantung kondisi bulu dan perilaku hewan.',
          ...service,
        },
      },
      { upsert: true },
    );
  }

  await disconnect();
  console.log('Development seed completed');
}

void run();
