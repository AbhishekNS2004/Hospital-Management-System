import os
import sys
import django
from django.contrib.auth.hashers import make_password

# Setup Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Django.settings')
django.setup()

from hospital.models import Patient, Doctor, Pharmacy, DiagnosisCenter

def migrate_passwords():
    models = [Patient, Doctor, Pharmacy, DiagnosisCenter]
    
    total_updated = 0
    for model in models:
        name = model.__name__
        print(f"Checking {name}s...")
        users = model.objects.all()
        
        count = 0
        for u in users:
            pw = u.password
            # Check if not already hashed
            if not (pw.startswith('pbkdf2_') or pw.startswith('bcrypt') or pw.startswith('argon2')):
                u.password = make_password(pw)
                u.save()
                count += 1
        
        print(f"  Updated {count} {name}s.")
        total_updated += count
        
    print(f"\nMigration complete. Total records updated: {total_updated}")

if __name__ == "__main__":
    migrate_passwords()
