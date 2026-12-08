"""Build ios/Haste.mobileconfig: a configuration profile with a full-screen Web
Clip for Haste, for iPhones without a browser. AirDrop it to the phone and
install it in Settings (Profile Downloaded). Usage: python3 ios/make-webclip.py [url]"""
import plistlib, sys, uuid
from pathlib import Path

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv) > 1 else "https://haste.amarzbar.xyz"
icon = (root / "public/apple-touch-icon.png").read_bytes()

clip = {
    "PayloadType": "com.apple.webClip.managed", "PayloadVersion": 1,
    "PayloadIdentifier": "xyz.amarzbar.haste.webclip", "PayloadUUID": str(uuid.uuid4()),
    "PayloadDisplayName": "Haste", "Label": "Haste", "URL": url, "Icon": icon,
    "FullScreen": True,      # opens as a standalone web app, not in a browser
    "IsRemovable": True, "Precomposed": True,
}
profile = {
    "PayloadType": "Configuration", "PayloadVersion": 1,
    "PayloadIdentifier": "xyz.amarzbar.haste", "PayloadUUID": str(uuid.uuid4()),
    "PayloadDisplayName": "Haste", "PayloadDescription": f"Adds Haste ({url}) to the Home Screen.",
    "PayloadRemovalDisallowed": False, "PayloadContent": [clip],
}
out = root / "ios/Haste.mobileconfig"
out.write_bytes(plistlib.dumps(profile))
print(out)
