import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { AppComponent } from '@features/app/app.component';
import { config } from '@core/config/app.config.server';
import { RequiredWithTrim } from '@core/app-configs/required-with-tirm';
import { Validators } from '@angular/forms';
(Validators as any).required = RequiredWithTrim;
const bootstrap = (context: BootstrapContext) => bootstrapApplication(AppComponent, config, context);
export default bootstrap;
