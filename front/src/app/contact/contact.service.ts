import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';

//On fait une interface 
export interface ResponseContact {
    success: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {

  constructor(private http: HttpClient) { }
  //On fait la requête et on observe la réponse du serveur
  sendFormContact(data: any): Observable<HttpResponse<ResponseContact>>{
    return this.http.post<ResponseContact>('api/contact/', data, {observe: 'response', withCredentials: true});
  }
}
