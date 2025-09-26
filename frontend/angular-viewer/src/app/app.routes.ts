import { Routes } from '@angular/router';
import { SceneListComponent } from './components/scene-list/scene-list.component';
import { SceneViewerComponent } from './components/scene-viewer/scene-viewer.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { AuthGuard, GuestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/scenes', pathMatch: 'full' },
  { 
    path: 'login', 
    component: LoginComponent,
    canActivate: [GuestGuard]
  },
  { 
    path: 'register', 
    component: RegisterComponent,
    canActivate: [GuestGuard]
  },
  { 
    path: 'scenes', 
    component: SceneListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'scene/:id', 
    component: SceneViewerComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/scenes' },
];
