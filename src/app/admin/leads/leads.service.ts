import { Injectable } from '@angular/core';
import { DateTimeProcessorService } from '../../services/date-time-processor.service';
import { ServiceMeta } from '../../services/service-meta';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { projectConstantsLocal } from 'src/app/constants/project-constants';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LeadsService {
  changeClientRequirementStatus(id: number, status: string) {
    return this.serviceMeta.httpPut(
      'clientRequirements/' + id + '/status/' + status,
      {},
    );
  }
  moment: any;
  status: any;
  private sidebarVisible = new BehaviorSubject<boolean>(true);
  sidebarVisible$ = this.sidebarVisible.asObservable();
  baseUrl = projectConstantsLocal.BASE_URL;
  // private socket: Socket;
  private readonly IP_CACHE_DURATION = 5 * 60 * 1000;
  constructor(
    private dateTimeProcessor: DateTimeProcessorService,
    private serviceMeta: ServiceMeta,
    private localStorageService: LocalStorageService,
    private http: HttpClient,
    private router: Router,
  ) {
    this.moment = this.dateTimeProcessor.getMoment();
  }

  // getClientIp(): Promise<string> {
  //   return axios.get('https://api.ipify.org?format=json')
  //     .then(response => response.data.ip)
  //     .catch(error => {
  //       console.error('Error fetching IP address:', error);
  //       return '';
  //     });
  // }
  toggleSidebar() {
    this.sidebarVisible.next(!this.sidebarVisible.value);
  }

  setSidebarVisibility(visible: boolean) {
    this.sidebarVisible.next(visible);
  }

  getSidebarVisibility(): boolean {
    return this.sidebarVisible.getValue();
  }
  async getClientIp(): Promise<string> {
    // console.log('Fetching client IP...');
    try {
      const response = await axios.get('https://api.ipify.org?format=json');
      return response.data.ip;
    } catch (error) {
      console.error('Error fetching IP address:', error);
      return '';
    }
  }

  async fetchAndStoreClientIp(): Promise<void> {
    const lastFetchedTime = parseInt(
      this.localStorageService.getItemFromLocalStorage('clientIpTime') || '0',
      10,
    );
    const currentTime = Date.now();

    if (
      !lastFetchedTime ||
      currentTime - lastFetchedTime > this.IP_CACHE_DURATION
    ) {
      const newIp = await this.getClientIp();
      if (newIp) {
        const storedIp =
          this.localStorageService.getItemFromLocalStorage('clientIp');
        if (storedIp !== newIp) {
          this.localStorageService.setItemOnLocalStorage('clientIp', newIp);
          this.localStorageService.setItemOnLocalStorage(
            'clientIpTime',
            currentTime.toString(),
          );
          // console.log('Client IP updated:', newIp);
        }
      }
    }
  }
  startIpUpdateInterval(): void {
    this.fetchAndStoreClientIp(); // Fetch immediately on app load
    setInterval(() => {
      this.fetchAndStoreClientIp();
    }, this.IP_CACHE_DURATION);
  }
  // connect(userId: string, userType: any) {
  //   this.socket = io(projectConstantsLocal.BASE_URL, { query: { userId, userType } });
  // }
  // connect(userId: number, userType: number) {
  //   this.socket = io(projectConstantsLocal.BASE_URL, {
  //     query: { userId, userType },
  //     reconnection: true,
  //     reconnectionAttempts: 5,
  //     reconnectionDelay: 1000
  //   });
  //   this.socket.on('connect', () => {
  //     console.log('✅ Connected to socket server');
  //   });
  //   this.socket.on('disconnect', () => {
  //     console.log('❌ Disconnected from socket server');
  //   });
  // }

  // onDocumentAdded(callback: (data: any) => void) {
  //   this.socket.on('documentAdded', callback);
  // }

  maskPhoneNumber(phoneNumber: any): string {
    if (!phoneNumber) {
      return '';
    }
    const phoneStr = String(phoneNumber); // Ensure it's a string
    if (phoneStr.length < 4) {
      return phoneStr;
    }
    return phoneStr.replace(/^(\d{6})(\d{4})$/, '******$2');
  }
  checkPhoneNumberExists(phone: string) {
    return this.http.get<{ exists: boolean }>(
      `/api/leads/check-phone?phone=${phone}`,
    );
  }
  createLead(data) {
    const url = 'leads';
    return this.serviceMeta.httpPost(url, data);
  }
  sendOtp(data: { mobile: string }) {
    const url = 'otp/send-otp';
    return this.serviceMeta.httpPost(url, data);
  }

  verifyOtp(data: { mobile: string; otp: string }) {
    const url = 'otp/verify-otp';
    return this.serviceMeta.httpPost(url, data);
  }

  createAccount(data) {
    // console.log(data)
    const url = 'accounts';
    return this.serviceMeta.httpPost(url, data);
  }
  getAccountById(accountId, filter = {}) {
    const url = 'accounts/' + accountId;
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getActivities(filters) {
    const url = 'accounts/activity';
    console.log('Fetching activities with filters:', filters);
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getActivitiesCount(filters) {
    const url = 'accounts/activity/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }

  getSubscriptions(filters) {
    const url = 'accounts/admin/subscriptions';
    console.log('Fetching activities with filters:', filters);
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getSubscriptionsCount(filters) {
    const url = 'accounts/admin/subscriptions/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }

  getTransactions(filters) {
    const url = 'accounts/transactions';
    console.log('Fetching activities with filters:', filters);
    return this.serviceMeta.httpGet(url, null, filters);
  }
  // getWalletTransactions(accountId, filter = {}) {
  //   const url = 'wallet/transactions/' + accountId;
  //   console.log('Fetching wallet transactions with filters:', filter);
  //   return this.serviceMeta.httpGet(url, null, filter);
  // }
  //   getWalletTransactionsByAccountId(accountId: string) {
  //   return this.http.get(
  //     `wallet/transactions/${accountId}`
  //   );
  // }
  getWalletTransactions(filters) {
    console.log('calling');
    const url = 'accounts/wallettransactions';
    return this.serviceMeta.httpGet(url, null, filters);
  }

  getWalletTransactionsCount(filters) {
    const url = 'accounts/wallettransactions/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }

  // ── Admin "Payments" screen (admin-wide, no accountId scoping) ──
  getPaymentsAnalytics(filters = {}) {
    const url = 'admin-payments/analytics';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsSubscriptions(filters) {
    const url = 'admin-payments/subscriptions';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsSubscriptionsCount(filters) {
    const url = 'admin-payments/subscriptions/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsSubscriptionsSummary(filters) {
    const url = 'admin-payments/subscriptions/summary';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsWalletTransactions(filters) {
    const url = 'admin-payments/wallet-transactions';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsWalletTransactionsCount(filters) {
    const url = 'admin-payments/wallet-transactions/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  getPaymentsWalletTransactionsSummary(filters) {
    const url = 'admin-payments/wallet-transactions/summary';
    return this.serviceMeta.httpGet(url, null, filters);
  }
  // Accounts table (role 1 only): amount paid excl. GST + GST collected per account
  getAccountPaymentTotals(accountIds: (string | number)[]) {
    const url = 'admin-payments/account-payment-totals';
    return this.serviceMeta.httpGet(url, null, {
      accountIds: accountIds.join(','),
    });
  }

  // ── Admin "Activity Analytics" screen (activity_logs, role-scoped) ──
  getActivityAnalytics(filters = {}) {
    return this.serviceMeta.httpGet('admin-activity/analytics', null, filters);
  }
  getActivityLogs(filters = {}) {
    return this.serviceMeta.httpGet('admin-activity/logs', null, filters);
  }
  getActivityFilters() {
    return this.serviceMeta.httpGet('admin-activity/filters', null, {});
  }

  addRemarks(accountId, note: any) {
    return this.serviceMeta.httpPost(
      `accounts/remarks/${accountId}/notes`,
      note,
    );
  }
  getNotes(accountId) {
    return this.serviceMeta.httpGet(`accounts/remarks/${accountId}/notes`);
  }
  getTransactionsCount(filters) {
    const url = 'accounts/transactions/total';
    return this.serviceMeta.httpGet(url, null, filters);
  }

  getSocialMediaLeadNotes(leadId: any) {
    return this.serviceMeta.httpGet(
      `social-media-leads/remarks/${leadId}/notes`,
    );
  }

  addSocialMediaLeadRemark(leadId: any, note: any) {
    return this.serviceMeta.httpPost(
      `social-media-leads/remarks/${leadId}/notes`,
      note,
    );
  }
  getAccountsCount(filter = {}) {
    const url = 'accounts/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getContactsCount(filter = {}) {
    const url = 'contactus/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getTeamCounts(filter = {}) {
    const url = 'adminusers/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getSubscibersCount(filter = {}) {
    const url = 'contactus/subsciberstotal';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getPlansCount(filter = {}) {
    const url = 'subscriptionPlans/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getloanLeads(filter = {}) {
    const url = 'loanleads';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  searchLeads(filter = {}) {
    const url = 'leads/search';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getIpAddress(filter = {}) {
    const url = 'ipAddress';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  deleteIpAddress(ipAddressId, filter = {}) {
    const url = 'ipAddress/' + ipAddressId;
    return this.serviceMeta.httpDelete(url, null, filter);
  }

  getSocialMediaLeads(filter = {}) {
    const url = 'social-media-leads';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getSocilaMediaCount(filter = {}) {
    const url = 'social-media-leads/socialmedialeadsCount';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  bulkUploadSocialMediaLeads(leads: any[]) {
    const url = 'social-media-leads/bulk-upload';
    return this.serviceMeta.httpPost(url, { leads });
  }
  validateSocialMediaLeadsBulk(formData: FormData) {
    const url = 'social-media-leads/validate-bulk';
    return this.serviceMeta.httpPost(url, formData);
  }

  bulkUploadSocialMediaLeadsFile(formData: FormData) {
    const url = 'social-media-leads/bulk-upload';
    return this.serviceMeta.httpPost(url, formData);
  }

  downloadSocialLeadsTemplate(): Observable<HttpResponse<Blob>> {
    const fullUrl =
      projectConstantsLocal.BASE_URL + 'social-media-leads/download-template';

    const authToken =
      this.localStorageService.getItemFromLocalStorage('accessToken');
    const clientIp =
      this.localStorageService.getItemFromLocalStorage('clientIp') || '';

    const fetchPromise = fetch(fullUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'mysystem-IP': clientIp,
      },
    }).then(async (response) => {
      if (!response.ok) {
        const errorText = await response.text();
        let errorData: any;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Failed to download template' };
        }
        throw new Error(JSON.stringify(errorData));
      }

      const blob = await response.blob();
      return new HttpResponse<Blob>({
        body: blob,
        status: response.status,
        statusText: response.statusText,
      });
    });

    return from(fetchPromise);
  }
  // downloadSocialLeadsTemplate() {
  //   const url = 'social-media-leads/download-template';
  //   return this.serviceMeta.httpGet(url, { responseType: 'blob' });
  // }

  getAccounts(filter = {}) {
    const url = 'accounts';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getContacts(filter = {}) {
    const url = 'contactus';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  //   updateContactRemark(contactId: number, remarks: string) {
  //   const url = `contactus/${contactId}/remark`;
  //   return this.serviceMeta.httpPut(url, { remarks });
  // }
  //  updateContactRemarkText(contactId: number, remarks: string) {
  //   const url = `contactus/${contactId}/remark-text`;
  //   return this.serviceMeta.httpPut(url, { remarks });
  // }
  // ✅ Dropdown → remarkId
  updateContactRemark(contactId: number, remarkId: string) {
    const url = `contactus/${contactId}/remark`;
    return this.serviceMeta.httpPut(url, { remarkId });
  }

  // ✅ Textarea → remarks text
  updateContactRemarkText(contactId: number, remarks: string) {
    const url = `contactus/${contactId}/remark-text`;
    return this.serviceMeta.httpPut(url, { remarks });
  }

  getFetchedCibilReports(filter = {}) {
    const url = 'admin/fetched-cibil-reports';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  /** Super admin only: the stored provider response of one Saved Reports
   * row (kept for FAILED rows). Returns { data: { ..., api_response } }. */
  getCibilReportApiResponse(id: number) {
    return this.serviceMeta.httpGet(`admin/fetched-cibil-reports/${id}/api-response`);
  }

  /** Super admin only: PAN verifications across all accounts.
   * Returns { data, total }. Filters: from, count, accountId, search,
   * status-eq, sort=<field>,<asc|desc>. */
  getAdminPanVerifications(filter = {}) {
    const url = 'admin/pan-verifications';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  /** Super admin only: one PAN verification incl. full rawResponse. */
  getAdminPanVerificationById(id: number) {
    return this.serviceMeta.httpGet(`admin/pan-verifications/${id}`);
  }

  /** Super admin only: every account's Mobile Prefill (mobile → PAN) calls,
   * with the provider that served each. Returns { data, total }. Filters:
   * from, count, accountId, search, status-eq, provider-eq,
   * sort=<field>,<asc|desc>. */
  getAdminMobilePrefills(filter = {}) {
    return this.serviceMeta.httpGet('admin/mobile-prefills', null, filter);
  }

  /** Super admin only: one Mobile Prefill row incl. full rawResponse. */
  getAdminMobilePrefillById(id: number) {
    return this.serviceMeta.httpGet(`admin/mobile-prefills/${id}`);
  }

  /** Admin-wide, filterable/paginated subscription tax invoice list. */
  getSubscriptionInvoicesList(filter = {}) {
    const url = 'admin/subscription-invoices';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getSubscriptionInvoicesCount(filter = {}) {
    const url = 'admin/subscription-invoices-count';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  /** Today's count per Credit & CAM Reports tab: {credit, cam, pan, prefill}. */
  getTodayReportCounts() {
    return this.serviceMeta.httpGet('admin/report-counts-today');
  }

  getFetchedCibilReportsCount(filter = {}) {
    const url = 'admin/fetched-cibil-reports-count';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getsubscribers(filter = {}) {
    const url = 'contactus/subscribe';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getReports(filter = {}) {
    const url = 'reports/reportsdata';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getPlanById(leadId, filter = {}) {
    const url = 'subscriptionPlans/' + leadId;
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getReportsCount(filter = {}) {
    const url = 'reports/reportsCount';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  createPlan(data) {
    const url = 'subscriptionPlans';
    return this.serviceMeta.httpPost(url, data);
  }
  createClientRequirement(data: any) {
    const url = 'clientRequirements';
    return this.serviceMeta.httpPost(url, data);
  }

  updateClientRequirement(id: number, data: any) {
    const url = 'clientRequirements/' + id;
    return this.serviceMeta.httpPut(url, data);
  }

  getClientRequirements(filter = {}) {
    const url = 'clientRequirements';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getClientRequirementsCount(filter = {}) {
    const url = 'clientRequirements/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getClientRequirementById(id: number) {
    return this.serviceMeta.httpGet('clientRequirements/' + id);
  }

  updatePlan(bankersId, data) {
    const url = 'subscriptionPlans/' + bankersId;
    return this.serviceMeta.httpPut(url, data);
  }

  getSubscriptionPlans(filter = {}) {
    const url = 'subscriptionPlans/plans';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  //bankers documents
  // uploadFiles(data: FormData, type = "default") {
  //   const url = "files/upload?type=" + type;
  //   return this.serviceMeta.httpPost(url, data);
  // }
  // uploadFiles(data: FormData, leadId, type = "default") {
  //   const url = `files/upload?type=${type}&leadId=${leadId}`;
  //   return this.serviceMeta.httpPost(url, data);
  // }
  uploadFiles(data: FormData, leadId, type = 'default', accountId: string) {
    // console.log(FormData);
    // console.log(data);
    // const url = `http://localhost/files?type=${type}&leadId=${leadId}&accountId=${accountId}`
    const url = `https://files.loancrm.org/files?type=${type}&leadId=${leadId}&accountId=${accountId}`;
    return this.serviceMeta.httpPost(url, data);
  }
  // downloadZip(leadId: string, accountId: string) {
  //   const url = `https://files.loancrm.org/files?accountId=${accountId}&leadId=${leadId}&downloadZip=true`;
  //   return this.serviceMeta.httpGet(url, { responseType: 'blob' });
  // }
  downloadZip(leadId: string, accountId: string) {
    const url = `hrttps://files.loancrm.org/files?accountId=${accountId}&leadId=${leadId}&downloadZip=true`;
    // const url = `hrttps://files.myloancrm.com/files?accountId=${accountId}&leadId=${leadId}&downloadZip=true`;
    return this.http.get(url, { responseType: 'blob' }); // bypassing ServiceMeta
  }
  deleteFile(filePath: string) {
    // console.log(filePath);
    // const url = `https://files.thefintalk.in/files?file_path=${encodeURIComponent(
    //   filePath
    // )}`;
    const url = `https://files.loancrm.org/files?file_path=${encodeURIComponent(
      filePath,
    )}`;
    // console.log(url);
    return this.serviceMeta.httpDelete(url);
  }

  getFileIcon(fileType: string): string {
    const fileTypeLowerCase = fileType.toLowerCase();
    const iconMap: { [key: string]: string } = {
      jpg: 'fa fa-file-image',
      jpeg: 'fa fa-file-image',
      png: 'fa fa-file-image',
      gif: 'fa fa-file-image',
      bmp: 'fa fa-file-image',
      svg: 'fa fa-file-image',
      pdf: 'fa fa-file-pdf',
      doc: 'fa fa-file-word',
      docx: 'fa fa-file-word',
      xls: 'fa fa-file-excel',
      xlsx: 'fa fa-file-excel',
      ppt: 'fa fa-file-powerpoint',
      pptx: 'fa fa-file-powerpoint',
      odt: 'fa fa-file-alt',
      ods: 'fa fa-file-alt',
      odp: 'fa fa-file-alt',
      txt: 'fa fa-file-alt',
      rtf: 'fa fa-file-alt',
      // Audio Files
      mp3: 'fa fa-file-audio',
      wav: 'fa fa-file-audio',
      ogg: 'fa fa-file-audio',
      aac: 'fa fa-file-audio',
      flac: 'fa fa-file-audio',
      m4a: 'fa fa-file-audio',
      // Video Files
      mp4: 'fa fa-file-video',
      avi: 'fa fa-file-video',
      mov: 'fa fa-file-video',
      wmv: 'fa fa-file-video',
      flv: 'fa fa-file-video',
      webm: 'fa fa-file-video',
      // Archive Files
      zip: 'fa fa-file-archive',
      rar: 'fa fa-file-archive',
      '7z': 'fa fa-file-archive',
      tar: 'fa fa-file-archive',
      gz: 'fa fa-file-archive',
      gzip: 'fa fa-file-archive',

      // Miscellaneous Files
      csv: 'fa fa-file-csv',
      xml: 'fa fa-file-code',
      json: 'fa fa-file-code',
      html: 'fa fa-file-code',
      htm: 'fa fa-file-code',
      md: 'fa fa-file-alt',
      ini: 'fa fa-file-alt',
      cfg: 'fa fa-file-alt',
      config: 'fa fa-file-alt',
    };
    const icon = iconMap[fileTypeLowerCase];
    return icon ? icon : 'fa fa-file';
  }
  setFiltersFromPrimeTable(event) {
    let api_filter = {};
    if ((event && event.first) || (event && event.first == 0)) {
      api_filter['from'] = event.first;
    }
    if (event && event.rows) {
      api_filter['count'] = event.rows;
    }
    if (event && event.filters) {
      let filters = event.filters;
      Object.entries(filters).forEach(([key, value]) => {
        if (filters[key]['value'] != null) {
          let filterSuffix = '';
          if (filters[key]['matchMode'] == 'startsWith') {
            filterSuffix = 'startWith';
          } else if (filters[key]['matchMode'] == 'contains') {
            filterSuffix = 'like';
          } else if (filters[key]['matchMode'] == 'endsWith') {
            filterSuffix = 'endWith';
          } else if (filters[key]['matchMode'] == 'equals') {
            filterSuffix = 'eq';
          } else if (filters[key]['matchMode'] == 'notEquals') {
            filterSuffix = 'neq';
          } else if (filters[key]['matchMode'] == 'dateIs') {
            filterSuffix = 'eq';
            let dateValue = new Date(filters[key]['value']);
            filters[key]['value'] =
              this.dateTimeProcessor.getStringFromDate_YYYYMMDD(dateValue);
            filters[key]['value'] = this.moment(dateValue).format('YYYY-MM-DD');
          } else if (filters[key]['matchMode'] == 'dateIsNot') {
            filterSuffix = 'neq';
            let dateValue = new Date(filters[key]['value']);
            filters[key]['value'] =
              this.dateTimeProcessor.getStringFromDate_YYYYMMDD(dateValue);
            filters[key]['value'] = this.moment(dateValue).format('YYYY-MM-DD');
          }
          if (filterSuffix != '') {
            api_filter[key + '-' + filterSuffix] = filters[key]['value'];
          }
        }
      });
    }
    if (event && event.sortField) {
      let filterValue;
      if (event.sortOrder && event.sortOrder == 1) {
        filterValue = 'asc';
      } else if (event.sortOrder && event.sortOrder == -1) {
        filterValue = 'desc';
      }
      if (filterValue) {
        api_filter['sort'] = event.sortField + `,${filterValue}`;
      }
    }
    return api_filter;
  }
  getBSAReports(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}api/admin-reports`);
  }

  searchBanks(search: string) {
    return this.http.get<any[]>('api/banks?search=' + search);
  }

  // extractBankDetails(file: File) {
  //   const formData = new FormData();
  //   formData.append('file', file);

  //   return this.http.post<any>('api/extract-bank-details', formData);
  // }
  extractSummaryDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/summary`, {
      params,
    });
  }

  extractOverviewDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/overview`, {
      params,
    });
  }
  extractTransactions(params, filters) {
    return this.http.post<any>(`${this.baseUrl}api/transactions`, filters, {
      params,
    });
  }
  extractIrregularities(params) {
    return this.http.get<any>(`${this.baseUrl}api/irregularities`, {
      params,
    });
  }

  extractCounterparty(params) {
    return this.http.get<any>(`${this.baseUrl}api/counterparty`, {
      params,
    });
  }
  extractDailyBalance(params) {
    return this.http.get<any>(`${this.baseUrl}api/dailyBalance`, {
      params,
    });
  }
  extractCategories(params) {
    return this.http.get<any>(`${this.baseUrl}api/categories`, {
      params,
    });
  }
  extractBouncedChequeDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/bouncedCheque`, {
      params,
    });
  }
  extractCashFlowDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/cashflow`, {
      params,
    });
  }

  extractBusinessCashFlowDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/businessCashFlow`, {
      params,
    });
  }
  extractDuplicateTransactions(params) {
    return this.http.get<any>(`${this.baseUrl}api/duplicateTxns`, {
      params,
    });
  }

  extractPatternDetails(params) {
    return this.http.get<any>(`${this.baseUrl}api/patterns`, {
      params,
    });
  }
  extractOdCCUtilization(params) {
    return this.http.get<any>(`${this.baseUrl}api/utilization`, {
      params,
    });
  }
  extractAvailableBalance(params) {
    return this.http.get<any>(`${this.baseUrl}api/closingBalance`, {
      params,
    });
  }
  extractTransactionSummary(params) {
    return this.http.get<any>(`${this.baseUrl}api/transactionSummary`, {
      params,
    });
  }

  extractAMLAnalysis(params) {
    return this.http.get<any>(`${this.baseUrl}api/amlAnalysis`, {
      params,
    });
  }
  extractUPIAnalysis(params) {
    return this.http.get<any>(`${this.baseUrl}api/UPIAnalysis`, {
      params,
    });
  }

  extractLoanAnalysis(params) {
    return this.http.get<any>(`${this.baseUrl}api/loanAnalysis`, {
      params,
    });
  }
  extractCashFlowAnalysis(params) {
    return this.http.get<any>(`${this.baseUrl}api/cashflowAnalysis`, {
      params,
    });
  }
  extractInterBankTransfers(params) {
    return this.http.get<any>(`${this.baseUrl}api/intraBankFundTransfer`, {
      params,
    });
  }
  extractCircularTransactions(params) {
    return this.http.get<any>(`${this.baseUrl}api/circularTransactions`, {
      params,
    });
  }

  extractMonthlyCounterParty(params) {
    return this.http.get<any>(`${this.baseUrl}api/monthlyCounterparty`, {
      params,
    });
  }
  // downloadCamFile(accountId?: string) {
  //   return this.http.get(`${this.baseUrl}api/camdownload`, {
  //     params: {
  //       accountId: accountId ?? '',
  //     },
  //     responseType: 'arraybuffer' // 👈 important for file download
  //   });
  // }
  downloadCamFile(accountReferenceNumber) {
    return `${this.baseUrl}api/camdownload?accountReferenceNumber=${accountReferenceNumber}`;
  }
  // extractBankDetails(files: File[],params: { password: string }): Observable<any> {
  //   const formData = new FormData();
  //   files.forEach(file => {
  //     formData.append('file', file);
  //   });

  //   return this.http.post<any>(`${this.baseUrl}api/extract-bank-details`, formData,  { params });
  // }
  extractBankDetails(
    files: File[],
    params?: { password?: string },
  ): Observable<any> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('file', file);
    });

    let httpParams = new HttpParams();
    if (params?.password) {
      httpParams = httpParams.set('password', params.password); // ✅ only if exists
    }

    return this.http.post<any>(
      `${this.baseUrl}api/extract-bank-details`,
      formData,
      { params: httpParams },
    );
  }

  /**
   * Searches banks by query string
   */
  fetchBanks(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}api/extract-bank`, {
      params: { q: query },
    });
  }

  /**
   * Creates a report with JSON + attached files
   */
  createReport(report: any, files: File[]): Observable<any> {
    const formData = new FormData();

    // JSON → plain string field
    formData.append('report', JSON.stringify(report));

    // Files
    files.forEach((f) => {
      formData.append('file', f, f.name);
    });

    return this.http.post<any>(`${this.baseUrl}api/create-report`, formData, {
      reportProgress: true,
      observe: 'body',
    });
  }
  updateReport(report: any, files: File[]): Observable<any> {
    const formData = new FormData();

    // JSON → plain string field
    formData.append('report', JSON.stringify(report));

    // Files
    files.forEach((f) => {
      formData.append('file', f, f.name);
    });

    // Use PUT or PATCH depending on backend API
    return this.http.post<any>(`${this.baseUrl}api/update-report`, formData, {
      reportProgress: true,
      observe: 'body',
    });
  }
  fetchReport(params): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}api/fetch-report`, { params });
  }

  loginAsProvider(accountId: string): Observable<any> {
    const url = 'admin/provider-login';
    const body = { accountId };
    return this.serviceMeta.httpPost(url, body);
  }
  updateAccountFollowupDate(accountId, data) {
    return this.serviceMeta.httpPut(
      'accounts/followup-date/' + accountId,
      data,
    );
  }
  loginAsProviderAndRedirect(
    accountId: string,
    targetDomain: string = 'app.myloancrm.com',
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.loginAsProvider(accountId).subscribe(
        (response: any) => {
          if (response.success && response.accessToken) {
            // Encode token and user data for URL
            const token = encodeURIComponent(response.accessToken);
            const userData = response.user
              ? encodeURIComponent(JSON.stringify(response.user))
              : '';

            // Build redirect URL with token
            // let redirectUrl = `http://localhost:4200/user/dashboard`;
            let redirectUrl = `https://app.myloancrm.com/user/dashboard`;
            redirectUrl += `?token=${token}`;
            if (userData) {
              redirectUrl += `&user=${userData}`;
            }

            // Redirect to external domain
            window.location.href = redirectUrl;

            resolve(true);
          } else {
            reject(new Error(response.message || 'Login failed'));
          }
        },
        (error) => {
          console.error('Provider login error:', error);
          reject(error);
        },
      );
    });
  }

  getWhatsAppTemplates() {
    const url = 'emovur/templates';
    return this.serviceMeta.httpGet(url);
  }
  postSingleWhatsAppMsg(data) {
    const url = 'emovur/send-message';
    return this.serviceMeta.httpPost(url, data);
  }

  postWhatsAppMsgBulk(data) {
    const url = 'emovur/send-message/bulk';
    return this.serviceMeta.httpPost(url, data);
  }

  getWhatsAppMessages() {
    const url = 'emovur/templates';
    return this.serviceMeta.httpGet(url);
  }

  changeAccountInternalStatus(accountId: number, statusId: number) {
    const url = `accounts/${accountId}/changestatus/${statusId}`;
    return this.serviceMeta.httpPut(url, null);
  }

  getUsers(filter = {}) {
    const url = 'adminusers';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getUserById(id: number) {
    const url = 'adminusers/' + id;
    return this.serviceMeta.httpGet(url);
  }

  createUser(data: any) {
    const url = 'adminusers';
    return this.serviceMeta.httpPost(url, data);
  }

  updateUser(id: number, data: any) {
    const url = 'adminusers/' + id;
    return this.serviceMeta.httpPut(url, data);
  }
  changeUserStatus(id: number, status: number): Observable<any> {
    const url = 'adminusers/' + id + '/status';
    return this.serviceMeta.httpPut(url, { status });
  }

  // ── WhatsApp Templates (DB) ────────────────────────────

  // getWhatsappTemplatesFromDB() {
  //   const url = 'whatsapp-templates';
  //   return this.serviceMeta.httpGet(url);
  // }

  createWhatsappTemplate(data: any) {
    const url = 'whatsapp-templates';
    return this.serviceMeta.httpPost(url, data);
  }

  updateWhatsappTemplate(id: number, data: any) {
    const url = 'whatsapp-templates/' + id;
    return this.serviceMeta.httpPut(url, data);
  }

  deleteWhatsappTemplate(id: number) {
    const url = 'whatsapp-templates/' + id;
    return this.serviceMeta.httpDelete(url);
  }
  syncWhatsappTemplateStatus() {
    const url = 'whatsapp-templates/sync-status';
    return this.serviceMeta.httpGet(url);
  }

  checkWhatsappTemplateStatus(id: number) {
    const url = 'whatsapp-templates/check-status/' + id;
    return this.serviceMeta.httpGet(url);
  }
  // ── Social Media Lead CRUD ─────────────────────────────

  getSocialMediaLeadById(id: any) {
    const url = 'social-media-leads/' + id;
    return this.serviceMeta.httpGet(url);
  }

  createSocialMediaLead(data: any) {
    const url = 'social-media-leads/create';
    return this.serviceMeta.httpPost(url, data);
  }
  getTodaySocialMediaCallbacks() {
    return this.serviceMeta.httpGet('social-media-leads/today-callbacks');
  }
  updateSocialMediaLead(id: any, data: any) {
    const url = 'social-media-leads/' + id;
    return this.serviceMeta.httpPut(url, data);
  }
  getWhatsappTemplatesFromDB(filter = {}) {
    const url = 'whatsapp-templates';
    return this.serviceMeta.httpGet(url, null, filter); // ✅ pass filter
  }

  getWhatsappTemplatesCount(filter = {}) {
    const url = 'whatsapp-templates/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  toggleApiAccess(accountId: string, isApiEnabled: boolean): any {
    const url = 'credit-reports-api/credentials/toggle';
    return this.serviceMeta.httpPut(url, { accountId, isApiEnabled });
  }
  updateLeadStatus(id: number, data: any) {
    const url = 'social-media-leads/status/' + id;
    return this.serviceMeta.httpPut(url, data);
  }

  getAccountDashboardMetrics(
    accountId: any,
    filter: any = {},
  ): Observable<any> {
    const params: any = {
      ...filter,
      'accountId-eq': accountId,
    };
    // Remove undefined keys
    Object.keys(params).forEach((k) => {
      if (params[k] === undefined || params[k] === null) {
        delete params[k];
      }
    });
    const url = 'accounts/completeall-dashboard-metrics';
    return this.serviceMeta.httpGet(url, null, params);
  }

  getGlobalDashboardMetrics(filter: any = {}): Observable<any> {
    // ✅ No accountId — returns metrics for ALL accounts
    const url = 'accounts/completeall-dashboard-metrics';
    return this.serviceMeta.httpGet(url, null, filter);
  }
  getBankWiseAnalytics(
    accountId: any,
    loanType: string = 'all',
    first: number = 0, // ✅ add
    rows: number = 10, // ✅ add
  ): Observable<any> {
    const params: any = {
      loanType,
      from: first, // ✅ offset
      count: rows, // ✅ limit
    };
    if (accountId) {
      params['accountId-eq'] = accountId;
    }
    const url = 'accounts/bank-wise-analytics';
    return this.serviceMeta.httpGet(url, null, params);
  }
  // getAccountWiseBreakdown(
  //   metric: string,
  //   loanType: string,
  //   from: number = 0,
  //   count: number = 20,
  //   search: string = '',
  //   filters: any = {}
  // ): Observable<any> {
  //   const params: any = { metric, loanType, from, count };
  //   if (search) params['search'] = search;
  //   const url = 'accounts/global-breakdown';
  //   return this.serviceMeta.httpGet(url, null, params);
  // }

  getAccountWiseBreakdown(
    metric: string,
    loanType: string,
    from: number = 0,
    count: number = 20,
    search: string = '',
    filters: any = {},
  ): Observable<any> {
    const params: any = { metric, loanType, from, count };

    if (search) {
      params['search'] = search;
    }

    // ✅ ADD THIS BLOCK (IMPORTANT)
    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (
          filters[key] !== undefined &&
          filters[key] !== null &&
          filters[key] !== ''
        ) {
          params[key] = filters[key];
        }
      });
    }

    const url = 'accounts/global-breakdown';
    return this.serviceMeta.httpGet(url, null, params);
  }

  // getCibilBreakdown(
  //   from: number = 0,
  //   count: number = 20,
  //   search: string = '',
  //   cibilType: string = ''
  // ): Observable<any> {
  //   const params: any = { from, count };
  //   if (search)    params['search']    = search;
  //   if (cibilType) params['cibilType'] = cibilType;
  //   const url = 'admin/cibil-breakdown';
  //   return this.serviceMeta.httpGet(url, null, params);
  // }
  getCibilBreakdown(
    from: number = 0,
    count: number = 20,
    search: string = '',
    cibilType: string = '',
    filters: any = {}, // ✅ ADD THIS
  ): Observable<any> {
    const params: any = { from, count };

    if (search) params['search'] = search;
    if (cibilType) params['cibilType'] = cibilType;

    // ✅ Add filters same as lenders
    Object.keys(filters).forEach((key) => {
      params[key] = filters[key];
    });

    return this.serviceMeta.httpGet('admin/cibil-breakdown', null, params);
  }
  getSanctionedDisbursedBreakdown(
    type: 'sanctioned' | 'disbursed',
    loanType: string,
    from: number = 0,
    count: number = 20,
    search: string = '',
    filters: any = {},
  ): Observable<any> {
    const params: any = { type, loanType, from, count };
    if (search) params['search'] = search;
    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (
          filters[key] !== undefined &&
          filters[key] !== null &&
          filters[key] !== ''
        ) {
          params[key] = filters[key];
        }
      });
    }
    const url = 'accounts/sanctioned-disbursed-breakdown';
    return this.serviceMeta.httpGet(url, null, params);
  }
  getCityWiseAccountCount(): Observable<any> {
    const url = 'accounts/city-count';
    return this.serviceMeta.httpGet(url);
  }

  getCityWiseBreakdown(
    from: number = 0,
    count: number = 10,
    search: string = '',
  ): Observable<any> {
    const params: any = { from, count };
    if (search) params['search'] = search;
    const url = 'accounts/city-breakdown';
    return this.serviceMeta.httpGet(url, null, params);
  }
  getCityAccountsBreakdown(
    city: string,
    from: number = 0,
    count: number = 10,
    search: string = '',
  ): Observable<any> {
    const params: any = { city, from, count };
    if (search) params['search'] = search;
    const url = 'accounts/city-accounts';
    return this.serviceMeta.httpGet(url, null, params);
  }

  globalSearch(query: string): Observable<any> {
    const url = 'global-search';
    return this.serviceMeta.httpGet(url, null, { query });
  }

  // updateLeadRemark(leadId: number, remarks: string) {
  //   const url = `social-media-leads/${leadId}/remark`;
  //   return this.serviceMeta.httpPut(url, { remarks });
  // }

  updateLeadaccountRemark(leadId: number, remarkId: any) {
    const url = `accounts/${leadId}/remark`;
    return this.serviceMeta.httpPut(url, { remarkId });
  }
  updateLeadRemark(leadId: number, remarkId: any) {
    const url = `social-media-leads/${leadId}/remark`;
    return this.serviceMeta.httpPut(url, { remarkId });
  }

  getAdminRemarks(filter = {}) {
    const url = 'admin-remarks';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getAdminRemarksCount(filter = {}) {
    const url = 'admin-remarks/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  addAdminRemark(data: any) {
    const url = 'admin-remarks';
    return this.serviceMeta.httpPost(url, data);
  }

  updateAdminRemark(id: number, data: any) {
    const url = 'admin-remarks/' + id;
    return this.serviceMeta.httpPut(url, data);
  }

  deleteAdminRemark(id: number) {
    const url = 'admin-remarks/' + id;
    return this.serviceMeta.httpDelete(url);
  }

  getAdminRemarkById(id: number) {
    const url = 'admin-remarks/' + id;
    return this.serviceMeta.httpGet(url);
  }

  changeAdminRemarkInternalStatus(remarkId: number, statusId: number) {
    const url = `admin-remarks/${remarkId}/changestatus/${statusId}`;
    return this.serviceMeta.httpPut(url, null);
  }

  getAccountLeadsBreakdown(
    accountId: string,
    metric: string,
    loanType: string,
    from: number = 0,
    count: number = 10,
    search: string = '',
    filters: any = {},
    employmentStatus: string = 'employed',
  ): Observable<any> {
    const params: any = { accountId, metric, loanType, from, count };
    if (search) params['search'] = search;

    // ✅ Always send employmentStatus — don't skip 'employed'
    if (employmentStatus) {
      params['employmentStatus'] = employmentStatus;
    }

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (
          filters[key] !== undefined &&
          filters[key] !== null &&
          filters[key] !== ''
        ) {
          params[key] = filters[key];
        }
      });
    }
    const url = 'accounts/leads-breakdown';
    return this.serviceMeta.httpGet(url, null, params);
  }
  // getAccountLeadsBreakdown(
  //   accountId: string,
  //   metric: string,
  //   loanType: string,
  //   from: number = 0,
  //   count: number = 10,
  //   search: string = '',
  //   filters: any = {},
  //   employmentStatus: string = 'employed'   // ← ADD THIS
  // ): Observable<any> {
  //   const params: any = { accountId, metric, loanType, from, count };
  //   if (search) params['search'] = search;
  //   if (employmentStatus && employmentStatus !== 'employed') {
  //     params['employmentStatus'] = employmentStatus;
  //   }
  //   if (filters) {
  //     Object.keys(filters).forEach(key => {
  //       if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
  //         params[key] = filters[key];
  //       }
  //     });
  //   }
  //   const url = 'accounts/leads-breakdown';
  //   return this.serviceMeta.httpGet(url, null, params);
  // }
  // getAccountLeadsBreakdown(
  //   accountId: string,
  //   metric: string,
  //   loanType: string,
  //   from: number = 0,
  //   count: number = 10,
  //   search: string = '',
  //   filters: any = {},
  //   employmentStatus: string = 'all'
  // ): Observable<any> {

  //   const params: any = { accountId, metric, loanType, from, count };

  //   if (search) {
  //     params['search'] = search;
  //   }

  //   // ✅ Spread active filters (status-eq, latest_plan_name-eq, fromDate, toDate etc.)
  //   if (filters) {
  //     Object.keys(filters).forEach(key => {
  //       if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
  //         params[key] = filters[key];
  //       }
  //     });
  //   }

  //   const url = 'accounts/leads-breakdown';
  //   return this.serviceMeta.httpGet(url, null, params);
  // }
  // getLendersBreakdown(
  //   from: number = 0,
  //   count: number = 10,
  //   search: string = '',

  // ): Observable<any> {
  //   const params: any = { from, count };
  //   if (search) params['search'] = search;
  //   const url = 'accounts/lenders-breakdown';
  //   return this.serviceMeta.httpGet(url, null, params);
  // }

  getLendersBreakdown(
    from: number = 0,
    count: number = 10,
    search: string = '',
    filters: any = {},
  ): Observable<any> {
    const params: any = { from, count };

    if (search) params['search'] = search;

    // ✅ Add filters
    Object.keys(filters).forEach((key) => {
      params[key] = filters[key];
    });

    return this.serviceMeta.httpGet('accounts/lenders-breakdown', null, params);
  }

  getUsersBreakdown(
    from: number = 0,
    count: number = 10,
    search: string = '',
    filters: any = {},
  ): Observable<any> {
    const params: any = { from, count };
    if (search) params['search'] = search;
    Object.keys(filters).forEach((key) => {
      params[key] = filters[key];
    });
    return this.serviceMeta.httpGet('accounts/users-breakdown', null, params);
  }

  // ── Bookings ──────────────────────────────────────────────────────────────────
  getDemoBookings(filter = {}) {
    return this.serviceMeta.httpGet('bookings', null, filter);
  }
  getDemoBookingsCount(filter = {}) {
    return this.serviceMeta.httpGet('bookings/total', null, filter);
  }
  updateBookingStatus(id: number, body: any) {
    return this.serviceMeta.httpPut(`bookings/${id}/status`, body);
  }
  getSlots(date: string) {
    return this.serviceMeta.httpGet('slots/available', null, { date }); // ← updated
  }

  // ── Slot Settings ─────────────────────────────────────────────────────────────
  getSlotSettings(filter = {}) {
    return this.serviceMeta.httpGet('slots/settings', null, filter); // ← updated
  }
  getSlotSettingsCount(filter = {}) {
    return this.serviceMeta.httpGet('slots/settings/total', null, filter); // ← updated
  }
  createSlotSetting(data: any) {
    return this.serviceMeta.httpPost('slots/settings', data); // ← updated
  }
  updateSlotSetting(slotId: number, data: any) {
    return this.serviceMeta.httpPut('slots/settings/' + slotId, data); // ← updated
  }
  changeSlotSettingStatus(slotId: number, statusId: number) {
    return this.serviceMeta.httpPut(
      `slots/settings/${slotId}/changestatus/${statusId}`,
      null,
    ); // ← updated
  }

  uploadWhatsappMedia(
    file: File,
  ): Observable<{ success: boolean; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.serviceMeta.httpPost('campaign/upload-media', formData) as any;
  }

  // ── Slot Config ───────────────────────────────────────────────────────────────
  getSlotConfig() {
    return this.serviceMeta.httpGet('slots/config'); // ← updated
  }

  updateSlotConfig(data: { max_users_per_slot: number }) {
    return this.serviceMeta.httpPut('slots/config', data); // ← updated
  }

  getCampaignHistory(filter: any = {}): Observable<any> {
    const url = 'campaign/history';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getCampaignHistoryCount(filter: any = {}): Observable<any> {
    const url = 'campaign/history/total';
    return this.serviceMeta.httpGet(url, null, filter);
  }

  getCampaignHistoryById(id: number): Observable<any> {
    const url = `campaign/history/${id}`;
    return this.serviceMeta.httpGet(url);
  }

  getSubscriptionsBreakdown(
    from: number = 0,
    count: number = 10,
    search: string = '',
    filters: any = {},
  ): Observable<any> {
    const params: any = { from, count };
    if (search) params['search'] = search;
    Object.keys(filters).forEach((key) => {
      params[key] = filters[key];
    });
    return this.serviceMeta.httpGet(
      'accounts/subscriptions-breakdown',
      null,
      params,
    );
  }

  // getWalletTransactionsBreakdown(
  //   from: number = 0,
  //   count: number = 10,
  //   search: string = '',
  //   filters: any = {}
  // ): Observable<any> {
  //   const params: any = { from, count };
  //   if (search) params['search'] = search;
  //   Object.keys(filters).forEach(key => {
  //     params[key] = filters[key];
  //   });
  //   return this.serviceMeta.httpGet('accounts/wallet-transactions-breakdown', null, params);
  // }
  getWalletTransactionsBreakdown(params: any): Observable<any> {
    return this.serviceMeta.httpGet(
      'accounts/wallet-transactions-breakdown',
      null,
      params,
    );
  }

  /** Recharge / refund / deduct; balance and ledger row are saved together. */
  adjustWallet(body: {
    accountId: string;
    type: 'RECHARGE' | 'REFUND' | 'DEDUCT';
    amount: number;
    description: string;
    referenceTransactionIds?: number[];
  }): Observable<any> {
    return this.serviceMeta.httpPost('credit-reports-api/wallet/admin-adjust', body);
  }

  /** Account debits that can still be (partly) refunded. */
  getRefundableDebits(accountId: string): Observable<any> {
    return this.serviceMeta.httpGet(
      `credit-reports-api/wallet/refundable/${accountId}`,
    );
  }

  addWalletBalance(accountId: string, amount: number): Observable<any> {
    const url = 'credit-reports-api/wallet/add-balance';
    return this.serviceMeta.httpPost(url, { accountId, amount });
  }

  createBooking(data: {
    phone: string;
    date: string;
    time: string;
    notes?: string;
    assign_to?: any;
  }) {
    return this.serviceMeta.httpPost('bookings/book-demo', data);
  }

  getBsaReportsBreakdown(params: any): Observable<any> {
    return this.serviceMeta.httpGet(
      'accounts/bsa-reports-breakdown',
      null,
      params,
    );
  }
  markAsLoanEnquiry(id: number): Observable<any> {
    const url = `social-media-leads/${id}/loan-enquiry`;
    return this.serviceMeta.httpPut(url, {});
  }
  toggleLoanEnquiry(id: number): Observable<any> {
    const url = `social-media-leads/${id}/loan-enquiry`;
    return this.serviceMeta.httpPut(url, {});
  }

  updateLeadAssign(id: number, assignTo: any): Observable<any> {
    const url = `social-media-leads/${id}/assign`;
    return this.serviceMeta.httpPut(url, { assign_to: assignTo });
  }

  updateAccountAssign(accountId: string, assignTo: any): Observable<any> {
    const url = `accounts/${accountId}/assign`;
    return this.serviceMeta.httpPut(url, { assign_to: assignTo });
  }
  bulkAssignSocialMediaLeads(data: any): Observable<any> {
    const url = 'social-media-leads/bulk-assign';
    return this.serviceMeta.httpPut(url, data);
  } //for bulk assigning social media leads
  submitWhatsappTemplate(id: number) {
    const url = 'whatsapp-templates/submit/' + id;
    return this.serviceMeta.httpPost(url, {});
  }

  // ── Payment Links ─────────────────────────────────────────────────────

  getPaymentLinks(filter: any = {}) {
    return this.serviceMeta
      .httpGet('payment-links', null, filter)
      .pipe(map((res: any) => res?.data || res || []));
  }

  getPaymentLinksCount(filter: any = {}) {
    return this.serviceMeta
      .httpGet('payment-links/total', null, filter)
      .pipe(
        map((res: any) =>
          typeof res === 'object' ? (res?.data ?? res?.count ?? 0) : res,
        ),
      );
  }

  getPaymentLinkById(linkId: string) {
    return this.serviceMeta
      .httpGet('payment-links/' + linkId)
      .pipe(map((res: any) => res?.data || res));
  }

  /**
   * Create a new Razorpay Payment Link.
   * Payload shape matches Razorpay's /v1/payment_links API.
   */
  createPaymentLink(data: {
    amount: number; // in paise
    currency: string; // 'INR'
    accept_partial?: boolean;
    description: string;
    customer: {
      name: string;
      contact: string;
      email?: string;
    };
    expire_by: number; // Unix timestamp (seconds)
    notify: {
      sms: boolean;
      email: boolean;
    };
    reference_id?: string;
  }) {
    return this.serviceMeta.httpPost('payment-links', data);
  }

  /** Cancel a payment link (sets status → cancelled) */
  cancelPaymentLink(linkId: string) {
    return this.serviceMeta.httpPost(`payment-links/${linkId}/cancel`, {});
  }

  /** Resend SMS / Email notification to customer */
  resendPaymentLinkNotification(linkId: string) {
    return this.serviceMeta.httpPost(`payment-links/${linkId}/notify`, {});
  }

  // campaign.service.ts — admin panel version
  getRecentNumbers(): Observable<string[]> {
    // calls GET /campaign/logs and extracts numbers from last 24h
    // OR if you have a dedicated endpoint, use it directly
    return this.http
      .get<any>(`${this.baseUrl}campaign/recent-numbers`)
      .pipe(map((res: any) => res?.numbers || []));
  }

  // campaign.service.ts
  getCampaignJobStatus(jobId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}campaign/job-status/${jobId}`);
  }
}
