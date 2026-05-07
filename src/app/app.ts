import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,  // permet d'utiliser <router-outlet>
    Navbar         // permet d'utiliser <app-navbar>
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
