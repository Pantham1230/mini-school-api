import { Test, TestingModule } from '@nestjs/testing';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { NotFoundException } from '@nestjs/common';

describe('StudentsController', () => {
  let controller: StudentsController;
  let service: jest.Mocked<StudentsService>;

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
    } as unknown as jest.Mocked<StudentsService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentsController],
      providers: [{ provide: StudentsService, useValue: service }],
    }).compile();

    controller = module.get<StudentsController>(StudentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates filtered student listing', () => {
    const students = [{ id: 1, name: 'Asha', classLevel: 5 }];
    service.findAll.mockResolvedValue(students);

    return expect(controller.findAll('5')).resolves.toBe(students);
  });

  it('delegates student creation', () => {
    const student = { id: 3, name: 'Sam', classLevel: 5 };
    service.create.mockResolvedValue(student);

    return expect(
      controller.create({ name: 'Sam', classLevel: 5 }),
    ).resolves.toBe(student);
  });

  it('propagates service not-found errors', () => {
    service.findOne.mockImplementation(() => {
      return Promise.reject(new NotFoundException('Student 999 not found'));
    });

    return expect(controller.findOne(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
