import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({ example: 'Sam', description: 'Student display name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 5, minimum: 1, description: 'Student class level' })
  @IsInt()
  @Min(1)
  classLevel!: number;
}