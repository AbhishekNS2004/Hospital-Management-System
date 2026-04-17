from rest_framework import serializers
from .models import Patient, Doctor, DiagnosisCenter, Pharmacy, Test, Prescription, DiagnosisRecord, BillingAgent, TestCatalog

class PatientSerializer(serializers.ModelSerializer):
    patient_id = serializers.IntegerField(read_only=True)
    class Meta:
        model = Patient
        fields = '__all__'

class DoctorSerializer(serializers.ModelSerializer):
    doctor_id = serializers.IntegerField(read_only=True)
    class Meta:
        model = Doctor
        fields = '__all__'

class DiagnosisCenterSerializer(serializers.ModelSerializer):
    diagnosis_id = serializers.IntegerField(read_only=True)
    class Meta:
        model = DiagnosisCenter
        fields = '__all__'

class PharmacySerializer(serializers.ModelSerializer):
    pharmacy_id = serializers.CharField(read_only=True)
    class Meta:
        model = Pharmacy
        fields = '__all__'

class TestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Test
        fields = '__all__'

class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = '__all__'

class DiagnosisRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosisRecord
        fields = '__all__'

class BillingAgentSerializer(serializers.ModelSerializer):
    billing_id = serializers.IntegerField(read_only=True)
    class Meta:
        model = BillingAgent
        fields = '__all__'

class TestCatalogSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestCatalog
        fields = '__all__'
