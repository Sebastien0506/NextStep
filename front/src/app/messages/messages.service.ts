import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';

export interface Message{
  id: number;
  email: string;
  subject: string;
  content: string;
  is_read: boolean;
  is_processed: boolean;
}

export interface ResponseDeleteMessage{
  success: string;
}
@Injectable({
  providedIn: 'root'
})
export class MessagesService {

  constructor(private http: HttpClient) { }

  //On fait la requête pour récupérer les messages
  getMessages():Observable<Message[]>{
    return this.http.get<Message[]>('api/get_message/', {withCredentials: true});
  }

  sendDeleteMessage(messageId: number): Observable<HttpResponse<ResponseDeleteMessage>>{
    return this.http.delete<ResponseDeleteMessage>(`api/delete_message/${messageId}/`, {observe:'response', withCredentials: true});
  }
}
