import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LoggedService {

  constructor(private http: HttpClient) { }

  isLogged = signal(false);
  isStaff = signal(false);
  checkLogin(){
    this.http.get<{ isLogged: boolean, isStaff: boolean}>(
      'api/check_login/',
      {withCredentials: true}
    ).subscribe({
      next: (response) => {
        this.isLogged.set(response.isLogged);
        this.isStaff.set(response.isStaff);
      },
      error: () => {
        this.isLogged.set(false);
        this.isStaff.set(false);
      }
    })
  }
}
