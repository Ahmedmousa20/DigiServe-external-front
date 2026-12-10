import { ModelInterceptorContract } from 'cast-response';

export class BaseDynamicInterceptor<T extends { constructor: any }> implements ModelInterceptorContract<T> {
  constructor(private modelClass: new () => T) {}

  send(model: any): any {
    const groups = (this.modelClass as any)['backendGroups'] || {};
    const result: any = {};

    // Loop through backendGroups and map each field from model
    // if u need use this and make custom in send override it
    for (const [groupName, fields] of Object.entries(groups) as [string, string[]][]) {
      result[groupName] = {};
      for (const field of fields) {
        const value = model[field];
        // if (value !== undefined && value !== null) {
        // } 
      result[groupName][field] = model[field] ?? null;
      }
    }

    return result;
  }

  receive(data: any): T {
    const instance = new this.modelClass();
    const groups = (this.modelClass as any)['backendGroups'] || {};

    //  Map backend data back into instance

    for (const [groupName, fields] of Object.entries(groups) as [string, string[]][]) {
      const section = data[groupName];
      if (!section) continue;

      for (const field of fields) {
        // if (section[field] !== undefined) {
        // }
        // (instance as any)[field] = section[field];
          (instance as any)[field] = section[field] ?? null;

      }
    }

    return instance;
  }
}


