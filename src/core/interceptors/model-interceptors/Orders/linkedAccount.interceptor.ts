import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { ModelInterceptorContract } from 'cast-response';

//#region LinkedAccount Interceptor
/**
 * Interceptor for LinkedAccount model
 * - `receive`: triggered after getting data from API → you can map/transform here
 * - `send`: triggered before sending data to API → cleanup properties not needed by backend
 */
export class LinkedAccountInterceptor implements ModelInterceptorContract<LinkedAccount> {

  //#region Receive
  /**
   * Runs after the model is received from the backend.
   * Useful for mapping nested objects or converting dates.
   */
  receive(model: LinkedAccount): LinkedAccount {
    // Currently no transformation, return as is
    return model;
  }
  //#endregion

  //#region Send
  /**
   * Runs before sending model to backend.
   * Removes client-only properties (like injected services).
   */
  send(model: Partial<LinkedAccount>): Partial<LinkedAccount> {
    delete (model as any)['languageService'];
    return model;
  }
  //#endregion
}
//#endregion
