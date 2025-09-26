import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRippleModule } from '@angular/material/core';
import { ApiService } from '../../services/api.service';
import { AuthService, User } from '../../services/auth.service';
import { Scene } from '../../models';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';

@Component({
  selector: 'app-scene-list',
  templateUrl: './scene-list.component.html',
  styleUrls: ['./scene-list.component.scss'],
  imports: [
    CommonModule,
    DatePipe,
    MatToolbarModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatRippleModule,
    ClickOutsideDirective,
  ],
  standalone: true,
})
export class SceneListComponent implements OnInit {
  scenes: Scene[] = [];
  loading = true;
  error: string | null = null;
  showPublicOnly = false;
  currentUser: User | null = null;
  showUserMenu = false;

  constructor(
    private apiService: ApiService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });

    this.loadViewPreference();
    this.loadScenes();
  }

  loadScenes(): void {
    this.loading = true;
    this.error = null;

    const apiCall = this.showPublicOnly
      ? this.apiService.getPublicScenes()
      : this.apiService.getScenes();

    apiCall.subscribe({
      next: (response) => {
        this.scenes = response.scenes;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading scenes:', error);
        if (error.status === 401) {
          this.error = 'Your session has expired. Please log in again.';
          this.authService.logout();
        } else if (error.status === 403) {
          this.error = 'Access denied. Please check your permissions.';
        } else {
          this.error = error.error?.error || 'Failed to load scenes. Please try again.';
        }
        this.loading = false;
      },
    });
  }

  loadViewPreference(): void {
    const savedView = localStorage.getItem('nebula-forge-view-preference');
    if (savedView !== null) {
      this.showPublicOnly = savedView === 'public';
    } else {
      this.showPublicOnly = true;
    }
  }

  saveViewPreference(): void {
    localStorage.setItem(
      'nebula-forge-view-preference',
      this.showPublicOnly ? 'public' : 'private'
    );
  }

  showPublicGallery(): void {
    if (this.showPublicOnly) {
      return;
    }
    this.showPublicOnly = true;
    this.saveViewPreference();
    this.loadScenes();
  }

  showMyScenes(): void {
    if (!this.showPublicOnly) {
      return;
    }
    this.showPublicOnly = false;
    this.saveViewPreference();
    this.loadScenes();
  }

  viewScene(scene: Scene): void {
    this.router.navigate(['/scene', scene.id]);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  logout(): void {
    this.authService.logout();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }
}
