import { HttpClient } from '@angular/common/http';
import { TranslateLoader } from '@ngx-translate/core';
import { forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

//#region Interfaces and Types

/**
 * Represents a translation resource configuration.
 * Each resource defines where translation files are located.
 *
 * @interface TranslationResource
 * @property {string} prefix - The path prefix where translation files are located (e.g., '/assets/i18n/')
 * @property {string} suffix - The file extension for translation files (e.g., '.json')
 *
 * @example
 * { prefix: '/assets/i18n/', suffix: '.json' }
 * // Will load: /assets/i18n/en.json, /assets/i18n/ar.json, etc.
 *
 * @example
 * { prefix: '/assets/i18n/workshop/', suffix: '.json' }
 * // Will load: /assets/i18n/workshop/en.json, /assets/i18n/workshop/ar.json, etc.
 */
interface TranslationResource {
  prefix: string;
  suffix: string;
}

//#endregion

//#region Multi-File Translation Loader

/**
 * Custom translation loader that supports loading and merging multiple translation files.
 *
 * This loader extends the default ngx-translate functionality to support modular translation files.
 * Instead of having one large translation file per language, you can split translations into
 * multiple files (e.g., by feature or component) and this loader will automatically merge them.
 *
 * @class MultiTranslateHttpLoader
 * @implements {TranslateLoader}
 *
 * @example
 * // Basic usage in app.config.ts
 * TranslateModule.forRoot({
 *   loader: {
 *     provide: TranslateLoader,
 *     useFactory: MultiHttpLoaderFactory,
 *     deps: [HttpClient]
 *   }
 * })
 *
 * @example
 * // Custom resources configuration
 * new MultiTranslateHttpLoader(http, [
 *   { prefix: '/assets/i18n/', suffix: '.json' },           // Main translations
 *   { prefix: '/assets/i18n/workshop/', suffix: '.json' },  // Workshop feature
 *   { prefix: '/assets/i18n/events/', suffix: '.json' }     // Events feature
 * ])
 *
 * @remarks
 * - All translation files are loaded in parallel using forkJoin for optimal performance
 * - Files are deep-merged, meaning nested objects are properly combined
 * - Later resources in the array will override earlier ones if keys conflict
 * - Missing translation files will cause the entire load to fail (by design)
 */
export class MultiTranslateHttpLoader implements TranslateLoader {
  //#region Constructor

  /**
   * Creates an instance of MultiTranslateHttpLoader.
   *
   * @param {HttpClient} http - Angular HttpClient for making HTTP requests
   * @param {TranslationResource[]} resources - Array of translation resource configurations
   *
   * @default resources
   * [
   *   { prefix: '/assets/i18n/', suffix: '.json' },
   *   { prefix: '/assets/i18n/workshop/', suffix: '.json' }
   * ]
   *
   * @example
   * // Using default resources
   * const loader = new MultiTranslateHttpLoader(http);
   *
   * @example
   * // Using custom resources
   * const loader = new MultiTranslateHttpLoader(http, [
   *   { prefix: '/assets/i18n/', suffix: '.json' },
   *   { prefix: '/assets/i18n/custom/', suffix: '.json' }
   * ]);
   */
  constructor(
    private http: HttpClient,
    private resources: TranslationResource[] = [
      { prefix: '/assets/i18n/', suffix: '.json' },
      // { prefix: '/assets/i18n/workshop/', suffix: '.json' },
      // { prefix: '/assets/i18n/gathering/', suffix: '.json' },
      // { prefix: '/assets/i18n/file-upload/', suffix: '.json' },
      // { prefix: '/assets/i18n/shared/manager/', suffix: '.json' },
    ]
  ) { }

  //#endregion

  //#region Public Methods

  /**
   * Loads and merges translation files for the specified language.
   *
   * This method is called by ngx-translate when a language is selected or changed.
   * It loads all configured translation files in parallel and merges them into a single object.
   *
   * @param {string} lang - The language code to load (e.g., 'en', 'ar', 'fr')
   * @returns {Observable<any>} Observable that emits the merged translation object
   *
   * @example
   * // For language 'ar' with default resources, this will load:
   * // - /assets/i18n/ar.json
   * // - /assets/i18n/workshop/ar.json
   * // And merge them into a single object
   *
   * @remarks
   * - All HTTP requests are made in parallel using forkJoin
   * - If any file fails to load, the entire operation fails
   * - The merge is performed using deep merge to preserve nested structures
   * - Translation keys from later files override earlier ones in case of conflicts
   *
   * @throws Will emit an error if any translation file fails to load
   */
  getTranslation(lang: string): Observable<any> {
    // Create an array of HTTP GET requests for each resource
    const requests = this.resources.map((resource) =>
      this.http.get(`${resource.prefix}${lang}${resource.suffix}`)
    );

    // Execute all requests in parallel and merge the results
    return forkJoin(requests).pipe(
      map((responses) => {
        // Merge all translation objects using deep merge
        // The reduce function iterates through all responses and merges them sequentially
        return responses.reduce((acc, curr) => {
          return this.deepMerge(acc, curr);
        }, {});
      })
    );
  }

  //#endregion

  //#region Private Helper Methods

  /**
   * Performs a deep merge of two objects, recursively merging nested properties.
   *
   * This method ensures that nested translation objects are properly combined
   * rather than being completely replaced. If a key exists in both objects and
   * both values are objects, they are recursively merged. Otherwise, the source
   * value overwrites the target value.
   *
   * @private
   * @param {any} target - The target object (base translations)
   * @param {any} source - The source object (translations to merge in)
   * @returns {any} A new object with merged properties
   *
   * @example
   * const target = {
   *   COMMON: { SAVE: 'Save', CANCEL: 'Cancel' },
   *   USER: { NAME: 'Name' }
   * };
   *
   * const source = {
   *   COMMON: { DELETE: 'Delete' },
   *   WORKSHOP: { TITLE: 'Workshop' }
   * };
   *
   * const result = deepMerge(target, source);
   * // Result:
   * // {
   * //   COMMON: { SAVE: 'Save', CANCEL: 'Cancel', DELETE: 'Delete' },
   * //   USER: { NAME: 'Name' },
   * //   WORKSHOP: { TITLE: 'Workshop' }
   * // }
   *
   * @remarks
   * - Creates a new object; does not mutate the original target
   * - Arrays are not merged; source array replaces target array
   * - Null and undefined values are treated as non-objects
   * - Circular references are not handled (will cause stack overflow)
   */
  private deepMerge(target: any, source: any): any {
    // Create a shallow copy of the target to avoid mutation
    const output = { ...target };

    // Only merge if both target and source are objects
    if (this.isObject(target) && this.isObject(source)) {
      // Iterate through all keys in the source object
      Object.keys(source).forEach((key) => {
        // If the source value is an object, we need to merge recursively
        if (this.isObject(source[key])) {
          // If the key doesn't exist in target, just copy the source value
          if (!(key in target)) {
            output[key] = source[key];
          } else {
            // If the key exists in both, recursively merge them
            output[key] = this.deepMerge(target[key], source[key]);
          }
        } else {
          // For non-object values, source overwrites target
          output[key] = source[key];
        }
      });
    }

    return output;
  }

  /**
   * Checks if a value is a plain object (not an array, null, or primitive).
   *
   * This helper method is used to determine whether deep merging should be applied
   * to a value. Only plain objects are deep-merged; arrays, null, undefined, and
   * primitive values are replaced entirely.
   *
   * @private
   * @param {any} item - The value to check
   * @returns {boolean} True if the item is a plain object, false otherwise
   *
   * @example
   * isObject({})              // true
   * isObject({ key: 'value' }) // true
   * isObject([])              // false (arrays are not objects for our purposes)
   * isObject(null)            // false
   * isObject(undefined)       // false
   * isObject('string')        // false
   * isObject(123)             // false
   * isObject(true)            // false
   *
   * @remarks
   * - Returns false for arrays (even though typeof [] === 'object')
   * - Returns false for null (even though typeof null === 'object')
   * - Returns false for undefined and all primitive types
   */
  private isObject(item: any): boolean {
    return item && typeof item === 'object' && !Array.isArray(item);
  }

  //#endregion
}

//#endregion

//#region Factory Function

/**
 * Factory function to create a MultiTranslateHttpLoader instance.
 *
 * This function is used in Angular's dependency injection system to provide
 * the custom translation loader to ngx-translate. It's typically used in
 * the app configuration or module setup.
 *
 * @param {HttpClient} http - Angular HttpClient instance (injected automatically)
 * @returns {MultiTranslateHttpLoader} A configured instance of MultiTranslateHttpLoader
 *
 * @example
 * // In app.config.ts
 * import { MultiHttpLoaderFactory } from './multi-translate-loader';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     importProvidersFrom(
 *       TranslateModule.forRoot({
 *         defaultLanguage: 'en',
 *         loader: {
 *           provide: TranslateLoader,
 *           useFactory: MultiHttpLoaderFactory,
 *           deps: [HttpClient]
 *         }
 *       })
 *     )
 *   ]
 * };
 *
 * @remarks
 * - The HttpClient dependency is automatically injected by Angular
 * - To add more translation resources, modify the resources array in the constructor
 * - Each resource should point to a directory containing language-specific JSON files
 *
 * @see {@link MultiTranslateHttpLoader} for more details on the loader implementation
 */
export function MultiHttpLoaderFactory(http: HttpClient): MultiTranslateHttpLoader {
  return new MultiTranslateHttpLoader(http, [
    // Main application translations
    // Contains common translations used across the entire application
    { prefix: '/assets/i18n/', suffix: '.json' },
    //{ prefix: '/assets/i18n/internship/', suffix: '.json' },

    // Workshop feature translations
    // Contains translations specific to the workshop/meeting feature
    // { prefix: '/assets/i18n/workshop/', suffix: '.json' },

    // // Gathering feature translations
    // // Contains translations specific to the gathering/meeting feature
    // { prefix: '/assets/i18n/gathering/', suffix: '.json' },

    // // File upload component translations
    // // Contains translations for the shared file-upload component
    // { prefix: '/assets/i18n/file-upload/', suffix: '.json' },

    // // Manager component translations
    // // Contains translations for manager-related components and modals
    // { prefix: '/assets/i18n/shared/manager/', suffix: '.json' },

    // Add more translation resources here as needed
    // Example: { prefix: '/assets/i18n/events/', suffix: '.json' },
    // Example: { prefix: '/assets/i18n/admin/', suffix: '.json' },
  ]);
}

//#endregion

/**
 * @fileoverview
 * Multi-file translation loader for ngx-translate.
 *
 * This module provides a custom translation loader that supports loading and merging
 * multiple translation files from different locations. This is useful for:
 *
 * 1. **Modular Architecture**: Keep translations organized by feature or component
 * 2. **Code Splitting**: Load only the translations needed for specific features
 * 3. **Team Collaboration**: Multiple developers can work on different translation files
 * 4. **Maintainability**: Smaller, focused translation files are easier to manage
 * 5. **Scalability**: Add new translation files without modifying existing ones
 *
 * @example File Structure
 * ```
 * public/assets/i18n/
 * ├── en.json                    # Main English translations
 * ├── ar.json                    # Main Arabic translations
 * ├── workshop/
 * │   ├── en.json               # Workshop English translations
 * │   └── ar.json               # Workshop Arabic translations
 * └── events/
 *     ├── en.json               # Events English translations
 *     └── ar.json               # Events Arabic translations
 * ```
 *
 * @example Translation File Content
 * ```json
 * // public/assets/i18n/en.json
 * {
 *   "COMMON": {
 *     "SAVE": "Save",
 *     "CANCEL": "Cancel"
 *   }
 * }
 *
 * // public/assets/i18n/workshop/en.json
 * {
 *   "WORKSHOP": {
 *     "TITLE": "Workshop",
 *     "SAVE_AND_SEND": "Save and Send"
 *   }
 * }
 * ```
 *
 * @example Usage in Component
 * ```typescript
 * // All translations are available as if they were in a single file
 * this.translate.instant('COMMON.SAVE');           // From main file
 * this.translate.instant('WORKSHOP.TITLE');        // From workshop file
 * ```
 *
 * @module MultiTranslateLoader
 * @version 1.0.0
 * @author Your Team
 * @license MIT
 */
