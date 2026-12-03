import { Component, OnInit, ViewChild } from '@angular/core';
import { Location, formatDate } from '@angular/common';
import { Table } from 'primeng/table';
import { LeadsService } from '../leads/leads.service';
import { ToastService } from 'src/app/services/toast.service';

type RangeKey = 'today' | 'week' | 'month' | '6months' | 'custom';

// Friendly names for activity_logs.module values (fallback: title-case).
const MODULE_LABELS: Record<string, string> = {
  leads: 'Leads',
  loanLeads: 'Files / Loan Leads',
  logins: 'Logins',
  reports: 'Reports',
  settings: 'Settings',
  accounts: 'Account',
  wallet: 'Wallet',
  'credit-reports': 'Credit Reports',
  cibil: 'CIBIL',
  dscr: 'DSCR',
  team: 'Team',
  workflows: 'Workflows',
  callbacks: 'Callbacks',
  enquiries: 'Enquiries',
  targets: 'Targets',
  documents: 'Documents',
  integrations: 'Integrations',
  'whatsapp-campaign': 'WhatsApp Campaign',
  remarks: 'Remarks',
  announcements: 'Announcements',
  lender_bre_config: 'Lender BRE Config',
  bankers: 'Bankers',
  opportunities: 'Opportunities',
  login_status_options: 'Login Status Options',
  mail: 'Mail',
  other: 'Other',
};

const humanize = (v: string) =>
  String(v || '')
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

@Component({
  selector: 'app-activity-analytics',
  templateUrl: './activity-analytics.component.html',
  styleUrl: './activity-analytics.component.scss',
})
export class ActivityAnalyticsComponent implements OnInit {
  @ViewChild('logsTable') logsTable!: Table;

  rangeOptions: { label: string; value: RangeKey }[] = [
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'week' },
    { label: 'This Month', value: 'month' },
    { label: 'Last 6 Months', value: '6months' },
    { label: 'Custom Range', value: 'custom' },
  ];
  range: RangeKey = 'today';
  fromDate: Date | null = null;
  toDate: Date | null = null;
  accountId: any = null;

  accountOptions: { label: string; value: any }[] = [];
  moduleOptions: { label: string; value: any }[] = [];
  actionOptions: { label: string; value: any }[] = [];

  loading = false;
  data: any = null;

  // charts
  trendChart: any = null;
  moduleChart: any = null;
  actionChart: any = null;

  // logs table
  logs: any[] = [];
  logsTotal = 0;
  logsLoading = false;
  logModule: any = null;
  logAction: any = null;
  logUserId: any = null;
  logUserLabel = '';
  logSearch = '';
  private lastLogEvent: any = { first: 0, rows: 25 };
  private searchTimer: any;

  constructor(
    private location: Location,
    private leadsService: LeadsService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.loadFilters();
    this.loadAnalytics();
  }

  goBack(): void {
    this.location.back();
  }

  moduleLabel(m: string): string {
    return MODULE_LABELS[m] || humanize(m);
  }
  actionLabel(a: string): string {
    return humanize(a);
  }

  // ── Filters ────────────────────────────────────────────────
  private loadFilters(): void {
    this.leadsService.getActivityFilters().subscribe({
      next: (res: any) => {
        this.accountOptions = (res?.accounts || []).map((a: any) => ({
          label: a.label,
          value: a.accountId,
        }));
        this.moduleOptions = (res?.modules || []).map((m: string) => ({
          label: this.moduleLabel(m),
          value: m,
        }));
        this.actionOptions = (res?.actions || []).map((a: string) => ({
          label: this.actionLabel(a),
          value: a,
        }));
      },
      error: () => {},
    });
  }

  private ymd(d: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  /** Range + account params shared by analytics and the logs table. */
  private baseParams(): any | null {
    // Periods ("Today", "This Week", …) are calendar periods in the viewer's
    // timezone; the server stores UTC. tzOffset = minutes east of UTC (IST 330).
    const params: any = {
      range: this.range,
      tzOffset: -new Date().getTimezoneOffset(),
    };
    if (this.range === 'custom') {
      if (!this.fromDate) return null;
      params.fromDate = this.ymd(this.fromDate);
      params.toDate = this.ymd(this.toDate || this.fromDate);
    }
    if (this.accountId != null && this.accountId !== '') {
      params.accountId = this.accountId;
    }
    return params;
  }

  onRangeChange(value: RangeKey): void {
    this.range = value;
    if (value === 'custom') {
      if (!this.fromDate) {
        const now = new Date();
        this.fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
        this.toDate = now;
      }
    }
    this.refresh();
  }

  onCustomDateChange(): void {
    if (this.fromDate && this.toDate) this.refresh();
  }

  onAccountChange(): void {
    this.refresh();
  }

  refresh(): void {
    this.loadAnalytics();
    this.reloadLogs();
  }

  // ── Analytics ──────────────────────────────────────────────
  loadAnalytics(): void {
    const params = this.baseParams();
    if (!params) return;
    this.loading = true;
    this.leadsService.getActivityAnalytics({ ...params, limit: 10 }).subscribe({
      next: (res: any) => {
        this.data = res;
        this.buildCharts();
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        this.toastService.showError(
          err?.error?.message || err || 'Failed to load activity analytics',
        );
      },
    });
  }

  /** % change vs previous period of the same length. */
  delta(current: number, previous: number): number | null {
    if (!previous) return current ? null : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  /** Same display style as the rest of the page: "03 Dec 2026". */
  private fmtDate(value: string | Date, pattern = 'dd MMM y'): string {
    return formatDate(value, pattern, 'en-US');
  }

  get rangeCaption(): string {
    const r = this.data?.range;
    if (!r?.startUtc || !r?.endUtc) return '';
    // endUtc is exclusive → step back 1 ms to land on the last included day
    const end = new Date(new Date(r.endUtc).getTime() - 1);
    const startTxt = this.fmtDate(r.startUtc);
    const endTxt = this.fmtDate(end);
    if (r.key !== 'custom' && startTxt === endTxt) {
      return `${startTxt}, till ${this.fmtDate(end, 'h:mm a')}`;
    }
    return startTxt === endTxt ? startTxt : `${startTxt} – ${endTxt}`;
  }

  /** Trend axis labels (buckets are already in the viewer's timezone). */
  private bucketLabel(bucket: string, granularity: string): string {
    if (granularity === 'hour') {
      const h = Number(bucket.slice(11, 13));
      return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
    }
    if (granularity === 'month') {
      const [y, m] = bucket.split('-').map(Number);
      return this.fmtDate(new Date(y, m - 1, 1), 'MMM y');
    }
    const [y, m, d] = bucket.split('-').map(Number);
    return this.fmtDate(new Date(y, m - 1, d), 'dd MMM');
  }

  private buildCharts(): void {
    const d = this.data || {};
    const gran = d.range?.granularity || 'day';
    const trend = d.trend || [];
    const primary = '#7571f8';
    const secondary = '#22b8a7';

    this.trendChart = {
      series: [
        {
          name: 'Actions',
          type: 'area',
          data: trend.map((t: any) => t.actions),
        },
        {
          name: 'Active users',
          type: 'line',
          data: trend.map((t: any) => t.users),
        },
      ],
      chart: {
        height: 300,
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: 'inherit',
      },
      colors: [primary, secondary],
      stroke: { curve: 'smooth', width: [2, 3] },
      fill: {
        type: ['gradient', 'solid'],
        gradient: { opacityFrom: 0.35, opacityTo: 0.05 },
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: trend.map((t: any) => this.bucketLabel(t.bucket, gran)),
        labels: { rotate: -45, hideOverlappingLabels: true },
        tickAmount: Math.min(trend.length, 12),
      },
      yaxis: [
        {
          title: { text: 'Actions' },
          min: 0,
          forceNiceScale: true,
          labels: { formatter: (v: number) => Math.round(v) },
        },
        {
          opposite: true,
          title: { text: 'Users' },
          min: 0,
          forceNiceScale: true,
          labels: { formatter: (v: number) => Math.round(v) },
        },
      ],
      legend: { position: 'top', horizontalAlign: 'right' },
      grid: { borderColor: '#ececf6' },
      tooltip: { shared: true, intersect: false },
    };

    const modules = d.modules || [];
    this.moduleChart = {
      series: [{ name: 'Actions', data: modules.map((m: any) => m.actions) }],
      chart: {
        type: 'bar',
        height: Math.max(220, modules.length * 34 + 40),
        toolbar: { show: false },
        fontFamily: 'inherit',
      },
      colors: [primary],
      plotOptions: {
        bar: { horizontal: true, borderRadius: 4, barHeight: '65%' },
      },
      dataLabels: { enabled: true, style: { fontSize: '11px' } },
      xaxis: {
        categories: modules.map((m: any) => this.moduleLabel(m.module)),
      },
      grid: { borderColor: '#ececf6' },
      tooltip: {
        y: {
          formatter: (v: number, opts: any) => {
            const m = modules[opts?.dataPointIndex];
            return m
              ? `${v} actions · ${m.users} user(s) · ${m.accounts} account(s)`
              : `${v}`;
          },
        },
      },
    };

    const actions = d.actions || [];
    this.actionChart = {
      series: actions.map((a: any) => a.actions),
      labels: actions.map((a: any) => this.actionLabel(a.action)),
      chart: { type: 'donut', height: 280, fontFamily: 'inherit' },
      colors: [
        primary,
        secondary,
        '#f5a524',
        '#ef5b5b',
        '#3b82f6',
        '#a855f7',
        '#94a3b8',
        '#14b8a6',
      ],
      legend: { position: 'bottom' },
      dataLabels: { enabled: true },
      plotOptions: {
        pie: {
          donut: {
            size: '62%',
            labels: { show: true, total: { show: true, label: 'Actions' } },
          },
        },
      },
    };
  }

  // Click a module bar row / user row → filter the activity list below.
  filterLogsByModule(module: string): void {
    this.logModule = module === 'other' ? null : module;
    this.reloadLogs();
    this.scrollToLogs();
  }
  filterLogsByUser(u: any): void {
    this.logUserId = u.userId;
    this.logUserLabel = u.userName;
    this.reloadLogs();
    this.scrollToLogs();
  }
  filterLogsByAccount(a: any): void {
    this.accountId = a.accountId;
    this.refresh();
    this.scrollToLogs();
  }
  clearLogUser(): void {
    this.logUserId = null;
    this.logUserLabel = '';
    this.reloadLogs();
  }
  private scrollToLogs(): void {
    setTimeout(
      () =>
        document
          .getElementById('activity-logs')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      50,
    );
  }

  // ── Recent activity table ──────────────────────────────────
  onSearchInput(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.reloadLogs(), 400);
  }

  reloadLogs(): void {
    if (this.logsTable) {
      this.logsTable.first = 0;
    }
    this.loadLogs({ ...this.lastLogEvent, first: 0 });
  }

  loadLogs(event: any): void {
    this.lastLogEvent = { first: event?.first || 0, rows: event?.rows || 25 };
    const params = this.baseParams();
    if (!params) return;
    const q: any = {
      ...params,
      first: this.lastLogEvent.first,
      rows: this.lastLogEvent.rows,
    };
    if (this.logModule) q.module = this.logModule;
    if (this.logAction) q.action = this.logAction;
    if (this.logUserId) q.userId = this.logUserId;
    if (this.logSearch.trim()) q.search = this.logSearch.trim();
    this.logsLoading = true;
    this.leadsService.getActivityLogs(q).subscribe({
      next: (res: any) => {
        this.logs = res?.rows || [];
        this.logsTotal = res?.total || 0;
        this.logsLoading = false;
      },
      error: (err: any) => {
        this.logsLoading = false;
        this.toastService.showError(
          err?.error?.message || 'Failed to load activity',
        );
      },
    });
  }

  actionClass(a: string): string {
    const k = String(a || '').toUpperCase();
    if (k.includes('DELETE')) return 'tag-danger';
    if (k.includes('CREATE')) return 'tag-success';
    if (k.includes('STATUS')) return 'tag-warn';
    if (k.startsWith('BULK')) return 'tag-info';
    return 'tag-primary';
  }
}
