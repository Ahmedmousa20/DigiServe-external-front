# Custom Styling Example

## Overview

This example demonstrates how to customize the visual appearance of the FileUploadComponent to match your application's design system. It shows three different styling approaches: a professional blue theme, a minimalist theme, and RTL (Right-to-Left) layout support for Arabic and other RTL languages.

## Use Case

Use this pattern when you need to:
- Match the file upload component to your brand colors and design system
- Create multiple visual variations of the component within the same application
- Support RTL languages like Arabic, Hebrew, or Persian
- Implement a minimalist or compact design
- Override default colors, spacing, and visual effects

## Key Features

- **Custom CSS Classes**: Use the `customClass` input to apply theme-specific styling
- **Multiple Themes**: Blue professional theme, minimal clean theme, and RTL theme
- **CSS Variable Overrides**: Override component CSS variables for colors and spacing
- **RTL Layout Support**: Automatic layout mirroring for right-to-left languages
- **Accessibility Maintained**: Custom themes preserve WCAG AA compliance
- **Scoped Styling**: Theme styles are scoped to prevent conflicts

## Implementation

### TypeScript Component

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, ValidationError } from '../../index';

@Component({
  selector: 'app-custom-styling',
  standalone: true,
  imports: [CommonModule, FileUploadComponent],
  templateUrl: './custom-styling.component.html',
  styleUrl: './custom-styling.component.scss'
})
export class CustomStylingComponent {
  // Separate file arrays for each theme
  blueThemeFiles: FileUploadItem[] = [];
  minimalThemeFiles: FileUploadItem[] = [];
  rtlThemeFiles: FileUploadItem[] = [];

  // Event handlers for each theme
  onBlueThemeFilesSelected(files: File[]): void {
  }

  onMinimalThemeFilesSelected(files: File[]): void {
  }

  onRtlThemeFilesSelected(files: File[]): void {
  }
}
```

### HTML Template

#### Blue Theme Example

```html
<!-- Apply custom theme using customClass input -->
<app-file-upload
  [customClass]="'theme-blue'"
  [multiple]="true"
  [maxFileCount]="5"
  [(files)]="blueThemeFiles"
  uploadZoneText="Drop your files here"
  uploadZoneSubText="or click to browse (Max 5 files, 10MB each)"
  (filesSelected)="onBlueThemeFilesSelected($event)">
</app-file-upload>
```

#### Minimal Theme Example

```html
<!-- Minimal theme with simplified styling -->
<app-file-upload
  [customClass]="'theme-minimal'"
  [multiple]="true"
  [maxFileCount]="3"
  [(files)]="minimalThemeFiles"
  uploadZoneText="Upload Files"
  uploadZoneSubText="Max 10MB per file"
  (filesSelected)="onMinimalThemeFilesSelected($event)">
</app-file-upload>
```

#### RTL Layout Example

```html
<!-- RTL layout with Arabic text -->
<section dir="rtl">
  <app-file-upload
    [customClass]="'theme-rtl'"
    [multiple]="true"
    [maxFileCount]="5"
    [(files)]="rtlThemeFiles"
    uploadZoneText="قم بإسقاط ملفاتك هنا"
    uploadZoneSubText="أو انقر للتصفح (الحد الأقصى 5 ملفات، 10 ميجابايت لكل منها)"
    (filesSelected)="onRtlThemeFilesSelected($event)">
  </app-file-upload>
</section>
```

### CSS Styling

#### Blue Theme

```scss
// Target the custom class with ::ng-deep to penetrate component encapsulation
::ng-deep .theme-blue {
  // Override upload zone styling
  .upload-zone {
    border-color: #3b82f6;
    background-color: #eff6ff;
    
    .upload-icon i {
      color: #3b82f6;
    }
    
    .upload-text {
      .main-text {
        color: #1e40af;
      }
      
      .sub-text {
        color: #3b82f6;
      }
    }
    
    // Custom hover state
    &:hover:not(.disabled) {
      border-color: #2563eb;
      background-color: #dbeafe;
    }
    
    // Custom drag-over state
    &.drag-over {
      border-color: #1e40af;
      background-color: #dbeafe;
    }
  }
  
  // Override file item styling
  .file-list {
    .file-item {
      border-color: #bfdbfe;
      
      &.status-success {
        border-color: #93c5fd;
        background-color: #dbeafe;
      }
      
      // Custom progress bar color
      .upload-progress {
        ::ng-deep .upload-progress-bar {
          .p-progressbar-value {
            background-color: #3b82f6;
          }
        }
      }
      
      // Custom button colors
      .file-actions {
        .download-button {
          color: #3b82f6;
          
          &:hover:not(:disabled) {
            background-color: #eff6ff;
            border-color: #bfdbfe;
          }
        }
      }
    }
  }
}
```

#### Minimal Theme

```scss
::ng-deep .theme-minimal {
  .upload-zone {
    // Solid border instead of dashed
    border-style: solid;
    border-width: 1px;
    border-color: #d2d6db;
    background-color: #ffffff;
    // Reduced padding for compact look
    padding: 1.5rem;
    
    .upload-icon {
      margin-bottom: 0.5rem;
      
      i {
        font-size: 2rem;
        color: #384250;
      }
    }
    
    .upload-text {
      .main-text {
        font-size: 0.95rem;
      }
      
      .sub-text {
        font-size: 0.8rem;
      }
    }
  }
  
  .file-list {
    gap: 0.5rem;
    
    .file-item {
      padding: 0.75rem;
      
      .file-icon {
        font-size: 1.25rem;
      }
      
      .file-actions {
        .download-button,
        .delete-button {
          width: 1.75rem;
          height: 1.75rem;
          
          i {
            font-size: 1rem;
          }
        }
      }
    }
  }
}
```

#### RTL Theme

```scss
::ng-deep .theme-rtl {
  .upload-zone {
    border-color: #1b8354;
    background-color: #f7fdf9;
    
    .upload-text {
      text-align: center;
      
      .main-text {
        font-weight: 600;
      }
      
      .sub-text {
        line-height: 1.8;
      }
    }
  }
  
  .file-list {
    .file-item {
      .file-info {
        .file-name,
        .file-size {
          text-align: right;
          direction: rtl;
        }
      }
    }
  }
}

// RTL container styling
.rtl-section {
  direction: rtl;
  text-align: right;
}
```

## How to Use

### Step 1: Add customClass Input

Add the `customClass` input to your FileUploadComponent instance:

```html
<app-file-upload
  [customClass]="'my-custom-theme'"
  ...other inputs>
</app-file-upload>
```

### Step 2: Create Custom Styles

In your component's SCSS file, create styles targeting your custom class:

```scss
::ng-deep .my-custom-theme {
  // Your custom styles here
  .upload-zone {
    border-color: #your-color;
    background-color: #your-bg-color;
  }
}
```

**Note**: Use `::ng-deep` to penetrate Angular's view encapsulation and style the component's internal elements.

### Step 3: Target Specific Elements

The component has several CSS classes you can target:

- `.upload-zone` - The drag-and-drop upload area
- `.upload-icon` - The upload icon container
- `.upload-text` - Text content in upload zone
- `.file-list` - Container for uploaded files
- `.file-item` - Individual file item
- `.file-icon` - File type icon
- `.file-info` - File name and size container
- `.file-status` - Upload status indicator
- `.file-actions` - Action buttons (download, delete)
- `.upload-progress` - Progress bar container

### Step 4: Override CSS Variables

The component uses CSS variables that you can override:

```scss
::ng-deep .my-custom-theme {
  // Override color variables
  --bg-forest-green: #your-primary-color;
  --border-silver: #your-border-color;
  --bg-soft-gray: #your-background-color;
  
  // Component will use these new values
}
```

### Step 5: RTL Support

For RTL languages, wrap the component in a container with `dir="rtl"`:

```html
<div dir="rtl">
  <app-file-upload
    [customClass]="'theme-rtl'"
    uploadZoneText="النص العربي"
    ...other inputs>
  </app-file-upload>
</div>
```

The component automatically mirrors its layout for RTL. Add custom RTL-specific styles as needed.

## RTL Styling Best Practices

### 1. Use Logical Properties

Instead of `margin-left` and `margin-right`, use logical properties that automatically flip in RTL:

```scss
// ❌ Don't use directional properties
.element {
  margin-left: 1rem;
  padding-right: 0.5rem;
}

// ✅ Use logical properties
.element {
  margin-inline-start: 1rem;
  padding-inline-end: 0.5rem;
}
```

### 2. Text Alignment

Ensure text alignment respects the text direction:

```scss
.rtl-text {
  text-align: right;
  direction: rtl;
}
```

### 3. Icon Mirroring

Some icons should mirror in RTL (arrows, chevrons), while others shouldn't (play buttons, checkmarks):

```scss
[dir="rtl"] .arrow-icon {
  transform: scaleX(-1); // Mirror horizontally
}
```

### 4. Font Rendering

Arabic and other RTL scripts may need different font weights for optimal rendering:

```scss
[dir="rtl"] .text {
  font-weight: 600; // Slightly heavier for better Arabic rendering
  line-height: 1.8; // More line height for Arabic diacritics
}
```

### 5. Testing

Always test RTL layouts with actual RTL content, not just mirrored LTR content. Different scripts have different rendering requirements.

## Accessibility Considerations

When customizing styles, maintain accessibility:

### Color Contrast

Ensure sufficient contrast ratios (WCAG AA):
- Normal text: 4.5:1 minimum
- Large text (18pt+): 3:1 minimum
- UI components: 3:1 minimum

```scss
// ✅ Good contrast
.upload-zone {
  background-color: #ffffff;
  color: #161616; // Contrast ratio: 16.1:1
}

// ❌ Poor contrast
.upload-zone {
  background-color: #f0f0f0;
  color: #d0d0d0; // Contrast ratio: 1.5:1 - Too low!
}
```

### Focus Indicators

Maintain visible focus indicators for keyboard navigation:

```scss
.upload-zone:focus {
  outline: 3px solid #1b8354;
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(27, 131, 84, 0.2);
}
```

### Status Indicators

Don't rely on color alone for status. The component uses both color and icons:

```scss
// ✅ Color + Icon
.status-success {
  color: #1b8354;
  &::before {
    content: '✓'; // Icon provides non-color indicator
  }
}
```

## Common Customization Patterns

### Brand Colors

```scss
::ng-deep .brand-theme {
  .upload-zone {
    border-color: var(--brand-primary);
    
    &:hover {
      background-color: var(--brand-light);
    }
  }
  
  .file-item.status-success {
    border-color: var(--brand-primary);
    background-color: var(--brand-lightest);
  }
}
```

### Compact Layout

```scss
::ng-deep .compact-theme {
  .upload-zone {
    padding: 1rem;
  }
  
  .file-list {
    gap: 0.25rem;
    
    .file-item {
      padding: 0.5rem;
    }
  }
}
```

### Dark Mode

```scss
::ng-deep .dark-theme {
  .upload-zone {
    background-color: #1f2937;
    border-color: #374151;
    color: #f9fafb;
  }
  
  .file-item {
    background-color: #111827;
    border-color: #374151;
    color: #f9fafb;
  }
}
```

## Related Examples

- [01-basic-single-upload](../01-basic-single-upload/README.md) - Basic component usage
- [02-multiple-auto-upload](../02-multiple-auto-upload/README.md) - Multiple file uploads
- [05-custom-validation](../05-custom-validation/README.md) - Custom validation rules

## Troubleshooting

### Styles Not Applying

**Problem**: Custom styles don't affect the component.

**Solution**: Ensure you're using `::ng-deep` to penetrate view encapsulation:

```scss
// ❌ Won't work
.my-theme .upload-zone {
  border-color: red;
}

// ✅ Will work
::ng-deep .my-theme .upload-zone {
  border-color: red;
}
```

### RTL Layout Not Working

**Problem**: Component doesn't mirror in RTL mode.

**Solution**: Ensure `dir="rtl"` is set on a parent element:

```html
<!-- ✅ Correct -->
<div dir="rtl">
  <app-file-upload ...></app-file-upload>
</div>

<!-- ❌ Won't work -->
<app-file-upload dir="rtl" ...></app-file-upload>
```

### CSS Variables Not Overriding

**Problem**: CSS variable overrides don't take effect.

**Solution**: Ensure variables are defined within the custom class scope:

```scss
// ❌ Won't work (wrong scope)
:root {
  --bg-forest-green: #blue;
}

// ✅ Will work (correct scope)
::ng-deep .my-theme {
  --bg-forest-green: #blue;
}
```

### Conflicting Styles

**Problem**: Multiple themes conflict with each other.

**Solution**: Use unique, specific class names and ensure proper scoping:

```scss
// ✅ Specific, scoped classes
::ng-deep .theme-blue { ... }
::ng-deep .theme-minimal { ... }
::ng-deep .theme-rtl { ... }
```
