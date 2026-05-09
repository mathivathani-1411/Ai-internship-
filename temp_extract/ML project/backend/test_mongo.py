from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()
uri = os.getenv('MONGO_URI')
print(f"Connecting to: {uri}")

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    db = client.get_database()
    print(client.server_info())
    print("✅ Connection Successful")
except Exception as e:
    print(f"❌ Connection Failed: {e}")
