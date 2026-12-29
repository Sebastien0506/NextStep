import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';

//on fait l'interface pour la reponse
export interface ResponseDeleteMessage{
  success: string;
}
@Injectable({
  providedIn: 'root'
})
export class DeleteMessageService {

  constructor(private http: HttpClient) { }

  
}
