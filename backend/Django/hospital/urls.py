from django.urls import path
from . import views

urlpatterns = [
    path('patient-register/', views.register_patient, name='register-patient'),
    path('patient-login/', views.patient_login, name='patient-login'),
    path('admin/create-doctor/', views.create_doctor, name='create-doctor'),
    path('doctor-login/', views.doctor_login, name='doctor-login'),
    path('add-notes/', views.add_notes, name='add-notes'),
    path('diagnosis-login/', views.diagnosis_login, name='diagnosis-login'),
    path('pharmacy-login/', views.pharmacy_login, name='pharmacy-login'),
    path('add-prescription/', views.add_prescription, name='add-prescription'),
    path('add-price/', views.add_price, name='add-price'),
    path('get-prices/', views.get_prices, name='get-prices'),
    path('get-medicines/', views.get_medicines, name='get-medicines'),
    path('add-prescription/', views.add_prescription),
    path('prescriptions/<int:patient_id>/', views.get_prescriptions),
    path('api/patient/login/', views.patient_login, name='patient-login'),
]