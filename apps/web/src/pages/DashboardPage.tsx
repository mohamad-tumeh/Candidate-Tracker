import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { get_dashboard } from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { StatusBadge } from "../components/StatusBadge";

export function DashboardPage(): JSX.Element {
  const dashboard_query = useQuery({
    queryKey: ["dashboard"],
    queryFn: ({ signal }) => get_dashboard(signal)
  });
  const retry_dashboard = (): void => {
    void dashboard_query.refetch();
  };

  if (dashboard_query.isPending) {
    return <LoadingState label="Loading dashboard..." />;
  }

  if (dashboard_query.isError) {
    return (
      <ErrorState
        message="The dashboard could not be loaded."
        onRetry={retry_dashboard}
      />
    );
  }

  const dashboard = dashboard_query.data;

  if (!dashboard) {
    return (
      <ErrorState
        message="The dashboard could not be loaded."
        onRetry={retry_dashboard}
      />
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p className="page-copy">At-a-glance pipeline activity and recent applications.</p>
        </div>
        <div className="action-row">
          <Link className="button button-secondary" to="/candidates">
            <span>Candidates</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className="button button-secondary" to="/applications">
            <span>Applications</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="metrics-grid">
        <article className="metric-card">
          <span>Total candidates</span>
          <strong>{dashboard.total_candidates}</strong>
        </article>
        <article className="metric-card">
          <span>Total applications</span>
          <strong>{dashboard.total_applications}</strong>
        </article>
        <article className="metric-card">
          <span>Hired this month</span>
          <strong>{dashboard.hired_this_month}</strong>
        </article>
        <article className="metric-card">
          <span>Rejection rate</span>
          <strong>{dashboard.rejection_rate}%</strong>
        </article>
      </div>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Applications by status</h3>
          </div>
          <div className="chart-shell">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.applications_by_status}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Status breakdown</h3>
          </div>
          <div className="status-list">
            {dashboard.applications_by_status.map((entry) => (
              <div key={entry.status} className="status-row">
                <StatusBadge status={entry.status} />
                <strong>{entry.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h3>Latest applications</h3>
        </div>
        {dashboard.latest_applications.length === 0 ? (
          <EmptyState
            title="No recent applications"
            description="Applications will appear here as soon as they are created."
          />
        ) : (
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job title</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Candidate</th>
                  <th>Applied at</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.latest_applications.map((application) => (
                  <tr key={application.id}>
                    <td>{application.job_title}</td>
                    <td>{application.company}</td>
                    <td>
                      <StatusBadge status={application.status} />
                    </td>
                    <td>
                      <Link className="table-link" to={`/candidates/${application.candidate.id}`}>
                        {application.candidate.name}
                      </Link>
                    </td>
                    <td>{application.applied_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
