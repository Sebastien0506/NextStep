import { Component, signal, inject } from '@angular/core';
import { Message, MessagesService } from './messages.service';
import { timeout } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [MatTabsModule, MatTableModule],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css'
})
export class MessagesComponent {
  constructor(private messageService: MessagesService){}

  allMessage: Message[] = [];

  private snackBar = inject(MatSnackBar);
  //Affichage pour tous les messages
  displayedColumnsAllMessages : string[] = ['subject', 'content', 'email', 'is_read', 'is_processed', 'action'];

  displayedColumnsMessageNotRead: string[] = ["subject", "content", "email", "action"];

  displayedColumnsMessageRead: string[] = ["subject", "content", "email", "is_processed", "action"]

  displayedColumnsMessageInProcess: string[] = ["subject", "content", "email", "action"];
  
  // //Affichage pour les message non lu et lu
  // displayedColumnsMessagesNotReadAndRead : string[] = ['subject', 'content', 'email', 'action']

  // //Affichage pour les messages en cours de procedure 
  // displayedColumnsMessagesInProcess : string[] = 
  errorMessage = signal("");
  //Au chargement de la page on fait la requête pour récupérer les messages
  ngOnInit(){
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
    return this.allMessage.filter(message => !message.is_read);
  }

  readMessages(): Message[]{
    return this.allMessage.filter(message => message.is_read);
  }

  inProcess(): Message[]{
    return this.allMessage.filter(message => message.is_processed);
  }
}
