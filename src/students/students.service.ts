import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateStudentDto } from './dto/student.dto';
import { StudentEntity } from './student.entity';

@Injectable()
export class StudentsService implements OnModuleInit {
  constructor(
    @InjectRepository(StudentEntity)
    private readonly students: Repository<StudentEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.students.count();
    if (count === 0) {
      await this.students.save([
        this.students.create({ name: 'Asha', classLevel: 5 }),
        this.students.create({ name: 'Ravi', classLevel: 6 }),
      ]);
    }
  }

  async findAll(classLevel?: string): Promise<StudentEntity[]> {
    if (!classLevel) {
      return this.students.find();
    }

    return this.students.find({ where: { classLevel: Number(classLevel) } });
  }

  async findOne(id: number): Promise<StudentEntity> {
    const student = await this.students.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException(`Student ${id} not found`);
    }

    return student;
  }

  async create(dto: CreateStudentDto): Promise<StudentEntity> {
    const student = this.students.create(dto);

    try {
      return await this.students.save(student);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        throw new ConflictException('Student name already exists');
      }
      throw error;
    }
  }
}