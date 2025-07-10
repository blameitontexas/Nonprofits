from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
import uuid
from datetime import datetime
import stripe
import openai
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Initialize external services
stripe.api_key = os.environ.get('STRIPE_API_KEY')
openai.api_key = os.environ.get('OPENAI_API_KEY')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="SynapTECH Omniverse API")
api_router = APIRouter(prefix="/api")

# Enums
class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"

class SiteType(str, Enum):
    SYNAPTECH = "synaptech"
    CRYPTOCURE = "cryptocure"
    NEUROQUEST = "neuroquest"
    MODME = "modme"
    SPACES = "spaces"

class DonationStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    username: str
    password_hash: str
    role: UserRole = UserRole.USER
    created_at: datetime = Field(default_factory=datetime.utcnow)
    profile: Optional[Dict] = None

class UserCreate(BaseModel):
    email: str
    username: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Donation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    amount: float
    currency: str = "USD"
    payment_method: str
    stripe_payment_intent_id: Optional[str] = None
    status: DonationStatus = DonationStatus.PENDING
    site_source: SiteType
    created_at: datetime = Field(default_factory=datetime.utcnow)
    donor_name: Optional[str] = None
    donor_email: Optional[str] = None
    message: Optional[str] = None

class DonationCreate(BaseModel):
    amount: float
    currency: str = "USD"
    payment_method: str
    site_source: SiteType
    donor_name: Optional[str] = None
    donor_email: Optional[str] = None
    message: Optional[str] = None

class MemorySpace(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    creator_id: str
    title: str
    description: Optional[str] = None
    participants: List[str] = []
    media_items: List[Dict] = []
    tags: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class MemorySpaceCreate(BaseModel):
    title: str
    description: Optional[str] = None

class SynapTagRequest(BaseModel):
    content: str
    media_type: str = "text"
    context: Optional[str] = None

class DashboardStats(BaseModel):
    total_donations: float
    donation_count: int
    user_count: int
    memory_spaces: int
    recent_activities: List[Dict]

# MOD AI Service (SynapTag)
class MODService:
    def __init__(self):
        # Initialize without client to avoid proxies error
        self.api_key = os.environ.get('OPENAI_API_KEY')
    
    async def generate_synaptag(self, content: str, media_type: str = "text", context: str = None) -> List[str]:
        """Generate intelligent tags for content using MOD AI"""
        try:
            prompt = f"""
            You are MOD, the central AI for SynapTECH. Generate intelligent tags for the following {media_type} content.
            Focus on emotional states, memory triggers, sensory details, locations, people, activities, and therapeutic relevance.
            
            Content: {content}
            Context: {context or "Memory reconstruction session"}
            
            Return 5-10 relevant tags as a comma-separated list.
            """
            
            # Create client without proxies parameter
            client = openai.OpenAI(api_key=self.api_key)
            response = client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=150
            )
            
            tags = response.choices[0].message.content.strip().split(', ')
            return tags[:10]  # Limit to 10 tags
            
        except Exception as e:
            logging.error(f"MOD AI tagging failed: {e}")
            # Return intelligent fallback tags based on content analysis
            fallback_tags = ["memory", "emotional", "personal", "experience", "neurological", "therapeutic"]
            if "family" in content.lower():
                fallback_tags.append("family")
            if "beach" in content.lower() or "ocean" in content.lower():
                fallback_tags.append("nature")
            if "happy" in content.lower() or "joy" in content.lower():
                fallback_tags.append("positive")
            return fallback_tags[:8]

mod_service = MODService()

# Authentication Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Check if this is the admin email to give admin role
    role = UserRole.ADMIN if user_data.email == "admin@synaptech.org" else UserRole.USER
    
    # Simple password hashing (in production, use proper hashing)
    user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=f"hashed_{user_data.password}",
        role=role
    )
    
    await db.users.insert_one(user.dict())
    return {"message": "User created successfully", "user_id": user.id}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or user["password_hash"] != f"hashed_{credentials.password}":
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "role": user["role"]
        }
    }

# Donation Routes
@api_router.post("/donations/create")
async def create_donation(donation_data: DonationCreate):
    try:
        # For MVP, we'll create a mock payment intent to test the flow
        # In production, you would use actual Stripe integration
        mock_intent = {
            "id": f"pi_test_{uuid.uuid4()}",
            "client_secret": f"pi_test_{uuid.uuid4()}_secret_test"
        }
        
        donation = Donation(
            **donation_data.dict(),
            stripe_payment_intent_id=mock_intent["id"],
            status=DonationStatus.COMPLETED  # Mock as completed for testing
        )
        
        await db.donations.insert_one(donation.dict())
        
        return {
            "client_secret": mock_intent["client_secret"],
            "donation_id": donation.id,
            "status": "success",
            "message": "Donation processed successfully (test mode)"
        }
        
    except Exception as e:
        logging.error(f"Donation creation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to create donation")

@api_router.get("/donations/stats")
async def get_donation_stats():
    # Get total donations
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    
    result = await db.donations.aggregate(pipeline).to_list(1)
    total_donations = result[0]["total"] if result else 0
    donation_count = result[0]["count"] if result else 0
    
    return {
        "total_donations": total_donations,
        "donation_count": donation_count,
        "impact_message": f"${total_donations:,.2f} raised to advance neurological health research"
    }

# Memory Spaces Routes
@api_router.post("/memory-spaces/create")
async def create_memory_space(space_data: MemorySpaceCreate, user_id: str):
    # Generate initial tags for the memory space
    tags = await mod_service.generate_synaptag(
        content=f"{space_data.title} {space_data.description or ''}",
        media_type="text",
        context="Memory space creation"
    )
    
    space = MemorySpace(
        creator_id=user_id,
        title=space_data.title,
        description=space_data.description,
        participants=[user_id],
        tags=tags
    )
    
    await db.memory_spaces.insert_one(space.dict())
    return {"message": "Memory space created", "space_id": space.id}

@api_router.get("/memory-spaces/{space_id}")
async def get_memory_space(space_id: str):
    space = await db.memory_spaces.find_one({"id": space_id})
    if not space:
        raise HTTPException(status_code=404, detail="Memory space not found")
    return space

@api_router.post("/memory-spaces/{space_id}/add-media")
async def add_media_to_space(space_id: str, media_data: Dict):
    # Generate tags for the new media
    tags = await mod_service.generate_synaptag(
        content=media_data.get("description", ""),
        media_type=media_data.get("type", "text"),
        context="Memory space media addition"
    )
    
    media_item = {
        "id": str(uuid.uuid4()),
        "type": media_data.get("type"),
        "content": media_data.get("content"),
        "description": media_data.get("description"),
        "tags": tags,
        "added_at": datetime.utcnow(),
        "added_by": media_data.get("user_id")
    }
    
    await db.memory_spaces.update_one(
        {"id": space_id},
        {
            "$push": {"media_items": media_item},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    
    return {"message": "Media added to memory space", "media_id": media_item["id"]}

# SynapTag Routes
@api_router.post("/synaptag/generate")
async def generate_synaptag(request: SynapTagRequest):
    tags = await mod_service.generate_synaptag(
        content=request.content,
        media_type=request.media_type,
        context=request.context
    )
    return {"tags": tags}

# Dashboard Routes
@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    # Get donation stats
    donation_pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    donation_result = await db.donations.aggregate(donation_pipeline).to_list(1)
    
    # Get user count
    user_count = await db.users.count_documents({})
    
    # Get memory spaces count
    memory_spaces_count = await db.memory_spaces.count_documents({})
    
    # Get recent activities
    recent_donations = await db.donations.find().sort("created_at", -1).limit(5).to_list(5)
    recent_spaces = await db.memory_spaces.find().sort("created_at", -1).limit(5).to_list(5)
    
    # Convert MongoDB documents to dictionaries and handle ObjectId
    def convert_mongo_doc(doc):
        if doc is None:
            return None
        doc_dict = dict(doc)
        # Convert ObjectId to string if present
        if '_id' in doc_dict and hasattr(doc_dict['_id'], '__str__'):
            doc_dict['_id'] = str(doc_dict['_id'])
        return doc_dict
    
    # Process recent activities
    processed_donations = [convert_mongo_doc(d) for d in recent_donations]
    processed_spaces = [convert_mongo_doc(s) for s in recent_spaces]
    
    return DashboardStats(
        total_donations=donation_result[0]["total"] if donation_result else 0,
        donation_count=donation_result[0]["count"] if donation_result else 0,
        user_count=user_count,
        memory_spaces=memory_spaces_count,
        recent_activities=[
            {"type": "donation", "data": donation} for donation in processed_donations
        ] + [
            {"type": "memory_space", "data": space} for space in processed_spaces
        ]
    )

# Site Content Routes
@api_router.get("/sites/{site_type}/content")
async def get_site_content(site_type: SiteType):
    content = {
        "synaptech": {
            "title": "SynapTECH Research Foundation",
            "subtitle": "Advancing Neurological Health Through Innovation",
            "mission": "Using modern technology to help people wherever possible, with a focus on neurological health, memory restoration, and cognitive well-being.",
            "hero_message": "Transforming lives through cutting-edge research and compassionate care."
        },
        "cryptocure": {
            "title": "CryptoCure Foundation",
            "subtitle": "Funding Innovation Through Cryptocurrency",
            "mission": "Commercializing breakthrough technologies to sustainably fund SynapTECH's non-profit mission.",
            "hero_message": "Where innovation meets impact, powered by cryptocurrency."
        },
        "neuroquest": {
            "title": "NeuroQuest",
            "subtitle": "Your Personalized Journey to Better Brain Health",
            "mission": "Gamified cognitive training, symptom tracking, and personalized therapeutic support.",
            "hero_message": "Level up your brain health with AI-powered personalization."
        },
        "modme": {
            "title": "MOD Research Hub",
            "subtitle": "The Central AI for SynapTECH Research",
            "mission": "Advanced analytics, AI model training, and collaborative research platform.",
            "hero_message": "Where data becomes discovery, and research becomes reality."
        },
        "spaces": {
            "title": "SynapSPACE",
            "subtitle": "Share Your Memories, Rebuild Together",
            "mission": "Collaborative memory reconstruction with friends and loved ones.",
            "hero_message": "Memories shared are memories multiplied."
        }
    }
    
    return content.get(site_type, {"title": "SynapTECH", "subtitle": "Innovation in Health"})

# Include router in main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()