import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';

export interface ResponseUpdateMessage{
  success: string;
}
@Injectable({
  providedIn: 'root'
})
export class ViewMessageService {

  constructor(private http: HttpClient) { }

  sendUpdateMessage(data: any, messageId: number): Observable<HttpResponse<ResponseUpdateMessage>>{
    return this.http.post<ResponseUpdateMessage>(`api/update_message/${messageId}/`, data, {observe: 'response', withCredentials: true});
  }
}
