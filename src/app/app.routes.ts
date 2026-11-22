import { Routes } from '@angular/router';

import { autenticadoGuard, invitadoGuard, rolGuard } from './core/guards/guards';

/** Las páginas se cargan bajo demanda (lazy loading) para que la app inicie rápido. */
export const routes: Routes = [
  { path: '', title: 'Ágora · Foro en línea', loadComponent: () => import('./pages/inicio/inicio.component').then((m) => m.InicioComponent) },

  // Autenticación
  { path: 'login', title: 'Ingresar · Ágora', canActivate: [invitadoGuard], loadComponent: () => import('./pages/auth/login/login.component').then((m) => m.LoginComponent) },
  { path: 'registro', title: 'Crear cuenta · Ágora', canActivate: [invitadoGuard], loadComponent: () => import('./pages/auth/registro/registro.component').then((m) => m.RegistroComponent) },
  { path: 'recuperar', title: 'Recuperar contraseña · Ágora', loadComponent: () => import('./pages/auth/recuperar/recuperar.component').then((m) => m.RecuperarComponent) },
  { path: 'perfil', title: 'Mi perfil · Ágora', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/perfil/perfil.component').then((m) => m.PerfilComponent) },

  // Foro
  { path: 'categorias', title: 'Categorías · Ágora', loadComponent: () => import('./pages/categorias/categorias.component').then((m) => m.CategoriasComponent) },
  { path: 'categorias/:id', title: 'Categoría · Ágora', loadComponent: () => import('./pages/categoria-detalle/categoria-detalle.component').then((m) => m.CategoriaDetalleComponent) },
  { path: 'buscar', title: 'Buscar · Ágora', loadComponent: () => import('./pages/buscar/buscar.component').then((m) => m.BuscarComponent) },
  { path: 'temas/nuevo', title: 'Publicar tema · Ágora', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/tema-form/tema-form.component').then((m) => m.TemaFormComponent) },
  { path: 'temas/:id/editar', title: 'Editar tema · Ágora', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/tema-form/tema-form.component').then((m) => m.TemaFormComponent) },
  { path: 'temas/:id', title: 'Tema · Ágora', loadComponent: () => import('./pages/tema-detalle/tema-detalle.component').then((m) => m.TemaDetalleComponent) },

  // Moderación (MODERADOR y ADMIN) y administración (ADMIN)
  { path: 'moderacion', title: 'Moderación · Ágora', canActivate: [rolGuard], data: { roles: ['MODERADOR', 'ADMIN'] }, loadComponent: () => import('./pages/moderacion/moderacion.component').then((m) => m.ModeracionComponent) },
  { path: 'admin', title: 'Administración · Ágora', canActivate: [rolGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent) },

  { path: '**', title: 'Página no encontrada · Ágora', loadComponent: () => import('./pages/no-encontrado/no-encontrado.component').then((m) => m.NoEncontradoComponent) },
];
