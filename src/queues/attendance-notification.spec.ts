import { ServiceUnavailableException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { AttendanceNotificationProducer } from './queues.module';

describe('AttendanceNotificationProducer', () => {
  it('queues a deduplicated attendance notification', async () => {
    const queue = {
      add: jest.fn().mockResolvedValue({ id: 'attendance:1:2026-12-14' }),
    } as unknown as Queue;
    const producer = new AttendanceNotificationProducer(queue);

    await expect(
      producer.enqueue({
        studentId: 1,
        date: '2026-12-14',
        requestId: 'test-request',
      }),
    ).resolves.toEqual({
      jobId: 'attendance:1:2026-12-14',
      status: 'waiting',
    });

    expect((queue.add as jest.Mock).mock.calls).toContainEqual([
      'send-attendance-notification',
      {
        studentId: 1,
        date: '2026-12-14',
        requestId: 'test-request',
      },
      expect.objectContaining({
        jobId: 'attendance:1:2026-12-14',
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
      }),
    ]);
  });

  it('reports unavailable jobs when Redis is disabled', async () => {
    const producer = new AttendanceNotificationProducer(undefined);

    await expect(
      producer.enqueue({
        studentId: 1,
        date: '2026-12-14',
        requestId: 'test-request',
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
