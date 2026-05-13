import { Injectable, inject } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, signOut, user } from '@angular/fire/auth';
import { BehaviorSubject, from } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  uid: string = '';

  private isAuthenticated = new BehaviorSubject<boolean>(false);
  isAuthenticated$ = this.isAuthenticated.asObservable();

  constructor(private auth: Auth = inject(Auth)) {
    authState(this.auth).subscribe((user) => {
      if (user) {
        this.uid = user.uid;
        this.isAuthenticated.next(true);
      } else {
        this.uid = '';
        this.isAuthenticated.next(false);
      }
    });
  }

  autoLogin(email: string, password: string) {
    return from(signInWithEmailAndPassword(this.auth, email, password));
  }

  logout() {
    return from(signOut(this.auth));
  }
}