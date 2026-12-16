import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { HttpResponse } from '@angular/common/http';

export interface ResponseDeleteProject{
  success: string;
}
@Injectable({
  providedIn: 'root'
})
export class DeleteProjectService {

  constructor(private http: HttpClient) { }

  //On fait la requête pour supprimer le projet
  sendRequestDeleteProject(projectId: any): Observable<HttpResponse<ResponseDeleteProject>>{
    return this.http.delete<ResponseDeleteProject>(`/api/delete_project/${projectId}/`, {observe: "response", withCredentials: true});
  }
}
