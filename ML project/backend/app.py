import os
from dotenv import load_dotenv
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash
from bson.objectid import ObjectId
from datetime import datetime, timedelta
import json
import re
import importlib

load_dotenv() # Load environment variables from .env

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
gemini_model = None
if GEMINI_API_KEY:
    try:
        from google import genai as google_genai
        gemini_client = google_genai.Client(api_key=GEMINI_API_KEY)
        gemini_model = "gemini-1.5-flash"
        print("Gemini AI configured successfully")
    except Exception as e:
        print(f"Gemini setup failed: {e}")
        gemini_client = None
else:
    gemini_client = None
    print("Gemini API key not configured, using fallback analysis")

app = Flask(__name__)
CORS(app, origins="*", allow_headers=["Content-Type", "Authorization"],
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])

# MongoDB Setup
import certifi
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/course-platform')
try:
    print(f"Connecting to MongoDB at {MONGO_URI}...")
    client = MongoClient(
        MONGO_URI,
        tlsAllowInvalidCertificates=True,
        serverSelectionTimeoutMS=10000
    )
    client.server_info()
    try:
        db = client.get_database()
    except Exception:
        db = client['course-platform']
    print("MongoDB Connected Successfully")
except Exception as e:
    print(f"MongoDB Connection Failed: {e}")
    client = MongoClient()
    db = client['course-platform']

def serialize_doc(doc):
    if not doc: return None
    doc["id"] = str(doc.pop("_id"))
    if "password" in doc: del doc["password"]
    return doc

# Load ML Models
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'model')
try:
    job_model = joblib.load(os.path.join(MODEL_DIR, 'job_recommendation_model.pkl'))
    intern_model = joblib.load(os.path.join(MODEL_DIR, 'internship_recommendation_model.pkl'))
    vectorizer = joblib.load(os.path.join(MODEL_DIR, 'vectorizer.pkl'))
    encoder = joblib.load(os.path.join(MODEL_DIR, 'label_encoder.pkl'))
except Exception as e:
    print(f"Model loading error: {e}")
    job_model, intern_model, vectorizer, encoder = None, None, None, None

# Initialize default users
def init_default_users():
    if not db.users.find_one({"email": "admin@example.com"}):
        db.users.insert_one({
            "name": "System Admin",
            "email": "admin@example.com",
            "password": generate_password_hash("admin123"),
            "role": "admin",
            "createdAt": datetime.now().isoformat()
        })
    if not db.users.find_one({"email": "hr@example.com"}):
        db.users.insert_one({
            "name": "Default HR",
            "email": "hr@example.com",
            "password": generate_password_hash("hr123"),
            "role": "employer",
            "company": "Default Company",
            "createdAt": datetime.now().isoformat()
        })
    if not db.users.find_one({"email": "student@example.com"}):
        db.users.insert_one({
            "name": "Default Student",
            "email": "student@example.com",
            "password": generate_password_hash("student123"),
            "role": "student",
            "skills": ["python", "react"],
            "areasOfInterest": ["web development"],
            "createdAt": datetime.now().isoformat()
        })
init_default_users()

# Seed default internships - clear any old/incomplete data first
try:
    db.internships.delete_many({})  # Clear old entries
except:
    pass

sample_internships = [
    {
        'title': 'AI/ML Intern',
        'company': 'TechBridge Labs',
        'skills': ['Python', 'Machine Learning', 'Data Analysis', 'TensorFlow'],
        'location': 'Bangalore',
        'duration': '3 months',
        'deadline': '2025-12-15',
        'type': 'Internship',
        'mode': 'Remote',
        'stipend': '20,000/month',
        'description': 'Work on building ML models and analyzing large datasets.',
        'status': 'active'
    },
    {
        'title': 'Frontend Development Intern',
        'company': 'Creative Labs',
        'skills': ['React', 'JavaScript', 'HTML', 'CSS'],
        'location': 'Mumbai',
        'duration': '4 months',
        'deadline': '2025-11-30',
        'type': 'Internship',
        'mode': 'Hybrid',
        'stipend': '18,000/month',
        'description': 'Build engaging UI components for web applications.',
        'status': 'active'
    },
    {
        'title': 'Backend Developer Intern',
        'company': 'DataCore Solutions',
        'skills': ['Node.js', 'Python', 'MongoDB', 'REST API'],
        'location': 'Pune',
        'duration': '3 months',
        'deadline': '2025-12-10',
        'type': 'Internship',
        'mode': 'Remote',
        'stipend': '22,000/month',
        'description': 'Develop and maintain APIs for cloud-based applications.',
        'status': 'active'
    },
    {
        'title': 'Cloud Intern',
        'company': 'Nimbus Cloud',
        'skills': ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
        'location': 'Hyderabad',
        'duration': '3 months',
        'deadline': '2025-12-20',
        'type': 'Internship',
        'mode': 'Remote',
        'stipend': '24,000/month',
        'description': 'Assist in deploying containerized applications using cloud tools.',
        'status': 'active'
    }
]
db.internships.insert_many(sample_internships)


def get_recommendations_from_model(skills_text, city_filter='', skill_filter=''):
    if not vectorizer or not job_model:
        # Fallback to simple logic if models missing
        predicted_role = skills_text.split(',')[0].strip() if skills_text else "Developer"
    else:
        try:
            X_test = vectorizer.transform([skills_text])
            prediction = job_model.predict(X_test)[0]
            predicted_role = encoder.inverse_transform([prediction])[0] if encoder else str(prediction)
        except:
            predicted_role = "Software Engineer"

    # Match against live internships in the database
    try:
        internships_cursor = list(db.internships.find({}))
        all_matches = []
        student_skills = [s.strip().lower() for s in skills_text.split(',')] if skills_text else []
        for intern in internships_cursor:
            intern_skills = [str(s).lower() for s in intern.get("skills", [])]
            overlap = set(student_skills).intersection(set(intern_skills))
            skill_score = (len(overlap) / max(1, len(intern_skills))) * 80
            role_bonus = 20 if predicted_role.lower() in intern.get("title", "").lower() else 0
            intern_data = serialize_doc(intern)
            if intern_data:
                intern_data["matchScore"] = round(min(100, skill_score + role_bonus))
                all_matches.append(intern_data)
        all_matches.sort(key=lambda x: x.get("matchScore", 0), reverse=True)
        if city_filter:
            all_matches = [m for m in all_matches if city_filter.lower() in m.get("location", "").lower()]
        if skill_filter:
            sf_list = [s.strip().lower() for s in skill_filter.split(',')]
            all_matches = [m for m in all_matches if any(s in [sk.lower() for sk in m.get("skills", [])] for s in sf_list)]
        return all_matches[:20]
    except Exception as e:
        print(f"Extraction Error: {e}")
        return []

# Authentication Routes
@app.route('/api/auth/student/register', methods=['POST'])
def register_student():
    data = request.json
    if db.users.find_one({"email": data.get("email")}):
        return jsonify({"message": "Email already exists"}), 400
    
    new_student = {
        "name": data.get("name"),
        "email": data.get("email"),
        "password": generate_password_hash(data.get("password")),
        "role": "student",
        "skills": data.get("skills", []),
        "areasOfInterest": data.get("areasOfInterest", []),
        "createdAt": datetime.now().isoformat()
    }
    result = db.users.insert_one(new_student)
    user = db.users.find_one({"_id": result.inserted_id})
    return jsonify({"message": "Student registered successfully", "user": serialize_doc(user)}), 201

@app.route('/api/auth/student/login', methods=['POST'])
def login_student():
    data = request.json
    user = db.users.find_one({"email": data.get("email"), "role": "student"})
    if user and check_password_hash(user["password"], data.get("password")):
        return jsonify({"message": "Login successful", "user": serialize_doc(user)})
    return jsonify({"message": "Invalid credentials"}), 401

@app.route('/api/auth/employer/register', methods=['POST'])
def register_employer():
    data = request.json
    if db.users.find_one({"email": data.get("email")}):
        return jsonify({"message": "Email already exists"}), 400
    
    new_employer = {
        "name": data.get("name"),
        "email": data.get("email"),
        "password": generate_password_hash(data.get("password")),
        "role": "employer",
        "company": data.get("companyName"),
        "createdAt": datetime.now().isoformat()
    }
    result = db.users.insert_one(new_employer)
    user = db.users.find_one({"_id": result.inserted_id})
    return jsonify({"message": "Employer registered successfully", "user": serialize_doc(user)}), 201

@app.route('/api/auth/employer/login', methods=['POST'])
def login_employer():
    data = request.json
    user = db.users.find_one({"email": data.get("email"), "role": "employer"})
    if user and check_password_hash(user["password"], data.get("password")):
        return jsonify({"message": "Login successful", "user": serialize_doc(user)})
    return jsonify({"message": "Invalid credentials"}), 401

@app.route('/api/auth/admin/register', methods=['POST'])
def register_admin():
    data = request.json
    
    # Check if admin registration is allowed (you might want to add a secret key or invitation system)
    admin_secret = data.get('adminSecret')
    if admin_secret != 'ADMIN_REGISTER_SECRET_2024':  # Change this to a secure secret
        return jsonify({"message": "Invalid admin registration secret"}), 403
    
    if db.users.find_one({"email": data.get("email")}):
        return jsonify({"message": "Email already exists"}), 400
    
    new_admin = {
        "name": data.get("name"),
        "email": data.get("email"),
        "password": generate_password_hash(data.get("password")),
        "role": "admin",
        "createdAt": datetime.now().isoformat()
    }
    result = db.users.insert_one(new_admin)
    user = db.users.find_one({"_id": result.inserted_id})
    return jsonify({"message": "Admin registered successfully", "user": serialize_doc(user)}), 201

@app.route('/api/auth/admin/login', methods=['POST'])
def login_admin():
    data = request.json
    user = db.users.find_one({"email": data.get("email"), "role": "admin"})
    if user and check_password_hash(user["password"], data.get("password")):
        return jsonify({"message": "Login successful", "user": serialize_doc(user)})
    return jsonify({"message": "Invalid credentials"}), 401

# Dashboard Route
@app.route('/api/student/dashboard/<student_id>', methods=['GET'])
def get_dashboard_stats(student_id):
    user = db.users.find_one({"_id": ObjectId(student_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    skills = ", ".join(user.get("skills", []))
    recommendations = get_recommendations_from_model(skills) if skills else []
    avg_match = sum([r.get("matchScore", 0) for r in recommendations]) / len(recommendations) if recommendations else 0
    
    return jsonify({
        "avgMatchScore": round(avg_match, 1),
        "totalRecommendations": len(recommendations),
        "topRecommendations": recommendations[:6]
    })

# Student Routes
@app.route('/api/student/profile/<id>', methods=['GET', 'PUT'])
def student_profile(id):
    if request.method == 'GET':
        user = db.users.find_one({"_id": ObjectId(id)})
        return jsonify(serialize_doc(user) if user else {})
    else:
        data = request.json
        # Normalize nested profileDetails from frontend
        if "profileDetails" in data and isinstance(data["profileDetails"], dict):
            details = data["profileDetails"]
            for key in ["name", "email", "skills", "interests", "location", "college", "year"]:
                if key in details:
                    data[key] = details[key]
        
        db.users.update_one({"_id": ObjectId(id)}, {"$set": data})
        updated_user = db.users.find_one({"_id": ObjectId(id)})
        return jsonify({"message": "Profile updated", "profile": serialize_doc(updated_user)})

@app.route('/api/student/recommendations', methods=['GET'])
def get_recommendations():
    student_id = request.args.get('studentId')
    city = request.args.get('city', '')
    skills_filter = request.args.get('skills', '')
    
    user = None
    if student_id:
        try:
            user = db.users.find_one({"_id": ObjectId(student_id)})
        except Exception:
            user = None

    if user:
        skills = ", ".join(user.get("skills", []))
    else:
        fallback_skills = [s.strip() for s in skills_filter.split(',') if s.strip()]
        skills = ", ".join(fallback_skills)

    ai_recs = get_recommendations_from_model(skills, city, skills_filter)
    return jsonify(ai_recs)

@app.route('/api/student/ats-check', methods=['POST'])
def ats_check():
    student_id = None
    resume_text = ''

    if request.files.get('resume'):
        uploaded_file = request.files['resume']
        student_id = request.form.get('studentId')
        filename = uploaded_file.filename.lower()

        try:
            if filename.endswith('.pdf'):
                try:
                    fitz = importlib.import_module('fitz')
                    pdf_bytes = uploaded_file.read()
                    pdf_document = fitz.open(stream=pdf_bytes, filetype='pdf')
                    pages_text = [page.get_text() for page in pdf_document if page.get_text()]
                    resume_text = '\n'.join(pages_text)
                except Exception:
                    uploaded_file.seek(0)
                    resume_text = uploaded_file.read().decode('utf-8', errors='ignore')
            elif filename.endswith('.txt'):
                resume_text = uploaded_file.read().decode('utf-8', errors='ignore')
            elif filename.endswith('.docx'):
                import zipfile, io as sio, re as re2
                content = uploaded_file.read()
                with zipfile.ZipFile(sio.BytesIO(content)) as z:
                    if 'word/document.xml' in z.namelist():
                        xml_content = z.read('word/document.xml').decode('utf-8', errors='ignore')
                        resume_text = re2.sub(r'<[^>]+>', ' ', xml_content)
                    else:
                        resume_text = content.decode('utf-8', errors='ignore')
            else:
                resume_text = uploaded_file.read().decode('utf-8', errors='ignore')
        except Exception as e:
            resume_text = uploaded_file.read().decode('utf-8', errors='ignore')
    elif request.is_json:
        data = request.json
        resume_text = data.get('resumeText', '')
        student_id = data.get('studentId')
    else:
        return jsonify({'error': 'No resume provided'}), 400

    if not resume_text or len(resume_text.strip()) < 20:
        return jsonify({'error': 'Could not extract text from the resume. Please try a TXT file or paste the text.'}), 400

    resume_text_lower = resume_text.lower()
    keywords = [
        'python', 'react', 'node.js', 'nodejs', 'machine learning', 'data analysis', 'tensorflow', 'pytorch',
        'sql', 'mongodb', 'docker', 'kubernetes', 'aws', 'azure', 'git', 'javascript', 'html', 'css',
        'java', 'c++', 'c#', 'django', 'flask', 'fastapi', 'pandas', 'numpy', 'scikit-learn', 'linux',
        'rest api', 'api', 'microservices', 'nlp', 'computer vision', 'deep learning', 'statistics',
        'communication', 'leadership', 'teamwork', 'problem solving', 'project management'
    ]

    found_skills = []
    for keyword in keywords:
        if keyword in resume_text_lower:
            found_skills.append(keyword)
    missing_skills = [keyword for keyword in keywords if keyword not in found_skills][:8]

    structure_score = 0
    if 'experience' in resume_text_lower or 'work' in resume_text_lower or 'employment' in resume_text_lower:
        structure_score += 25
    if 'education' in resume_text_lower or 'degree' in resume_text_lower or 'university' in resume_text_lower or 'college' in resume_text_lower:
        structure_score += 25
    if 'skills' in resume_text_lower or 'technologies' in resume_text_lower:
        structure_score += 25
    if 'projects' in resume_text_lower or 'internship' in resume_text_lower:
        structure_score += 25

    raw_skill_points = min(len(found_skills), 12) * 6
    score = min(100, max(45, raw_skill_points + structure_score))
    if score > 95:
        score = 95
    if not found_skills:
        score = max(score, 45)

    strengths = []
    weaknesses = []
    suggestions = []

    if structure_score >= 75:
        strengths.append('Well-structured resume format with core sections')
    else:
        weaknesses.append('Resume structure could be improved with clear Experience/Education/Skills/Projects sections')
        suggestions.append('Add explicit sections for Education, Experience, Skills, and Projects')

    if len(found_skills) >= 5:
        strengths.append('Strong relevant technical keywords detected')
    else:
        weaknesses.append('Resume needs more domain-relevant keywords')
        suggestions.append('Include more role-specific keywords like Python, React, AWS or Machine Learning')

    if 'leadership' in resume_text_lower or 'teamwork' in resume_text_lower:
        strengths.append('Soft skills are described well')

    if score < 60:
        suggestions.append('Quantify achievements with numbers and action verbs')

    response_payload = {
        'score': score,
        'strengths': strengths or ['Good start — keep refining your resume.'],
        'weaknesses': weaknesses or ['Resume can still be improved further with more keywords and structure.'],
        'suggestions': suggestions or [
            'Review your resume for clarity, keywords, and measurable results.',
            'Use clear headings and consistent formatting.'
        ],
        'keywords': {
            'found': found_skills,
            'missing': missing_skills
        },
        'keyword_density': int(min(100, (len(found_skills) / len(keywords)) * 100)),
        'structure_score': structure_score
    }

    if student_id:
        try:
            db.users.update_one({'_id': ObjectId(student_id)}, {'$set': {'atsScore': score}})
            if found_skills:
                db.users.update_one({'_id': ObjectId(student_id)}, {'$addToSet': {'skills': {'$each': found_skills}}})
        except Exception:
            pass

    return jsonify(response_payload)


    # Comprehensive keyword database with categories and weights
    keyword_database = {
        'programming_languages': {
            'python': 8, 'java': 8, 'javascript': 8, 'typescript': 7, 'c++': 7, 'c#': 7,
            'php': 6, 'ruby': 6, 'go': 7, 'rust': 7, 'swift': 7, 'kotlin': 7, 'scala': 6
        },
        'web_technologies': {
            'html': 5, 'css': 5, 'react': 8, 'angular': 8, 'vue': 7, 'node.js': 8,
            'express': 7, 'django': 8, 'flask': 7, 'spring': 8, 'laravel': 6, 'jquery': 4
        },
        'databases': {
            'sql': 7, 'mysql': 7, 'postgresql': 8, 'mongodb': 8, 'redis': 7,
            'oracle': 6, 'sqlite': 5, 'cassandra': 6, 'elasticsearch': 6
        },
        'cloud_platforms': {
            'aws': 9, 'azure': 9, 'gcp': 9, 'docker': 8, 'kubernetes': 9,
            'terraform': 7, 'jenkins': 6, 'github actions': 6, 'ci/cd': 7
        },
        'data_science': {
            'machine learning': 9, 'data science': 8, 'pandas': 7, 'numpy': 7,
            'scikit-learn': 8, 'tensorflow': 9, 'pytorch': 9, 'jupyter': 5,
            'tableau': 6, 'power bi': 6, 'statistics': 7
        },
        'soft_skills': {
            'agile': 6, 'scrum': 6, 'leadership': 5, 'communication': 5,
            'teamwork': 5, 'problem solving': 6, 'project management': 6
        },
        'tools': {
            'git': 7, 'github': 6, 'linux': 6, 'bash': 5, 'vscode': 4,
            'intellij': 4, 'postman': 4, 'figma': 4
        }
    }
    
    analysis_results = None
    
    # Try Gemini AI Analysis with improved prompt
    if gemini_model:
        try:
            prompt = f"""
            Analyze the following resume text for an ATS (Applicant Tracking System) compatibility check.
            CRITICAL: You MUST return ONLY valid JSON and absolutely NO MARKDOWN formatting, NO markdown blocks like ```json.
            Just the raw JSON object.
            
            Format exactly like this:
            {{
                "score": <number 0-100 based on keyword relevance, structure, and industry standards>,
                "strengths": [<top 3 strengths of the resume>],
                "weaknesses": [<top 3 areas for improvement>],
                "suggestions": [<top 5 actionable improvement suggestions>],
                "extracted_skills": [<all technical and soft skills found in the resume>],
                "keyword_density": <number 0-100 indicating how well keywords are distributed>,
                "structure_score": <number 0-100 for resume structure and formatting>
            }}
            
            Evaluate based on:
            - Technical skills relevance
            - Industry-standard keywords
            - Resume structure and clarity
            - Experience level indicators
            - Education and certifications
            
            Resume Text:
            {resume_text}
            """
            response = gemini_model.generate_content(prompt)
            text = response.text.strip()
            
            # Clean up potential markdown formatting that Gemini might still output
            if text.startswith('```json'): text = text[7:]
            if text.startswith('```'): text = text[3:]
            if text.endswith('```'): text = text[:-3]
            text = text.strip()
            
            import json
            import re
            json_match = re.search(r'\{.*\}', text, re.DOTALL)
            if json_match:
                analysis_results = json.loads(json_match.group())
            else:
                analysis_results = json.loads(text)
        except Exception as e:
            print(f"Gemini Analysis Error: {e}")

    # Enhanced Fallback Analysis
    if not analysis_results:
        print("Using Fallback ATS Analysis")
        resume_text_lower = resume_text.lower()
        import re
        # Pad with spaces to make word boundary matching easier
        padded_text = f" {resume_text_lower} "
        padded_text = re.sub(r'[^\w\s]', ' ', padded_text)
        
        found_skills = []
        found_categories = set()
        
        for category, skills in keyword_database.items():
            for skill in skills.keys():
                skill_padded = f" {skill.lower()} "
                if skill_padded in padded_text:
                    found_skills.append(skill.title())
                    found_categories.add(category)
        
        # A good resume might hit 10-15 keywords. Max out the score at 12 keywords.
        keyword_score = min(100, (len(found_skills) / 12) * 100)
        
        # Structure analysis
        structure_score = 0
        if 'experience' in resume_text_lower or 'work' in resume_text_lower or 'employment' in resume_text_lower: structure_score += 25
        if 'education' in resume_text_lower or 'degree' in resume_text_lower or 'university' in resume_text_lower or 'college' in resume_text_lower: structure_score += 25
        if 'skills' in resume_text_lower or 'technologies' in resume_text_lower: structure_score += 25
        if 'projects' in resume_text_lower: structure_score += 25
        
        # Final score calculation with weights
        final_score = (keyword_score * 0.6) + (structure_score * 0.4)
        final_score = min(100, max(0, final_score))
        
        # Generate strengths and weaknesses based on analysis
        strengths = []
        weaknesses = []
        
        if keyword_score > 70: strengths.append("Strong technical skill representation")
        elif keyword_score > 40: strengths.append("Good foundation of technical skills")
        else: weaknesses.append("Limited technical skill keywords found")
        
        if structure_score > 75: strengths.append("Well-structured resume format with core sections")
        else: weaknesses.append("Resume structure could be improved (add Education/Experience/Projects/Skills)")
        
        if len(found_skills) >= 8: strengths.append("Diverse skill set demonstrated")
        elif len(found_skills) < 4: weaknesses.append("Consider adding more technical keywords relevant to the industry")
        
        if len(strengths) < 3: strengths.extend(["Clear content presentation", "Professional tone maintained"])
        if len(weaknesses) < 3: weaknesses.extend(["Quantify your achievements with numbers", "Review for industry-specific terminology"])
        
        analysis_results = {
            "score": round(final_score),
            "strengths": strengths[:3],
            "weaknesses": weaknesses[:3],
            "suggestions": [
                "Add more industry-relevant keywords matching job descriptions",
                "Quantify your achievements with numbers and percentages",
                "Ensure your resume has explicit Education, Experience, Skills, and Projects sections",
                "Use strong action verbs like 'Developed', 'Led', 'Optimized' at start of bullets",
            ],
            "extracted_skills": found_skills,
            "keyword_density": round(keyword_score),
            "structure_score": round(structure_score)
        }

    score = analysis_results.get("score", 70)
    found_skills = analysis_results.get("extracted_skills", [])

    if student_id:
        # Save results to DB
        db.users.update_one(
            {"_id": ObjectId(student_id)}, 
            {"$set": {"atsScore": score}}
        )
        
        if found_skills:
            db.users.update_one(
                {"_id": ObjectId(student_id)}, 
                {"$addToSet": {"skills": {"$each": found_skills}}}
            )
            
            # Auto-generate recommendations based on new skills
            user = db.users.find_one({"_id": ObjectId(student_id)})
            skills_text = ", ".join(user.get("skills", []))
            if skills_text:
                new_recommendations = get_recommendations_from_model(skills_text)
                db.users.update_one(
                    {"_id": ObjectId(student_id)}, 
                    {"$set": {"recommendations": new_recommendations}}
                )
    
    # Calculate sensible missing skills based on what they already have
    missing_skills = []
    if not missing_skills:
        # If they lack basic languages
        if not any(lang in "".join(found_skills).lower() for lang in ['python', 'java', 'javascript', 'c++']):
            missing_skills.extend(['Python', 'JavaScript', 'Java'])
        else:
            missing_skills.extend(['Docker', 'AWS', 'CI/CD', 'Agile', 'SQL'])

    return jsonify({
        "score": score,
        "strengths": analysis_results.get("strengths", []),
        "weaknesses": analysis_results.get("weaknesses", []),
        "suggestions": analysis_results.get("suggestions", []),
        "keywords": {
            "found": found_skills,
            "missing": missing_skills[:5]
        },
        "keyword_density": analysis_results.get("keyword_density", 0),
        "structure_score": analysis_results.get("structure_score", 0)
    })

@app.route('/api/student/skill-gap', methods=['GET'])
def get_skill_gap():
    student_id = request.args.get('studentId')
    
    if not student_id:
        return jsonify([
            {"skill": "React", "current": 80, "required": 90},
            {"skill": "Node.js", "current": 60, "required": 85},
            {"skill": "AWS", "current": 30, "required": 70}
        ])
    
    user = db.users.find_one({"_id": ObjectId(student_id)})
    if not user:
        return jsonify([])
    
    user_skills = user.get("skills", [])
    
    # Define required skills for different roles
    required_skills_map = {
        "web_development": ["React", "Node.js", "JavaScript", "HTML", "CSS", "TypeScript"],
        "data_science": ["Python", "Machine Learning", "Data Analysis", "SQL", "Statistics"],
        "mobile_development": ["React Native", "Flutter", "Java", "Swift", "Kotlin"],
        "cloud_computing": ["AWS", "Docker", "Kubernetes", "Azure", "GCP"],
        "devops": ["Docker", "Kubernetes", "CI/CD", "Jenkins", "Git"],
        "backend": ["Python", "Java", "Node.js", "SQL", "MongoDB", "API"],
        "frontend": ["React", "JavaScript", "HTML", "CSS", "TypeScript", "Vue"]
    }
    
    # Get user's areas of interest or default to web development
    areas_of_interest = user.get("areasOfInterest", ["web_development"])
    required_skills = []
    for area in areas_of_interest:
        required_skills.extend(required_skills_map.get(area.lower(), []))
    
    # Remove duplicates
    required_skills = list(set(required_skills))
    
    skill_gaps = []
    for skill in required_skills:
        current_level = 0
        if skill in user_skills:
            # Estimate current level based on ATS score and skill presence
            ats_score = user.get("atsScore", 70)
            current_level = min(90, max(30, ats_score - 10))
        
        required_level = 85  # Target level for all skills
        
        skill_gaps.append({
            "skill": skill,
            "current": current_level,
            "required": required_level
        })
    
    return jsonify({
        "gaps": skill_gaps,
        "currentSkills": user_skills,
        "missingSkills": [skill for skill in required_skills if skill not in user_skills]
    })

@app.route('/api/student/career-guidance', methods=['GET'])
def career_guidance():
    student_id = request.args.get('studentId')
    
    if not student_id:
        return jsonify({
            "suggestedPath": "Full Stack Development",
            "domains": [
                {"name": "Web Development", "suitability": 85, "roadmap": [
                    {"phase": "Foundation", "skills": ["HTML", "CSS", "JavaScript"], "type": "Free", "duration": "2 months"},
                    {"phase": "Frontend", "skills": ["React", "Tailwind"], "type": "Paid", "duration": "3 months"},
                    {"phase": "Backend", "skills": ["Node.js", "Python FastApi"], "type": "Free", "duration": "2 months"}
                ]}
            ],
            "roadmap": [
                {"phase": "Foundation", "skills": ["HTML", "CSS", "JavaScript"], "type": "Free", "duration": "2 months"},
                {"phase": "Frontend", "skills": ["React", "Tailwind"], "type": "Paid", "duration": "3 months"},
                {"phase": "Backend", "skills": ["Node.js", "Python FastApi"], "type": "Free", "duration": "2 months"}
            ],
            "certifications": [
                {"name": "AWS Certified Cloud Practitioner", "type": "Paid", "price": "$100"},
                {"name": "Google Data Analytics Certificate", "type": "Paid", "price": "$39/mo"},
                {"name": "freeCodeCamp Full Stack", "type": "Free", "price": "$0"}
            ]
        })
    
    user = db.users.find_one({"_id": ObjectId(student_id)})
    if not user:
        return jsonify({})
    
    user_skills = user.get("skills", [])
    ats_score = user.get("atsScore", 70)
    areas_of_interest = user.get("areasOfInterest", [])
    
    # Career domain suitability calculation
    career_domains = {
        "Web Development": {
            "required_skills": ["JavaScript", "React", "HTML", "CSS", "Node.js"],
            "weight": 1.0
        },
        "Data Science": {
            "required_skills": ["Python", "Machine Learning", "Data Analysis", "SQL", "Statistics"],
            "weight": 0.9
        },
        "Mobile Development": {
            "required_skills": ["React Native", "Flutter", "Java", "Swift"],
            "weight": 0.8
        },
        "Cloud Computing": {
            "required_skills": ["AWS", "Docker", "Kubernetes", "Azure"],
            "weight": 0.85
        },
        "DevOps": {
            "required_skills": ["Docker", "Kubernetes", "CI/CD", "Jenkins", "Git"],
            "weight": 0.8
        },
        "Backend Development": {
            "required_skills": ["Python", "Java", "Node.js", "SQL", "MongoDB", "API"],
            "weight": 0.9
        },
        "Frontend Development": {
            "required_skills": ["React", "JavaScript", "HTML", "CSS", "TypeScript", "Vue"],
            "weight": 0.95
        }
    }
    
    domains = []
    for domain_name, domain_info in career_domains.items():
        required_skills = domain_info["required_skills"]
        matched_skills = [skill for skill in required_skills if skill in user_skills]
        suitability = (len(matched_skills) / len(required_skills)) * 100 * domain_info["weight"]
        
        # Boost suitability if it's in areas of interest
        if any(domain_name.lower() in area.lower() for area in areas_of_interest):
            suitability = min(100, suitability + 15)
        
        domains.append({
            "name": domain_name,
            "suitability": round(suitability, 1),
            "matchedSkills": matched_skills,
            "missingSkills": [skill for skill in required_skills if skill not in user_skills]
        })
    
    # Sort by suitability
    domains.sort(key=lambda x: x["suitability"], reverse=True)
    
    # Generate suggested path based on top domain
    suggested_path = domains[0]["name"] if domains else "Web Development"
    
    # Generate roadmap dictionary
    roadmaps = {
        "Web Development": [
            {"phase": "Foundation", "skills": ["HTML", "CSS", "JavaScript"], "duration": "2-3 months", "type": "Free"},
            {"phase": "Frontend Framework", "skills": ["React", "TypeScript", "Tailwind CSS"], "duration": "3-4 months", "type": "Paid"},
            {"phase": "Backend Development", "skills": ["Node.js", "Express", "MongoDB"], "duration": "4-5 months", "type": "Free"},
            {"phase": "Full Stack Projects", "skills": ["Full Stack Applications", "Deployment", "Testing"], "duration": "2-3 months", "type": "Free"}
        ],
        "Data Science": [
            {"phase": "Programming Fundamentals", "skills": ["Python", "NumPy", "Pandas"], "duration": "2-3 months", "type": "Free"},
            {"phase": "Data Analysis", "skills": ["Statistics", "Data Visualization", "SQL"], "duration": "3-4 months", "type": "Paid"},
            {"phase": "Machine Learning", "skills": ["Scikit-learn", "ML Algorithms", "Model Evaluation"], "duration": "4-5 months", "type": "Paid"},
            {"phase": "Advanced Topics", "skills": ["Deep Learning", "NLP", "Computer Vision"], "duration": "3-4 months", "type": "Free"}
        ],
        "Mobile Development": [
            {"phase": "Mobile Basics", "skills": ["React Native", "Mobile UI/UX"], "duration": "2-3 months", "type": "Free"},
            {"phase": "Platform Specific", "skills": ["iOS Development", "Android Development"], "duration": "3-4 months", "type": "Paid"},
            {"phase": "Advanced Features", "skills": ["Push Notifications", "Offline Support", "Performance"], "duration": "3-4 months", "type": "Free"}
        ],
        "Cloud Computing": [
            {"phase": "Fundamentals", "skills": ["Networking", "Linux Basics"], "duration": "1-2 months", "type": "Free"},
            {"phase": "Core Cloud", "skills": ["AWS/Azure/GCP Basics", "IAM"], "duration": "2-3 months", "type": "Paid"},
            {"phase": "Containers", "skills": ["Docker", "Kubernetes"], "duration": "2-3 months", "type": "Free"},
            {"phase": "Infrastructure", "skills": ["Terraform", "CI/CD"], "duration": "2-3 months", "type": "Paid"}
        ],
        "DevOps": [
            {"phase": "Basics", "skills": ["Linux", "Git", "Networking"], "duration": "1-2 months", "type": "Free"},
            {"phase": "Containers", "skills": ["Docker", "Kubernetes"], "duration": "2-3 months", "type": "Free"},
            {"phase": "CI/CD & Automation", "skills": ["Jenkins", "GitHub Actions", "Ansible"], "duration": "3-4 months", "type": "Paid"},
            {"phase": "Monitoring", "skills": ["Prometheus", "Grafana", "ELK"], "duration": "2-3 months", "type": "Free"}
        ],
        "Backend Development": [
            {"phase": "Language Core", "skills": ["Python", "Java", "Node.js"], "duration": "2-3 months", "type": "Free"},
            {"phase": "Databases & APIs", "skills": ["SQL", "MongoDB", "REST APIs"], "duration": "3-4 months", "type": "Free"},
            {"phase": "Architecture", "skills": ["Microservices", "Caching"], "duration": "3-4 months", "type": "Paid"},
            {"phase": "Deployment", "skills": ["Auth", "Docker", "CI/CD"], "duration": "2-3 months", "type": "Free"}
        ],
        "Frontend Development": [
            {"phase": "Web Basics", "skills": ["HTML", "CSS", "JavaScript"], "duration": "1-2 months", "type": "Free"},
            {"phase": "Frameworks", "skills": ["React/Vue", "State Management"], "duration": "3-4 months", "type": "Free"},
            {"phase": "Advanced UI", "skills": ["Tailwind", "Animations"], "duration": "2-3 months", "type": "Paid"},
            {"phase": "Optimization", "skills": ["Web Vitals", "PWA"], "duration": "2-3 months", "type": "Free"}
        ]
    }
    
    # Attach roadmap to each domain
    for domain in domains:
        domain["roadmap"] = roadmaps.get(domain["name"], roadmaps["Web Development"])
    
    roadmap = domains[0]["roadmap"] if domains else roadmaps["Web Development"]
    
    certifications = [
        {"name": "AWS Certified Cloud Practitioner", "type": "Paid", "price": "$100"},
        {"name": "Google Data Analytics Certificate", "type": "Paid", "price": "$39/mo"},
        {"name": "freeCodeCamp Full Stack", "type": "Free", "price": "$0"}
    ]
    
    return jsonify({
        "suggestedPath": suggested_path,
        "domains": domains,  # Return all domains with roadmaps attached
        "roadmap": roadmap,
        "certifications": certifications,
        "currentSkillLevel": round(ats_score, 1),
        "readinessScore": min(100, ats_score + 10)
    })

@app.route('/api/student/applications/<student_id>', methods=['GET'])
def get_applications(student_id):
    apps = list(db.applications.find({"studentId": student_id}))
    return jsonify([serialize_doc(app) for app in apps])

@app.route('/api/student/apply/<internship_id>', methods=['POST'])
def apply_internship(internship_id):
    data = request.json
    student_id = data.get("studentId")
    
    # Fetch internship details to store with application for easier tracking
    internship = db.internships.find_one({"_id": ObjectId(internship_id)})
    if not internship:
        return jsonify({"message": "Internship not found"}), 404
        
    new_app = {
        "internshipId": internship_id,
        "studentId": student_id,
        "internshipTitle": internship.get("title", ""),
        "company": internship.get("company", ""),
        "status": "Pending",
        "appliedAt": datetime.now().isoformat()
    }
    result = db.applications.insert_one(new_app)
    return jsonify({"message": "Applied successfully", "id": str(result.inserted_id)}), 201

# Employer Routes
@app.route('/api/employer/profile/<id>', methods=['GET', 'PUT'])
def employer_profile(id):
    if request.method == 'GET':
        user = db.users.find_one({"_id": ObjectId(id), "role": "employer"})
        return jsonify(serialize_doc(user) if user else {})
    else:
        data = request.json
        if "profileDetails" in data and isinstance(data["profileDetails"], dict):
            details = data["profileDetails"]
            for key in ["companyName", "email", "industry", "location"]:
                if key in details:
                    data[key] = details[key]
        
        db.users.update_one({"_id": ObjectId(id)}, {"$set": data})
        updated_user = db.users.find_one({"_id": ObjectId(id)})
        return jsonify({"message": "Profile updated", "profile": serialize_doc(updated_user)})

@app.route('/api/employer/internships', methods=['GET', 'POST'])
def employer_internships():
    if request.method == 'GET':
        employer_id = request.args.get("employerId")
        query = {"employerId": employer_id} if employer_id else {}
        interns = list(db.internships.find(query))
        return jsonify([serialize_doc(i) for i in interns])
    else:
        data = request.json
        skills_raw = data.get("skills", [])
        if isinstance(skills_raw, str):
            skills_raw = [s.strip() for s in skills_raw.split(',') if s.strip()]
        new_internship = {
            "title": data.get("title"),
            "company": data.get("company"),
            "employerId": data.get("employerId"),
            "description": data.get("description"),
            "skills": skills_raw,
            "location": data.get("location", ""),
            "duration": data.get("duration", ""),
            "stipend": data.get("stipend", ""),
            "type": data.get("type", "Remote"),
            "mode": data.get("mode", "Online"),
            "deadline": data.get("deadline", ""),
            "openings": data.get("openings", ""),
            "eligibility": data.get("eligibility", ""),
            "perks": data.get("perks", ""),
            "category": data.get("category", "Technology"),
            "requirements": data.get("requirements", ""),
            "status": "active",
            "createdAt": datetime.now().isoformat()
        }
        result = db.internships.insert_one(new_internship)
        return jsonify({"message": "Internship created", "id": str(result.inserted_id)}), 201

@app.route('/api/employer/internships/<internship_id>', methods=['PUT', 'DELETE'])
def manage_internship(internship_id):
    try:
        oid = ObjectId(internship_id)
    except Exception:
        return jsonify({"message": "Invalid internship ID"}), 400
    if request.method == 'DELETE':
        result = db.internships.delete_one({"_id": oid})
        if result.deleted_count == 0:
            return jsonify({"message": "Internship not found"}), 404
        return jsonify({"message": "Internship deleted"})
    else:
        data = request.json
        skills_raw = data.get("skills", None)
        if isinstance(skills_raw, str):
            data["skills"] = [s.strip() for s in skills_raw.split(',') if s.strip()]
        data.pop("_id", None)
        data.pop("id", None)
        db.internships.update_one({"_id": oid}, {"$set": data})
        updated = db.internships.find_one({"_id": oid})
        return jsonify({"message": "Internship updated", "internship": serialize_doc(updated)})

@app.route('/api/employer/analytics', methods=['GET'])
def employer_analytics():
    employer_id = request.args.get("employerId")
    if not employer_id:
        return jsonify({"stats": {}})
    active_interns = db.internships.count_documents({"employerId": employer_id, "status": "active"})
    shortlisted = db.shortlisted.count_documents({"employerId": employer_id})
    # Count applications for this employer's internships
    employer_intern_ids = [str(i["_id"]) for i in db.internships.find({"employerId": employer_id}, {"_id": 1})]
    total_applications = db.applications.count_documents({"internshipId": {"$in": employer_intern_ids}})
    return jsonify({"stats": {
        "activeInternships": active_interns,
        "totalApplications": total_applications,
        "shortlisted": shortlisted
    }})

@app.route('/api/employer/matched/<internship_id>', methods=['GET'])
def get_matched_candidates(internship_id):
    # For now, return some high-match students from the DB based on skills
    students = list(db.users.find({"role": "student"}))
    matched = []
    for s in students:
        matched.append({
            "id": str(s["_id"]),
            "name": s.get("name", "Student"),
            "matchScore": 85 + (len(s.get("skills", [])) * 2) % 15, # Simple mock score
            "skills": s.get("skills", []),
            "education": s.get("college", "University"),
            "experience": "Entry Level",
            "reason": "Strong skill match with internship requirements."
        })
    return jsonify(matched)

@app.route('/api/employer/shortlist', methods=['POST'])
def shortlist_candidate():
    data = request.json
    db.shortlisted.insert_one({
        "candidateId": data.get("candidateId"),
        "employerId": data.get("employerId"),
        "internshipId": data.get("internshipId"),
        "shortlistedAt": datetime.now().isoformat()
    })
    return jsonify({"message": "Candidate shortlisted successfully"}), 201

@app.route('/api/employer/shortlisted/status', methods=['PUT'])
def update_shortlist_status():
    data = request.json
    candidate_id = data.get("candidateId")
    employer_id = data.get("employerId")
    status = data.get("status", "Selected")
    db.shortlisted.update_many(
        {"candidateId": candidate_id, "employerId": employer_id},
        {"$set": {"status": status}}
    )
    return jsonify({"message": "Status updated"})

@app.route('/api/employer/shortlisted/<employer_id>', methods=['GET'])
def get_shortlisted(employer_id):
    shortlisted_docs = list(db.shortlisted.find({"employerId": employer_id}))
    results = []
    for doc in shortlisted_docs:
        try:
            candidate = db.users.find_one({"_id": ObjectId(doc["candidateId"])})
        except Exception:
            continue
        if candidate:
            internship_title = ""
            if doc.get("internshipId") and doc["internshipId"] != "general":
                try:
                    intern = db.internships.find_one({"_id": ObjectId(doc["internshipId"])})
                    internship_title = intern.get("title", "") if intern else ""
                except Exception:
                    pass
            results.append({
                "id": str(candidate["_id"]),
                "name": candidate.get("name", ""),
                "email": candidate.get("email", ""),
                "phone": candidate.get("phone", ""),
                "skills": candidate.get("skills", []),
                "internshipTitle": internship_title,
                "status": doc.get("status", "Under Review"),
                "resumeUrl": candidate.get("resumeUrl", ""),
                "shortlistedAt": doc.get("shortlistedAt", "")
            })
    return jsonify(results)

@app.route('/api/admin/companies', methods=['GET'])
def admin_companies():
    companies = list(db.users.find({"role": "employer"}))
    return jsonify([serialize_doc(c) for c in companies])

@app.route('/api/admin/internships', methods=['GET'])
def admin_internships():
    interns = list(db.internships.find({}))
    return jsonify([serialize_doc(i) for i in interns])

@app.route('/api/admin/analytics', methods=['GET'])
def admin_analytics():
    total_students = db.users.count_documents({"role": "student"})
    total_employers = db.users.count_documents({"role": "employer"})
    total_internships = db.internships.count_documents({})
    total_applications = db.applications.count_documents({})
    pending_approvals = db.applications.count_documents({"status": "Pending"})

    def parse_date(date_str):
        if isinstance(date_str, str) and date_str:
            try:
                return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
            except Exception:
                try:
                    return datetime.strptime(date_str, '%Y-%m-%dT%H:%M:%S')
                except Exception:
                    return None
        return None

    today = datetime.now()
    month_labels = []
    month_keys = []
    for i in range(5, -1, -1):
        month_date = today - timedelta(days=i * 30)
        label = month_date.strftime('%b %Y')
        month_labels.append(label)
        month_keys.append((month_date.year, month_date.month))

    monthly_data = [{
        'month': label,
        'students': 0,
        'employers': 0,
        'internships': 0,
        'applications': 0
    } for label in month_labels]

    # Count student signups by createdAt month
    for user in db.users.find({"role": "student"}):
        created = parse_date(user.get('createdAt', ''))
        if created:
            key = (created.year, created.month)
            if key in month_keys:
                idx = month_keys.index(key)
                monthly_data[idx]['students'] += 1

    # Count employer signups by createdAt month
    for user in db.users.find({"role": "employer"}):
        created = parse_date(user.get('createdAt', ''))
        if created:
            key = (created.year, created.month)
            if key in month_keys:
                idx = month_keys.index(key)
                monthly_data[idx]['employers'] += 1

    # Count internship postings by createdAt month if available
    for internship in db.internships.find({}):
        created = parse_date(internship.get('createdAt', ''))
        if created:
            key = (created.year, created.month)
            if key in month_keys:
                idx = month_keys.index(key)
                monthly_data[idx]['internships'] += 1

    # Count applications by appliedAt month
    for app_doc in db.applications.find({}):
        applied = parse_date(app_doc.get('appliedAt', ''))
        if applied:
            key = (applied.year, applied.month)
            if key in month_keys:
                idx = month_keys.index(key)
                monthly_data[idx]['applications'] += 1

    return jsonify({
        "totalStudents": total_students,
        "totalEmployers": total_employers,
        "totalInternships": total_internships,
        "totalApplications": total_applications,
        "pendingApprovals": pending_approvals,
        "monthlyData": monthly_data
    })

@app.route('/api/admin/retrain', methods=['POST'])
def retrain_model():
    """Retrain the ML recommendation model using internships in the DB."""
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.preprocessing import LabelEncoder
        from sklearn.ensemble import RandomForestClassifier
        import joblib as jl

        internships = list(db.internships.find({}))
        if len(internships) < 5:
            return jsonify({"message": "Need at least 5 internships to retrain."}), 400

        texts, labels = [], []
        for i in internships:
            skills = i.get("skills", [])
            if isinstance(skills, str):
                skills = [s.strip() for s in skills.split(',')]
            skill_text = " ".join(skills)
            title = i.get("title", "")
            if skill_text and title:
                texts.append(skill_text)
                labels.append(title)

        if len(texts) < 5:
            return jsonify({"message": "Not enough labeled data to retrain."}), 400

        vec = TfidfVectorizer(max_features=500)
        X = vec.fit_transform(texts)
        enc = LabelEncoder()
        y = enc.fit_transform(labels)

        clf = RandomForestClassifier(n_estimators=100, random_state=42)
        clf.fit(X, y)

        jl.dump(clf, os.path.join(MODEL_DIR, 'internship_recommendation_model.pkl'))
        jl.dump(vec, os.path.join(MODEL_DIR, 'vectorizer.pkl'))
        jl.dump(enc, os.path.join(MODEL_DIR, 'label_encoder.pkl'))

        # Reset so next request reloads fresh models
        global _models_initialized, intern_model, vectorizer, encoder
        _models_initialized = False
        intern_model = None
        vectorizer = None
        encoder = None

        return jsonify({"message": f"Model retrained successfully on {len(texts)} samples."})
    except Exception as e:
        return jsonify({"message": f"Retrain failed: {str(e)}"}), 500

if __name__ == '__main__':
    print("Starting Flask Backend with MongoDB Atlas...")
    app.run(host='0.0.0.0', port=5000, debug=False)
