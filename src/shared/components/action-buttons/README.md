# Action Buttons Component

A reusable, service-aware component for displaying action buttons with automatic service capability detection and dynamic visibility control. Provides a back button and intelligent action split button based on service configuration.

## Features

- **Service-Aware Actions**: Automatically generates actions based on service capabilities
- **Dynamic Visibility Control**: Show/hide specific actions programmatically
- **Caching**: Intelligent action caching for performance
- **Translation Support**: Full i18n integration
- **Responsive Design**: Mobile-friendly layout
- **Type Safety**: Full TypeScript support
- **Extensible**: Support for custom actions alongside service actions

## Usage

### Basic Service-Aware Usage with Visibility Control

```typescript
import { ActionButtonsComponent, ActionButtonsConfig, ActionVisibility } from '@shared/components/action-buttons';

@Component({
  imports: [ActionButtonsComponent]
})
export class MyComponent {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
    requestItem: {
      fkServiceId: 1, // Workshop service
      requestNumber: 'WRK-123',
      applicationNumber: 'APP-456',
      fkStatusId: 2
    },
    actionVisibility: {
      download: true,
      pdf: true,
      editRequest: true,
      copyRequest: false, // Hide copy request action
      cancelRequest: true,
      visaAttestation: true,
      selfAssessment: false // Hide self assessment initially
    }
  };

  // Dynamically control visibility
  showSelfAssessment() {
    this.actionButtons.showAction('selfAssessment');
  }

  hideDownload() {
    this.actionButtons.hideAction('download');
  }

  toggleEditRequest() {
    this.actionButtons.toggleAction('editRequest');
  }
}
```

```html
<app-action-buttons
  #actionButtons
  [config]="actionButtonsConfig"
  (actionPerformed)="onActionPerformed($event)">
</app-action-buttons>

<!-- Control buttons for demonstration -->
<button (click)="showSelfAssessment()">Show Self Assessment</button>
<button (click)="hideDownload()">Hide Download</button>
<button (click)="toggleEditRequest()">Toggle Edit Request</button>
```

## Configuration Interfaces

### ActionButtonsConfig

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `backRoute` | `string` | No | - | Route to navigate to when back button is clicked |
| `backLabelKey` | `string` | No | Auto-detected | Translation key for the back button label |
| `requestItem` | `RequestItem` | No | - | The item to perform actions on |
| `customActions` | `MenuItem[]` | No | - | Additional custom actions |
| `showActions` | `boolean` | No | `true` | Whether to show the action button |
| `actionVisibility` | `ActionVisibility` | No | All `true` | Control visibility of specific actions |

### RequestItem

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `fkServiceId` | `number` | No | Service ID to determine available actions |
| `requestNumber` | `string` | No | Request number for navigation |
| `applicationNumber` | `string` | No | Application number for caching |
| `fkStatusId` | `number` | No | Status ID for conditional actions |

### ActionVisibility

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `download` | `boolean` | `true` | Show/hide download action |
| `pdf` | `boolean` | `true` | Show/hide PDF action |
| `editRequest` | `boolean` | `true` | Show/hide edit request action |
| `copyRequest` | `boolean` | `true` | Show/hide copy request action |
| `cancelRequest` | `boolean` | `true` | Show/hide cancel request action |
| `visaAttestation` | `boolean` | `true` | Show/hide visa attestation action |
| `selfAssessment` | `boolean` | `true` | Show/hide self assessment action |
| `view` | `boolean` | `true` | Show/hide view action |
| `[key: string]` | `boolean` | `true` | Custom action visibility by action key |

## Dynamic Visibility Control

### Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `showAction(actionKey)` | `actionKey: string` | Show a specific action |
| `hideAction(actionKey)` | `actionKey: string` | Hide a specific action |
| `toggleAction(actionKey)` | `actionKey: string` | Toggle action visibility |
| `updateActionVisibility(visibility)` | `visibility: ActionVisibility` | Update multiple actions at once |

### Action Keys

- `download` - Download action
- `pdf` - PDF action
- `editRequest` - Edit request action
- `copyRequest` - Copy request action
- `cancelRequest` - Cancel request action
- `visaAttestation` - Visa attestation action
- `selfAssessment` - Self assessment action
- `view` - View request action

### Examples

```typescript
// Hide specific actions initially
actionButtonsConfig: ActionButtonsConfig = {
  requestItem: { /* ... */ },
  actionVisibility: {
    download: true,
    edit: false,        // Hidden initially
    duplicate: true,
    cancel: false,      // Hidden initially
    visaAttestation: true,
    selfAssessment: false // Hidden initially
  }
};

// Show actions based on conditions
ngAfterViewInit() {
  // Show edit if user has permission
  if (this.userCanEdit) {
    this.actionButtons.showAction('edit');
  }

  // Show cancel if request is in draft status
  if (this.requestStatus === 'DRAFT') {
    this.actionButtons.showAction('cancel');
  }
}

// Update multiple actions at once
updateActionsBasedOnStatus(status: string) {
  const visibility: ActionVisibility = {};
  
  switch (status) {
    case 'DRAFT':
      visibility.editRequest = true;
      visibility.cancelRequest = true;
      visibility.download = false;
      break;
    case 'SUBMITTED':
      visibility.editRequest = false;
      visibility.cancelRequest = false;
      visibility.download = true;
      break;
    case 'APPROVED':
      visibility.editRequest = false;
      visibility.cancelRequest = false;
      visibility.download = true;
      visibility.visaAttestation = true;
      break;
  }
  
  this.actionButtons.updateActionVisibility(visibility);
}
```

## Events

| Event | Type | Description |
|-------|------|-------------|
| `actionPerformed` | `{action: string, item?: RequestItem}` | Emitted when any action is selected |
| `backClicked` | `void` | Emitted when back button is clicked |

## Service Integration

The component automatically detects available actions based on service configuration in `ServiceRouteHelper`:

### Supported Actions

1. **View**: Available if service has `canView` capability
2. **Edit**: Available if service has `canEdit` capability and status allows editing
3. **Duplicate**: Available if service has `canDuplicate` capability
4. **Download**: Workshop-specific action
5. **Cancel**: Workshop-specific action
6. **Visa Attestation**: Workshop-specific action
7. **Self Assessment**: Workshop-specific action

### Service Configuration

Actions are determined by the `SERVICE_ROUTES_CONFIG` in `service-routes.config.ts`:

```typescript
{
  serviceId: APPLICATION_SERVICES_ENUM.WORKSHOP,
  capabilities: {
    canView: true,
    canDuplicate: true,
    canEdit: true,
  },
  routes: {
    preview: 'workshop-preview',
    clone: 'workshop/clone',
    edit: 'workshop/edit',
  }
}
```

## Examples

### Workshop Preview with Dynamic Visibility

```typescript
export class WorkshopPreviewComponent {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
    requestItem: {
      fkServiceId: this.workshopData.applicationInboxRequest.fkServiceId,
      requestNumber: this.workshopData.requestNumber,
      applicationNumber: this.workshopData.applicationInboxRequest.applicationNumber,
      fkStatusId: this.workshopData.applicationInboxRequest.fkStatusId
    },
    actionVisibility: {
      download: true,
      pdf: true,
      editRequest: true,
      copyRequest: true,
      cancelRequest: true,
      visaAttestation: false, // Show only after approval
      selfAssessment: false   // Show only when needed
    }
  };

  onActionPerformed(event: {action: string, item?: any}) {
    console.log('Action performed:', event.action);
  }

  // Show visa attestation when request is approved
  onRequestApproved() {
    this.actionButtons.showAction('visaAttestation');
  }

  // Hide edit when request is submitted
  onRequestSubmitted() {
    this.actionButtons.hideAction('editRequest');
    this.actionButtons.hideAction('cancelRequest');
  }
}
```

### Conditional Actions Based on User Role

```typescript
export class MyOrdersComponent {
  @ViewChild(ActionButtonsComponent) actionButtons!: ActionButtonsComponent;

  ngAfterViewInit() {
    // Show/hide actions based on user permissions
    if (!this.userService.canEditRequests()) {
      this.actionButtons.hideAction('edit');
    }

    if (!this.userService.canCancelRequests()) {
      this.actionButtons.hideAction('cancel');
    }

    if (this.userService.isAdmin()) {
      this.actionButtons.showAction('visaAttestation');
    }
  }
}
```

### Status-Based Action Control

```typescript
export class RequestDetailsComponent {
  updateActionsForStatus(status: string) {
    const visibility: ActionVisibility = {};

    switch (status) {
      case 'DRAFT':
        visibility.edit = true;
        visibility.cancel = true;
        visibility.download = false;
        visibility.visaAttestation = false;
        break;

      case 'SUBMITTED':
        visibility.edit = false;
        visibility.cancel = false;
        visibility.download = true;
        visibility.visaAttestation = false;
        break;

      case 'APPROVED':
        visibility.edit = false;
        visibility.cancel = false;
        visibility.download = true;
        visibility.visaAttestation = true;
        visibility.selfAssessment = true;
        break;

      case 'REJECTED':
        visibility.edit = true;
        visibility.cancel = true;
        visibility.download = false;
        visibility.visaAttestation = false;
        break;
    }

    this.actionButtons.updateActionVisibility(visibility);
  }
}
```

## Automatic Features

### Action Caching
- Actions are automatically cached based on `applicationNumber_serviceId_language_visibility`
- Cache is cleared on language changes or visibility updates
- Manual cache clearing available via component methods

### Error Handling
- Automatic error messages for missing request numbers
- Info messages for unsupported actions
- Toast notifications via `ToastService`

### Route Navigation
- Automatic navigation based on service route configuration
- Support for different route patterns (modification, copy, etc.)
- Fallback handling for unsupported services

## Migration Guide

### From Manual Action Configuration

**Before:**
```typescript
// Manual action configuration
customActions: MenuItem[] = [
  { label: 'Download', command: () => this.download() },
  { label: 'Edit', command: () => this.edit() },
  { label: 'Cancel', command: () => this.cancel() }
];
```

**After:**
```typescript
// Service-aware with visibility control
actionButtonsConfig: ActionButtonsConfig = {
  requestItem: { fkServiceId: 1, requestNumber: 'REQ-123' },
  actionVisibility: {
    download: true,
    edit: true,
    cancel: true
  }
  // Actions automatically generated and managed
};
```

### Dynamic Control Migration

**Before:**
```typescript
// Manual DOM manipulation or conditional rendering
showDownloadButton = true;
showEditButton = false;
```

**After:**
```typescript
// Programmatic control
this.actionButtons.showAction('download');
this.actionButtons.hideAction('edit');
```