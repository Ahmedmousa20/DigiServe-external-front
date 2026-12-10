import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { ExampleService } from '@core/services/features/example.service';
import { InterceptModel } from 'cast-response';
import { ExampleInterceptor } from '@core/interceptors/model-interceptors/example-interceptor';

const { send, receive } = new ExampleInterceptor();

@InterceptModel({ send, receive })
export class Example extends BaseCrudModel<Example, ExampleService> {
  override $$__service_name__$$: string = 'ExampleService';
  name!: string;
}
