from flask import Flask, request, jsonify, abort
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
import datetime

app = Flask(__name__)
CORS(app)

# In-memory data stores for demonstration purposes
users = {}
sessions = {}
rides = {}

def validate_email(email: str) -> bool:
    return "@" in email and "." in email

def authenticate_request():
    token = request.headers.get("Authorization")
    if not token or token not in sessions:
        abort(401, description="Unauthorized: Invalid or missing token")
    return sessions[token]

@app.route("/")
def index():
    return jsonify({
        "status": "success",
        "message": "Welcome to the Carpool Mobile App API",
        "version": "1.0"
    })

# User Authentication Endpoints

@app.route("/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        abort(400, description="Invalid JSON payload")

    email = data.get("email")
    password = data.get("password")
    name = data.get("name")

    if not email or not password or not name:
        abort(400, description="Missing required fields: email, password, name")
    if not validate_email(email):
        abort(400, description="Invalid email format")
    if email in users:
        abort(409, description="User with this email already exists")

    hashed_password = generate_password_hash(password)
    user_id = str(uuid.uuid4())
    users[email] = {
        "id": user_id,
        "email": email,
        "password_hash": hashed_password,
        "name": name,
        "profile": {
            "smoking": False,
            "music": False,
            "pets": False
        },
        "created_at": datetime.datetime.utcnow().isoformat()
    }
    return jsonify({"message": "User registered successfully", "user_id": user_id}), 201

@app.route("/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        abort(400, description="Invalid JSON payload")

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        abort(400, description="Missing email or password")

    user = users.get(email)
    if not user or not check_password_hash(user["password_hash"], password):
        abort(401, description="Invalid email or password")

    token = str(uuid.uuid4())
    sessions[token] = user["id"]
    return jsonify({"message": "Login successful", "token": token})

# Ride Management Endpoints

@app.route("/rides", methods=["POST"])
def create_ride():
    user_id = authenticate_request()
    data = request.get_json()
    if not data:
        abort(400, description="Invalid JSON payload")

    required_fields = ["origin", "destination", "date", "time", "seats_available"]
    for field in required_fields:
        if field not in data:
            abort(400, description=f"Missing required field: {field}")

    try:
        datetime.datetime.strptime(data["date"], "%Y-%m-%d")
        datetime.datetime.strptime(data["time"], "%H:%M")
        seats_available = int(data["seats_available"])
        if seats_available < 1:
            raise ValueError
    except ValueError:
        abort(400, description="Invalid date, time format or seats_available")

    ride_id = str(uuid.uuid4())
    rides[ride_id] = {
        "id": ride_id,
        "driver_id": user_id,
        "origin": data["origin"],
        "destination": data["destination"],
        "date": data["date"],
        "time": data["time"],
        "seats_available": seats_available,
        "created_at": datetime.datetime.utcnow().isoformat()
    }
    return jsonify({"message": "Ride created successfully", "ride_id": ride_id}), 201

@app.route("/rides/search", methods=["GET"])
def search_rides():
    origin = request.args.get("origin")
    destination = request.args.get("destination")
    date = request.args.get("date")

    if not origin or not destination or not date:
        abort(400, description="Missing query parameters: origin, destination, date")

    try:
        datetime.datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        abort(400, description="Invalid date format, expected YYYY-MM-DD")

    matched_rides = []
    for ride in rides.values():
        if (ride["origin"].lower() == origin.lower() and
            ride["destination"].lower() == destination.lower() and
            ride["date"] == date and
            ride["seats_available"] > 0):
            matched_rides.append(ride)

    return jsonify({"rides": matched_rides})

# Basic App Functionality Endpoints

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.datetime.utcnow().isoformat()})

@app.route("/status", methods=["GET"])
def status():
    return jsonify({
        "users_count": len(users),
        "active_sessions": len(sessions),
        "rides_available": len(rides)
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)