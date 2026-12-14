import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('webhook_events')
export class WebhookEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  eventId!: string;

  @Column()
  provider!: string;

  @Column()
  eventType!: string;

  @Column({ type: 'text' })
  payloadJson!: string;

  @CreateDateColumn()
  receivedAt!: Date;
}
