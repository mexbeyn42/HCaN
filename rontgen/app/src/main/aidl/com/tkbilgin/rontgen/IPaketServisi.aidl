package com.tkbilgin.rontgen;

// Shizuku ile yetkili süreçte çalışır. Genel komut değil, yalnızca bilinen dört işlem.
interface IPaketServisi {
    void destroy() = 16777114;
    String kaldir(String paket, int kullanici) = 1;
    String geriYukle(String paket, int kullanici) = 2;
    String dondur(String paket, int kullanici) = 3;
    String coz(String paket, int kullanici) = 4;
}
