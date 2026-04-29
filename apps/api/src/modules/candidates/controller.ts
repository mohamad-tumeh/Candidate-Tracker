import type {
  CandidateCreate,
  CandidateListQuery,
  CandidateUpdate
} from "@candidate-tracker/shared";
import type { CandidatesService } from "./service";

export function create_candidates_controller(service: CandidatesService) {
  return {
    list(query: CandidateListQuery) {
      return service.list(query);
    },

    get_by_id(id: string) {
      return service.get_by_id(id);
    },

    async create(payload: CandidateCreate) {
      return {
        status_code: 201 as const,
        body: await service.create(payload)
      };
    },

    async update(id: string, payload: CandidateUpdate) {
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
