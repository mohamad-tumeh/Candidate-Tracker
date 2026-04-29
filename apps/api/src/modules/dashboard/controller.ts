import type { DashboardService } from "./service";

export function create_dashboard_controller(service: DashboardService) {
  return {
    get_overview() {
      return service.get_overview();
    }
  };
}
