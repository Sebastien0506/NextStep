import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton, MatFabButton } from '@angular/material/button';
import { MatSidenavModule} from '@angular/material/sidenav';
import { Router } from '@angular/router';
@Component({
  selector: 'app-info',
  standalone: true,
  imports: [MatIcon, MatIconButton, MatSidenavModule, MatFabButton],
  templateUrl: './info.component.html',
  styleUrl: './info.component.css'
})
export class InfoComponent {
   constructor(private router: Router){}

   isOpen: boolean = false;

   openInfoDialog(){
    if(this.isOpen === true){
      this.isOpen = false;
      console.log("Valeur de isOpen:", this.isOpen)
    } 
    else{
      this.isOpen = true;
      console.log("valeur de isOpen:", this.isOpen);
    }
    
   }

   redirectContact(){
    this.router.navigate(['/contact']);
   }
}
