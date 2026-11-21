import {
  Component,
  OnInit,
  OnDestroy,
  Renderer2,
  OnChanges,
  Input,
  ViewChild,
  HostListener,
  ElementRef,
  EventEmitter,
  Output,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../auth.service';
import { SubSink } from 'subsink';
import { LocalStorageService } from '../../services/local-storage.service';
import { SubscriptionService } from '../../services/subscription.service';
import { projectConstantsLocal } from '../../constants/project-constants';
import { Sidebar } from 'primeng/sidebar';
import { RoutingService } from '../../services/routing-service';
import { ToastService } from '../../services/toast.service';
import { LeadsService } from '../leads/leads.service';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-sidebar-menu',
  templateUrl: './sidebar-menu.component.html',
  styleUrls: ['./sidebar-menu.component.scss'],
})
export class SidebarMenuComponent implements OnChanges {
  @Input() showSidebar;
  @ViewChild('sidebarMenu') sidebarMenu: Sidebar;
  @ViewChild('sidebarContainer') sidebarContainer: ElementRef;
  sidebarVisible: any;
  userDetails: any;
  userRoles: any = [];
  capabilities: any;
  subscription: Subscription;
  private subs = new SubSink();
  iswiz = false;
  minimizeMenu = false;
  showMenu = false;
  version = projectConstantsLocal.VERSION_DESKTOP;
  featureMenuItems: any = [];
  subFeatureMenuItems: any = [];
  moreFeatureMenuItems: any = [];
  @Output() menuToggle: EventEmitter<boolean> = new EventEmitter();
  isMenuCollapsed = false;
  businessNameToSearch: any;
  searchFilter: any = {};
  currentTableEvent: any;
  loading: any;
  menuItems: any = [];
  @Output() toggle = new EventEmitter<boolean>();
  @Input() isSidebarVisible = true;
  isMobile = false;
  loggedInUserRole!: number;
  constructor(
    private confirmationService: ConfirmationService,
    private subscriptionService: SubscriptionService,
    private renderer: Renderer2,
    private lStorageService: LocalStorageService,
    private authService: AuthService,
    private routingService: RoutingService,
    private toastService: ToastService,
    private localStorage: LocalStorageService,
    private router: Router,
    private leadsService: LeadsService,
    private dialogService: DialogService,
    private localStorageService: LocalStorageService,
  ) {
    this.checkIfMobile();
    this.leadsService.sidebarVisible$.subscribe(
      (visible) => (this.isSidebarVisible = visible),
    );
    this.subs.sink = this.subscriptionService
      .getMessage()
      .subscribe((message) => {
        switch (message.ttype) {
          case 'showSidebar':
            this.sidebarVisible = message.value;
            break;
        }
        this.setMenuItems();
      });
  }

  @HostListener('window:resize')
  checkIfMobile() {
    this.isMobile = window.innerWidth <= 991;
  }
  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
    this.toggle.emit(this.isSidebarVisible);
  }
  closeSidebar() {
    this.isSidebarVisible = false;
    this.toggle.emit(this.isSidebarVisible);
  }

  closeMenu() {
    const screenWidth = window.innerWidth;
    if (screenWidth <= 767) {
      this.renderer.removeClass(document.body, 'sidebar-open');
    }
  }

  dashboardClicked() {
    const screenWidth = window.innerWidth;
    if (screenWidth <= 767) {
      this.renderer.removeClass(document.body, 'sidebar-open');
    }
  }

  ngOnInit() {
    this.getGlobalSettings().then(() => {
      this.setMenuItems();
    });
    this.userDetails =
      this.localStorageService.getItemFromLocalStorage('adminDetails');
    if (this.userDetails && this.userDetails.user) {
      this.userDetails = this.userDetails.user;
      // this.userDetails.userImage = JSON.parse(this.userDetails.userImage);
    }
    // console.log(this.userDetails);
    // this.capabilities = this.leadsService.getUserRbac();
    // console.log(this.capabilities);
    const adminDetails =
      this.localStorageService.getItemFromLocalStorage('adminDetails');

    if (adminDetails && adminDetails.user) {
      this.loggedInUserRole = Number(adminDetails.user.role);
    }
  }

  setMenuItems() {
    this.menuItems = [
      { label: 'Home', icon: 'Home', route: 'dashboard', condition: true },
      {
        label: 'Analytics',
        icon: 'chart-no-axes-combined',
        route: 'allaccounts-analytics',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Accounts',
        icon: 'book-user',
        route: 'accounts',
        condition: true,
      },
      {
        label: 'Subscriptions',
        icon: 'wallet-cards',
        route: 'subscription-plans',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Invoices',
        icon: 'file-text',
        route: 'invoices',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Payments',
        icon: 'credit-card',
        route: 'payments',
        // Super Admin sees all data; role 2 sees only their assigned accounts
        condition: this.loggedInUserRole === 1 || this.loggedInUserRole === 2,
      },
      {
        label: 'Contacts',
        icon: 'phone',
        route: 'contact-submissions',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Subscribers',
        icon: 'Users',
        route: 'subscribers',
        condition: true,
      },
      {
        // Credit Reports + CAM Reports + PAN Verifications as tabs.
        label: 'Credit & CAM Reports',
        icon: 'scroll-text',
        route: 'credit-cam-reports',
        condition: this.loggedInUserRole === 1 || this.loggedInUserRole === 2,
      },
      {
        label: 'Credit Report Banner',
        icon: 'megaphone',
        route: 'credit-report-banner',
        condition: this.loggedInUserRole === 1,
      },
      {
        // CRM release notes (header gift icon, popup, Knowledge Hub tab)
        label: "What's New",
        icon: 'gift',
        route: 'whats-new',
        condition: this.loggedInUserRole === 1 || this.loggedInUserRole === 2,
      },
      {
        label: 'Bureau Provider Settings',
        icon: 'shield-check',
        route: 'bureau-settings',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Social Media Leads',
        icon: 'user-round-search',
        route: 'social-media-leads',
        condition: true,
      },

      {
        label: 'Users',
        icon: 'users',
        route: 'users',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Demos Booked',
        icon: 'user-round-search',
        route: 'demo-bookings',
        condition: true,
      },
      { label: 'Campaign', icon: 'Send', route: 'campaign', condition: true },
      { label: 'Logs', icon: 'logs', route: 'logs', condition: true },
      {
        label: 'Templates',
        icon: 'layout-template',
        route: 'templates',
        condition: true,
      },
      {
        label: 'Master Data',
        icon: 'database',
        route: 'master-data',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Quick Links',
        icon: 'link',
        route: 'quick-links',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Settings',
        icon: 'settings',
        route: 'settings',
        condition: this.loggedInUserRole === 1,
      },
      {
        label: 'Client Requirements',
        icon: 'notebook-pen',
        route: 'client-requirements',
        condition: true,
      },
    ];
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  getProviderSettings() {}

  getGlobalSettings() {
    return new Promise((resolve, reject) => {
      resolve(true);
    });
  }

  minimizeSideBar() {
    this.minimizeMenu = !this.minimizeMenu;
    // console.log(this.minimizeMenu);
    this.subscriptionService.sendMessage({
      ttype: 'smallMenu',
      value: this.minimizeMenu,
    });
  }

  gotoActiveHome() {
    this.routingService.setFeatureRoute(null);
    this.routingService.handleRoute('', null);
  }

  showSidebarMenu(event) {
    this.sidebarVisible = event;
  }

  ngOnChanges(changes) {
    if (changes && changes.showSidebar) {
      if (this.sidebarMenu && !this.sidebarMenu.visible) {
        this.sidebarVisible = true;
      } else {
        this.sidebarVisible = false;
      }
    }
  }

  showMenuSection() {
    this.sidebarVisible = false;
    this.showMenu = false;
    this.subscriptionService.sendMessage({
      ttype: 'showmenu',
      value: this.showMenu,
    });
  }

  enableOrDisableSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
  }

  // doLogout() {
  //   this.authService
  //     .doLogout()
  //     .then(() => {
  //       this.toastService.showSuccess('Logout Successful');
  //       const userType =
  //         this.lStorageService.getItemFromLocalStorage('userType');
  //       this.routingService.handleRoute('user' + '/login', null);
  //       this.lStorageService.clearAllFromLocalStorage();
  //     })
  //     .catch((error) => {
  //       this.toastService.showError(error);
  //     });
  // }

  confirmLogout(event: Event) {
    event.preventDefault(); // prevent default <a> behavior
    this.confirmationService.confirm({
      message: 'Are you sure you want to logout?',
      header: 'Confirm Logout',
      icon: 'pi pi-sign-out',
      accept: () => {
        this.authService
          .doLogout()
          .then(() => {
            this.toastService.showSuccess('Logout Successful');
            this.localStorage.clearAllFromLocalStorage();
            this.router.navigate(['admin', 'login']);
          })
          .catch((error) => {
            this.toastService.showError(error);
          });
      },
      reject: () => {
        this.toastService.showInfo('Logout cancelled');
      },
    });
  }
}
