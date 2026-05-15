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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(@Query('search') search?: string) {
    return {
      success: true,
      message: 'Users list',
      data: await this.usersService.findAll(search),
    };
  }

  @Get('permission-menus')
  permissionMenus() {
    return {
      success: true,
      message: 'Permission menus',
      data: this.usersService.getPermissionMenus(),
    };
  }

  @Post()
  async create(@Body() dto: CreateUserDto, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'User created',
      data: await this.usersService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'User updated',
      data: await this.usersService.update(id, dto, userId),
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'User deleted',
      data: await this.usersService.softDelete(id, userId),
    };
  }

  @Get('roles')
  async roles() {
    return {
      success: true,
      message: 'Roles list',
      data: await this.usersService.findRoles(),
    };
  }

  @Post('roles')
  async createRole(
    @Body() dto: CreateRoleDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Role created',
      data: await this.usersService.createRole(dto, userId),
    };
  }

  @Patch('roles/:id')
  async updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Role updated',
      data: await this.usersService.updateRole(id, dto, userId),
    };
  }

  @Delete('roles/:id')
  async deleteRole(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Role deleted',
      data: await this.usersService.softDeleteRole(id, userId),
    };
  }
}
