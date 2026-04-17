from django.contrib import admin
from .models import Patient, Doctor, DiagnosisCenter, Pharmacy, DiagnosisRecord, Test, Prescription, MedicinePrice

admin.site.register(Patient)
admin.site.register(Doctor)
admin.site.register(DiagnosisCenter)
admin.site.register(Pharmacy)
admin.site.register(DiagnosisRecord)
admin.site.register(Test)
admin.site.register(Prescription)
admin.site.register(MedicinePrice)
