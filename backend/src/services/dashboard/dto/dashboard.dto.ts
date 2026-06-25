export interface DashboardQueryDto {
  from?: string;
  to?: string;
  period?: 'day' | 'week' | 'month';
}

export interface DashboardDateRangeDto {
  from: string;
  to: string;
}
