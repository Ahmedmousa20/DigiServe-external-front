export const Config = {
  VERSION: 'v0.0.1',
  BASE_ENVIRONMENT: '',
  ENVIRONMENTS_URLS: {},
  BASE_URL: '',
  PORTAL_URL: '',
  API_VERSION: 'v1',
  EXTERNAL_PROTOCOLS: ['http', 'https'],
  TOKEN_HEADER_KEY: 'Authorization',
  DEV_VARIABLES: { INTEGRATION1: '', INTEGRATION2: '' },
  TEST_VARIABLES: { INTEGRATION1: '', INTEGRATION2: '' },
  FILE_TYPES: {
    DEFAULT_FILE_TYPES_IMAGE_ONLY: [
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/gif',
      'image/bmp',
    ],
  },
};

export type ConfigType = typeof Config;
