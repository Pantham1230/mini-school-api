import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('files')
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  originalName!: string;

  @Column()
  storageKey!: string;

  @Column()
  mimeType!: string;

  @Column()
  size!: number;

  @Column()
  ownerId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
