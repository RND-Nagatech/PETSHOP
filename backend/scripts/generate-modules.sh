#!/usr/bin/env bash
set -euo pipefail

modules=(users customers pets bookings groomings products inventory orders payments memberships promotions notifications reports settings)
for module in "${modules[@]}"; do
  class_name="$(tr '[:lower:]' '[:upper:]' <<< "${module:0:1}")${module:1}"
  cat > "src/modules/$module/$module.controller.ts" <<EOC
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('$module')
@UseGuards(JwtAuthGuard)
export class ${class_name}Controller {
  @Get()
  findAll() {
    return { success: true, message: '$module list', data: [] };
  }
}
EOC

  cat > "src/modules/$module/$module.module.ts" <<EOM
import { Module } from '@nestjs/common';
import { ${class_name}Controller } from './$module.controller';

@Module({
  controllers: [${class_name}Controller],
})
export class ${class_name}Module {}
EOM
done
