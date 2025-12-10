import AlarmEventRepository from '../repositories/AlarmEventRepository';
import AlarmEvent from '../models/AlarmEvent';
import { PaginationParams, PaginatedResult, ValidationError } from '../types';
import { EventStatus } from '../types';

export class AlarmEventService {
  async getEventsPaginated(
    params: PaginationParams & {
      rule_id?: number;
      meter_id?: string;
      building_id?: string;
      status?: EventStatus;
      start_time?: Date;
      end_time?: Date;
    }
  ): Promise<PaginatedResult<AlarmEvent>> {
    return await AlarmEventRepository.findPaginated(params);
  }

  async updateEventStatus(eventId: number, status: EventStatus): Promise<AlarmEvent> {
    return await AlarmEventRepository.update(eventId, { status });
  }

  async bulkUpdateEventStatus(eventIds: number[], status: EventStatus): Promise<number> {
    if (eventIds.length === 0) {
      throw new ValidationError('事件 ID 列表不能为空');
    }

    return await AlarmEventRepository.bulkUpdateStatus(eventIds, status);
  }

  async deleteEvent(eventId: number): Promise<void> {
    await AlarmEventRepository.delete(eventId);
  }

  async getActiveEventCount(): Promise<number> {
    return await AlarmEventRepository.countByStatus(EventStatus.NEW);
  }
}

export default new AlarmEventService();
