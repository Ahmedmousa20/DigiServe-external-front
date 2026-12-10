# Action Buttons Dynamic Visibility Examples

## Dynamic Visibility Control Examples

### Example 1: Workshop Preview with Status-Based Actions

```typescript
import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { ActionButtonsComponent, ActionButtonsConfig, ActionVisibility } from '@shared/components/action-buttons';

@Component({
  selector: 'app-workshop-preview',
  template: `
    <app-action-buttons
      #actionButtons
      [config]="actionButtonsConfig"
      (actionPerformed)="onActionPerformed($event)">
    </app-action-buttons>
    
    <!-- Demo controls -->
    <div class="demo-controls mt-4 p-4 border rounded">
      <h4>Control Action Visibility:</h4>
      <button (click)="showAction('download')" class="btn btn-primary mr-2">Show Download</button>
      <button (click)="hideAction('download')" class="btn btn-secondary mr-2">Hide Download</button>
      <button (click)="toggleAction('edit')" class="btn btn-info mr-2">Toggle Edit</button>
      <button (click)="showVisaActions()" class="btn btn-success mr-2">Show Visa Actions</button>
      <button (click)="hideAllActions()" class="btn btn-danger">Hide All</button>
    </div>
  `
})
export class WorkshopPreviewComponent implements AfterViewInit {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
    requestItem: {
      fkServiceId: 1, // Workshop service
      requestNumber: 'WRK-2024-001',
      applicationNumber: 'APP-456',
      fkStatusId: 2
    },
    // Initial visibility - show only basic actions
    actionVisibility: {
      download: true,
      pdf: true,
      editRequest: true,
      copyRequest: true,
      cancelRequest: false,           // Hidden initially
      visaAttestation: false,  // Hidden initially
      selfAssessment: false    // Hidden initially
    }
  };

  ngAfterViewInit() {
    // Show actions based on request status after component loads
    this.updateActionsForCurrentStatus();
  }

  onActionPerformed(event: { action: string; item?: any }) {
    console.log('Action performed:', event.action, event.item);
    
    // Handle status changes that affect action visibility
    if (event.action === 'edit') {
      // After editing, user might submit - hide edit actions
      setTimeout(() => {
        this.hideAction('editRequest');
        this.hideAction('cancelRequest');
        this.showAction('download');
      }, 1000);
    }
  }

  // Individual action control methods
  showAction(actionKey: string) {
    this.actionButtons.showAction(actionKey);
  }

  hideAction(actionKey: string) {
    this.actionButtons.hideAction(actionKey);
  }

  toggleAction(actionKey: string) {
    this.actionButtons.toggleAction(actionKey);
  }

  // Batch action control methods
  showVisaActions() {
    this.actionButtons.updateActionVisibility({
      visaAttestation: true,
      selfAssessment: true
    });
  }

  hideAllActions() {
    this.actionButtons.updateActionVisibility({
      download: false,
      editRequest: false,
      copyRequest: false,
      cancelRequest: false,
      visaAttestation: false,
      selfAssessment: false
    });
  }

  // Status-based action control
  updateActionsForCurrentStatus() {
    const status = this.getCurrentRequestStatus();
    
    const visibility: ActionVisibility = {};
    
    switch (status) {
      case 'DRAFT':
        visibility.editRequest = true;
        visibility.cancelRequest = true;
        visibility.download = false;
        visibility.visaAttestation = false;
        visibility.selfAssessment = false;
        break;
        
      case 'SUBMITTED':
        visibility.editRequest = false;
        visibility.cancelRequest = false;
        visibility.download = true;
        visibility.visaAttestation = false;
        visibility.selfAssessment = false;
        break;
        
      case 'APPROVED':
        visibility.editRequest = false;
        visibility.cancelRequest = false;
        visibility.download = true;
        visibility.visaAttestation = true;
        visibility.selfAssessment = true;
        break;
        
      case 'REJECTED':
        visibility.editRequest = true;
        visibility.cancelRequest = true;
        visibility.download = false;
        visibility.visaAttestation = false;
        visibility.selfAssessment = false;
        break;
    }
    
    this.actionButtons.updateActionVisibility(visibility);
  }

  private getCurrentRequestStatus(): string {
    // Get status from your data source
    return 'APPROVED'; // Example
  }
}
```

### Example 2: Role-Based Action Control

```typescript
@Component({
  selector: 'app-my-orders',
  template: `
    <app-action-buttons
      #actionButtons
      [config]="actionButtonsConfig"
      (actionPerformed)="onActionPerformed($event)">
    </app-action-buttons>
  `
})
export class MyOrdersComponent implements AfterViewInit {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/dashboard',
    requestItem: {
      fkServiceId: 1,
      requestNumber: 'REQ-001',
      applicationNumber: 'APP-001',
      fkStatusId: 1
    },
    // Start with all actions hidden, show based on permissions
    actionVisibility: {
      download: false,
      editRequest: false,
      copyRequest: false,
      cancelRequest: false,
      visaAttestation: false,
      selfAssessment: false
    }
  };

  constructor(
    private userService: UserService,
    private permissionService: PermissionService
  ) {}

  ngAfterViewInit() {
    this.setupActionsBasedOnUserRole();
  }

  private setupActionsBasedOnUserRole() {
    const userRole = this.userService.getCurrentUserRole();
    const permissions = this.permissionService.getUserPermissions();

    const visibility: ActionVisibility = {};

    // Basic actions for all users
    visibility.download = true;

    // Edit permissions
    if (permissions.includes('EDIT_REQUESTS') || userRole === 'ADMIN') {
      visibility.editRequest = true;
    }

    // Cancel permissions
    if (permissions.includes('CANCEL_REQUESTS') || userRole === 'ADMIN') {
      visibility.cancelRequest = true;
    }

    // Copy permissions
    if (permissions.includes('COPY_REQUESTS')) {
      visibility.copyRequest = true;
    }

    // Admin-only actions
    if (userRole === 'ADMIN' || userRole === 'SUPERVISOR') {
      visibility.visaAttestation = true;
      visibility.selfAssessment = true;
    }

    // Special role actions
    if (userRole === 'VISA_OFFICER') {
      visibility.visaAttestation = true;
    }

    this.actionButtons.updateActionVisibility(visibility);
  }

  onActionPerformed(event: { action: string; item?: any }) {
    // Handle actions and potentially update visibility
    console.log('Action performed:', event.action);
    
    if (event.action === 'cancel') {
      // After cancellation, hide edit and cancel actions
      this.actionButtons.updateActionVisibility({
        editRequest: false,
        cancelRequest: false
      });
    }
  }
}
```

### Example 3: Conditional Actions Based on Data

```typescript
@Component({
  selector: 'app-request-details',
  template: `
    <app-action-buttons
      #actionButtons
      [config]="actionButtonsConfig"
      (actionPerformed)="onActionPerformed($event)">
    </app-action-buttons>
  `
})
export class RequestDetailsComponent implements OnInit, AfterViewInit {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  requestData: any;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/requests',
    requestItem: {
      fkServiceId: 1,
      requestNumber: '',
      applicationNumber: '',
      fkStatusId: 1
    }
  };

  ngOnInit() {
    // Load request data
    this.loadRequestData();
  }

  ngAfterViewInit() {
    // Update actions after data is loaded and component is ready
    this.updateActionsBasedOnData();
  }

  private loadRequestData() {
    // Simulate loading data
    this.requestData = {
      status: 'SUBMITTED',
      hasAttachments: true,
      requiresVisaAttestation: true,
      isInternational: true,
      submissionDate: new Date('2024-01-15'),
      deadline: new Date('2024-02-15')
    };

    // Update config with loaded data
    this.actionButtonsConfig.requestItem = {
      ...this.actionButtonsConfig.requestItem,
      requestNumber: 'REQ-2024-001',
      applicationNumber: 'APP-2024-001'
    };
  }

  private updateActionsBasedOnData() {
    if (!this.requestData) return;

    const visibility: ActionVisibility = {};

    // Download available if has attachments
    visibility.download = this.requestData.hasAttachments;

    // Edit available only for draft or rejected requests
    visibility.editRequest = ['DRAFT', 'REJECTED'].includes(this.requestData.status);

    // Cancel available for submitted requests within 24 hours
    const canCancel = this.requestData.status === 'SUBMITTED' && 
                     this.isWithin24Hours(this.requestData.submissionDate);
    visibility.cancelRequest = canCancel;

    // Copy always available
    visibility.copyRequest = true;

    // Visa attestation for international requests
    visibility.visaAttestation = this.requestData.isInternational && 
                                this.requestData.requiresVisaAttestation;

    // Self assessment available after approval
    visibility.selfAssessment = this.requestData.status === 'APPROVED';

    this.actionButtons.updateActionVisibility(visibility);
  }

  private isWithin24Hours(date: Date): boolean {
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
  }

  onActionPerformed(event: { action: string; item?: any }) {
    console.log('Action performed:', event.action);
    
    // Update data and actions based on performed action
    if (event.action === 'cancel') {
      this.requestData.status = 'CANCELLED';
      this.updateActionsBasedOnData();
    }
  }
}
```

### Example 4: Real-time Action Updates

```typescript
@Component({
  selector: 'app-live-request',
  template: `
    <app-action-buttons
      #actionButtons
      [config]="actionButtonsConfig"
      (actionPerformed)="onActionPerformed($event)">
    </app-action-buttons>
    
    <div class="status-info">
      Current Status: {{ currentStatus }}
      <button (click)="simulateStatusChange()" class="btn btn-info ml-2">
        Simulate Status Change
      </button>
    </div>
  `
})
export class LiveRequestComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  currentStatus = 'DRAFT';
  private statusSubscription?: Subscription;

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/dashboard',
    requestItem: {
      fkServiceId: 1,
      requestNumber: 'LIVE-001',
      applicationNumber: 'APP-LIVE-001',
      fkStatusId: 1
    }
  };

  constructor(private requestStatusService: RequestStatusService) {}

  ngOnInit() {
    // Subscribe to real-time status updates
    this.statusSubscription = this.requestStatusService
      .getStatusUpdates('LIVE-001')
      .subscribe(status => {
        this.currentStatus = status;
        this.updateActionsForStatus(status);
      });
  }

  ngAfterViewInit() {
    // Initial action setup
    this.updateActionsForStatus(this.currentStatus);
  }

  ngOnDestroy() {
    this.statusSubscription?.unsubscribe();
  }

  private updateActionsForStatus(status: string) {
    if (!this.actionButtons) return;

    const statusActions: { [key: string]: ActionVisibility } = {
      'DRAFT': {
        download: false,
        editRequest: true,
        copyRequest: true,
        cancelRequest: true,
        visaAttestation: false,
        selfAssessment: false
      },
      'SUBMITTED': {
        download: true,
        editRequest: false,
        copyRequest: true,
        cancelRequest: true, // Can cancel within time limit
        visaAttestation: false,
        selfAssessment: false
      },
      'UNDER_REVIEW': {
        download: true,
        editRequest: false,
        copyRequest: true,
        cancelRequest: false,
        visaAttestation: false,
        selfAssessment: false
      },
      'APPROVED': {
        download: true,
        editRequest: false,
        copyRequest: true,
        cancelRequest: false,
        visaAttestation: true,
        selfAssessment: true
      },
      'REJECTED': {
        download: true,
        editRequest: true,
        copyRequest: true,
        cancelRequest: false,
        visaAttestation: false,
        selfAssessment: false
      }
    };

    const visibility = statusActions[status] || {};
    this.actionButtons.updateActionVisibility(visibility);
  }

  simulateStatusChange() {
    const statuses = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'];
    const currentIndex = statuses.indexOf(this.currentStatus);
    const nextIndex = (currentIndex + 1) % statuses.length;
    
    this.currentStatus = statuses[nextIndex];
    this.updateActionsForStatus(this.currentStatus);
  }

  onActionPerformed(event: { action: string; item?: any }) {
    console.log('Action performed:', event.action);
    
    // Simulate status changes based on actions
    if (event.action === 'edit') {
      // Editing might change status back to draft
      setTimeout(() => {
        this.currentStatus = 'DRAFT';
        this.updateActionsForStatus('DRAFT');
      }, 1000);
    }
  }
}
```

## Key Patterns

1. **Use ViewChild**: Always use `@ViewChild(ActionButtonsComponent)` to get component reference
2. **AfterViewInit**: Update actions in `ngAfterViewInit()` to ensure component is ready
3. **Batch Updates**: Use `updateActionVisibility()` for multiple changes at once
4. **Status-Based**: Create status-to-visibility mappings for consistent behavior
5. **Permission-Based**: Check user permissions before showing actions
6. **Data-Driven**: Base visibility on actual data conditions
7. **Real-time**: Subscribe to data changes and update actions accordingly

## Usage Summary

Now you can control action button visibility dynamically by:

```typescript
// Show/hide individual actions
this.actionButtons.showAction('download');
this.actionButtons.hideAction('edit');
this.actionButtons.toggleAction('cancel');

// Update multiple actions at once
this.actionButtons.updateActionVisibility({
  download: true,
  editRequest: false,
  visaAttestation: true
});
```

This gives you complete control over which actions are visible based on your application's business logic, user permissions, data state, or any other conditions.