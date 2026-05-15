import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CustomersService } from '../customers/customers.service';
import { UpdatePetDto } from './dto/update-pet.dto';

@Controller('pets')
@UseGuards(JwtAuthGuard)
export class PetsController {
  constructor(private readonly customersService: CustomersService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      success: true,
      message: 'Pet detail',
      data: await this.customersService.findPetById(id),
    };
  }

  @Get(':id/history')
  async history(@Param('id') id: string) {
    return {
      success: true,
      message: 'Pet grooming history',
      data: await this.customersService.getPetHistory(id),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePetDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Pet updated',
      data: await this.customersService.updatePet(id, dto, userId),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Pet deleted',
      data: await this.customersService.softDeletePet(id, userId),
    };
  }
}
