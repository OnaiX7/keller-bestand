import { Routes } from '@angular/router';
import { TabsLayoutComponent } from './shared/layout/tabs-layout/tabs-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: TabsLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inventory' },
      {
        path: 'inventory',
        title: 'Bestand',
        loadComponent: () =>
          import('./features/inventory/inventory.page').then((m) => m.InventoryPage),
      },
      {
        path: 'categories',
        title: 'Arten',
        loadComponent: () =>
          import('./features/categories/categories.page').then((m) => m.CategoriesPage),
      },
      {
        path: 'settings',
        title: 'Einstellungen',
        loadComponent: () =>
          import('./features/settings/settings.page').then((m) => m.SettingsPage),
      },
    ],
  },
  {
    path: 'products/new',
    title: 'Neues Produkt',
    loadComponent: () =>
      import('./features/products/product-form.page').then((m) => m.ProductFormPage),
  },
  {
    path: 'products/:id/edit',
    title: 'Produkt bearbeiten',
    loadComponent: () =>
      import('./features/products/product-form.page').then((m) => m.ProductFormPage),
  },
  {
    path: 'categories/new',
    title: 'Neue Art',
    loadComponent: () =>
      import('./features/categories/category-form.page').then((m) => m.CategoryFormPage),
  },
  {
    path: 'categories/:id/edit',
    title: 'Art bearbeiten',
    loadComponent: () =>
      import('./features/categories/category-form.page').then((m) => m.CategoryFormPage),
  },
  { path: '**', redirectTo: '' },
];
