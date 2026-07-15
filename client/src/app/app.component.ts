import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';

type Step = 'welcome' | 'dashboard' | 'explore';
type PaymentMethod = 'qr' | 'direct';
interface Ride { id: string; name: string; category: string; price: number; duration: string; description: string; }
interface ShopItem { id: string; name: string; price: number; }
interface Shop { id: string; name: string; category: string; items: ShopItem[]; }
interface Purchase { rideName: string; amount: number; paymentMethod: PaymentMethod; receiptNumber: string; purchasedAt: string; }
interface Profile { id: string; name: string; likedItems: { shopId: string; itemId: string }[]; ridePurchases: Purchase[]; }

@Component({ selector: 'app-root', standalone: true, imports: [FormsModule, UpperCasePipe], templateUrl: './app.component.html', styleUrl: './app.component.css' })
export class AppComponent implements AfterViewInit, OnDestroy {
  step: Step = 'welcome'; name = ''; error = ''; locating = false; profile?: Profile;
  locationText = 'Location has not been requested yet.';
  rides: Ride[] = []; shops: Shop[] = []; selectedRide?: Ride; receipt?: Purchase;
  checkoutOpen = false; qrOpen = false; paymentError = ''; paymentSubmitting = false; scannerMessage = '';
  private map?: L.Map; private viewReady = false; private cameraStream?: MediaStream;
  constructor(private readonly http: HttpClient) {}
  ngAfterViewInit(): void { this.viewReady = true; }
  ngOnDestroy(): void { this.map?.remove(); this.closeQrScanner(); }
  continue(): void {
    const name = this.name.trim();
    if (!name) { this.error = 'Please enter your name to continue.'; return; }
    this.error = '';
    this.http.post<Profile>('/api/profiles', { name }).subscribe({
      next: (profile) => { this.name = name; this.profile = profile; this.step = 'dashboard'; setTimeout(() => this.requestLocation()); },
      error: () => { this.error = 'We could not save your profile. Please try again.'; }
    });
  }
  requestLocation(): void {
    if (!navigator.geolocation) { this.locationText = 'Your browser does not support location services.'; return; }
    this.locating = true; this.locationText = 'Requesting your location...';
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { this.locationText = `Latitude ${coords.latitude.toFixed(5)}, longitude ${coords.longitude.toFixed(5)}`; this.locating = false; this.showMap(coords.latitude, coords.longitude); },
      (err) => { this.locating = false; this.locationText = err.code === err.PERMISSION_DENIED ? 'Location permission was declined. You can allow it in browser settings and try again.' : 'We could not determine your location. Please try again.'; },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }
  explore(): void {
    this.step = 'explore';
    if (!this.rides.length) this.http.get<{ rides: Ride[]; shops: Shop[] }>('/api/explore').subscribe({ next: (data) => { this.rides = data.rides; this.shops = data.shops; }, error: () => { this.error = 'Explore is unavailable right now. Please try again.'; } });
  }
  isLiked(shopId: string, itemId: string): boolean { return !!this.profile?.likedItems.some((like) => like.shopId === shopId && like.itemId === itemId); }
  toggleLike(shopId: string, itemId: string): void {
    this.http.put<Profile>(`/api/profiles/${encodeURIComponent(this.name)}/likes`, { shopId, itemId }).subscribe({ next: (profile) => this.profile = profile, error: () => this.error = 'We could not update that like. Please try again.' });
  }
  chooseRide(ride: Ride): void { this.selectedRide = ride; this.receipt = undefined; this.checkoutOpen = true; this.paymentError = ''; }
  payDirectly(): void { this.completePurchase('direct'); }
  async openQrScanner(): Promise<void> {
    this.qrOpen = true; this.scannerMessage = 'Opening your camera...';
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = document.getElementById('qr-video') as HTMLVideoElement | null;
      if (!video) return;
      video.srcObject = this.cameraStream; await video.play();
      const Detector = (window as unknown as { BarcodeDetector?: new (options: { formats: string[] }) => { detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]> } }).BarcodeDetector;
      if (!Detector) { this.scannerMessage = 'Camera is ready. Your browser cannot auto-detect QR codes, so use Confirm scan after scanning at the ride.'; return; }
      const detector = new Detector({ formats: ['qr_code'] });
      const scan = async () => {
        if (!this.qrOpen || !video.videoWidth) return;
        const codes = await detector.detect(video);
        if (codes.length) { this.closeQrScanner(); this.completePurchase('qr'); return; }
        window.setTimeout(scan, 400);
      };
      this.scannerMessage = 'Point the camera at the ride QR code.'; scan();
    } catch { this.scannerMessage = 'Camera permission was not granted. You can still confirm the QR scan at the ride.'; }
  }
  closeQrScanner(): void { this.qrOpen = false; this.cameraStream?.getTracks().forEach((track) => track.stop()); this.cameraStream = undefined; }
  confirmQrScan(): void { this.closeQrScanner(); this.completePurchase('qr'); }
  private completePurchase(paymentMethod: PaymentMethod): void {
    if (!this.selectedRide || !this.name) return;
    this.paymentSubmitting = true; this.paymentError = '';
    this.http.post<{ receipt: Purchase; profile: Profile }>(`/api/profiles/${encodeURIComponent(this.name)}/rides/${this.selectedRide.id}/purchases`, { paymentMethod }).subscribe({
      next: ({ receipt, profile }) => { this.paymentSubmitting = false; this.profile = profile; this.receipt = receipt; this.checkoutOpen = false; this.qrOpen = false; },
      error: () => { this.paymentSubmitting = false; this.paymentError = 'Payment could not be completed. Please try again.'; }
    });
  }
  private showMap(latitude: number, longitude: number): void {
    if (!this.viewReady) return;
    this.map?.remove(); this.map = L.map('map').setView([latitude, longitude], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(this.map);
    L.circleMarker([latitude, longitude], { radius: 9, color: '#3655d4', fillColor: '#3655d4', fillOpacity: 0.8 }).addTo(this.map).bindPopup('You are here.').openPopup();
  }
}
