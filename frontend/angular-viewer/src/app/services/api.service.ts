import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Scene, SceneVersion, Comment, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    });
  }

  getScenes(params?: any): Observable<{ scenes: Scene[]; pagination: any }> {
    return this.http.get<{ scenes: Scene[]; pagination: any }>(`${this.baseUrl}/scenes`, {
      headers: this.getHeaders(),
      params,
    });
  }

  getPublicScenes(params?: any): Observable<{ scenes: Scene[]; pagination: any }> {
    return this.http.get<{ scenes: Scene[]; pagination: any }>(`${this.baseUrl}/scenes/public`, {
      headers: this.getHeaders(),
      params,
    });
  }

  getScene(id: string): Observable<{
    scene: Scene;
    collaborators: any[];
    comments: Comment[];
    unresolvedComments: number;
  }> {
    return this.http.get<{
      scene: Scene;
      collaborators: any[];
      comments: Comment[];
      unresolvedComments: number;
    }>(`${this.baseUrl}/scenes/${id}`, {
      headers: this.getHeaders(),
    });
  }

  getSceneVersions(id: string): Observable<{ versions: SceneVersion[] }> {
    return this.http.get<{ versions: SceneVersion[] }>(`${this.baseUrl}/scenes/${id}/versions`, {
      headers: this.getHeaders(),
    });
  }

  getSceneVersion(id: string, versionNumber: number): Observable<{ version: SceneVersion }> {
    return this.http.get<{ version: SceneVersion }>(
      `${this.baseUrl}/scenes/${id}/versions/${versionNumber}`,
      {
        headers: this.getHeaders(),
      }
    );
  }

  getComments(sceneId: string): Observable<{ comments: Comment[] }> {
    return this.http.get<{ comments: Comment[] }>(`${this.baseUrl}/comments/${sceneId}`, {
      headers: this.getHeaders(),
    });
  }

  createComment(
    sceneId: string,
    data: {
      content: string;
      position?: { x: number; y: number };
      objectId?: string;
    }
  ): Observable<{ comment: Comment; message: string }> {
    return this.http.post<{ comment: Comment; message: string }>(
      `${this.baseUrl}/comments/${sceneId}`,
      data,
      {
        headers: this.getHeaders(),
      }
    );
  }

  updateComment(
    commentId: string,
    updates: {
      content?: string;
      isResolved?: boolean;
    }
  ): Observable<{ comment: Comment; message: string }> {
    return this.http.put<{ comment: Comment; message: string }>(
      `${this.baseUrl}/comments/${commentId}`,
      updates,
      {
        headers: this.getHeaders(),
      }
    );
  }

  deleteComment(commentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/comments/${commentId}`, {
      headers: this.getHeaders(),
    });
  }

  markCommentAsResolved(commentId: string): Observable<{ comment: Comment; message: string }> {
    return this.http.put<{ comment: Comment; message: string }>(
      `${this.baseUrl}/comments/${commentId}/resolve`,
      {},
      {
        headers: this.getHeaders(),
      }
    );
  }
}

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');

    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    return next.handle(req).pipe(
      catchError((error) => {
        if (error.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
