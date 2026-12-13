import { Type } from '@angular/core';

import { autenticadoGuard, invitadoGuard, rolGuard } from './core/guards/guards';
import { routes } from './app.routes';

describe('rutas de la aplicación', () => {
  const ruta = (path: string) => routes.find((r) => r.path === path)!;

  it('incluye las páginas obligatorias del caso', () => {
    const paths = routes.map((r) => r.path);
    expect(paths).toEqual(jasmine.arrayContaining(['login', 'registro', 'recuperar', 'perfil', 'moderacion', 'admin', '**']));
  });

  it('protege las rutas con guards según sesión y rol', () => {
    expect(ruta('login').canActivate).toEqual([invitadoGuard]);
    expect(ruta('registro').canActivate).toEqual([invitadoGuard]);
    expect(ruta('perfil').canActivate).toEqual([autenticadoGuard]);
    expect(ruta('temas/nuevo').canActivate).toEqual([autenticadoGuard]);
    expect(ruta('moderacion').canActivate).toEqual([rolGuard]);
    expect(ruta('moderacion').data?.['roles']).toEqual(['MODERADOR', 'ADMIN']);
    expect(ruta('admin').data?.['roles']).toEqual(['ADMIN']);
  });

  it('cada ruta carga su componente bajo demanda (lazy loading)', async () => {
    for (const r of routes) {
      const componente = (await r.loadComponent!()) as Type<unknown>;
      expect(componente).withContext(r.path ?? '').toEqual(jasmine.any(Function));
    }
  });
});
