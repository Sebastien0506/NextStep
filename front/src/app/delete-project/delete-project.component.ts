import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { DeleteProjectService } from './delete-project.service';
import { MatSnackBar } from '@angular/material/snack-bar';
@Component({
  selector: 'app-delete-project',
  standalone: true,
  imports: [MatButton],
  templateUrl: './delete-project.component.html',
  styleUrl: './delete-project.component.css'
})
export class DeleteProjectComponent {

  constructor(private deleteProjectService: DeleteProjectService, private snackBar: MatSnackBar){}

  dialogRef = inject(MatDialogRef);

  errorMessage = signal("");
  successMessage = signal("");

  data = inject<{projectId: string}>(MAT_DIALOG_DATA);
  ngOnInit(){
    
    console.log("Id du projet:", this.data);
  }
  closeDialog(){
      this.dialogRef.close();
  }

  deleteProject(){
    //On récupère l'id du projet
    const projectId = this.data.projectId;

    //Si l'identifiant du projet est manquant
    if (!projectId){
      this.errorMessage.set("Identifiant du projet manquant.");
      this.snackBar.open(this.errorMessage(), "Fermer", {duration: 3000});
    }

    this.deleteProjectService.sendRequestDeleteProject(projectId).subscribe({
        next:(res) => {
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
            this.dialogRef.close(true);
          }

        },
        error:(err) => {
          console.error(err);
        }
    })
  }
}
