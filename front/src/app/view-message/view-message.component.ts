import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Message } from '../messages/messages.service';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ViewMessageService } from './view-message.service';
import { timeout } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
@Component({
  selector: 'app-view-message',
  standalone: true,
  imports: [MatInputModule, MatFormFieldModule, FormsModule, MatCheckboxModule, MatButton],
  templateUrl: './view-message.component.html',
  styleUrl: './view-message.component.css'
})
export class ViewMessageComponent {
  constructor(private viewMessageService: ViewMessageService, private router: Router){}
  data = inject<Message>(MAT_DIALOG_DATA);

  private dialogRef = inject(MatDialogRef);

  private snackBar = inject(MatSnackBar);
  
  //On met en lecture seul l'email, le sujet, et le commentaire
  readonly email = this.data.email;
  readonly subject = this.data.subject;
  readonly content = this.data.content;
  
  message = signal("");

  isRead: boolean = false;
  isProcessed: boolean = false;
   ngOnInit(){
      
    this.isRead = this.data.is_read;
    this.isProcessed = this.data.is_processed;
    console.log("Données isRead :", this.isRead);
    console.log("Données isProcessed :", this.isProcessed);
    console.log("Données dans data :", this.data);
   }

   closeDialog(){
       this.dialogRef.close();
   }
   
   eventChangeIsRead(isRead: boolean){
    //On donne à isRead la valeur après l'avoir modifier
    this.isRead = isRead;
    console.log("Données de isRead apres modification:", this.isRead);
    console.log("donnée de isRead dans eventChangeIsRead :", isRead);
   }

   eventChangeIsProcessed(isProcessed: boolean){
    //On donne à isProcessed la valeur après l'avoir modifier
    this.isProcessed = isProcessed;
    console.log("donnée de isProcessed après l'avoir modifier :", this.isProcessed);
   }

   sendUpdate(messageId: number){
      //On définit la variable data et on stocke les données dedans
      const data = {
        "is_read": this.isRead,
        "is_processed": this.isProcessed,
      }
      console.log("Données dans data avant l'envoi :", data);

      //On fait la requête pour envoyer les données au back
      this.viewMessageService.sendUpdateMessage(data, messageId).pipe(timeout(15000)).subscribe({
        next: (res) => {
          //Si le résultat est 200
          if(res.status === 200){
            if(res.body){
              this.message.set(res.body.success);
            }
            this.snackBar.open(
              this.message(),
              "Fermer",
              {
                duration: 3000
              }
            )
            this.dialogRef.close(true);
          }
        },
        error: (err) =>{
          if(err.name === "TimeoutError"){
            this.message.set("Erreur lors de la modification");
            this.snackBar.open(
              this.message(),
              "Fermer",
              {
                duration: 3000
              }
            )
          };
        }
      });
   }
   
}
