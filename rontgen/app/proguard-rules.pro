# Shizuku bu sınıfı adıyla ve boş kurucusuyla yükler
-keep class com.tkbilgin.rontgen.arac.PaketServisi { <init>(...); *; }
-keep class com.tkbilgin.rontgen.IPaketServisi** { *; }
# Yollar enum adıyla kaydedilir
-keepclassmembers enum com.tkbilgin.rontgen.** { *; }
