import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DeleteMessageService } from './delete-message.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-delete-message',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './delete-message.component.html',
  styleUrl: './delete-message.component.css'
})
export class DeleteMessageComponent {

  constructor(private deleteMessageService: DeleteMessageService, private snackBar: MatSnackBar){}

  private dialog = inject(MatDialogRef);

 closeDialog(){
  const dialoRef = this.dialog;
  dialoRef.close(false);
 }

  requestDeleteMessage(){
      const dialoRef = this.dialog;
      
      dialoRef.close(true);
  }
}
