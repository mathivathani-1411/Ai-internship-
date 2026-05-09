from pymongo import MongoClient
import os

uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/course-platform')
client = MongoClient(uri)
db = client.get_database()

print('=== DATABASE CHECK ===')
print(f'Users count: {db.users.count_documents({})}')
print(f'Internships count: {db.internships.count_documents({})}')

print('\n=== INTERNSHIPS ===')
for intern in db.internships.find().limit(5):
    print(f'Title: {intern.get("title")}')
    print(f'Skills: {intern.get("skills")}')
    print(f'Location: {intern.get("location")}')
    print('---')
