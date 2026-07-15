import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';

type Step = 'welcome' | 'map';

@Component({ selector: 'app-root', standalone: true, imports: [FormsModule, UpperCasePipe], templateUrl: './app.component.html', styleUrl: './app.component.css' })
export class AppComponent implements AfterViewInit, OnDestroy {
  step: Step = 'welcome'; name = ''; error = ''; locating = false;
  locationText = 'Location has not been requested yet.';
  private map?: L.Map; private viewReady = false;
  constructor(private readonly http: HttpClient) {}
  ngAfterViewInit(): void { this.viewReady = true; }
  ngOnDestroy(): void { this.map?.remove(); }
  continue(): void {
    const name = this.name.trim();
    if (!name) { this.error = 'Please enter your name to continue.'; return; }
    this.error = '';
    this.http.post<{ name: string }>('/api/profiles', { name }).subscribe({
      next: () => { this.name = name; this.step = 'map'; setTimeout(() => this.requestLocation()); },
      error: () => { this.error = 'We could not save your profile. Please try again.'; }
    });
  }
  requestLocation(): void {
    if (!navigator.geolocation) { this.locationText = 'Your browser does not support location services.'; return; }
    this.locating = true; this.locationText = 'Requesting your location…';
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { this.locationText = `Latitude ${coords.latitude.toFixed(5)}, longitude ${coords.longitude.toFixed(5)}`; this.locating = false; this.showMap(coords.latitude, coords.longitude); },
      (err) => { this.locating = false; this.locationText = err.code === err.PERMISSION_DENIED ? 'Location permission was declined. You can allow it in browser settings and try again.' : 'We could not determine your location. Please try again.'; },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }
  private showMap(latitude: number, longitude: number): void {
    if (!this.viewReady) return;
    this.map?.remove(); this.map = L.map('map').setView([latitude, longitude], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(this.map);
    L.circleMarker([latitude, longitude], { radius: 9, color: '#3655d4', fillColor: '#3655d4', fillOpacity: 0.8 }).addTo(this.map).bindPopup('You are here.').openPopup();
  }
}
