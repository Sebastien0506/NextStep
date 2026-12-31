import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-cookie-dialog',
  standalone: true,
  imports: [MatButton],
  templateUrl: './cookie-dialog.component.html',
  styleUrl: './cookie-dialog.component.css'
})
export class CookieDialogComponent {
   constructor(){}

   private dialogRef = inject(MatDialogRef);

   closeDialog(){
    this.dialogRef.close();
   }
}
