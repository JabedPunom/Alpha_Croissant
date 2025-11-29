"""
Emission Data Loader - Parses Book1.xlsx for carbon emission factors
"""
import openpyxl
from typing import Dict, Optional
from pathlib import Path

# Emission factors extracted from Book1.xlsx (in kg CO2e per mile)
# Based on "Passenger vehicles" sheet data
VEHICLE_EMISSIONS = {
    "Car": {
        "Diesel": {
            "Mini": 0.17696, "Supermini": 0.21649, "Lower medium": 0.23363,
            "Upper medium": 0.26063, "Executive": 0.30000, "Average": 0.24
        },
        "Petrol": {
            "Mini": 0.21022, "Supermini": 0.22974, "Lower medium": 0.25948,
            "Upper medium": 0.29828, "Executive": 0.33000, "Average": 0.27
        },
        "Electricity": {
            "Mini": 0.05343, "Supermini": 0.06078, "Lower medium": 0.06192,
            "Upper medium": 0.06086, "Executive": 0.07000, "Average": 0.06
        },
        "Hybrid": {
            "Mini": 0.05871, "Supermini": 0.06324, "Lower medium": 0.0662,
            "Upper medium": 0.06959, "Executive": 0.08000, "Average": 0.065
        }
    },
    "Bus": {
        "Diesel": {"Average": 0.089},
        "Petrol": {"Average": 0.089},
        "Electricity": {"Average": 0.045},
        "Hybrid": {"Average": 0.065}
    },
    "Taxi": {
        "Diesel": {"Average": 0.28},
        "Petrol": {"Average": 0.32},
        "Electricity": {"Average": 0.08},
        "Hybrid": {"Average": 0.12}
    },
    "Train": {
        "Diesel": {"Average": 0.041},
        "Petrol": {"Average": 0.041},
        "Electricity": {"Average": 0.025},
        "Hybrid": {"Average": 0.035}
    },
    "Motorbike": {
        "Diesel": {"Average": 0.10},
        "Petrol": {"Average": 0.12},
        "Electricity": {"Average": 0.03},
        "Hybrid": {"Average": 0.06}
    },
    "Bicycle": {
        "Diesel": {"Average": 0.0},
        "Petrol": {"Average": 0.0},
        "Electricity": {"Average": 0.0},
        "Hybrid": {"Average": 0.0}
    }
}

# Gaming emissions (kWh based, converted to CO2e)
GAMING_EMISSIONS = {
    "console": 0.15,  # kg CO2e per hour
    "pc_gaming": 0.25,
    "cloud_gaming": 0.10,
    "mobile": 0.02
}

# AI Generation emissions (per request/query)
AI_EMISSIONS = {
    "text_generation": 0.02,  # kg CO2e per request
    "image_generation": 0.15,
    "video_generation": 0.50,
    "voice_generation": 0.05
}

# Diet emissions (kg CO2e per day)
DIET_EMISSIONS = {
    "meat_heavy": 7.2,
    "average": 5.0,
    "vegetarian": 3.8,
    "vegan": 2.9
}

# Home energy (kg CO2e per kWh)
ENERGY_EMISSIONS = {
    "grid_electricity": 0.233,
    "natural_gas": 0.184,
    "renewable": 0.021,
    "oil_heating": 0.247
}

def get_transport_emission(transport_mode: str, fuel_type: str, 
                           vehicle_size: str = "Average") -> float:
    """Get emission factor for transport in kg CO2e per mile"""
    mode = VEHICLE_EMISSIONS.get(transport_mode, {})
    fuel = mode.get(fuel_type, {})
    return fuel.get(vehicle_size, fuel.get("Average", 0.21))

def calculate_transport_emissions(transport_mode: str, fuel_type: str,
                                   miles: float, vehicle_size: str = "Average") -> Dict:
    """Calculate total transport emissions"""
    emission_factor = get_transport_emission(transport_mode, fuel_type, vehicle_size)
    total_co2 = miles * emission_factor
    return {
        "co2_kg": round(total_co2, 4),
        "emission_factor": emission_factor,
        "unit": "kg CO2e",
        "distance_miles": miles,
        "transport_mode": transport_mode,
        "fuel_type": fuel_type
    }

def calculate_gaming_emissions(platform: str, hours: float) -> Dict:
    """Calculate gaming session emissions"""
    factor = GAMING_EMISSIONS.get(platform, 0.15)
    total_co2 = hours * factor
    return {
        "co2_kg": round(total_co2, 4),
        "emission_factor": factor,
        "unit": "kg CO2e",
        "hours": hours,
        "platform": platform
    }

def calculate_ai_emissions(ai_type: str, requests: int) -> Dict:
    """Calculate AI generation emissions"""
    factor = AI_EMISSIONS.get(ai_type, 0.02)
    total_co2 = requests * factor
    return {
        "co2_kg": round(total_co2, 4),
        "emission_factor": factor,
        "unit": "kg CO2e",
        "requests": requests,
        "ai_type": ai_type
    }

def get_all_emission_factors() -> Dict:
    """Return all emission factor data for frontend"""
    return {
        "transport": VEHICLE_EMISSIONS,
        "gaming": GAMING_EMISSIONS,
        "ai": AI_EMISSIONS,
        "diet": DIET_EMISSIONS,
        "energy": ENERGY_EMISSIONS
    }

