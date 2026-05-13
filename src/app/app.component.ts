import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { credentials } from '../environments/credentials';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'plantwatch';

  private authService = inject(AuthService);

  ngOnInit(): void {
    this.authService.autoLogin(credentials.email, credentials.password).subscribe({
      next: () => console.log('✅ Auto-login success'),
      error: (err) => console.error('❌ Auto-login failed', err.message),
    });    
  }
}
