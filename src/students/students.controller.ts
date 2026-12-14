import {
  UseGuards,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../auth/user.entity';
import { CreateStudentDto } from './dto/student.dto';
import { StudentsService } from './students.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('students')
@ApiBearerAuth()
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({ summary: 'List students' })
  @ApiQuery({ name: 'class', required: false, description: 'Filter by class level' })
  @ApiOkResponse({ description: 'Students returned successfully' })
  findAll(@Query('class') classLevel?: string) {
    return this.studentsService.findAll(classLevel);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a student by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Student returned successfully' })
  @ApiNotFoundResponse({ description: 'Student was not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a student' })
  @ApiResponse({ status: 201, description: 'Student created successfully' })
  @ApiBadRequestResponse({ description: 'Request body failed validation' })
  create(@Body() dto: CreateStudentDto) {
    return this.studentsService.create(dto);
  }
}