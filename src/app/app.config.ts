import { ApplicationConfig, provideAppInitializer, provideBrowserGlobalErrorListeners, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),

    // Attend la restauration de la session AVANT de démarrer l'app
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      // restaurerSession est private dans AuthService, on doit l'exposer
      return authService.attendreSession();
    })
  ]
};