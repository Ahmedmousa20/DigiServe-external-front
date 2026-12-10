import { APPLICATION_SERVICES_ENUM } from '@core/enums/application-services';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

export interface ServiceRouteConfig {
  serviceId: number;
  serviceName: string;
  routes: {
    preview?: string;
    clone?: string;
    copy?: string;
    edit?: string;
    cancel?: string;
    download?: string;
    visaAttestation?: string;
    selfAssessment?: string;
  };
  capabilities: {
    canView: boolean;
    canDuplicate: boolean;
    canEdit: boolean;
    canCancel: boolean;
    canDownload: boolean;
    canVisaAttestation: boolean;
    canSelfAssessment: boolean;
  };
}

/**
 * Configuration mapping for service types to their routes and capabilities
 * Add new service types here instead of modifying component code
 */
export const SERVICE_ROUTES_CONFIG: ServiceRouteConfig[] = [
  {
    serviceId: SERVICE_TYPE_ENUM.WORKSHOP,
    serviceName: 'Workshop',
    routes: {
      preview: 'workshop-preview',
      clone: 'workshop-v1/copy',
      edit: 'workshop-modification-v1/{requestNumber}',
      cancel: 'workshop-v1/{requestNumber}/cancellation/create',
      download: 'workshop-v1/download',
      visaAttestation: 'workshop-v1/visa-attestation',
      selfAssessment: 'workshop-v1/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.GATHERING,
    serviceName: 'Gathering',
    routes: {
      preview: 'gathering-preview',
      clone: 'gathering-v1/copy',
      edit: 'gathering-modification-v1/{requestNumber}',
      cancel: 'gathering/{requestNumber}/cancellation/create',
      download: 'gathering-v1/download',
      visaAttestation: 'gathering-v1/visa-attestation',
      selfAssessment: 'gathering-v1/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.LECTURE,
    serviceName: 'Lecture',
    routes: {
      preview: 'lecture-preview',
      clone: 'lecture-v1/copy',
      edit: 'lecture-modification-v1/{requestNumber}',
      cancel: 'lecture-cancellation/{requestNumber}/create',

      download: 'lecture-v1/download',
      visaAttestation: 'lecture-v1/visa-attestation',
      selfAssessment: 'lecture-v1/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },

  {
    serviceId: SERVICE_TYPE_ENUM.INFORMATIVE,
    serviceName: 'Informative',
    routes: {
      preview: 'informative-preview',
      copy: 'informative/copy',
      edit: 'informative-modification/{requestNumber}',
      cancel: 'informative-cancellation/{requestNumber}/create',
      download: 'informative/download',
      visaAttestation: 'informative/visa-attestation',
      selfAssessment: 'informative/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.INTERNSHIP,
    serviceName: 'Internship',
    routes: {
      preview: 'internship-preview',
      clone: 'internship-v1/copy',
      edit: 'internship-modification-v1/{requestNumber}',
      cancel: 'internship/{requestNumber}/cancellation/create',
      download: 'internship-v1/download',
      visaAttestation: 'internship-v1/visa-attestation',
      selfAssessment: 'internship-v1/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },

  {
    serviceId: SERVICE_TYPE_ENUM.COMMERCIAL,
    serviceName: 'Commercial',
    routes: {
      preview: 'commercial-details',
      clone: 'commercial/copy',
      edit: 'commercial-modification/{requestNumber}',
      cancel: 'commercial-cancellation/{requestNumber}/create',
      download: 'commercial/download',
      visaAttestation: 'commercial/visa-attestation',
      selfAssessment: 'commercial/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.CONSUMPTIVE,
    serviceName: 'Consumptive',
    routes: {
      preview: 'consumptive-details',
      clone: 'consumptive/copy',
      edit: 'consumptive-modification/{requestNumber}',
      cancel: 'consumptive-cancellation/{requestNumber}/create',
      download: 'consumptive/download',
      visaAttestation: 'consumptive/visa-attestation',
      selfAssessment: 'commercial/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.CONFERENCE,
    serviceName: 'Conference',
    routes: {
      preview: 'conference-details',
      clone: 'conference/copy',
      edit: 'conference-modification/{requestNumber}',
      cancel: 'conference-cancellation/{requestNumber}/create',
      download: 'conference/download',
      visaAttestation: 'conference/visa-attestation',
      selfAssessment: 'conference/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL,
    serviceName: 'accompanying-commercial',
    routes: {
      preview: 'accompanying-commercial-details',
      clone: 'accompanying-commercial/copy',
      edit: 'accompanying-commercial-modification/{requestNumber}',
      cancel: 'accompanying-commercial-cancellation/{requestNumber}/create',
      download: 'accompanying-commercial/download',
      visaAttestation: 'accompanying-commercial/visa-attestation',
      selfAssessment: 'accompanying-commercial/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE,
    serviceName: 'accompanying-consumptive',
    routes: {
      preview: 'accompanying-consumptive-details',
      clone: 'accompanying-consumptive/copy',
      edit: 'accompanying-consumptive-modification/{requestNumber}',
      cancel: 'accompanying-consumptive-cancellation/{requestNumber}/create',
      download: 'accompanying-consumptive/download',
      visaAttestation: 'accompanying-consumptive/visa-attestation',
      selfAssessment: 'accompanying-consumptive/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.FORUM,
    serviceName: 'Forum',
    routes: {
      preview: 'forum-details',
      clone: 'forum/copy',
      edit: 'forum-modification/{requestNumber}',
      cancel: 'forum-cancellation/{requestNumber}/create',
      download: 'forum/download',
      visaAttestation: 'forum/visa-attestation',
      selfAssessment: 'forum/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  {
    serviceId: SERVICE_TYPE_ENUM.SEMINAR,
    serviceName: 'Forum',
    routes: {
      preview: 'seminar-details',
      clone: 'seminar/copy',
      edit: 'seminar-modification/{requestNumber}',
      cancel: 'seminar-cancellation/{requestNumber}/create',
      download: 'seminar/download',
      visaAttestation: 'seminar/visa-attestation',
      selfAssessment: 'seminar/self-assessment',
    },
    capabilities: {
      canView: true,
      canDuplicate: true,
      canEdit: true,
      canCancel: true,
      canDownload: true,
      canVisaAttestation: true,
      canSelfAssessment: true,
    },
  },
  // Add new service types here as they become available
  // Example:
  // {
  //   serviceId: APPLICATION_SERVICES_ENUM.COMMERCIAL,
  //   serviceName: 'Commercial',
  //   routes: {
  //     preview: 'commercial-preview',
  //     clone: 'commercial/clone',
  //     edit: 'commercial-modification/{requestNumber}/create',
  //     cancel: 'commercial-cancellation/{requestNumber}/create',
  //     download: 'commercial/download',
  //     visaAttestation: 'commercial/visa-attestation',
  //     selfAssessment: 'commercial/self-assessment',
  //   },
  //   capabilities: {
  //     canView: true,
  //     canDuplicate: true,
  //     canEdit: true,
  //     canCancel: true,
  //     canDownload: true,
  //     canVisaAttestation: true,
  //     canSelfAssessment: true,
  //   },
  // },
];

/**
 * Service route helper class
 */
export class ServiceRouteHelper {
  private static configMap = new Map<number, ServiceRouteConfig>();

  static {
    // Initialize the map for faster lookups
    SERVICE_ROUTES_CONFIG.forEach((config) => {
      this.configMap.set(config.serviceId, config);
    });
  }

  /**
   * Get service configuration by service ID
   */
  static getServiceConfig(serviceId: number): ServiceRouteConfig | undefined {
    return this.configMap.get(serviceId);
  }

  /**
   * Check if a service supports a specific capability
   */
  static hasCapability(
    serviceId: number,
    capability: keyof ServiceRouteConfig['capabilities']
  ): boolean {
    const config = this.getServiceConfig(serviceId);
    return config?.capabilities[capability] ?? false;
  }

  /**
   * Get route for a specific service and action
   */
  static getRoute(
    serviceId: number,
    action: keyof ServiceRouteConfig['routes']
  ): string | undefined {
    const config = this.getServiceConfig(serviceId);
    return config?.routes[action];
  }

  /**
   * Get preview route for a service
   */
  static getPreviewRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'preview');
  }

  /**
   * Get duplicate route for a service (clone or copy)
   */
  static getDuplicateRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'clone') || this.getRoute(serviceId, 'copy');
  }

  /**
   * Get edit route for a service
   */
  static getEditRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'edit');
  }

  /**
   * Get cancel route for a service
   */
  static getCancelRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'cancel');
  }

  /**
   * Get download route for a service
   */
  static getDownloadRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'download');
  }

  /**
   * Get visa attestation route for a service
   */
  static getVisaAttestationRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'visaAttestation');
  }

  /**
   * Get self assessment route for a service
   */
  static getSelfAssessmentRoute(serviceId: number): string | undefined {
    return this.getRoute(serviceId, 'selfAssessment');
  }

  /**
   * Get all supported service IDs
   */
  static getSupportedServiceIds(): number[] {
    return Array.from(this.configMap.keys());
  }

  /**
   * Check if a service is supported
   */
  static isServiceSupported(serviceId: number): boolean {
    return this.configMap.has(serviceId);
  }
}
