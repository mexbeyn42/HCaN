#!/usr/bin/env python3
"""iPhone/iPad ana ekran uygulamalarını (web clip profili) üretir: profil.py <çıkış klasörü>"""
import os, plistlib, sys, uuid
K = os.path.dirname(os.path.abspath(__file__)); c = sys.argv[1]; os.makedirs(c, exist_ok=True)
kimlik = lambda a: str(uuid.uuid5(uuid.NAMESPACE_URL, "https://www.tkbilgin.com/#" + a)).upper()
B = "https://www.tkbilgin.com/"
for tur, dosya, ad, yol, no, ek in (("blog", "TekBilgin", "Tek Bilgin", B, "com.tkbilgin.iphone", ""), ("forum", "TekBilgin-Forum", "Tek Bilgin Forum", B + "forum/", "com.tkbilgin.iphone-forum", "forum-"),
                                    ("bilgin", "Bilgin", "Bilgin", "https://bilgin.tkbilgin.com/", "com.tkbilgin.iphone-bilgin", "bilgin-")):
    s = open(os.path.join(K, "ikon", tur + "-180.png"), "rb").read()
    plistlib.dump({
        "PayloadType": "Configuration", "PayloadVersion": 1, "PayloadIdentifier": no, "PayloadUUID": kimlik(ek + "profil"),
        "PayloadDisplayName": ad, "PayloadOrganization": "Tek Bilgin", "PayloadRemovalDisallowed": False,
        "PayloadDescription": f"Ana ekrana {ad} uygulamasını ekler. Telefonun ayarlarında başka hiçbir şeyi değiştirmez.",
        "PayloadContent": [{
            "PayloadType": "com.apple.webClip.managed", "PayloadVersion": 1, "PayloadIdentifier": no + ".simge", "PayloadUUID": kimlik(ek + "simge"),
            "PayloadDisplayName": ad, "Label": ad, "URL": yol, "Icon": s,
            "FullScreen": True, "IgnoreManifestScope": True, "IsRemovable": True, "Precomposed": True}],
    }, open(os.path.join(c, dosya + ".mobileconfig"), "wb"))
