import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton, MatFabButton } from '@angular/material/button';
import { MatSidenavModule} from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { CookieDialogComponent } from '../cookie-dialog/cookie-dialog.component';
import { MatDialog } from '@angular/material/dialog';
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

   breakpointObserver = inject(BreakpointObserver);

   private dialog = inject(MatDialog);

   openInfoDialog(){
    if(this.breakpointObserver.isMatched('(max-width: 750px)')){
      this.dialog.open(CookieDialogComponent, {width: "90%", height: '300px'});
    } else {
      this.isOpen = !this.isOpen;
    }
    
   }

   redirectContact(){
    this.router.navigate(['/contact']);
   }
}
