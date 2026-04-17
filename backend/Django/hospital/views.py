from asyncio import Handle
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.contrib.auth.hashers import make_password, check_password
from .models import (
    Patient, Doctor, DiagnosisCenter, Pharmacy,
    DiagnosisRecord, Test, Prescription, MedicinePrice, BillingAgent,
    generate_patient_id, generate_doctor_id, generate_diagnosis_id, generate_pharmacy_id, generate_billing_id
)
from .serializers import (
    PatientSerializer, DoctorSerializer, DiagnosisCenterSerializer, 
    PharmacySerializer, BillingAgentSerializer, TestSerializer, 
    PrescriptionSerializer, DiagnosisRecordSerializer
)
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import Report


# ============ PATIENT ============

@api_view(['POST'])
def register_patient(request):
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['patient_id'] = generate_patient_id()
    
    # Generate Token Number
    data['token_number'] = Patient.objects.count() + 1

    serializer = PatientSerializer(data=data)
    if serializer.is_valid():
        patient = serializer.save()
        return Response({
            "message": "Registration successful", 
            "patient_id": patient.patient_id,
            "token_number": patient.token_number
        }, status=201)
    print("Registration errors:", serializer.errors)
    return Response(serializer.errors, status=400)


@api_view(['POST'])
def patient_login(request):
    try:
        patient_id = int(request.data.get("patient_id"))  # 🔥 FIX
        password = request.data.get("password")

        patient = Patient.objects.get(patient_id=patient_id)

        if check_password(password, patient.password):
            return Response({
                "message": "Login successful",
                "patient_id": patient.patient_id,
                "name": patient.name
            })
        else:
            return Response({"error": "Invalid password"}, status=400)

    except ValueError:
        return Response({"error": "Invalid ID format"}, status=400)

    except Patient.DoesNotExist:
        return Response({"error": "Patient not found"}, status=404)


@api_view(['GET'])
def get_patient_details(request, patient_id):
    try:
        patient = Patient.objects.get(patient_id=patient_id)
        serializer = PatientSerializer(patient)
        return Response(serializer.data, status=200)
    except Patient.DoesNotExist:
        return Response({"error": "Patient not found"}, status=404)


# ============ DOCTOR ============

@api_view(['POST'])
def doctor_login(request):
    doctor_id = request.data.get("doctor_id")
    password = request.data.get("password")

    if not doctor_id or not password:
        return Response({"error": "All fields required"}, status=400)
    try:
        doctor = Doctor.objects.get(doctor_id=int(doctor_id))
        if check_password(password, doctor.password):
            return Response({
                "message": "Login successful",
                "doctor_id": doctor.doctor_id,
                "name": doctor.name
            })
        else:
            return Response({"error": "Invalid password"}, status=400)
    except ValueError:
        return Response({"error": "Invalid ID format"}, status=400)

    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found"}, status=404)




@api_view(['POST'])
def create_doctor(request):
    from .models import generate_doctor_id
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['doctor_id'] = generate_doctor_id()
    serializer = DoctorSerializer(data=data)
    if serializer.is_valid():
        doctor = serializer.save()
        return Response({"message": "Doctor created", "doctor_id": doctor.doctor_id})
    print("Doctor errors:", serializer.errors)
    return Response(serializer.errors, status=400)


# ============ DIAGNOSIS CENTER ============

@api_view(['POST'])
def diagnosis_login(request):
    diagnosis_id = request.data.get("diagnosis_id")
    password = request.data.get("password")

    if not diagnosis_id or not password:
        return Response({"error": "All fields required"}, status=400)

    try:
        diagnosis = DiagnosisCenter.objects.get(diagnosis_id=diagnosis_id)
        if check_password(password, diagnosis.password):
            return Response({"message": "Login successful", "diagnosis_id": str(diagnosis.diagnosis_id), "name": diagnosis.name}, status=200)
        else:
            return Response({"error": "Invalid password"}, status=400)
    except DiagnosisCenter.DoesNotExist:
        return Response({"error": "Diagnosis center not found"}, status=404)


@api_view(['POST'])
def create_diagnosis(request):
    from .models import generate_diagnosis_id
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['diagnosis_id'] = generate_diagnosis_id()
    serializer = DiagnosisCenterSerializer(data=data)
    if serializer.is_valid():
        diagnosis = serializer.save()
        return Response({"message": "Diagnosis center created", "diagnosis_id": diagnosis.diagnosis_id})
    print("Diagnosis errors:", serializer.errors)
    return Response(serializer.errors, status=400)


# ============ PHARMACY ============

@api_view(['POST'])
def pharmacy_login(request):
    try:
        pharmacy_id = request.data.get("pharmacy_id")
        password = request.data.get("password")

        if not pharmacy_id or not password:
            return Response({"error": "All fields required"}, status=400)

        pharmacy = Pharmacy.objects.get(pharmacy_id=int(pharmacy_id))

        if check_password(password, pharmacy.password):
            return Response({
                "message": "Login successful",
                "pharmacy_id": pharmacy.pharmacy_id,
                "name": pharmacy.name
            })
        else:
            return Response({"error": "Invalid password"}, status=400)

    except ValueError:
        return Response({"error": "Invalid ID format"}, status=400)

    except Pharmacy.DoesNotExist:
        return Response({"error": "Pharmacy not found"}, status=404)

@api_view(['POST'])
def create_pharmacy(request):
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['pharmacy_id'] = generate_pharmacy_id()
    serializer = PharmacySerializer(data=data)
    if serializer.is_valid():
        pharmacy = serializer.save()
        return Response({"message": "Pharmacy created", "pharmacy_id": pharmacy.pharmacy_id})
    print("Pharmacy errors:", serializer.errors)
    return Response(serializer.errors, status=400)


# ============ BILLING AGENT ============

@api_view(['POST'])
def billing_login(request):
    try:
        billing_id = request.data.get("billing_id")
        password = request.data.get("password")

        agent = BillingAgent.objects.get(billing_id=int(billing_id))

        if check_password(password, agent.password):
            return Response({
                "message": "Login successful",
                "billing_id": agent.billing_id,
                "name": agent.name
            })
        else:
            return Response({"error": "Invalid password"}, status=400)

    except (ValueError, BillingAgent.DoesNotExist):
        return Response({"error": "Invalid Agent ID or password"}, status=404)

@api_view(['POST'])
def create_billing_agent(request):
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['billing_id'] = generate_billing_id()
    serializer = BillingAgentSerializer(data=data)
    if serializer.is_valid():
        agent = serializer.save()
        return Response({"message": "Billing agent created", "billing_id": agent.billing_id})
    return Response(serializer.errors, status=400)


# ============ ADMIN: CREATE PATIENT ============

@api_view(['POST'])
def create_patient(request):
    data = request.data.copy()
    data['password'] = make_password(data.get('password'))
    data['patient_id'] = generate_patient_id()

    serializer = PatientSerializer(data=data)
    if serializer.is_valid():
        patient = serializer.save()
        return Response({"message": "Patient created", "patient_id": patient.patient_id})
    return Response(serializer.errors, status=400)


# ============ DIAGNOSIS NOTES (Doctor writes notes) ============

@api_view(['POST'])
def add_notes(request):
    DiagnosisRecord.objects.create(
        patient_id=request.data.get("patient_id"),
        doctor_id=request.data.get("doctor_id"),
        notes=request.data.get("notes"),
        consultation_fee=request.data.get("consultation_fee", 0.00)
    )
    return Response({"message": "Clinical notes and fee recorded successfully ✅"})


@api_view(['GET'])
def get_notes(request, patient_id):
    records = DiagnosisRecord.objects.filter(patient_id=patient_id)
    data = [{"notes": r.notes, "date": r.created_at} for r in records]
    return Response(data)


# ============ TESTS ============

@api_view(['POST'])
def add_test(request):
    patient_id = request.data.get("patient_id")
    doctor_id = request.data.get("doctor_id")
    test_name = request.data.get("test_name")
    
    # Try to find cost in catalog
    from .models import TestCatalog
    cost = 0.00
    try:
        catalog_item = TestCatalog.objects.get(test_name__iexact=test_name)
        cost = catalog_item.price
    except TestCatalog.DoesNotExist:
        cost = 500.00 # Default cost if not in catalog
    
    Test.objects.create(
        patient_id=patient_id,
        doctor_id=doctor_id,
        test_name=test_name,
        cost=cost
    )
    return Response({"message": f"Test '{test_name}' added with cost ₹{cost}"})


@api_view(['GET'])
def get_tests(request, patient_id):
    records = Test.objects.filter(patient_id=patient_id)
    data = []
    for r in records:
        report_url = request.build_absolute_uri(r.report.url) if r.report else None
        data.append({
            "test_name": r.test_name,
            "result": r.result,
            "date": r.date,
            "report_url": report_url
        })
    return Response(data)


@api_view(['POST'])
def submit_result(request):
    try:
        patient_id = request.data.get("patient_id")
        test_name = request.data.get("test_name")
        result = request.data.get("result")
        cost_raw = request.data.get("cost")
        report_file = request.FILES.get("report") # Get file from request.FILES

        if not patient_id or not test_name:
            return Response({"error": "Patient ID and Test Name are required"}, status=400)

        # Get the test instance instead of updating via filter to handle FileField correctly
        try:
            test_obj = Test.objects.get(patient_id=patient_id, test_name=test_name)
        except Test.DoesNotExist:
            return Response({"error": "Test record not found"}, status=404)

        test_obj.result = result
        
        # Robust cost handling
        if cost_raw is not None and str(cost_raw).strip() != "":
            try:
                test_obj.cost = float(cost_raw)
            except (ValueError, TypeError):
                return Response({"error": "Invalid cost amount."}, status=400)

        # Update report if provided
        if report_file:
            test_obj.report = report_file

        test_obj.save()
        
        return Response({"message": f"Successfully updated '{test_name}' result and report."})
    except Exception as e:
        return Response({"error": f"Internal Server Error: {str(e)}"}, status=500)
    except Exception as e:
        return Response({"error": f"Internal Server Error: {str(e)}"}, status=500)




@api_view(['POST'])
def update_test_cost(request):
    try:
        patient_id = request.data.get("patient_id")
        test_name = request.data.get("test_name")
        new_cost = request.data.get("cost")
        
        Test.objects.filter(
            patient_id=patient_id,
            test_name=test_name
        ).update(cost=new_cost)
        
        return Response({"message": f"Cost for '{test_name}' updated to ₹{new_cost}"})
    except Exception as e:
        return Response({"error": str(e)}, status=400)


# ============ PRESCRIPTION ============

@api_view(['POST'])
def add_prescription(request):
    patient_id = int(request.data.get("patient_id"))
    doctor_id = request.data.get("doctor_id")

    Prescription.objects.create(
        patient_id=patient_id,
        doctor_id=doctor_id,
        medicine=request.data.get("medicine"),
        dosage=request.data.get("dosage"),
        duration=request.data.get("duration"),
        medication_schedule=request.data.get("medication_schedule")
    )

    return Response({"message": "Prescription added"})


@api_view(['GET'])
def get_prescriptions(request, patient_id):
    patient_id = int(patient_id)

    prescriptions = Prescription.objects.filter(patient_id=patient_id)

    return Response([
        {
            "id": p.id,
            "medicine": p.medicine,
            "dosage": p.dosage,
            "duration": p.duration,
            "medication_schedule": p.medication_schedule,
            "is_dispatched": p.is_dispatched
        }
        for p in prescriptions
    ])


# ============ MEDICINE PRICE ============

@api_view(['POST'])
def add_price(request):
    try:
        medicine_name = request.data.get("medicine")
        price_raw = request.data.get("price")

        if not medicine_name or price_raw is None or str(price_raw).strip() == "":
            return Response({"error": "Both medicine name and price are required"}, status=400)

        try:
            price_val = float(price_raw)
        except (ValueError, TypeError):
            return Response({"error": "Invalid price amount. Please enter a valid number."}, status=400)

        # Upsert logic: Update if exists, create if not
        obj, created = MedicinePrice.objects.update_or_create(
            medicine__iexact=medicine_name,
            defaults={'price': price_val, 'medicine': medicine_name}
        )
        
        return Response({
            "message": f"Price for '{medicine_name}' {'added' if created else 'updated'} successfully.",
            "price": str(price_val)
        })
    except Exception as e:
        return Response({"error": f"Failed to save price: {str(e)}"}, status=500)


@api_view(['GET'])
def get_prices(request):
    records = MedicinePrice.objects.all()
    data = [{"medicine": r.medicine, "price": str(r.price)} for r in records]
    return Response(data)


@api_view(['GET'])
def get_medicines(request):
    records = MedicinePrice.objects.all()
    data = [{"medicine": r.medicine, "price": str(r.price)} for r in records]
    return Response(data)

# ============ BILLING DETAILS ============

@api_view(['GET'])
def get_billing_details(request, patient_id):
    try:
        patient = Patient.objects.get(patient_id=patient_id)
        
        # 1. Doctor Consultation Fees (Manually entered per session)
        diagnosis_records = DiagnosisRecord.objects.filter(patient_id=patient_id)
        total_doctor_fees = sum(dr.consultation_fee for dr in diagnosis_records)
        doctor_details = []
        for dr in diagnosis_records:
            doc_name = "Medical Consultant"
            try:
                if dr.doctor_id:
                    doctor = Doctor.objects.get(doctor_id=dr.doctor_id)
                    doc_name = f"Dr. {doctor.name}"
            except Doctor.DoesNotExist:
                pass
            
            doctor_details.append({
                "name": doc_name,
                "fee": str(dr.consultation_fee),
                "date": dr.created_at.strftime("%Y-%m-%d")
            })

        # 2. Test Charges
        tests = Test.objects.filter(patient_id=patient_id)
        total_test_charges = sum(t.cost for t in tests)
        test_details = [{"name": t.test_name, "cost": str(t.cost), "result": t.result} for t in tests]

        # 3. Medicine Costs
        prescriptions = Prescription.objects.filter(patient_id=patient_id)
        medicine_costs = 0
        medicine_details = []
        for p in prescriptions:
            try:
                # Find the latest price for the medicine
                price_obj = MedicinePrice.objects.filter(medicine__iexact=p.medicine).first()
                if price_obj:
                    cost = price_obj.price
                    medicine_costs += cost
                    medicine_details.append({"medicine": p.medicine, "cost": str(cost)})
                else:
                    medicine_details.append({"medicine": p.medicine, "cost": "0.00 (Pending)"})
            except Exception:
                medicine_details.append({"medicine": p.medicine, "cost": "0.00 (Error)"})

        total_bill = total_doctor_fees + total_test_charges + medicine_costs

        return Response({
            "patient_name": patient.name,
            "patient_id": patient.patient_id,
            "doctor_fees": str(total_doctor_fees),
            "doctor_details": doctor_details,
            "test_charges": str(total_test_charges),
            "test_details": test_details,
            "medicine_costs": str(medicine_costs),
            "medicine_details": medicine_details,
            "total_bill": str(total_bill)
        })

    except Patient.DoesNotExist:
        return Response({"error": "Patient not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)
# ============ ADDITIONAL DASHBOARD APIs ============

@api_view(['GET'])
def get_available_doctors(request):
    doctors = Doctor.objects.all()
    serializer = DoctorSerializer(doctors, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_patient_history(request, patient_id):
    try:
        patient = Patient.objects.get(patient_id=patient_id)
        notes = DiagnosisRecord.objects.filter(patient_id=patient_id).order_by('-created_at')
        tests = Test.objects.filter(patient_id=patient_id).order_by('-date')
        prescriptions = Prescription.objects.filter(patient_id=patient_id).order_by('-created_at')
        
        formatted_tests = []
        for t in tests:
            report_url = request.build_absolute_uri(t.report.url) if t.report else None
            formatted_tests.append({
                "test_name": t.test_name,
                "result": t.result,
                "cost": str(t.cost),
                "date": t.date,
                "report_url": report_url
            })

        return Response({
            "patient": PatientSerializer(patient).data,
            "notes": [{"notes": n.notes, "date": n.created_at} for n in notes],
            "tests": formatted_tests,
            "prescriptions": [{"id": p.id, "medicine": p.medicine, "dosage": p.dosage, "duration": p.duration, "date": p.created_at, "is_dispatched": p.is_dispatched} for p in prescriptions]
        })
    except Patient.DoesNotExist:
        return Response({"error": "Patient not found"}, status=404)


#-----------------Chatbot--------------
@api_view(['POST'])
def chatbot(request):
    message = request.data.get("message", "").lower()

    if "services" in message:
        reply = "We provide OPD, IPD, Pharmacy, Diagnosis, Emergency services."

    elif "hospital" in message:
        reply = "City Hospital is a multi-specialty hospital located in the heart of the city. It is equipped with state-of-the-art medical facilities and a team of experienced doctors."

    elif "doctor" in message:
        reply = "We have general physicians, cardiologists, neurologists, and more."

    elif "appointment" in message:
        reply = "You can book an appointment by calling +91-9876543210."
    
    elif "fee" in message:
        reply = "The fee for a general physician is Rs. 750."
    
    elif "fecility" in message:
        reply = "We have general physicians, cardiologists, neurologists, and more."

    elif "timing" in message:
        reply = "Hospital is open from 8 AM to 10 PM. Emergency is 24/7."

    elif "doctor" in message:
        reply = "We have general physicians, cardiologists, neurologists, and more."

    elif "pharmacy" in message:
        reply = "Pharmacy is available inside the hospital from 9 AM to 9 PM."

    elif "diagnosis" in message or "lab" in message:
        reply = "We provide blood tests, scans, and lab services."

    elif "emergency" in message:
        reply = "Emergency services are available 24/7."

    elif "contact" in message:
        reply = "You can contact us at +91-9876543210."

    else:
        reply = "Sorry, I didn’t understand. Please ask about services, timings, or departments."

    return Response({"reply": reply})

# views.py



# ─────────────────────────────────────────
# Medical Knowledge Base
# ─────────────────────────────────────────

MEDICAL_KB = [
    (
        ['hypertension', 'high blood pressure', 'high bp', 'htn'],
        "Hypertension",
        "ACE Inhibitors · ARBs · Calcium Channel Blockers · Thiazide Diuretics · Beta-Blockers",
        "Amlodipine 5–10 mg OD\nEnalapril 5–20 mg BD\nLosartan 50–100 mg OD\nHydrochlorothiazide 12.5–25 mg OD\nMetoprolol 25–100 mg BD",
        "Monitor BP weekly until stable. ACE inhibitors: watch for dry cough → switch to ARB. Avoid ACE/ARB in pregnancy. Check serum creatinine & K⁺ at baseline and 1–2 weeks after starting."
    ),
    (
        ['diabetes', 'blood sugar', 'hyperglycemia', 'diabetic', 'type 2', 'dm2'],
        "Type 2 Diabetes Mellitus",
        "Biguanides (first-line) · Sulfonylureas · DPP-4 Inhibitors · SGLT-2 Inhibitors · GLP-1 Agonists · Insulin (if needed)",
        "Metformin 500–2000 mg/day (with meals)\nGlibenclamide 2.5–20 mg/day\nSitagliptin 100 mg OD\nEmpagliflozin 10–25 mg OD\nInsulin Glargine (basal) if HbA1c > 10%",
        "Monitor HbA1c every 3 months. Metformin contraindicated if eGFR < 30. Hypoglycaemia risk with sulfonylureas — educate patient. SGLT-2 inhibitors: risk of UTI, monitor renal function."
    ),
    (
        ['fever', 'pyrexia', 'high temperature', 'febrile'],
        "Fever / Pyrexia",
        "Antipyretics · NSAIDs",
        "Paracetamol 500–1000 mg every 6–8 h (max 4 g/day)\nIbuprofen 400 mg every 8 h (with food)\nNimesulide 100 mg BD (short-term, adults only)",
        "Do NOT exceed 4 g Paracetamol/day (hepatotoxic). Ibuprofen: avoid in renal impairment, peptic ulcer, last trimester pregnancy. Investigate cause of fever if > 3 days."
    ),
    (
        ['infection', 'bacterial', 'antibiotic', 'pneumonia', 'uti', 'urinary', 'sepsis', 'wound', 'cellulitis'],
        "Bacterial Infection",
        "Penicillins · Cephalosporins · Macrolides · Fluoroquinolones · Nitrofurantoin (UTI)",
        "Amoxicillin 500 mg TID × 5–7 days\nAmoxicillin-Clavulanate 625 mg BD × 7 days\nAzithromycin 500 mg OD × 5 days (atypicals)\nCiprofloxacin 500 mg BD × 7 days\nNitrofurantoin 100 mg BD × 5 days (uncomplicated UTI)",
        "Culture & sensitivity BEFORE starting antibiotics if possible. Always complete the full course. Check allergy history. Avoid fluoroquinolones in pregnancy and children. Reassess in 48–72 h."
    ),
    (
        ['pain', 'analgesic', 'inflammation', 'arthritis', 'joint pain', 'back pain', 'muscle pain'],
        "Pain / Inflammation",
        "NSAIDs · COX-2 Inhibitors · Simple Analgesics · Opioids (severe, specialist)",
        "Paracetamol 500–1000 mg TID (mild pain)\nIbuprofen 400–600 mg TID with food (moderate)\nDiclofenac 50 mg BD with PPI cover\nCelecoxib 100–200 mg BD (GI-sensitive patients)\nTramadol 50–100 mg every 6–8 h (moderate-severe)",
        "Give NSAIDs with PPI (Omeprazole 20 mg) to protect stomach. Avoid long-term NSAID use. Monitor renal function. Opioids only under specialist supervision. Physiotherapy for musculoskeletal pain."
    ),
    (
        ['asthma', 'bronchospasm', 'wheeze', 'copd', 'shortness of breath', 'breathless', 'respiratory'],
        "Asthma / COPD",
        "SABA (rescue) · LABA · Inhaled Corticosteroids (ICS) · Anticholinergics · Leukotriene Antagonists",
        "Salbutamol inhaler 100 mcg PRN (rescue)\nBudesonide inhaler 200–400 mcg BD (ICS, controller)\nFormoterol 6–12 mcg BD (LABA)\nTiotropium 18 mcg OD (COPD maintenance)\nMontelukast 10 mg OD (adjunct)",
        "Correct inhaler technique is critical — demonstrate to patient. Rinse mouth after ICS to prevent oral candidiasis. Avoid beta-blockers in asthma. Provide written Asthma Action Plan. Oxygen therapy if SpO₂ < 92%."
    ),
    (
        ['depression', 'anxiety', 'mental health', 'psychiatr', 'panic', 'stress', 'mood', 'insomnia', 'sleep'],
        "Depression / Anxiety / Mental Health",
        "SSRIs (first-line) · SNRIs · Benzodiazepines (short-term) · Tricyclics · Z-drugs (insomnia)",
        "Sertraline 50–200 mg/day (depression, anxiety)\nEscitalopram 10–20 mg/day\nFluoxetine 20–60 mg/day\nVenlafaxine 75–225 mg/day (SNRI)\nAlprazolam 0.25–0.5 mg TID (anxiety, short-term only)",
        "SSRIs take 2–4 weeks for full effect. Monitor for suicidal ideation in first weeks. Benzodiazepines: high dependence risk — limit to < 2–4 weeks. Refer for Cognitive Behavioural Therapy (CBT). Never stop antidepressants abruptly."
    ),
    (
        ['gastric', 'acid', 'ulcer', 'gerd', 'reflux', 'heartburn', 'stomach', 'acidity', 'peptic', 'gastritis'],
        "Gastric / Acid-Related Disorders",
        "Proton Pump Inhibitors (PPIs) · H2 Blockers · Antacids · Prokinetics",
        "Omeprazole 20–40 mg OD (30 min before breakfast)\nPantoprazole 40 mg OD\nRanitidine 150 mg BD\nAntacid suspension 10 mL TID after meals\nDomperidone 10 mg TID before meals (prokinetic)",
        "Take PPIs 30 min before meals for best effect. Long-term PPI use: risk of hypomagnesaemia, B12 deficiency, fractures. Test for H. pylori if peptic ulcer — triple therapy if positive. Lifestyle: avoid spicy food, caffeine, alcohol, late meals."
    ),
    (
        ['thyroid', 'hypothyroid', 'hyperthyroid', 'tsh', 'goitre'],
        "Thyroid Disorders",
        "Hypothyroidism: Levothyroxine · Hyperthyroidism: Thionamides · Beta-blockers (symptom relief)",
        "Levothyroxine 25–150 mcg OD (hypothyroid — fasting, 30 min before food)\nCarbimazole 5–40 mg/day (hyperthyroid)\nPropylthiouracil 100–300 mg/day (alternative)\nPropranolol 10–40 mg BD (symptom relief in hyperthyroid)",
        "Check TSH every 6–8 weeks when initiating/adjusting Levothyroxine. Start low in elderly and cardiac patients. Carbimazole: monitor CBC (agranulocytosis risk). Radioactive iodine or surgery for definitive hyperthyroid treatment."
    ),
    (
        ['malaria', 'dengue', 'typhoid', 'tropical', 'mosquito', 'plasmodium'],
        "Tropical Infections (Malaria / Dengue / Typhoid)",
        "Malaria: Artemisinin Combination Therapy · Dengue: Supportive · Typhoid: Fluoroquinolones/Cephalosporins",
        "Artemether-Lumefantrine (AL) BD × 3 days (uncomplicated malaria)\nChloroquine (P. vivax) + Primaquine (check G6PD first)\nCeftriaxone 1–2 g IV OD × 7–10 days (typhoid)\nParacetamol for fever in dengue (AVOID NSAIDs/Aspirin in dengue)",
        "Confirm malaria species with RDT/smear before treatment. Dengue: monitor platelet count daily — transfuse if < 10,000. AVOID aspirin/NSAIDs in dengue (bleeding risk). Typhoid: drug sensitivity testing recommended."
    ),
]


# ─────────────────────────────────────────
# Core Matching Logic
# ─────────────────────────────────────────

def find_matches(query: str) -> list:
    """
    Returns all KB entries whose keyword list has at least one match
    with the lowercased query. Sorted by match count (best first).
    """
    query_lower = query.lower()
    results = []

    for entry in MEDICAL_KB:
        keywords, condition, drug_classes, dosages, clinical_notes = entry
        matched_keywords = [kw for kw in keywords if kw in query_lower]
        if matched_keywords:
            results.append({
                "condition": condition,
                "drug_classes": drug_classes,
                "dosages": dosages,
                "clinical_notes": clinical_notes,
                "matched_keywords": matched_keywords,
                "match_score": len(matched_keywords),
            })

    # Best match first
    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results


def format_suggestion(match: dict) -> dict:
    """Formats a single KB match into a clean API response object."""
    return {
        "condition": match["condition"],
        "drug_classes": match["drug_classes"],
        "dosages": [line.strip() for line in match["dosages"].split("\n") if line.strip()],
        "clinical_notes": match["clinical_notes"],
        "matched_keywords": match["matched_keywords"],
    }


# ─────────────────────────────────────────
# API Views
# ─────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def chatbot_suggest(request):
    """
    POST /api/chatbot/suggest/

    Request body (JSON):
        { "query": "patient has high bp and diabetes" }

    Response (JSON):
        {
            "query": "patient has high bp and diabetes",
            "match_count": 2,
            "suggestions": [
                {
                    "condition": "Hypertension",
                    "drug_classes": "ACE Inhibitors · ARBs ...",
                    "dosages": ["Amlodipine 5–10 mg OD", ...],
                    "clinical_notes": "Monitor BP weekly ...",
                    "matched_keywords": ["high bp"]
                },
                ...
            ],
            "disclaimer": "For qualified medical professionals only. Always apply clinical judgment."
        }
    """
    try:
        body = json.loads(request.body)
    except (json.JSONDecodeError, ValueError):
        return JsonResponse({"error": "Invalid JSON body."}, status=400)

    query = body.get("query", "").strip()
    if not query:
        return JsonResponse({"error": "'query' field is required and must not be empty."}, status=400)

    if len(query) > 500:
        return JsonResponse({"error": "'query' must be under 500 characters."}, status=400)

    matches = find_matches(query)
    suggestions = [format_suggestion(m) for m in matches]

    return JsonResponse({
        "query": query,
        "match_count": len(suggestions),
        "suggestions": suggestions,
        "disclaimer": (
            "For qualified medical professionals only. "
            "Always apply clinical judgment and consult current guidelines."
        ),
    }, status=200)


@require_http_methods(["GET"])
def chatbot_conditions(request):
    """
    GET /api/chatbot/conditions/

    Returns all supported conditions and their trigger keywords.
    Useful for UI autocomplete / help text.
    """
    conditions = [
        {
            "condition": entry[1],
            "keywords": entry[0],
        }
        for entry in MEDICAL_KB
    ]
    return JsonResponse({"conditions": conditions}, status=200)


@require_http_methods(["GET"])
def chatbot_health(request):
    """
    GET /api/chatbot/health/

    Simple liveness check.
    """
    return JsonResponse({
        "status": "ok",
        "kb_entries": len(MEDICAL_KB),
    }, status=200)


@api_view(['POST'])
def dispatch_prescription(request, prescription_id):
    try:
        prescription = Prescription.objects.get(id=prescription_id)
        prescription.is_dispatched = True
        prescription.save()
        return Response({"message": f"Medicine '{prescription.medicine}' marked as dispatched. ✅"})
    except Prescription.DoesNotExist:
        return Response({"error": "Prescription not found"}, status=404)


@api_view(['POST'])
def upload_report(request):
    file = request.FILES.get('file')
    if not file:
        return Response({"error": "No file provided"}, status=400)

    report = Report.objects.create(
        file=file,
        original_name=file.name
    )

    url = request.build_absolute_uri(report.file.url)
    return Response({"url": url, "id": report.id}, status=201)    