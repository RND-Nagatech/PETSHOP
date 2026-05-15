import { IsIn, IsNumber, Min } from 'class-validator';
import { paymentMethods, type PaymentMethod } from '../schemas/booking.schema';

export class AddBookingPaymentDto {
  @IsIn(paymentMethods)
  method!: PaymentMethod;

  @IsNumber()
  @Min(1)
  amount!: number;
}
