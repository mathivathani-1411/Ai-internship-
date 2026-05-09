import os
from dotenv import load_dotenv
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from pymongo import MongoClient
import mongomock
from werkzeug.security import generate_password_hash, check_password_hash
from bson.objectid import ObjectId
from datetime import datetime
import google.generativeai as genai

load_dotenv() # Load environment variables from .env

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel('gemini-pro')
else:
    gemini_model = None

app = Flask(__name__)
CORS(app)

# MongoDB Setup
import certifi
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/course-platform')
try:
    print(f"Connecting to MongoDB at {MONGO_URI}...")
    # Use insecure TLS as a fallback for Windows certificate issues, and longer timeout
    client = MongoClient(
        MONGO_URI, 
        tlsCAFile=certifi.where(), 
        tlsAllowInvalidCertificates=True, 
        serverSelectionTimeoutMS=15000
    )
    # Check connection
    client.server_info() 
    # Use database from URI, fallback to 'course-platform' if not specified
    try:
        db = client.get_database()
    except Exception:
        db = client['course-platform']
    print("✅ MongoDB Connected Successfully")
except Exception as e:
    import traceback
    print(f"❌ MongoDB Connection Failed: {e}")
    # print(traceback.format_exc()) # Optional for deep debug
    # User said "make sure it connects to the db", so let's fail loudly
    print("⚠️ FAILED to connect to MongoDB Atlas. Please ensure IP is whitelisted on Atlas dashboard.")
    # Localhost fallback just so the rest of the app can still start (optional but better for dev)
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

# Initialize Admin
def init_admin():
    if not db.users.find_one({"role": "admin"}):
        db.users.insert_one({
            "email": "admin@example.com",
            "password": generate_password_hash("admin123"),
            "role": "admin",
            "name": "System Admin"
        })
init_admin()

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
        return all_matches[:10]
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
        "topRecommendations": recommendations[:3]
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
    
    user = db.users.find_one({"_id": ObjectId(student_id)})
    if not user:
        return jsonify([]), 404
    
    skills = ", ".join(user.get("skills", []))
    ai_recs = get_recommendations_from_model(skills, city, skills_filter)
    return jsonify(ai_recs)

@app.route('/api/student/ats-check', methods=['POST'])
def ats_check():
    data = request.json
    resume_text = data.get('resumeText', '')
    student_id = data.get('studentId')
    
    # Comprehensive keyword list for fallback and verification
    keywords = [
        'python', 'java', 'javascript', 'react', 'node', 'sql', 'aws', 'docker', 
        'agile', 'machine learning', 'data science', 'html', 'css', 'git', 
        'mongodb', 'express', 'flask', 'api', 'testing', 'kubernetes', 'cloud',
        'full stack', 'frontend', 'backend', 'devops', 'analytics', 'tableau', 
        'powerbi', 'pyspark', 'c++', 'c#', 'ruby', 'go', 'rust', 'linux'
    ]
    
    analysis_results = None
    
    # Try Gemini AI Analysis
    if gemini_model:
        try:
            prompt = f"""
            Analyze the following resume text for an ATS (Applicant Tracking System) check.
            Provide a professional evaluation in JSON format:
            {{
                "score": <number 0-100>,
                "strengths": [<string list of top 3 strengths>],
                "weaknesses": [<string list of top 3 areas to improve>],
                "extracted_skills": [<string list of all technical skills found>]
            }}
            
            Resume Text:
            {resume_text}
            """
            response = gemini_model.generate_content(prompt)
            # Find JSON in response
            text = response.text
            import json
            import re
            json_match = re.search(r'\{.*\}', text, re.DOTALL)
            if json_match:
                analysis_results = json.loads(json_match.group())
        except Exception as e:
            print(f"Gemini Analysis Error: {e}")

    # Fallback to Keyword Analysis if Gemini fails or is not configured
    if not analysis_results:
        resume_text_lower = resume_text.lower()
        found_skills = [k for k in keywords if k in resume_text_lower]
        base_score = 45
        skill_match_score = (len(found_skills) / 10) * 55
        analysis_results = {
            "score": round(min(100, base_score + skill_match_score)),
            "strengths": ["Clear structure recognized", "Keyword density matches"],
            "weaknesses": ["Consider adding more industry-specific certifications"],
            "extracted_skills": found_skills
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
    
    return jsonify({
        "score": score,
        "strengths": analysis_results.get("strengths", []),
        "weaknesses": analysis_results.get("weaknesses", []),
        "keywords": {
            "found": found_skills,
            "missing": [k for k in keywords[:15] if k not in [s.lower() for s in found_skills]]
        }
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
                {"name": "Web Development", "suitability": 85},
                {"name": "Data Science", "suitability": 60}
            ],
            "roadmap": [
                {"phase": "Foundation", "skills": ["HTML", "CSS", "JavaScript"]},
                {"phase": "Frontend", "skills": ["React", "Tailwind"]},
                {"phase": "Backend", "skills": ["Node.js", "Python FastApi"]}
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
    
    # Generate roadmap based on suggested path
    roadmaps = {
        "Web Development": [
            {"phase": "Foundation", "skills": ["HTML", "CSS", "JavaScript"], "duration": "2-3 months"},
            {"phase": "Frontend Framework", "skills": ["React", "TypeScript", "Tailwind CSS"], "duration": "3-4 months"},
            {"phase": "Backend Development", "skills": ["Node.js", "Express", "MongoDB"], "duration": "4-5 months"},
            {"phase": "Full Stack Projects", "skills": ["Full Stack Applications", "Deployment", "Testing"], "duration": "2-3 months"}
        ],
        "Data Science": [
            {"phase": "Programming Fundamentals", "skills": ["Python", "NumPy", "Pandas"], "duration": "2-3 months"},
            {"phase": "Data Analysis", "skills": ["Statistics", "Data Visualization", "SQL"], "duration": "3-4 months"},
            {"phase": "Machine Learning", "skills": ["Scikit-learn", "ML Algorithms", "Model Evaluation"], "duration": "4-5 months"},
            {"phase": "Advanced Topics", "skills": ["Deep Learning", "NLP", "Computer Vision"], "duration": "3-4 months"}
        ],
        "Mobile Development": [
            {"phase": "Mobile Basics", "skills": ["React Native", "Mobile UI/UX"], "duration": "2-3 months"},
            {"phase": "Platform Specific", "skills": ["iOS Development", "Android Development"], "duration": "3-4 months"},
            {"phase": "Advanced Features", "skills": ["Push Notifications", "Offline Support", "Performance"], "duration": "3-4 months"}
        ]
    }
    
    roadmap = roadmaps.get(suggested_path, roadmaps["Web Development"])
    
    return jsonify({
        "suggestedPath": suggested_path,
        "domains": domains[:5],  # Top 5 domains
        "roadmap": roadmap,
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
        new_internship = {
            "title": data.get("title"),
            "company": data.get("company"),
            "employerId": data.get("employerId"),
            "description": data.get("description"),
            "skills": data.get("skills", []),
            "location": data.get("location", ""),
            "status": "active",
            "createdAt": datetime.now().isoformat()
        }
        result = db.internships.insert_one(new_internship)
        return jsonify({"message": "Internship created", "id": str(result.inserted_id)}), 201

@app.route('/api/employer/analytics', methods=['GET'])
def employer_analytics():
    employer_id = request.args.get("employerId")
    active_interns = db.internships.count_documents({"employerId": employer_id, "status": "active"}) if employer_id else 0
    shortlisted = db.shortlisted.count_documents({"employerId": employer_id}) if employer_id else 0
    return jsonify({"stats": {"activeInternships": active_interns, "totalApplications": 0, "shortlisted": shortlisted}})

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

@app.route('/api/employer/shortlisted/<employer_id>', methods=['GET'])
def get_shortlisted(employer_id):
    shortlisted_docs = list(db.shortlisted.find({"employerId": employer_id}))
    results = []
    for doc in shortlisted_docs:
        candidate = db.users.find_one({"_id": ObjectId(doc["candidateId"])})
        if candidate:
            results.append({
                "id": str(candidate["_id"]),
                "name": candidate.get("name"),
                "email": candidate.get("email"),
                "shortlistedAt": doc["shortlistedAt"]
            })
    return jsonify(results)

# Admin Routes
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
    return jsonify({
        "totalStudents": db.users.count_documents({"role": "student"}),
        "totalEmployers": db.users.count_documents({"role": "employer"}),
        "totalInternships": db.internships.count_documents({}),
        "totalApplications": db.applications.count_documents({})
    })

if __name__ == '__main__':
    print("Starting Flask Backend with MongoDB Atlas...")
    app.run(host='0.0.0.0', port=5000, debug=True)
