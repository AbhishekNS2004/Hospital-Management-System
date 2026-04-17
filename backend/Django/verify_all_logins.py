import os
import sys
import django
import requests

# Setup Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Django.settings')
django.setup()

from hospital.models import Patient, Doctor, Pharmacy, DiagnosisCenter

BASE_URL = "http://127.0.0.1:8000/api/"

def check_db_status():
    print("=== Database User Status ===")
    models = [
        ("Patient", Patient, "patient_id"),
        ("Doctor", Doctor, "doctor_id"),
        ("Pharmacy", Pharmacy, "pharmacy_id"),
        ("DiagnosisCenter", DiagnosisCenter, "diagnosis_id")
    ]
    
    results = {}
    for name, model, id_f in models:
        print(f"\n[{name}s]")
        users = model.objects.all()[:3]
        if not users:
            print("  No records found.")
            results[name] = None
            continue
        
        results[name] = []
        for u in users:
            uid = getattr(u, id_f)
            pw = u.password
            is_hashed = pw.startswith('pbkdf2_') or pw.startswith('bcrypt')
            print(f"  ID: {uid} | Name: {u.name} | Status: {'HASHED' if is_hashed else 'PLAIN'}")
            results[name].append({"id": uid, "hashed": is_hashed})
    return results

def test_login_endpoints():
    print("\n=== Testing Login Endpoints ===")
    
    # We'll try to find one hashed user for each type to test
    types = [
        ("Patient", "patient/login/", "patient_id"),
        ("Doctor", "doctor/login/", "doctor_id"),
        ("Pharmacy", "pharmacy/login/", "pharmacy_id"),
        ("DiagnosisCenter", "diagnosis/login/", "diagnosis_id")
    ]
    
    for name, endpoint, id_field in types:
        print(f"\nTesting {name} Login:")
        # Try to find a hashed user
        model = globals()[name] if name != "DiagnosisCenter" else DiagnosisCenter
        user = model.objects.filter(password__startswith='pbkdf2_').first()
        
        if not user:
            # Try plain text just to see endpoint presence
            user = model.objects.first()
            if not user:
                print(f"  Skipping (no {name} found).")
                continue
            print(f"  Warning: Only PLAIN text user found (ID: {getattr(user, id_field)}). Login will likely fail.")
        
        uid = getattr(user, id_field)
        payload = {id_field: uid, "password": "any_password"} # We don't know the password
        
        url = BASE_URL + endpoint
        try:
            r = requests.post(url, json=payload)
            if r.status_code == 404:
                print(f"  [FAIL] {url} returned 404 (Endpoint MISSING)")
            elif r.status_code == 400:
                print(f"  [PASS] {url} returned 400 (Endpoint FOUND, password check logic reached)")
            elif r.status_code == 200:
                print(f"  [PASS] {url} returned 200 (Success - Password matched!)")
            else:
                print(f"  [INFO] {url} returned {r.status_code}: {r.text}")
        except Exception as e:
            print(f"  [ERROR] Connection Error: {e}")

if __name__ == "__main__":
    check_db_status()
    test_login_endpoints()
