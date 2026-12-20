/**
 * HAREKET HER ZAMAN AÇIK (20 Aralık 2026, kullanıcı isteği).
 *
 * İşletim sisteminin "animasyon efektleri" ayarı kapalıyken (Windows → Erişilebilirlik → Görsel
 * efektler) tarayıcılar `prefers-reduced-motion: reduce` bildirir. Uygulama eskiden bu ayarda
 * animasyonları, ekran ekran kaydırmayı ve imleç efektlerini kapatıyordu; kullanıcı isteğiyle
 * uygulama artık bu ayara bakmıyor: animasyonlar her cihazda aynı oynar.
 *
 * Bütün kararlar bu tek fonksiyondan geçer. Ayarı yeniden dikkate almak gerekirse (örneğin
 * uygulama içine bir "hareketi azalt" anahtarı eklenirse) değişiklik yalnızca burada yapılır;
 * stil tarafındaki `@media (prefers-reduced-motion: reduce)` blokları bilinçli olarak kaldırıldı.
 */
export function hareketAzaltildi(): boolean {
  return false;
}
