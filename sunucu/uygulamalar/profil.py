#!/usr/bin/env python3
"""iPhone/iPad ana ekran uygulamasını (web clip profili) üretir: profil.py <çıkış klasörü>"""
import io, os, plistlib, sys, uuid
from PIL import Image
K = os.path.dirname(os.path.abspath(__file__)); c = sys.argv[1]; os.makedirs(c, exist_ok=True)
s = Image.open(os.path.join(K, "../android/site/asil/simge.png")).convert("RGBA")
def simge(n):
    z = Image.new("RGBA", s.size, "#212121"); z.alpha_composite(s); b = io.BytesIO(); z.convert("RGB").resize((n, n), Image.LANCZOS).save(b, "PNG", optimize=True); return b.getvalue()
kimlik = lambda a: str(uuid.uuid5(uuid.NAMESPACE_URL, "https://www.tkbilgin.com/#" + a)).upper()
plistlib.dump({
    "PayloadType": "Configuration", "PayloadVersion": 1, "PayloadIdentifier": "com.tkbilgin.iphone", "PayloadUUID": kimlik("profil"),
    "PayloadDisplayName": "Tek Bilgin", "PayloadOrganization": "Tek Bilgin", "PayloadRemovalDisallowed": False,
    "PayloadDescription": "Ana ekrana Tek Bilgin uygulamasını ekler. Telefonun ayarlarında başka hiçbir şeyi değiştirmez.",
    "PayloadContent": [{
        "PayloadType": "com.apple.webClip.managed", "PayloadVersion": 1, "PayloadIdentifier": "com.tkbilgin.iphone.simge", "PayloadUUID": kimlik("simge"),
        "PayloadDisplayName": "Tek Bilgin", "Label": "Tek Bilgin", "URL": "https://www.tkbilgin.com/", "Icon": simge(180),
        "FullScreen": True, "IgnoreManifestScope": True, "IsRemovable": True, "Precomposed": True}],
}, open(os.path.join(c, "TekBilgin.mobileconfig"), "wb"))
open(os.path.join(c, "simge.png"), "wb").write(simge(180))
