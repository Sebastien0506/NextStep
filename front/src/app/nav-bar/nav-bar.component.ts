import { Component, effect, inject, signal } from '@angular/core';
import { MatToolbarModule} from '@angular/material/toolbar';
import { MatIconModule} from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { LoginComponent } from '../login/login.component';
import { RegisterComponent } from '../register/register.component';
import { LoggedService } from '../logged.service';
import { Router, RouterLink } from '@angular/router';
import { NavBarService } from './nav-bar.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [MatToolbarModule, MatIconModule, MatButtonModule, MatMenuModule, RouterLink, LogoComponent],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent {
    constructor(public logged: LoggedService, private route: Router, private navBarService: NavBarService){
      effect(() => {
        console.log("Valeur de isLogged", this.logged.isLogged());
        console.log("Valeur de isStaff : ", this.logged.isStaff());
      })
    }

    private dialog = inject(MatDialog);

    private snackBar = inject(MatSnackBar);

    successMessage = signal("");
    

    ngOnInit(){
     this.logged.checkLogin();
     
    }

    redirectMyProject(){
      this.route.navigate(['/myProject']);
    }

    openDialogConnexion(){
      const dialogRef = this.dialog.open(LoginComponent, { width: '400px', height:'600px'});
      dialogRef.afterClosed().subscribe(result => {
        this.route.navigate(["/"]);
      })
    }

    openDialogRegister(){
      const dialogRef = this.dialog.open(RegisterComponent, {width: '400px', height:'600px'});
    }

    sendRequestLogout(){
      //On appel la fonction pour supprimer les cookies
      this.navBarService.logout().subscribe({
        next: (response) => {
          if(response.status === 200){
            if(response.body){
              this.successMessage.set(response.body.message);
            }
            this.snackBar.open(
              this.successMessage(),
              "Fermer",
              {
                duration: 3000
              }
            )
            this.logged.isLogged.set(false);

            this.route.navigate(["/"]);
          }
             
        },
        error: (error) => {
          console.error(error);
        }
      })
    }

  redirectHomePage(){
    this.route.navigate(['/']);
  }

  redirectMessages(){
    this.route.navigate(['/messages']);
  }
}
