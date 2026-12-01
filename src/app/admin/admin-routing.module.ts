import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: 'accounts',
        loadChildren: () =>
          import('./accounts/accounts.module').then((m) => m.AccountsModule),
      },
      //   {
      //   path: 'bulk-whatsapp',
      //   loadChildren: () =>
      //     import('./bulk-whatsapp-modal/bulk-whatsapp-modal.module').then((m) => m.BulkWhatsappModalModule),
      // },
      {
        path: 'subscription-plans',
        loadChildren: () =>
          import('./subscription-plans/subscription-plans.module').then(
            (m) => m.SubscriptionPlansModule,
          ),
      },
      {
        path: 'subscriptions/:id',
        loadChildren: () =>
          import('./subscriptions/subscriptions.module').then(
            (m) => m.SubscriptionsModule,
          ),
      },
      {
        path: 'wallettransactions/:id',
        loadChildren: () =>
          import('./wallettransactions/wallettransactions.module').then(
            (m) => m.WallettransactionsModule,
          ),
      },
      {
        path: 'payments',
        loadChildren: () =>
          import('./payments/payments.module').then((m) => m.PaymentsModule),
      },
      {
        // Activity log analytics (roles 1 and 2; role 2 = assigned accounts only)
        path: 'activity-analytics',
        loadChildren: () =>
          import('./activity-analytics/activity-analytics.module').then(
            (m) => m.ActivityAnalyticsModule,
          ),
      },
      {
        path: 'contact-submissions',
        loadChildren: () =>
          import('./contact-submissions/contact-submissions.module').then(
            (m) => m.ContactSubmissionsModule,
          ),
      },
      {
        path: 'invoices',
        loadChildren: () =>
          import('./invoices/invoices.module').then((m) => m.InvoicesModule),
      },
      {
        path: 'subscribers',
        loadChildren: () =>
          import('./subscribers/subscribers.module').then(
            (m) => m.SubscribersModule,
          ),
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('./reports/reports.module').then((m) => m.ReportsModule),
      },
      {
        path: 'ipAddress',
        loadChildren: () =>
          import('./ip-address/ip-address.module').then(
            (m) => m.IpAddressModule,
          ),
      },
      {
        // Tabs: Credit Reports / CAM Reports / PAN Verifications / Prefill (roles 1 and 2).
        path: 'credit-cam-reports',
        loadChildren: () =>
          import('./credit-cam-reports/credit-cam-reports.module').then(
            (m) => m.CreditCamReportsModule,
          ),
      },
      {
        path: 'cibil-reports',
        loadChildren: () =>
          import('./cibil-reports/cibil-reports.module').then(
            (m) => m.CibilReportsModule,
          ),
      },
      {
        path: 'credit-report-banner',
        loadChildren: () =>
          import('./credit-report-banner/credit-report-banner.module').then(
            (m) => m.CreditReportBannerModule,
          ),
      },
      {
        // What's New: release notes + tours shown to CRM users
        path: 'whats-new',
        loadChildren: () =>
          import('./release-notes/release-notes.module').then(
            (m) => m.ReleaseNotesModule,
          ),
      },
      {
        path: 'bureau-settings',
        loadChildren: () =>
          import('./bureau-settings/bureau-settings.module').then(
            (m) => m.BureauSettingsModule,
          ),
      },
      {
        path: 'cam-reports',
        loadChildren: () =>
          import('./cam-reports/cam-reports.module').then(
            (m) => m.CamReportsModule,
          ),
      },
      {
        path: 'social-media-leads',
        loadChildren: () =>
          import('./social-media-leads/social-media-leads.module').then(
            (m) => m.SocialMediaLeadsModule,
          ),
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./users/users.module').then((m) => m.UsersModule),
      },
      {
        path: 'campaign',
        loadChildren: () =>
          import('./campaign/campaign.module').then((m) => m.CampaignModule),
      },
      {
        path: 'logs',
        loadChildren: () =>
          import('./logs/logs.module').then((m) => m.LogsModule),
      },
      {
        path: 'templates',
        loadChildren: () =>
          import('./whatsapp-templates/whatsapp-templates.module').then(
            (m) => m.WhatsappTemplatesModule,
          ),
      },
      {
        path: 'quick-links',
        loadChildren: () =>
          import('./quick-links/quick-links.module').then(
            (m) => m.QuickLinksModule,
          ),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./settings/settings.module').then((m) => m.SettingsModule),
      },
      {
        path: 'allaccounts-analytics',
        loadChildren: () =>
          import('./global-analytics/global-analytics.module').then(
            (m) => m.GlobalAnalyticsModule,
          ),
      },
      {
        path: 'demo-bookings',
        loadChildren: () =>
          import('./demo-bookings/demo-bookings.module').then(
            (m) => m.DemoBookingsModule,
          ),
      },
      {
        path: 'client-requirements',
        loadChildren: () =>
          import('./client-requirements/client-requirements.module').then(
            (m) => m.ClientRequirementsModule,
          ),
      },
      {
        path: 'master-data',
        loadChildren: () =>
          import('./master-data/master-data.module').then(
            (m) => m.MasterDataModule,
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
