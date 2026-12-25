import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Message } from '../messages/messages.service';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-view-message',
  standalone: true,
  imports: [MatInputModule, MatFormFieldModule, FormsModule, MatCheckboxModule, MatButton],
  templateUrl: './view-message.component.html',
  styleUrl: './view-message.component.css'
})
export class ViewMessageComponent {
  constructor(){}
  data = inject<Message>(MAT_DIALOG_DATA);

  private dialogRef = inject(MatDialogRef);
  
  //On met en lecture seul l'email, le sujet, et le commentaire
  readonly email = this.data.email;
  readonly subject = this.data.subject;
  readonly content = this.data.content;

   ngOnInit(){
      
      console.log("Données dans data :", this.data);
   }

   closeDialog(){
       this.dialogRef.close();
   }
   
}
