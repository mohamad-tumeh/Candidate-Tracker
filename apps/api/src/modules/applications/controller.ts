import type {
  ApplicationCreate,
  ApplicationListQuery
} from "@candidate-tracker/shared";
import type { ApplicationsService } from "./service";

export function create_applications_controller(service: ApplicationsService) {
  return {
    list(query: ApplicationListQuery) {
      return service.list(query);
    },

    get_by_id(id: string) {
      return service.get_by_id(id);
    },

    async create(payload: ApplicationCreate) {
      return {
        status_code: 201 as const,
        body: await service.create(payload)
      };
    },

    async update(id: string, payload: ApplicationCreate) {
      return {
        status_code: 200 as const,
        body: await service.update(id, payload)
      };
    },

    async remove(id: string) {
      return {
        status_code: 200 as const,
        body: await service.remove(id)
      };
    }
  };
}
