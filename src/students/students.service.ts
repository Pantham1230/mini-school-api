import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateStudentDto } from './dto/student.dto';

type Student = {
  id: number;
  name: string;
  classLevel: number;
};

@Injectable()
export class StudentsService {
  private students: Student[] = [
    { id: 1, name: 'Asha', classLevel: 5 },
    { id: 2, name: 'Ravi', classLevel: 6 },
  ];

  findAll(classLevel?: string): Student[] {
    if (!classLevel) {
      return this.students;
    }

    return this.students.filter(
      (student) => String(student.classLevel) === classLevel,
    );
  }

  findOne(id: number): Student {
    const student = this.students.find((item) => item.id === id);

    if (!student) {
      throw new NotFoundException(`Student ${id} not found`);
    }

    return student;
  }

  create(dto: CreateStudentDto): Student {
    const student: Student = {
      id: Math.max(0, ...this.students.map((item) => item.id)) + 1,
      ...dto,
    };

    this.students.push(student);
    return student;
  }
}