import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StudentsService } from './students.service';
import { StudentEntity } from './student.entity';

describe('StudentsService', () => {
  let service: StudentsService;
  let repository: jest.Mocked<Repository<StudentEntity>>;

  beforeEach(async () => {
    const initialStudents = [
      { id: 1, name: 'Asha', classLevel: 5 },
      { id: 2, name: 'Ravi', classLevel: 6 },
    ];

    repository = {
      count: jest.fn().mockResolvedValue(2),
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<StudentEntity>>;
    repository.find.mockResolvedValue(initialStudents);
    repository.findOne.mockResolvedValue(initialStudents[0]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        { provide: getRepositoryToken(StudentEntity), useValue: repository },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all students', async () => {
    await expect(service.findAll()).resolves.toEqual([
      { id: 1, name: 'Asha', classLevel: 5 },
      { id: 2, name: 'Ravi', classLevel: 6 },
    ]);
  });

  it('filters students by class level', async () => {
    repository.find.mockResolvedValue([
      { id: 1, name: 'Asha', classLevel: 5 },
    ]);

    await expect(service.findAll('5')).resolves.toEqual([
      { id: 1, name: 'Asha', classLevel: 5 },
    ]);
  });

  it('creates a student', async () => {
    const student = { id: 3, name: 'Sam', classLevel: 5 };
    repository.create.mockReturnValue(student);
    repository.save.mockResolvedValue(student);

    await expect(
      service.create({ name: 'Sam', classLevel: 5 }),
    ).resolves.toEqual(student);
  });

  it('returns a student by ID', async () => {
    await expect(service.findOne(1)).resolves.toEqual({
      id: 1,
      name: 'Asha',
      classLevel: 5,
    });
  });

  it('throws NotFoundException for an unknown student', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
