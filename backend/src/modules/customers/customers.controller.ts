import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreatePetDto } from '../pets/dto/create-pet.dto';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { ListCustomerPetsDto } from './dto/list-customer-pets.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get('search')
  async searchCustomers(@Query('q') q: string) {
    return {
      success: true,
      message: 'Customer search results',
      data: await this.customersService.searchCustomers(q),
    };
  }

  @Get('pets')
  async findPets(@Query() query: ListCustomerPetsDto) {
    return {
      success: true,
      message: 'Customer pets list',
      data: await this.customersService.findPets(query),
    };
  }

  @Get('summary')
  async summary() {
    return {
      success: true,
      message: 'Customer pets summary',
      data: await this.customersService.getSummary(),
    };
  }

  @Post('pets/:petId/grooming-reminder')
  async sendGroomingReminder(
    @Param('petId') petId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Grooming reminder sent',
      data: await this.customersService.sendGroomingReminder(petId, userId),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateCustomerDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Customer and pet created',
      data: await this.customersService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Customer updated',
      data: await this.customersService.updateCustomer(id, dto, userId),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Customer deleted',
      data: await this.customersService.softDeleteCustomer(id, userId),
    };
  }

  @Post(':customerId/pets')
  async addPet(
    @Param('customerId') customerId: string,
    @Body() dto: CreatePetDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Pet created',
      data: await this.customersService.addPet(customerId, dto, userId),
    };
  }
}
