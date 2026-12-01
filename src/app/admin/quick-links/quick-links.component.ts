import { Component, Input } from '@angular/core';
import { Location } from '@angular/common';
@Component({
  selector: 'app-quick-links',
  templateUrl: './quick-links.component.html',
  styleUrl: './quick-links.component.scss'
})
export class QuickLinksComponent {
  /** true when rendered as a tab inside Settings (hides the back/title bar). */
  @Input() embedded = false;

  // ── Copy toast ────────────────────────────────────────────────────────────
  showCopyToast = false;
  copyToastMsg  = '';
  private toastTimer: any;
private location: Location
  links = [
  {
    title:        'SurePass',
    desc:         'API Console & Product Catalogue',
    url:          'https://console.surepass.app/product/console/product-catalogue',
    domain:       'console.surepass.app',
    icon:         'pi-shield',
    colorClass:   'card-green',
    username:     'connect@myloancrm.com',
    password:     null,              // ✅ null = no password field shown
    mobile:       null,
    showUsername: false,
    showPassword: false,
    showMobile:   false,
  },
  {
    title:        'VerifyAL',
    desc:         'Verification Dashboard',
    // url:          'https://dashboardnew.verifyal.com/dashboard',
    url:          'https://panel.verifyal.com',
    domain:       'dashboardnew.verifyal.com',
    icon:         'pi-verified',
    colorClass:   'card-blue',
    username:     'connect@myloancrm.com',
    password:     'Myloancrm@2024$',
    mobile:       null,
    showUsername: false,
    showPassword: false,
    showMobile:   false,
    // What we pay Verifyal per report (₹). Each report deducts the price
    // + 18% GST from the wallet (same as AV Management).
    pricingGstPercent: 18,
    pricingNote: 'Each report deducts the report price + 18% GST from the wallet.',
    pricing: [
      { service: 'TransUnion (CIBIL)', price: 60 },
      { service: 'Experian',           price: 25 },
      { service: 'Equifax',            price: 25 },
      { service: 'CRIF',               price: 25 },
    ],
  },
  {
    title:        'Satmat',
    desc:         'Credit Report & Verification APIs (UAT) — Username is the Member ID',
    url:          'https://satmatapi.com/public/apiuser/login',
    domain:       'satmatapi.com',
    icon:         'pi-id-card',
    colorClass:   'card-blue',
    username:     '9949046262',
    password:     'wwcipl@764747',
    mobile:       null,
    showUsername: false,
    showPassword: false,
    showMobile:   false,
    // What we pay Satmat per hit (₹). Only this amount is deducted per hit —
    // GST is charged on the total wallet recharge, not on each deduction.
    pricingGstPercent: 0,
    pricingNote: 'Only the listed amount is deducted from the wallet per hit. GST is charged on the total wallet recharge, not on each deduction.',
    pricing: [
      { service: 'TransUnion (CIBIL)',      price: 50 },
      { service: 'Experian',                price: 9 },
      { service: 'CRIF',                    price: 9 },
      { service: 'Prefill (Mobile to PAN)', price: 4.5 },
      { service: 'PAN Verification',        price: 1 },
    ],
  },
  {
    title:        'AV Management',
    desc:         'Credit Reports & Prefill (Mobile to PAN) APIs',
    url:          'https://api.avmanagement.in/login',
    domain:       'api.avmanagement.in',
    icon:         'pi-mobile',
    colorClass:   'card-orange',
    username:     'winwaycreators@gmail.com',
    password:     'Winway@2026',
    mobile:       null,
    showUsername: false,
    showPassword: false,
    showMobile:   false,
    // What we pay AV Management per hit (₹). Each hit deducts the price
    // + 18% GST from the wallet.
    pricingGstPercent: 18,
    pricingNote: 'Each hit deducts the report price + 18% GST from the wallet.',
    pricing: [
      { service: 'TransUnion (CIBIL) Regular', price: 55 },
      { service: 'TransUnion (CIBIL) Advance', price: 60 },
      { service: 'Experian',                   price: 12 },
      { service: 'CRIF',                       price: 28 },
      { service: 'Equifax',                    price: 30 },
      { service: 'Prefill (Mobile to PAN)',    price: 2.5 },
    ],
  },
  {
    title:        'Precisa',
    desc:         'Bank Statement Analyser',
    url:          'https://webapp.precisa.in/precisa/home',
    domain:       'webapp.precisa.in',
    icon:         'pi-chart-bar',
    colorClass:   'card-orange',
    username:     'winwaycreators@gmail.com',
    password:     'Winway@2018',
    mobile:       null,
    showUsername: false,
    showPassword: false,
    showMobile:   false,
  },
  {
    title:        'Airtel Business',
    desc:         'Commercial Communication', 
    url:          'https://www.airtel.in/business/commercial-communication/',
    domain:       'airtel.in/business',
    icon:         'pi-mobile',
    colorClass:   'card-red',
    username:     'winwaycreators@gmail.com',
    password:     'winway@2018',
    mobile:       '9949046262',      // ✅ mobile number added
    showUsername: false,
    showPassword: false,
    showMobile:   false,
  },
  {
    title:        'Fast 2 SMS',
    desc:         'Commercial Communication',
    url:          'https://www.fast2sms.com/dashboard/dlt',
    domain:       'fast2sms.com',
    icon:         'pi-mobile',
    colorClass:   'card-red',
    username:     '8179278882',
    password:     'Winway@123',
    mobile:       null,      // ✅ mobile number added
    showUsername: false,
    showPassword: false,
    showMobile:   false,
  },
  
];

  /** Amount actually deducted per hit = price + GST (when GST is per hit). */
  deductedPerHit(price: number, gstPercent: number): number {
    return +(price + (price * (gstPercent || 0)) / 100).toFixed(2);
  }

  // ── Open link ─────────────────────────────────────────────────────────────
  openLink(link: any): void {
    window.open(link.url, '_blank');
  }

  // ── Toggle show/hide ──────────────────────────────────────────────────────
  toggleUsername(link: any): void {
    link.showUsername = !link.showUsername;
  }

  togglePassword(link: any): void {
    link.showPassword = !link.showPassword;
  }

  // ── Mask value — show only last 4 chars ───────────────────────────────────
  maskValue(value: string): string {
    if (!value) return '';
    if (value.length <= 4) return '••••';
    return '••••••' + value.slice(-4);
  }

  // ── Copy to clipboard ─────────────────────────────────────────────────────
  copy(value: string, label: string): void {
    navigator.clipboard.writeText(value).then(() => {
      this.showToast(`${label} copied!`);
    });
  }

  // ── Show toast notification ───────────────────────────────────────────────
  showToast(msg: string): void {
    this.copyToastMsg  = msg;
    this.showCopyToast = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.showCopyToast = false;
    }, 2000);
  }
  goBack() {
    this.location.back();
  }
}