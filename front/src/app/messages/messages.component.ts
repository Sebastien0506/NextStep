import { Component, signal, inject } from '@angular/core';
import { Message, MessagesService } from './messages.service';
import { timeout } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ViewMessageComponent } from '../view-message/view-message.component';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { DeleteMessageComponent } from '../delete-message/delete-message.component';
import { MatExpansionModule } from '@angular/material/expansion';
@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [MatTabsModule, MatTableModule, MatCheckboxModule, MatIcon, MatButtonModule, MatExpansionModule],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css'
})
export class MessagesComponent {
  constructor(private messageService: MessagesService, private router: Router){}

  allMessage: Message[] = [];

  private snackBar = inject(MatSnackBar);

  private dialog = inject(MatDialog);
  //Affichage pour tous les messages
  displayedColumnsAllMessages : string[] = ['subject', 'content', 'email', 'is_read', 'is_processed', 'action'];

  displayedColumnsMessageNotRead: string[] = ["subject", "content", "email", "action"];

  displayedColumnsMessageRead: string[] = ["subject", "content", "email", "action"]

  displayedColumnsMessageInProcess: string[] = ["subject", "content", "email", "action"];

  
  
  // //Affichage pour les message non lu et lu
  // displayedColumnsMessagesNotReadAndRead : string[] = ['subject', 'content', 'email', 'action']

  // //Affichage pour les messages en cours de procedure 
  // displayedColumnsMessagesInProcess : string[] = 
  errorMessage = signal("");
  successMessage = signal("");

  readonly panelOpenState = signal(false);
  //Au chargement de la page on fait la requête pour récupérer les messages
  ngOnInit(){
      this.getMessage();
  }

  getMessage(){
    this.messageService.getMessages().pipe(timeout(15000)).subscribe({
      next: (data) => {
        this.allMessage = data;
        console.log("Données dans allMessages :", this.allMessage);
      },
      error: (err) => {
        if(err.name === "Timeout"){
          this.errorMessage.set("Le délai de réponse est dépasser.");
          this.snackBar.open(
            this.errorMessage(),
            "Fermer",
            {
              duration: 3000
            }
          )
        }
      }
    })
  }
  unreadMessages(): Message[]{
    //On récupère les message qui ne sont pas lu
    return this.allMessage.filter(message => !message.is_read);
  }

  readMessages(): Message[]{
    //On récupère les messages qui son lu
    return this.allMessage.filter(message => message.is_read);
  }

  inProcess(): Message[]{
    //On récupère les message qui sont en cours de traitement
    return this.allMessage.filter(message => message.is_processed);
  }
   
  viewMessage(messageId: number){
    console.log("id :", messageId);
    //On ouvre le composant ViewMessage pour afficher le contenu du message sélectionner
    if(messageId){
      const message = this.allMessage.find(message => message.id === messageId);
      console.log("Donnée de message: ", message);
      // this.router.navigate(["viewMessage", message]);
      const dialoRef = this.dialog.open(ViewMessageComponent,
        {data: message, width: '700px', height:"700px"}
      );
      dialoRef.afterClosed().subscribe(result => {
        if(result === true){
          this.getMessage();
        }
      })
    }
      
  }
//Fonction pour supprimer les messages
  deleteMessage(messageId: number){
    //Si messageId
    if(messageId){
      //On ouvre le module de dialogue
      const dialoRef = this.dialog.open(DeleteMessageComponent, {width: '600px', height: "200px"})
      //Après la fermeture on supprime le message
      dialoRef.afterClosed().subscribe(result => {
        //Si le résultat est true on  supprime le message
        if(result === true){
           this.messageService.sendDeleteMessage(messageId).pipe(timeout(15000)).subscribe({
            next: (res) => {
              if(res.status === 200){
                if(res.body){
                  this.successMessage.set(res.body.success);
                }
                this.snackBar.open(
                  this.successMessage(),
                  "Fermer", 
                  {
                    duration: 3000
                  }
                );
              };
              //On parcoure le tableau pour le mettre a jours
              this.allMessage = this.allMessage.filter(message => message.id !== messageId);
            },
            error: (err) => {
              if(err.name === "TimeoutError"){
                this.errorMessage.set("Le délai de réponse est dépasser.");
                this.snackBar.open(
                  this.errorMessage(),
                  "Fermer",
                  {
                    duration: 3000
                  }
                );
              };
            },
          });
        }
        //Si le résultat est false on ferme le module de dialogue
        if(result !== true){
          dialoRef.close();
        }
      })
    
    }
        
  }
  
}
