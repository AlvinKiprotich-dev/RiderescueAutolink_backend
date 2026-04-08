import random
import string
import json
import requests
from typing import Dict, List
import time

# Service types
SERVICE_TYPES = ["mechanic", "garage", "towing"]

# Service statuses
SERVICE_STATUSES = ["pending", "approved", "rejected"]

# Kenyan names (mix of tribal and English names)
first_names = [
    # Kikuyu Names
    "Wanjiku", "Njeri", "Wambui", "Nyambura", "Wanjiru", "Wairimu", "Wangeci", "Wambugu", "Kamau", "Mugo",
    "Njoroge", "Karanja", "Muriuki", "Githinji", "Kibaki", "Kenyatta", "Muthoni", "Wanjiku", "Wambui", "Nyokabi",
    
    # Luo Names
    "Ochieng", "Odhiambo", "Onyango", "Otieno", "Omondi", "Okoth", "Owuor", "Opiyo", "Onyango", "Oloo",
    "Akinyi", "Atieno", "Achieng", "Anyango", "Adhiambo", "Awino", "Aoko", "Akinyi", "Atieno", "Anyango",
    
    # Luhya Names
    "Wekesa", "Wanyama", "Wanjala", "Wamalwa", "Wamukoya", "Wamalwa", "Wanjala", "Wekesa", "Wanyama", "Wamukoya",
    "Nasimiyu", "Naliaka", "Nambafu", "Nambuye", "Nambafu", "Naliaka", "Nasimiyu", "Nambuye", "Nambafu", "Naliaka",
    
    # Kalenjin Names
    "Kipchoge", "Kiprono", "Kipruto", "Kipkoech", "Kipngetich", "Kiprotich", "Kipkemboi", "Kipchirchir", "Kipkosgei", "Kipkurui",
    "Chebet", "Chepkoech", "Chepngetich", "Chepkurui", "Chepchirchir", "Chepkemoi", "Chepkosgei", "Chepkoech", "Chebet", "Chepngetich",
    
    # Kamba Names
    "Mutua", "Musyoki", "Muthoka", "Mutiso", "Mutinda", "Muthiani", "Mutuku", "Mutunga", "Mutua", "Musyoki",
    "Mwikali", "Muthoni", "Mutheu", "Mueni", "Mwikali", "Muthoni", "Mutheu", "Mueni", "Mwikali", "Muthoni",
    
    # Swahili/Coastal Names
    "Juma", "Hamisi", "Mwangi", "Omar", "Ali", "Hassan", "Said", "Rashid", "Juma", "Hamisi",
    "Amina", "Fatima", "Zainab", "Halima", "Mariam", "Aisha", "Safiya", "Zainab", "Amina", "Fatima",
    
    # Modern/English Names (Male)
    "James", "John", "Peter", "David", "Michael", "Robert", "William", "Richard", "Thomas", "Daniel",
    "Brian", "Kevin", "George", "Edward", "Joseph", "Charles", "Christopher", "Anthony", "Mark", "Donald",
    
    # Modern/English Names (Female)
    "Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen",
    "Lisa", "Nancy", "Betty", "Margaret", "Sandra", "Ashley", "Kimberly", "Emily", "Donna", "Michelle"
]

# Last names (tribal and modern)
last_names = [
    # Kikuyu Last Names
    "Kamau", "Mugo", "Njoroge", "Karanja", "Muriuki", "Githinji", "Kibaki", "Kenyatta", "Wambugu", "Nyokabi",
    
    # Luo Last Names
    "Ochieng", "Odhiambo", "Onyango", "Otieno", "Omondi", "Okoth", "Owuor", "Opiyo", "Oloo", "Onyango",
    
    # Luhya Last Names
    "Wekesa", "Wanyama", "Wanjala", "Wamalwa", "Wamukoya", "Wamalwa", "Wanjala", "Wekesa", "Wanyama", "Wamukoya",
    
    # Kalenjin Last Names
    "Kipchoge", "Kiprono", "Kipruto", "Kipkoech", "Kipngetich", "Kiprotich", "Kipkemboi", "Kipchirchir", "Kipkosgei", "Kipkurui",
    
    # Kamba Last Names
    "Mutua", "Musyoki", "Muthoka", "Mutiso", "Mutinda", "Muthiani", "Mutuku", "Mutunga", "Mutua", "Musyoki",
    
    # Swahili/Coastal Last Names
    "Juma", "Hamisi", "Mwangi", "Omar", "Ali", "Hassan", "Said", "Rashid", "Juma", "Hamisi",
    
    # Modern/English Last Names
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
    "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"
]

# Kenyan location clusters (all 47 counties)
locations = {
    # Nairobi Region
    "Nairobi": {"lat_range": (-1.3, -1.2), "lng_range": (36.7, 36.9)},
    
    # Central Region
    "Kiambu": {"lat_range": (-1.2, -1.1), "lng_range": (36.7, 36.8)},
    "Murang'a": {"lat_range": (-0.8, -0.7), "lng_range": (37.0, 37.1)},
    "Nyeri": {"lat_range": (-0.45, -0.35), "lng_range": (36.9, 37.0)},
    "Kirinyaga": {"lat_range": (-0.5, -0.4), "lng_range": (37.3, 37.4)},
    "Nyandarua": {"lat_range": (-0.5, -0.4), "lng_range": (36.4, 36.5)},
    
    # Coast Region
    "Mombasa": {"lat_range": (-4.1, -3.9), "lng_range": (39.6, 39.8)},
    "Kwale": {"lat_range": (-4.2, -4.1), "lng_range": (39.4, 39.5)},
    "Kilifi": {"lat_range": (-3.8, -3.7), "lng_range": (39.8, 39.9)},
    "Tana River": {"lat_range": (-1.5, -1.4), "lng_range": (39.6, 39.7)},
    "Lamu": {"lat_range": (-2.3, -2.2), "lng_range": (40.8, 40.9)},
    "Taita Taveta": {"lat_range": (-3.4, -3.3), "lng_range": (38.4, 38.5)},
    
    # Eastern Region
    "Machakos": {"lat_range": (-1.5, -1.4), "lng_range": (37.2, 37.3)},
    "Makueni": {"lat_range": (-2.3, -2.2), "lng_range": (37.8, 37.9)},
    "Kitui": {"lat_range": (-1.4, -1.3), "lng_range": (38.0, 38.1)},
    "Embu": {"lat_range": (-0.5, -0.4), "lng_range": (37.4, 37.5)},
    "Tharaka Nithi": {"lat_range": (-0.3, -0.2), "lng_range": (37.8, 37.9)},
    "Meru": {"lat_range": (0.05, 0.15), "lng_range": (37.6, 37.7)},
    "Isiolo": {"lat_range": (0.3, 0.4), "lng_range": (37.5, 37.6)},
    "Marsabit": {"lat_range": (2.3, 2.4), "lng_range": (37.9, 38.0)},
    
    # North Eastern Region
    "Garissa": {"lat_range": (-0.5, -0.4), "lng_range": (39.6, 39.7)},
    "Wajir": {"lat_range": (1.7, 1.8), "lng_range": (40.0, 40.1)},
    "Mandera": {"lat_range": (3.9, 4.0), "lng_range": (41.8, 41.9)},
    
    # Rift Valley Region
    "Nakuru": {"lat_range": (-0.35, -0.25), "lng_range": (36.0, 36.1)},
    "Baringo": {"lat_range": (0.5, 0.6), "lng_range": (35.9, 36.0)},
    "Bomet": {"lat_range": (-0.8, -0.7), "lng_range": (35.3, 35.4)},
    "Eldoret": {"lat_range": (0.5, 0.6), "lng_range": (35.2, 35.3)},
    "Elgeyo Marakwet": {"lat_range": (0.5, 0.6), "lng_range": (35.4, 35.5)},
    "Kericho": {"lat_range": (-0.4, -0.3), "lng_range": (35.2, 35.3)},
    "Kajiado": {"lat_range": (-1.9, -1.8), "lng_range": (36.7, 36.8)},
    "Laikipia": {"lat_range": (0.0, 0.1), "lng_range": (36.7, 36.8)},
    "Nandi": {"lat_range": (0.2, 0.3), "lng_range": (35.1, 35.2)},
    "Narok": {"lat_range": (-1.1, -1.0), "lng_range": (35.8, 35.9)},
    "Samburu": {"lat_range": (1.1, 1.2), "lng_range": (36.7, 36.8)},
    "Trans Nzoia": {"lat_range": (1.0, 1.1), "lng_range": (34.9, 35.0)},
    "Turkana": {"lat_range": (3.1, 3.2), "lng_range": (35.6, 35.7)},
    "Uasin Gishu": {"lat_range": (0.5, 0.6), "lng_range": (35.2, 35.3)},
    "West Pokot": {"lat_range": (1.4, 1.5), "lng_range": (35.2, 35.3)},
    
    # Western Region
    "Kakamega": {"lat_range": (0.25, 0.35), "lng_range": (34.7, 34.8)},
    "Bungoma": {"lat_range": (0.5, 0.6), "lng_range": (34.5, 34.6)},
    "Busia": {"lat_range": (0.4, 0.5), "lng_range": (34.1, 34.2)},
    "Vihiga": {"lat_range": (0.1, 0.2), "lng_range": (34.7, 34.8)},
    
    # Nyanza Region
    "Kisumu": {"lat_range": (-0.2, 0.2), "lng_range": (34.6, 34.8)},
    "Homa Bay": {"lat_range": (-0.5, -0.4), "lng_range": (34.4, 34.5)},
    "Kisii": {"lat_range": (-0.7, -0.6), "lng_range": (34.7, 34.8)},
    "Migori": {"lat_range": (-1.1, -1.0), "lng_range": (34.4, 34.5)},
    "Nyamira": {"lat_range": (-0.6, -0.5), "lng_range": (34.9, 35.0)},
    "Siaya": {"lat_range": (0.0, 0.1), "lng_range": (34.2, 34.3)},
    
    # South Eastern Region
    "Kitui": {"lat_range": (-1.4, -1.3), "lng_range": (38.0, 38.1)},
    "Makueni": {"lat_range": (-2.3, -2.2), "lng_range": (37.8, 37.9)},
    "Machakos": {"lat_range": (-1.5, -1.4), "lng_range": (37.2, 37.3)},
    
    # Major Towns
    "Thika": {"lat_range": (-1.05, -0.95), "lng_range": (37.0, 37.1)},
    "Naivasha": {"lat_range": (-0.7, -0.6), "lng_range": (36.4, 36.5)},
    "Nakuru": {"lat_range": (-0.35, -0.25), "lng_range": (36.0, 36.1)},
    "Eldoret": {"lat_range": (0.5, 0.6), "lng_range": (35.2, 35.3)},
    "Kisumu": {"lat_range": (-0.2, 0.2), "lng_range": (34.6, 34.8)},
    "Mombasa": {"lat_range": (-4.1, -3.9), "lng_range": (39.6, 39.8)}
}

# Global location clusters (major cities and regions)
global_locations = {
    # Africa
    "Nairobi": {"lat_range": (-1.3, -1.2), "lng_range": (36.7, 36.9)},
    "Cairo": {"lat_range": (30.0, 30.1), "lng_range": (31.2, 31.3)},
    "Lagos": {"lat_range": (6.4, 6.5), "lng_range": (3.3, 3.4)},
    "Johannesburg": {"lat_range": (-26.2, -26.1), "lng_range": (28.0, 28.1)},
    "Cape Town": {"lat_range": (-33.9, -33.8), "lng_range": (18.4, 18.5)},
    
    # Europe
    "London": {"lat_range": (51.5, 51.6), "lng_range": (-0.1, 0.0)},
    "Paris": {"lat_range": (48.8, 48.9), "lng_range": (2.3, 2.4)},
    "Berlin": {"lat_range": (52.5, 52.6), "lng_range": (13.3, 13.4)},
    "Rome": {"lat_range": (41.8, 41.9), "lng_range": (12.4, 12.5)},
    "Madrid": {"lat_range": (40.4, 40.5), "lng_range": (-3.7, -3.6)},
    
    # Asia
    "Tokyo": {"lat_range": (35.6, 35.7), "lng_range": (139.7, 139.8)},
    "Shanghai": {"lat_range": (31.2, 31.3), "lng_range": (121.4, 121.5)},
    "Mumbai": {"lat_range": (19.0, 19.1), "lng_range": (72.8, 72.9)},
    "Singapore": {"lat_range": (1.3, 1.4), "lng_range": (103.8, 103.9)},
    "Dubai": {"lat_range": (25.2, 25.3), "lng_range": (55.2, 55.3)},
    
    # North America
    "New York": {"lat_range": (40.7, 40.8), "lng_range": (-74.0, -73.9)},
    "Los Angeles": {"lat_range": (34.0, 34.1), "lng_range": (-118.2, -118.1)},
    "Toronto": {"lat_range": (43.6, 43.7), "lng_range": (-79.4, -79.3)},
    "Mexico City": {"lat_range": (19.4, 19.5), "lng_range": (-99.1, -99.0)},
    "Chicago": {"lat_range": (41.8, 41.9), "lng_range": (-87.6, -87.5)},
    
    # South America
    "São Paulo": {"lat_range": (-23.5, -23.4), "lng_range": (-46.6, -46.5)},
    "Rio de Janeiro": {"lat_range": (-22.9, -22.8), "lng_range": (-43.2, -43.1)},
    "Buenos Aires": {"lat_range": (-34.6, -34.5), "lng_range": (-58.4, -58.3)},
    "Lima": {"lat_range": (-12.0, -11.9), "lng_range": (-77.0, -76.9)},
    "Bogotá": {"lat_range": (4.6, 4.7), "lng_range": (-74.1, -74.0)},
    
    # Oceania
    "Sydney": {"lat_range": (-33.8, -33.7), "lng_range": (151.2, 151.3)},
    "Melbourne": {"lat_range": (-37.8, -37.7), "lng_range": (144.9, 145.0)},
    "Auckland": {"lat_range": (-36.8, -36.7), "lng_range": (174.7, 174.8)},
    "Brisbane": {"lat_range": (-27.4, -27.3), "lng_range": (153.0, 153.1)},
    "Perth": {"lat_range": (-31.9, -31.8), "lng_range": (115.8, 115.9)},
}

# Add more global names
global_first_names = [
    # African Names
    "Kwame", "Amani", "Zola", "Tendai", "Makena", "Nala", "Zuri", "Amara",
    # Asian Names
    "Wei", "Yuki", "Raj", "Priya", "Hiroshi", "Mei", "Arjun", "Sakura",
    # Middle Eastern Names
    "Amir", "Layla", "Zain", "Noor", "Khalid", "Fatima", "Omar", "Aisha",
    # Latin American Names
    "Carlos", "Sofia", "Miguel", "Isabella", "Diego", "Valentina", "Javier", "Camila",
    # European Names
    "Hans", "Greta", "Pierre", "Marie", "Giovanni", "Sofia", "Lars", "Astrid",
]

global_last_names = [
    # African Surnames
    "Mbeki", "Nkrumah", "Mandela", "Toure", "Okonkwo", "Mugabe", "Kenyatta", "Nyerere",
    # Asian Surnames
    "Kim", "Tanaka", "Patel", "Wong", "Singh", "Chen", "Nguyen", "Lee",
    # Middle Eastern Surnames
    "Al-Farsi", "Hassan", "Khan", "Rahman", "Ali", "Mohammed", "Ibrahim", "Hussein",
    # Latin American Surnames
    "Rodriguez", "Silva", "Garcia", "Martinez", "Lopez", "Perez", "Gonzalez", "Sanchez",
    # European Surnames
    "Müller", "Andersen", "Dubois", "Rossi", "Kowalski", "Jensen", "Schmidt", "Novak",
]

# Add more global brands
global_brands = [
    # Indian Brands
    "Tata", "Mahindra", "Maruti Suzuki", "Hindustan Motors", "Force Motors",
    # Russian Brands
    "Lada", "GAZ", "UAZ", "KAMAZ", "AvtoVAZ",
    # Brazilian Brands
    "Troller", "Agrale", "Marcopolo", "Randon", "Neobus",
    # Iranian Brands
    "IKCO", "SAIPA", "Pars Khodro", "Kerman Motor", "Mammut Khodro",
    # Malaysian Brands
    "Proton", "Perodua", "Inokom", "NAZA", "Bufori",
]

# Add more global expertise areas
global_expertise_areas = [
    # Electric Vehicle Specialties
    "EV Battery Systems", "EV Motor Repair", "EV Charging Systems", "EV Diagnostics",
    "EV Thermal Management", "EV Power Electronics", "EV Battery Management",
    
    # Hybrid Vehicle Specialties
    "Hybrid Powertrain", "Hybrid Battery Systems", "Hybrid Transmission",
    "Hybrid System Diagnostics", "Hybrid Power Management",
    
    # Alternative Fuel Systems
    "CNG Systems", "LPG Systems", "Hydrogen Fuel Systems", "Biofuel Systems",
    "Alternative Fuel Conversion", "Fuel Cell Systems",
    
    # Advanced Driver Assistance
    "ADAS Calibration", "Radar Systems", "Lidar Systems", "Camera Systems",
    "Parking Assistance", "Lane Keeping Systems", "Adaptive Cruise Control",
    
    # Connected Car Systems
    "Telematics", "Vehicle-to-Vehicle Systems", "Vehicle-to-Infrastructure",
    "Remote Diagnostics", "OTA Updates", "Connected Car Security",
]

# Initialize expertise_areas list
expertise_areas = []

# Initialize brands list
brands = []

# Update the existing lists with global data
first_names.extend(global_first_names)
last_names.extend(global_last_names)
brands.extend(global_brands)
expertise_areas.extend(global_expertise_areas)

# Function to generate random email suffix
def random_email_suffix(length=4):
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=length))

def fetch_brands() -> List[Dict]:
    """Fetch brands from the API"""
    try:
        response = requests.get(
            "http://localhost:5000/brands?limit=100",
            timeout=10
        )
        response.raise_for_status()
        data = response.json()
        if data.get("success") and data.get("data", {}).get("brands"):
            return data["data"]["brands"]
        else:
            print("No brands found or invalid response format")
            return []
    except requests.exceptions.RequestException as e:
        print(f"Error fetching brands: {str(e)}")
        return []

def fetch_expertise() -> List[Dict]:
    """Fetch expertise areas from the API"""
    try:
        response = requests.get(
            "http://localhost:5000/expertise?limit=100",
            timeout=10
        )
        response.raise_for_status()
        data = response.json()
        if data.get("success") and data.get("data", {}).get("expertise"):
            return data["data"]["expertise"]
        else:
            print("No expertise found or invalid response format")
            return []
    except requests.exceptions.RequestException as e:
        print(f"Error fetching expertise: {str(e)}")
        return []

def register_user(user_data: Dict) -> Dict:
    """Register a new user and return the response with token"""
    try:
        response = requests.post(
            "http://localhost:5000/auth/signup",
            json=user_data,
            timeout=10  # Add timeout
        )
        response.raise_for_status()  # Raise exception for bad status codes
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error registering user {user_data['email']}: {str(e)}")
        return {"success": False, "message": str(e)}

def create_service_profile(service_data: Dict, token: str) -> Dict:
    """Create a service profile using the user's token"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(
            "http://localhost:5000/services/register",
            json=service_data,
            headers=headers,
            timeout=10  # Add timeout
        )
        response.raise_for_status()  # Raise exception for bad status codes
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error creating service profile: {str(e)}")
        return {"success": False, "message": str(e)}

def generate_dummy_data(count=1000):
    services = []
    successful = 0
    failed = 0
    batch_size = 20  # Process in batches to avoid overwhelming the server
    
    # Fetch brands and expertise from API
    print("Fetching brands from API...")
    brands = fetch_brands()
    if not brands:
        print("Warning: No brands found, using default brands")
        brands = [{"name": "Toyota"}, {"name": "Honda"}, {"name": "Ford"}, {"name": "BMW"}]
    
    print("Fetching expertise from API...")
    expertise_list = fetch_expertise()
    if not expertise_list:
        print("Warning: No expertise found, using default expertise")
        expertise_list = [{"name": "Engine Repair"}, {"name": "Brake Repair"}, {"name": "AC Repair"}]
    
    # Combine local and global locations
    all_locations = {**locations, **global_locations}
    
    for batch in range(0, count, batch_size):
        current_batch = min(batch_size, count - batch)
        print(f"\nProcessing batch {batch//batch_size + 1}/{(count + batch_size - 1)//batch_size}")
        
        for i in range(current_batch):
            # Randomly choose between tribal, modern, and global names
            name_type = random.random()
            if name_type < 0.4:  # 40% chance of tribal names
                first = random.choice(first_names[:200])  # First 200 are tribal
                last = random.choice(last_names[:100])    # First 100 are tribal
            elif name_type < 0.7:  # 30% chance of modern names
                first = random.choice(first_names[-40:])  # Last 40 are modern
                last = random.choice(last_names[-20:])    # Last 20 are modern
            else:  # 30% chance of global names
                first = random.choice(global_first_names)
                last = random.choice(global_last_names)
            
            full_name = f"{first} {last}"
            email = f"{first.lower()}{random_email_suffix()}@riderescue.com"
            phone = f"+{random.randint(1, 999)}{random.randint(100000000, 999999999)}"

            # Choose location with weighted probability
            location_key = random.choices(
                list(all_locations.keys()),
                weights=[2 if loc in locations else 1 for loc in all_locations.keys()],
                k=1
            )[0]
            location = all_locations[location_key]
            latitude = round(random.uniform(*location["lat_range"]), 6)
            longitude = round(random.uniform(*location["lng_range"]), 6)

            # Choose service type
            service_type = random.choice(SERVICE_TYPES)
            
            # Generate expertise areas (3-8)
            num_expertise = random.randint(3, 8)
            selected_expertise = random.sample(expertise_list, k=min(num_expertise, len(expertise_list)))
            expertise_names = [exp.get("name", "") for exp in selected_expertise]
            
            # Generate brands (5-12)
            num_brands = random.randint(5, 12)
            selected_brands = random.sample(brands, k=min(num_brands, len(brands)))
            brand_names = [brand.get("name", "") for brand in selected_brands]

            # Create user data
            user_data = {
                "name": full_name,
                "email": email,
                "password": "password123"
            }

            # Register user and get token
            user_response = register_user(user_data)
            if not user_response.get("success"):
                print(f"Failed to register user {email}: {user_response.get('message')}")
                failed += 1
                continue

            token = user_response["token"]
            user_id = user_response["user"]["_id"]

            # Create service data based on type
            service_name = f"{full_name}'s {service_type.title()} Service"
            about_text = f"Professional {service_type} service with {random.randint(5, 20)} years of experience. Specialized in {', '.join(random.sample(expertise_names, k=min(3, len(expertise_names))))}."
            
            service_data = {
                "type": service_type,
                "name": service_name,
                "about": about_text,
                "photo": f"https://api.dicebear.com/7.x/adventurer/svg?seed={email}",
                "phone": phone,
                "email": email,
                "address": f"{location_key} {service_type.title()} Service",
                "city": location_key,
                "country": random.choice([
                    "Kenya", "Uganda", "Tanzania", "South Africa", "Nigeria",
                    "Egypt", "United Kingdom", "France", "Germany", "Italy",
                    "Spain", "Japan", "China", "India", "Singapore",
                    "United Arab Emirates", "United States", "Canada", "Mexico",
                    "Brazil", "Argentina", "Australia", "New Zealand"
                ]),
                "geoLocation": {
                    "type": "Point",
                    "coordinates": [longitude, latitude]
                },
                "brandOfExpertise": brand_names,
                "areaOfExpertise": expertise_names,
                "status": random.choice(SERVICE_STATUSES),
                "isAvailable": random.choice([True, False]),
                "rating": round(random.uniform(3.5, 5.0), 1),
                "reviewCount": random.randint(0, 150)
            }

            # Create service profile
            service_response = create_service_profile(service_data, token)
            if not service_response.get("success"):
                print(f"Failed to create service profile for {email}: {service_response.get('message')}")
                failed += 1
                continue

            services.append({
                "user": user_data,
                "service": service_data,
                "token": token
            })
            successful += 1
            print(f"Successfully created {service_type} service for {email}")

        # Add a small delay between batches to avoid overwhelming the server
        if batch + batch_size < count:
            print("Waiting 3 seconds before next batch...")
            time.sleep(3)

    return services, successful, failed

if __name__ == "__main__":
    print("Starting service seed data generation...")
    start_time = time.time()
    dummy_services, successful, failed = generate_dummy_data(1000)
    end_time = time.time()
    
    print(f"\nSeed data generation completed in {end_time - start_time:.2f} seconds:")
    print(f"Successfully created: {successful} services")
    print(f"Failed to create: {failed} services")
    
    # Print breakdown by service type
    service_types = {}
    for service_data in dummy_services:
        service_type = service_data["service"]["type"]
        service_types[service_type] = service_types.get(service_type, 0) + 1
    
    print("\nService type breakdown:")
    for service_type, count in service_types.items():
        print(f"  {service_type.title()}: {count}")
    
    # Save the data to a file for reference
    with open("seed_services_data.json", "w") as f:
        json.dump(dummy_services, f, indent=2)
    print("\nData saved to seed_services_data.json")


