import uvicorn
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama
import json
import base64
from datetime import datetime
import re
from typing import Optional, List, Dict, Any
import uuid

from emission_data import (
    calculate_transport_emissions,
    calculate_gaming_emissions,
    calculate_ai_emissions,
    get_all_emission_factors,
    VEHICLE_EMISSIONS,
    GAMING_EMISSIONS,
    AI_EMISSIONS,
    DIET_EMISSIONS,
    ENERGY_EMISSIONS
)

app = FastAPI(title="Carbon Emission API", version="2.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for user progress (in production, use a database)
user_progress_db: Dict[str, Dict] = {}
leaderboard_db: List[Dict] = []

# --- 1. THE UNIVERSAL DATA STRUCTURE ---
# This holds EVERYTHING. It doesn't care if it's a bus, a burger, or a bill.
class UniversalPayload(BaseModel):
    user_profile: Dict[str, Any]  # {"name": "Alex", "location": "MCR", "miles_driven": 500}
    event_type: str               # "Receipt_Scan", "Transport_Log", "Meal_Log", etc.
    event_data: Dict[str, Any]    # {"bus_company": "Stagecoach", "price": 4.50, "items": [...]}
    calculated_impact: Optional[Dict[str, Any]] = None # {"co2_kg": 2.5, "plastic": 0}

# --- HELPER: ROBUST JSON PARSER ---
def extract_json_from_ai(text):
    try:
        clean = text.replace("```json", "").replace("```", "").strip()
        start = clean.find('{')
        end = clean.rfind('}') + 1
        if start != -1 and end != -1:
            return json.loads(clean[start:end])
        return {"cards": [{"type": "Error", "icon": "⚠️", "message": "AI Output Error"}]}
    except:
        return {"cards": []}

# ==========================================
#  CORE BRAIN: THE DYNAMIC CONSULTANT
# ==========================================
def generate_dynamic_insights(payload: UniversalPayload):
    """
    The Brain. It takes the 'UniversalPayload' and decides strictly based on that data
    what the 5 most important cards are.
    """
    print(f"🤖 Brain Processing: {payload.event_type}...")
    
    # We flatten the data into text so the AI understands specific variables
    # e.g., "Bus Company: Stagecoach" becomes a variable the AI can use.
    context_str = json.dumps(payload.dict(), indent=2)

    system_prompt = f"""
    Act as a Hyper-Personalized Sustainability Intelligence Engine.
    
    INPUT DATA (JSON):
    {context_str}
    
    TASK:
    Analyze the 'event_data' and 'user_profile'. 
    Generate exactly 5 Insight Cards.
    
    CRITICAL INSTRUCTION:
    Do NOT use fixed categories. The "type" of the card must change based on the data.
    - If data mentions 'Stagecoach Bus', the card type could be "Public Transport Win".
    - If data has high plastic, card type is "Plastic Alert".
    - If price is high, card type is "Financial Health".
    
    You MUST reference specific values from the input (e.g., "Since you spent £{payload.event_data.get('price', 'X')}..." or "Riding with {payload.event_data.get('bus_company', 'local transit')}...").

    RETURN JSON ONLY:
    {{
        "cards": [
            {{ "type": "Dynamic Title 1", "icon": "emoji", "message": "Specific advice referencing the data." }},
            ... (5 cards total)
        ]
    }}
    """
    
    res = ollama.chat(model='llama3', messages=[{'role': 'user', 'content': system_prompt}])
    return extract_json_from_ai(res['message']['content'])

# ==========================================
#  TOOL 1: AI MATH (Physics Engine)
# ==========================================
def calculate_unknown_impact(event_type, event_data):
    """
    If we don't know the CO2, we ask the AI to calculate it based on the messy data.
    """
    print("🧮 Calculating Impact...")
    prompt = f"""
    Calculate the estimated CO2 (kg) for:
    Type: {event_type}
    Data: {json.dumps(event_data)}
    
    Return JSON ONLY: {{ "co2_kg": 12.5, "confidence": "high/medium/low" }}
    """
    res = ollama.chat(model='llama3', messages=[{'role': 'user', 'content': prompt}])
    return extract_json_from_ai(res['message']['content'])

# ==========================================
#  TOOL 2: RECEIPT VISION (The Eyes)
# ==========================================
def scan_receipt_image(file_bytes):
    print("👀 Vision Scanning...")
    base64_img = base64.b64encode(file_bytes).decode('utf-8')
    prompt = """
    Extract: Merchant, Date, Currency, Items (Name, Price, Qty).
    Return JSON: {"merchant": "...", "items": [{"name": "...", "price": 0.0, "qty": "..."}]}
    """
    res = ollama.chat(model='llava', messages=[{'role': 'user', 'content': prompt, 'images': [base64_img]}])
    return extract_json_from_ai(res['message']['content'])

# ==========================================
#  ROUTES
# ==========================================

@app.post("/analyze-receipt")
async def analyze_receipt(
    file: UploadFile = File(...), 
    user_json: str = "{}" # Accepts user profile as a stringified JSON
):
    """
    ENDPOINT 1: The Vision Pipeline.
    1. Scans Image
    2. Enriches with Carbon Data
    3. Feeds into Universal Brain
    """
    # 1. Parse User Data
    try:
        user_profile = json.loads(user_json)
    except:
        user_profile = {"name": "Guest", "location": "UK"}

    # 2. Vision Scan
    raw_scan = scan_receipt_image(file.file.read())
    
    # 3. Quick Carbon Calc (Simplified for brevity, expands on previous logic)
    # In a full app, you'd loop through items here.
    # For MVP, we let the AI estimate the total based on the item list.
    impact_est = calculate_unknown_impact("Grocery Shop", raw_scan)

    # 4. Create Universal Payload
    payload = UniversalPayload(
        user_profile=user_profile,
        event_type="Receipt_Analysis",
        event_data=raw_scan, # Passes the FULL item list, merchant, prices
        calculated_impact=impact_est
    )

    # 5. Get Dynamic Insights
    insights = generate_dynamic_insights(payload)

    return {
        "source": "receipt_vision",
        "data": payload,
        "insights": insights
    }

@app.post("/consult-general")
async def consult_general(payload: UniversalPayload):
    """
    ENDPOINT 2: The Direct Data Pipeline.
    Accepts ANY data structure in 'event_data'.
    """

    # 1. Calculate Impact if missing
    if not payload.calculated_impact:
        payload.calculated_impact = calculate_unknown_impact(payload.event_type, payload.event_data)

    # 2. Feed into Universal Brain
    insights = generate_dynamic_insights(payload)

    return {
        "source": "general_api",
        "data": payload,
        "insights": insights
    }


# ==========================================
#  NEW CARBON CALCULATOR ENDPOINTS
# ==========================================

class TransportCalculationRequest(BaseModel):
    transport_mode: str  # Car, Bus, Taxi, Train, Motorbike, Bicycle
    fuel_type: str  # Diesel, Petrol, Electricity, Hybrid
    miles: float
    vehicle_size: Optional[str] = "Average"
    user_id: Optional[str] = None

class GamingCalculationRequest(BaseModel):
    platform: str  # console, pc_gaming, cloud_gaming, mobile
    hours: float
    user_id: Optional[str] = None

class AICalculationRequest(BaseModel):
    ai_type: str  # text_generation, image_generation, video_generation, voice_generation
    requests: int
    user_id: Optional[str] = None

class SimulatorRequest(BaseModel):
    """Request for carbon reduction simulator"""
    current_transport_mode: str
    current_fuel_type: str
    weekly_miles: float
    new_transport_mode: str
    new_fuel_type: str
    diet_type: Optional[str] = "average"
    new_diet_type: Optional[str] = None
    energy_source: Optional[str] = "grid_electricity"
    new_energy_source: Optional[str] = None

class ProgressEntry(BaseModel):
    user_id: str
    user_name: str
    activity_type: str
    co2_saved: float
    action_description: str


@app.get("/api/emission-factors")
async def get_emission_factors():
    """Get all emission factors for frontend reference"""
    return {
        "status": "success",
        "data": get_all_emission_factors(),
        "transport_modes": list(VEHICLE_EMISSIONS.keys()),
        "fuel_types": ["Diesel", "Petrol", "Electricity", "Hybrid"],
        "gaming_platforms": list(GAMING_EMISSIONS.keys()),
        "ai_types": list(AI_EMISSIONS.keys()),
        "diet_types": list(DIET_EMISSIONS.keys()),
        "energy_sources": list(ENERGY_EMISSIONS.keys())
    }


@app.post("/api/calculate/transport")
async def calculate_transport(request: TransportCalculationRequest):
    """Calculate transport carbon emissions using real emission factors"""
    result = calculate_transport_emissions(
        request.transport_mode,
        request.fuel_type,
        request.miles,
        request.vehicle_size or "Average"
    )

    # Generate AI suggestions
    suggestions = await generate_transport_suggestions(result, request)

    return {
        "status": "success",
        "calculation": result,
        "suggestions": suggestions,
        "comparison": {
            "trees_to_offset": round(result["co2_kg"] / 21, 2),
            "equivalent_km_walking": round(request.miles * 1.6, 1),
            "annual_estimate": round(result["co2_kg"] * 52, 2)
        }
    }


@app.post("/api/calculate/gaming")
async def calculate_gaming(request: GamingCalculationRequest):
    """Calculate gaming session emissions"""
    result = calculate_gaming_emissions(request.platform, request.hours)
    suggestions = await generate_gaming_suggestions(result, request)

    return {
        "status": "success",
        "calculation": result,
        "suggestions": suggestions,
        "comparison": {
            "equivalent_driving_miles": round(result["co2_kg"] / 0.21, 2),
            "monthly_estimate": round(result["co2_kg"] * 30, 2)
        }
    }


@app.post("/api/calculate/ai")
async def calculate_ai(request: AICalculationRequest):
    """Calculate AI generation emissions"""
    result = calculate_ai_emissions(request.ai_type, request.requests)
    suggestions = await generate_ai_suggestions(result, request)

    return {
        "status": "success",
        "calculation": result,
        "suggestions": suggestions,
        "comparison": {
            "equivalent_driving_miles": round(result["co2_kg"] / 0.21, 2),
            "trees_to_offset": round(result["co2_kg"] / 21, 4)
        }
    }


@app.post("/api/simulator")
async def carbon_simulator(request: SimulatorRequest):
    """
    Carbon Reduction Simulator - Compare current vs proposed lifestyle changes
    """
    # Calculate current emissions (weekly)
    current_transport = calculate_transport_emissions(
        request.current_transport_mode,
        request.current_fuel_type,
        request.weekly_miles
    )

    # Calculate new emissions
    new_transport = calculate_transport_emissions(
        request.new_transport_mode,
        request.new_fuel_type,
        request.weekly_miles
    )

    # Diet calculations (weekly)
    current_diet_co2 = DIET_EMISSIONS.get(request.diet_type, 5.0) * 7
    new_diet_co2 = DIET_EMISSIONS.get(request.new_diet_type or request.diet_type, 5.0) * 7

    # Energy calculations (weekly estimate)
    current_energy_co2 = ENERGY_EMISSIONS.get(request.energy_source, 0.233) * 50
    new_energy_co2 = ENERGY_EMISSIONS.get(request.new_energy_source or request.energy_source, 0.233) * 50

    current_total = current_transport["co2_kg"] + current_diet_co2 + current_energy_co2
    new_total = new_transport["co2_kg"] + new_diet_co2 + new_energy_co2
    savings = current_total - new_total

    return {
        "status": "success",
        "current_weekly_emissions": {
            "transport": round(current_transport["co2_kg"], 2),
            "diet": round(current_diet_co2, 2),
            "energy": round(current_energy_co2, 2),
            "total": round(current_total, 2)
        },
        "new_weekly_emissions": {
            "transport": round(new_transport["co2_kg"], 2),
            "diet": round(new_diet_co2, 2),
            "energy": round(new_energy_co2, 2),
            "total": round(new_total, 2)
        },
        "weekly_savings": round(savings, 2),
        "annual_savings": round(savings * 52, 2),
        "percentage_reduction": round((savings / current_total) * 100, 1) if current_total > 0 else 0,
        "trees_equivalent": round((savings * 52) / 21, 1)
    }


@app.post("/api/progress/add")
async def add_progress_entry(entry: ProgressEntry):
    """Add a sustainable action to user's progress"""
    if entry.user_id not in user_progress_db:
        user_progress_db[entry.user_id] = {
            "user_name": entry.user_name,
            "total_co2_saved": 0,
            "actions_count": 0,
            "entries": [],
            "badges": []
        }

    user_data = user_progress_db[entry.user_id]
    user_data["total_co2_saved"] += entry.co2_saved
    user_data["actions_count"] += 1
    user_data["entries"].append({
        "id": str(uuid.uuid4()),
        "activity_type": entry.activity_type,
        "co2_saved": entry.co2_saved,
        "description": entry.action_description,
        "timestamp": datetime.now().isoformat()
    })

    # Award badges
    if user_data["total_co2_saved"] >= 10 and "🌱 Eco Starter" not in user_data["badges"]:
        user_data["badges"].append("🌱 Eco Starter")
    if user_data["total_co2_saved"] >= 50 and "🌿 Green Guardian" not in user_data["badges"]:
        user_data["badges"].append("🌿 Green Guardian")
    if user_data["total_co2_saved"] >= 100 and "🌳 Carbon Hero" not in user_data["badges"]:
        user_data["badges"].append("🌳 Carbon Hero")
    if user_data["actions_count"] >= 10 and "⭐ Consistent Saver" not in user_data["badges"]:
        user_data["badges"].append("⭐ Consistent Saver")

    # Update leaderboard
    _update_leaderboard(entry.user_id, entry.user_name, user_data["total_co2_saved"])

    return {
        "status": "success",
        "user_progress": user_data,
        "new_badge": user_data["badges"][-1] if user_data["badges"] else None
    }


@app.get("/api/progress/{user_id}")
async def get_user_progress(user_id: str):
    """Get user's progress and achievements"""
    if user_id not in user_progress_db:
        return {
            "status": "success",
            "user_progress": {
                "total_co2_saved": 0,
                "actions_count": 0,
                "entries": [],
                "badges": []
            }
        }
    return {"status": "success", "user_progress": user_progress_db[user_id]}


@app.get("/api/leaderboard")
async def get_leaderboard():
    """Get global leaderboard of top carbon savers"""
    sorted_leaderboard = sorted(leaderboard_db, key=lambda x: x["total_co2_saved"], reverse=True)[:20]
    return {
        "status": "success",
        "leaderboard": sorted_leaderboard,
        "total_community_savings": sum(u["total_co2_saved"] for u in leaderboard_db)
    }


def _update_leaderboard(user_id: str, user_name: str, total_saved: float):
    """Update the leaderboard with user's total savings"""
    for entry in leaderboard_db:
        if entry["user_id"] == user_id:
            entry["total_co2_saved"] = total_saved
            return
    leaderboard_db.append({
        "user_id": user_id,
        "user_name": user_name,
        "total_co2_saved": total_saved
    })


# ==========================================
#  AI SUGGESTION GENERATORS
# ==========================================

async def generate_transport_suggestions(result: Dict, request: TransportCalculationRequest) -> List[Dict]:
    """Generate personalized transport suggestions using AI"""
    try:
        prompt = f"""
        A user traveled {request.miles} miles using a {request.fuel_type} {request.transport_mode}.
        This produced {result['co2_kg']} kg of CO2.

        Generate 3-4 specific, actionable suggestions to reduce their carbon footprint.
        Return JSON only:
        {{
            "suggestions": [
                {{"icon": "🚌", "title": "Short title", "description": "Detailed advice", "potential_savings": "X kg CO2"}},
                ...
            ]
        }}
        """
        res = ollama.chat(model='llama3', messages=[{'role': 'user', 'content': prompt}])
        parsed = extract_json_from_ai(res['message']['content'])
        return parsed.get("suggestions", _default_transport_suggestions(request))
    except:
        return _default_transport_suggestions(request)


async def generate_gaming_suggestions(result: Dict, request: GamingCalculationRequest) -> List[Dict]:
    """Generate gaming-specific suggestions"""
    return [
        {"icon": "⚡", "title": "Enable Power Saving", "description": "Use power-saving modes to reduce energy consumption by up to 30%", "potential_savings": f"{round(result['co2_kg'] * 0.3, 3)} kg CO2"},
        {"icon": "🌿", "title": "Green Energy", "description": "Switch to a renewable energy provider", "potential_savings": f"{round(result['co2_kg'] * 0.8, 3)} kg CO2"},
        {"icon": "☁️", "title": "Cloud Gaming", "description": "Consider cloud gaming for lower local energy usage", "potential_savings": f"{round(result['co2_kg'] * 0.4, 3)} kg CO2"}
    ]


async def generate_ai_suggestions(result: Dict, request: AICalculationRequest) -> List[Dict]:
    """Generate AI-usage specific suggestions"""
    return [
        {"icon": "📝", "title": "Efficient Prompts", "description": "Write clear, specific prompts to reduce generation attempts", "potential_savings": f"{round(result['co2_kg'] * 0.3, 3)} kg CO2"},
        {"icon": "🔄", "title": "Batch Requests", "description": "Combine multiple queries into single requests when possible", "potential_savings": f"{round(result['co2_kg'] * 0.2, 3)} kg CO2"},
        {"icon": "🌱", "title": "Eco-Friendly Providers", "description": "Choose AI services powered by renewable energy", "potential_savings": f"{round(result['co2_kg'] * 0.7, 3)} kg CO2"}
    ]


def _default_transport_suggestions(request: TransportCalculationRequest) -> List[Dict]:
    """Fallback transport suggestions"""
    suggestions = []
    if request.transport_mode == "Car":
        suggestions.append({"icon": "🚌", "title": "Use Public Transport", "description": "Switch to buses or trains for regular commutes", "potential_savings": "50% reduction"})
        if request.fuel_type != "Electricity":
            suggestions.append({"icon": "⚡", "title": "Go Electric", "description": "Electric vehicles produce up to 70% fewer emissions", "potential_savings": "70% reduction"})
    suggestions.append({"icon": "🚲", "title": "Active Travel", "description": "Walk or cycle for short trips", "potential_savings": "100% reduction"})
    suggestions.append({"icon": "🌳", "title": "Carbon Offset", "description": "Support reforestation projects", "potential_savings": "Offset your emissions"})
    return suggestions


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "version": "2.0.0"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)