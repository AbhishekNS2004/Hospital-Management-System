from django.db import models
import random

# ================== PATIENT ==================
def generate_patient_id():
    while True:
        pid = random.randint(100000, 999999)
        if not Patient.objects.filter(patient_id=pid).exists():
            return pid

class Patient(models.Model):
    patient_id = models.IntegerField(unique=True, default=generate_patient_id)
    token_number = models.IntegerField(default=0)
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10)
    disease = models.CharField(max_length=200, null=True, blank=True)
    password = models.CharField(max_length=128)

    def __str__(self):
        return f"{self.name} (ID: {self.patient_id}, Token: {self.token_number})"


# ================== DOCTOR ==================
def generate_doctor_id():
    while True:
        did = random.randint(100000, 999999)
        if not Doctor.objects.filter(doctor_id=did).exists():
            return did

class Doctor(models.Model):
    doctor_id = models.IntegerField(unique=True, default=generate_doctor_id)
    name = models.CharField(max_length=100)
    specialization = models.CharField(max_length=100, null=True, blank=True)
    password = models.CharField(max_length=128)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=500.00)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.name} ({self.specialization}) - Fee: ₹{self.consultation_fee}"


# ================== DIAGNOSIS CENTER ==================
def generate_diagnosis_id():
    while True:
        did = random.randint(100000, 999999)
        if not DiagnosisCenter.objects.filter(diagnosis_id=did).exists():
            return did

class DiagnosisCenter(models.Model):
    diagnosis_id = models.IntegerField(unique=True, default=generate_diagnosis_id)
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# ================== PHARMACY ==================
def generate_pharmacy_id():
    while True:
        pid = random.randint(100000, 999999)
        if not Pharmacy.objects.filter(pharmacy_id=pid).exists():
            return pid

class Pharmacy(models.Model):
    pharmacy_id = models.IntegerField(unique=True, default=generate_pharmacy_id)
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# ================== DIAGNOSIS RECORD (notes by doctor) ==================
class DiagnosisRecord(models.Model):
    patient_id = models.IntegerField()
    doctor_id = models.IntegerField(null=True, blank=True)
    notes = models.TextField()
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Diagnosis Record for {self.patient_id}"


# ================== TEST ==================
class Test(models.Model):
    patient_id = models.IntegerField()
    doctor_id = models.IntegerField(null=True, blank=True)
    test_name = models.CharField(max_length=100)
    result = models.TextField(null=True, blank=True)
    report = models.FileField(upload_to='reports/', null=True, blank=True)
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.test_name} for {self.patient_id} - Cost: ₹{self.cost}"


# ================== PRESCRIPTION ==================
class Prescription(models.Model):
    patient_id = models.IntegerField()
    doctor_id = models.IntegerField(null=True, blank=True)
    medicine = models.CharField(max_length=200)
    dosage = models.CharField(max_length=100)
    duration = models.CharField(max_length=100)
    medication_schedule = models.CharField(max_length=100, null=True, blank=True)
    is_dispatched = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    

    def __str__(self):
        return self.medicine


# ================== BILLING AGENT ==================
def generate_billing_id():
    while True:
        bid = random.randint(100000, 999999)
        if not BillingAgent.objects.filter(billing_id=bid).exists():
            return bid

class BillingAgent(models.Model):
    billing_id = models.IntegerField(unique=True, default=generate_billing_id)
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} (Agent ID: {self.billing_id})"


# ================== TEST CATALOG ==================
class TestCatalog(models.Model):
    test_name = models.CharField(max_length=100, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.test_name} - ₹{self.price}"


# ================== MEDICINE PRICE ==================
class MedicinePrice(models.Model):
    medicine = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.medicine} - ₹{self.price}"

#================report================
class Report(models.Model):
    file = models.FileField(upload_to='reports/')
    original_name = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.original_name