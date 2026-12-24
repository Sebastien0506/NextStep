import { Component, inject, signal } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ContactService } from './contact.service';
import { timeout } from 'rxjs';
import { Router } from '@angular/router';
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [MatInputModule, MatFormFieldModule, FormsModule, MatIcon, MatButtonModule, ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {
    constructor(private contactService: ContactService, private router: Router){}

    private snackBar = inject(MatSnackBar);

    errorMessage = signal("");
    successMessage = signal("");

    subjectInput = new FormControl("");
    commentInput = new FormControl("");
    emailInput = new FormControl("", [
      Validators.required,
      Validators.email
    ]);

    checkInput(): boolean{
      //On récupère les données
      const object = this.subjectInput.value?.trim();
      const comment = this.commentInput.value?.trim();
      const email = this.emailInput.value?.trim();

      //On vérifie que les champs ne sont pas vide
      if (!object || !comment || !email){
          this.errorMessage.set("Un champs est manquant.");
          this.snackBar.open(
            this.errorMessage(),
            "Fermer",
            {
              duration: 3000
            }
          )
          return false
      }
      //On crée le regex
      const regexSubject = /^[\p{L}\p{N} '’.?!-]+$/u;

      //On normalise le champs object
      const normalizeObject = object.normalize("NFC");

      //On vérifie si le champs objet contient des caractères non autorisé
      if(!regexSubject.test(normalizeObject)){
        this.errorMessage.set("Le champs 'Objet' contient des caractères interdit.");
        this.snackBar.open(
          this.errorMessage(),
          "Fermer",
          {
            duration: 3000
          }
        )
        return false
      }

      //On fait le regex pour le champs commentaire
      const regexComment = /[\p{L}\p{N}\s'’.,:;?!()-]+$/u;

      //On normalise le champs comment
      const normaliseComment = comment.normalize("NFC");

      //On vérifie si le champs contient des caractères interdit.
      if(!regexComment.test(normaliseComment)){
        this.errorMessage.set("Le champs 'Commentaire' contient des caractères interdit");
        this.snackBar.open(
          this.errorMessage(),
          "Fermer", 
          {
            duration: 3000
          }
        )
        return false
      }

      return true
    } 

    //On envoi la requête
    sendRequest(){
      //On vérifi que la fonction checkInput renvoi bien true
      const checkInput = this.checkInput();

      if(!checkInput){
        return;
      }
      console.log("Vérification de la fonction checkInput:", checkInput);

      //On stock les données dans la variable data
      const data = {
        "subject": this.subjectInput.value,
        "content": this.commentInput.value,
        "email": this.emailInput.value,
      }
      console.log("Donnée dans data:", data);
      //On prépare la requête
      this.contactService.sendFormContact(data).pipe(timeout(15000)).subscribe({
        next: (res) => {
          //Si le status est 200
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
            )
            this.router.navigate(['/']);
          }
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
}
