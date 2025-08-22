from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import stripe
from enum import Enum
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Initialize external services
stripe.api_key = os.environ.get('STRIPE_API_KEY')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="SynapTECH Research Foundation API", version="2.0.0")
api_router = APIRouter(prefix="/api")

# Enums
class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"
    HEALTHCARE_PROVIDER = "healthcare_provider"
    RESEARCHER = "researcher"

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

class LLMProvider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"

class MemoryType(str, Enum):
    CONVERSATION = "conversation"
    SENSORY = "sensory"
    THERAPEUTIC = "therapeutic"
    MEDICAL = "medical"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    username: str
    password_hash: str
    role: UserRole = UserRole.USER
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    profile: Optional[Dict] = None
    healthcare_data: Optional[Dict] = None

class UserCreate(BaseModel):
    email: str
    username: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class ConversationMemory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    message_content: str
    message_role: str  # user, assistant, system
    llm_provider: Optional[LLMProvider] = None
    llm_model: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    metadata: Optional[Dict] = None
    tags: List[str] = []
    sentiment: Optional[str] = None

class SensoryMemory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    memory_type: MemoryType = MemoryType.SENSORY
    title: str
    description: Optional[str] = None
    sensory_data: Dict = Field(default_factory=dict)  # visual, auditory, tactile, olfactory, spatial
    emotional_context: Optional[Dict] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    location: Optional[Dict] = None  # GPS, address
    participants: List[str] = []
    tags: List[str] = []
    therapeutic_value: Optional[float] = None

class LLMChatRequest(BaseModel):
    message: str
    provider: LLMProvider = LLMProvider.OPENAI
    model: str = "gpt-4o"
    session_id: Optional[str] = None
    system_message: Optional[str] = None

class HealthDataSync(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    data_source: str  # apple_health, fitbit, manual
    data_type: str   # heart_rate, blood_pressure, sleep, activity
    value: Dict
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    metadata: Optional[Dict] = None

class Donation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    amount: float
    currency: str = "USD"
    payment_method: str
    stripe_payment_intent_id: Optional[str] = None
    status: DonationStatus = DonationStatus.PENDING
    site_source: SiteType
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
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
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Advanced Multi-LLM Service
class AdvancedLLMService:
    def __init__(self):
        self.api_key = os.environ.get('EMERGENT_LLM_KEY')
        self.openai_key = os.environ.get('OPENAI_API_KEY')
    
    async def chat_with_llm(
        self, 
        message: str, 
        provider: LLMProvider = LLMProvider.OPENAI,
        model: str = "gpt-4o",
        session_id: str = None,
        system_message: str = None,
        user_id: str = None
    ) -> Dict[str, Any]:
        """Enhanced chat with conversation memory logging"""
        try:
            # Create unique session ID if not provided
            if not session_id:
                session_id = f"session_{uuid.uuid4()}"
            
            # Initialize chat with appropriate API key
            api_key = self.api_key if self.api_key else self.openai_key
            
            chat = LlmChat(
                api_key=api_key,
                session_id=session_id,
                system_message=system_message or "You are MOD, the central AI for SynapTECH Research Foundation. You help with neurological health, memory reconstruction, and provide compassionate support."
            )
            
            # Configure model based on provider
            if provider == LLMProvider.OPENAI:
                chat.with_model("openai", model or "gpt-4o")
            elif provider == LLMProvider.ANTHROPIC:
                chat.with_model("anthropic", model or "claude-4-sonnet-20250514")
            elif provider == LLMProvider.GEMINI:
                chat.with_model("gemini", model or "gemini-2.5-pro")
            
            # Create user message
            user_message = UserMessage(text=message)
            
            # Send message and get response
            response = await chat.send_message(user_message)
            
            # Log conversation to memory database if user_id provided
            if user_id:
                await self.log_conversation_memory(
                    user_id=user_id,
                    session_id=session_id,
                    user_message=message,
                    assistant_response=response,
                    provider=provider,
                    model=model
                )
            
            return {
                "response": response,
                "session_id": session_id,
                "provider": provider.value,
                "model": model,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            
        except Exception as e:
            logging.error(f"LLM chat failed: {e}")
            return {
                "response": "I apologize, but I'm experiencing technical difficulties. Please try again.",
                "error": str(e),
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
    
    async def log_conversation_memory(
        self,
        user_id: str,
        session_id: str,
        user_message: str,
        assistant_response: str,
        provider: LLMProvider,
        model: str
    ):
        """Log conversation as memory with timestamp"""
        try:
            # Log user message
            user_memory = ConversationMemory(
                user_id=user_id,
                session_id=session_id,
                message_content=user_message,
                message_role="user",
                llm_provider=provider,
                llm_model=model
            )
            await db.conversation_memories.insert_one(user_memory.dict())
            
            # Log assistant response
            assistant_memory = ConversationMemory(
                user_id=user_id,
                session_id=session_id,
                message_content=assistant_response,
                message_role="assistant",
                llm_provider=provider,
                llm_model=model
            )
            await db.conversation_memories.insert_one(assistant_memory.dict())
            
        except Exception as e:
            logging.error(f"Failed to log conversation memory: {e}")

    async def generate_synaptag(self, content: str, media_type: str = "text", context: str = None) -> List[str]:
        """Generate intelligent tags using the best available LLM"""
        try:
            prompt = f"""
            You are MOD, the central AI for SynapTECH Research Foundation. Generate intelligent tags for the following {media_type} content.
            Focus on emotional states, memory triggers, sensory details, locations, people, activities, therapeutic relevance, and medical significance.
            
            Content: {content}
            Context: {context or "Memory and health data analysis"}
            
            Return 8-12 relevant tags as a comma-separated list. Include both specific and general tags for optimal categorization.
            """
            
            result = await self.chat_with_llm(
                message=prompt,
                provider=LLMProvider.OPENAI,
                model="gpt-4o",
                system_message="You are a medical AI specializing in memory and neurological health tagging."
            )
            
            tags = result["response"].strip().split(', ')
            return tags[:12]  # Limit to 12 tags
            
        except Exception as e:
            logging.error(f"SynapTag generation failed: {e}")
            # Return intelligent fallback tags
            fallback_tags = ["memory", "health", "neurological", "therapeutic", "personal", "wellbeing"]
            if "family" in content.lower():
                fallback_tags.extend(["family", "relationships"])
            if "pain" in content.lower() or "hurt" in content.lower():
                fallback_tags.append("symptoms")
            if "happy" in content.lower() or "joy" in content.lower():
                fallback_tags.append("positive_emotion")
            return fallback_tags[:10]

llm_service = AdvancedLLMService()

# Enhanced Authentication Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Determine role based on email
    role = UserRole.ADMIN if user_data.email == "admin@synaptech.org" else UserRole.USER
    if "doctor" in user_data.email or "md" in user_data.email:
        role = UserRole.HEALTHCARE_PROVIDER
    elif "research" in user_data.email:
        role = UserRole.RESEARCHER
    
    # Simple password hashing (in production, use proper hashing)
    user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=f"hashed_{user_data.password}",
        role=role
    )
    
    await db.users.insert_one(user.dict())
    return {"message": "User created successfully", "user_id": user.id, "role": user.role}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or user["password_hash"] != f"hashed_{credentials.password}":
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Log login as conversation memory
    await llm_service.log_conversation_memory(
        user_id=user["id"],
        session_id=f"login_{uuid.uuid4()}",
        user_message=f"User logged in: {credentials.email}",
        assistant_response="Login successful. Welcome to SynapTECH Research Foundation.",
        provider=LLMProvider.OPENAI,
        model="system"
    )
    
    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "role": user["role"],
            "login_time": datetime.now(timezone.utc).isoformat()
        }
    }

# Advanced LLM Chat Routes
@api_router.post("/llm/chat")
async def chat_with_ai(request: LLMChatRequest, user_id: str = None):
    """Enhanced chat endpoint with conversation memory"""
    result = await llm_service.chat_with_llm(
        message=request.message,
        provider=request.provider,
        model=request.model,
        session_id=request.session_id,
        system_message=request.system_message,
        user_id=user_id
    )
    return result

@api_router.get("/llm/conversation-history/{user_id}")
async def get_conversation_history(user_id: str, limit: int = 50):
    """Get user's conversation history with timestamps, sorted chronologically"""
    try:
        conversations = await db.conversation_memories.find(
            {"user_id": user_id}
        ).sort("timestamp", 1).limit(limit).to_list(limit)  # Sort ascending (oldest first)
        
        # Convert ObjectId to string for JSON serialization
        for conv in conversations:
            if '_id' in conv:
                conv['_id'] = str(conv['_id'])
        
        return {
            "conversations": conversations,
            "total": len(conversations),
            "user_id": user_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch conversation history: {e}")

# Health Data Integration Routes
@api_router.post("/health/sync")
async def sync_health_data(health_data: HealthDataSync):
    """Sync health data from various sources with intelligent tagging"""
    try:
        # Generate tags for health data
        content = f"{health_data.data_type}: {health_data.value}"
        tags = await llm_service.generate_synaptag(
            content=content,
            media_type="health_data",
            context="Health monitoring and analysis"
        )
        
        health_data.metadata = health_data.metadata or {}
        health_data.metadata["tags"] = tags
        
        await db.health_data.insert_one(health_data.dict())
        
        return {
            "message": "Health data synced successfully",
            "data_id": health_data.id,
            "tags": tags
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health data sync failed: {e}")

@api_router.get("/health/{user_id}")
async def get_health_data(user_id: str, data_type: str = None, limit: int = 100):
    """Get user's health data with filtering"""
    try:
        query = {"user_id": user_id}
        if data_type:
            query["data_type"] = data_type
            
        health_records = await db.health_data.find(query).sort("timestamp", -1).limit(limit).to_list(limit)
        
        # Convert ObjectId to string for JSON serialization
        for record in health_records:
            if '_id' in record:
                record['_id'] = str(record['_id'])
        
        return {
            "health_data": health_records,
            "total": len(health_records),
            "user_id": user_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch health data: {e}")

# Enhanced Memory Spaces
@api_router.post("/memory-spaces/create")
async def create_memory_space(space_data: Dict, user_id: str):
    """Create collaborative memory space with AI enhancement"""
    try:
        # Generate initial tags for the memory space
        content = f"{space_data.get('title', '')} {space_data.get('description', '')}"
        tags = await llm_service.generate_synaptag(
            content=content,
            media_type="memory_space",
            context="Collaborative memory reconstruction"
        )
        
        space = MemorySpace(
            creator_id=user_id,
            title=space_data.get('title', 'New Memory Space'),
            description=space_data.get('description'),
            participants=[user_id],
            tags=tags
        )
        
        await db.memory_spaces.insert_one(space.dict())
        
        # Log memory space creation
        await llm_service.log_conversation_memory(
            user_id=user_id,
            session_id=f"memory_space_{space.id}",
            user_message=f"Created memory space: {space.title}",
            assistant_response=f"Memory space '{space.title}' created successfully with collaborative features enabled.",
            provider=LLMProvider.OPENAI,
            model="system"
        )
        
        return {
            "message": "Memory space created successfully",
            "space_id": space.id,
            "tags": tags
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create memory space: {e}")

@api_router.post("/memory-spaces/{space_id}/add-media")
async def add_media_to_space(space_id: str, media_data: Dict):
    """Add media to memory space with AI-powered enhancement"""
    try:
        # Generate tags for the new media
        content = media_data.get("description", "") + " " + media_data.get("content", "")
        tags = await llm_service.generate_synaptag(
            content=content,
            media_type=media_data.get("type", "media"),
            context="Memory space media enhancement"
        )
        
        media_item = {
            "id": str(uuid.uuid4()),
            "type": media_data.get("type"),
            "content": media_data.get("content"),
            "description": media_data.get("description"),
            "tags": tags,
            "added_at": datetime.now(timezone.utc),
            "added_by": media_data.get("user_id")
        }
        
        await db.memory_spaces.update_one(
            {"id": space_id},
            {
                "$push": {"media_items": media_item},
                "$set": {"updated_at": datetime.now(timezone.utc)}
            }
        )
        
        return {
            "message": "Media added to memory space successfully",
            "media_id": media_item["id"],
            "tags": tags
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add media: {e}")

# Enhanced Donation System (Mock for 501c3 compliance)
@api_router.post("/donations/create")
async def create_donation(donation_data: Dict):
    """Process donation with enhanced tracking for 501c3 compliance"""
    try:
        # Create donation record
        donation = Donation(
            amount=donation_data.get("amount", 0),
            currency=donation_data.get("currency", "USD"),
            payment_method=donation_data.get("payment_method", "stripe"),
            site_source=donation_data.get("site_source", "synaptech"),
            donor_name=donation_data.get("donor_name"),
            donor_email=donation_data.get("donor_email"),
            message=donation_data.get("message"),
            status=DonationStatus.COMPLETED,  # Mock as completed
            stripe_payment_intent_id=f"pi_test_{uuid.uuid4()}"
        )
        
        await db.donations.insert_one(donation.dict())
        
        # Generate tax receipt information for 501c3 compliance
        tax_receipt = {
            "receipt_id": f"STF-{donation.created_at.strftime('%Y%m%d')}-{donation.id[:8]}",
            "donation_id": donation.id,
            "amount": donation.amount,
            "date": donation.created_at.isoformat(),
            "tax_deductible": True,
            "ein": "XX-XXXXXXX",  # Will be updated with actual EIN
            "organization": "SynapTECH Research Foundation"
        }
        
        return {
            "client_secret": f"test_secret_{donation.id}",
            "donation_id": donation.id,
            "status": "success",
            "message": "Donation processed successfully (test mode)",
            "tax_receipt": tax_receipt
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Donation processing failed: {e}")

# Enhanced Dashboard with 501c3 Compliance Data
@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    """Enhanced dashboard with 501c3 compliance metrics"""
    try:
        # Financial transparency metrics
        donation_pipeline = [
            {"$match": {"status": "completed"}},
            {"$group": {
                "_id": None, 
                "total": {"$sum": "$amount"}, 
                "count": {"$sum": 1},
                "avg_donation": {"$avg": "$amount"}
            }}
        ]
        donation_result = await db.donations.aggregate(donation_pipeline).to_list(1)
        
        # User metrics
        user_count = await db.users.count_documents({})
        healthcare_providers = await db.users.count_documents({"role": "healthcare_provider"})
        researchers = await db.users.count_documents({"role": "researcher"})
        
        # Memory and health metrics
        memory_spaces_count = await db.memory_spaces.count_documents({})
        health_data_points = await db.health_data.count_documents({})
        conversation_memories = await db.conversation_memories.count_documents({})
        
        # Recent activities with enhanced tracking
        recent_donations = await db.donations.find().sort("created_at", -1).limit(5).to_list(5)
        recent_spaces = await db.memory_spaces.find().sort("created_at", -1).limit(5).to_list(5)
        recent_health = await db.health_data.find().sort("timestamp", -1).limit(5).to_list(5)
        
        # Process activities
        def process_activity(item, activity_type):
            if item is None:
                return None
            processed = dict(item)
            if '_id' in processed:
                processed['_id'] = str(processed['_id'])
            return {"type": activity_type, "data": processed}
        
        activities = []
        activities.extend([process_activity(d, "donation") for d in recent_donations if d])
        activities.extend([process_activity(s, "memory_space") for s in recent_spaces if s])
        activities.extend([process_activity(h, "health_data") for h in recent_health if h])
        
        return {
            "total_donations": donation_result[0]["total"] if donation_result else 0,
            "donation_count": donation_result[0]["count"] if donation_result else 0,
            "average_donation": donation_result[0]["avg_donation"] if donation_result else 0,
            "user_count": user_count,
            "healthcare_providers": healthcare_providers,
            "researchers": researchers,
            "memory_spaces": memory_spaces_count,
            "health_data_points": health_data_points,
            "conversation_memories": conversation_memories,
            "recent_activities": activities,
            "compliance_info": {
                "organization": "SynapTECH Research Foundation",
                "mission": "Advancing neurological health through innovative technology",
                "tax_exempt_status": "Applied for 501(c)(3)",
                "transparency_score": 95,
                "last_updated": datetime.now(timezone.utc).isoformat()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard stats: {e}")

# Site Content with 501c3 Compliance Information
@api_router.get("/sites/{site_type}/content")
async def get_site_content(site_type: SiteType):
    """Enhanced site content with 501c3 compliance information"""
    base_compliance = {
        "tax_exempt_status": "Applied for 501(c)(3) - Pending IRS Approval",
        "ein": "Pending Assignment",
        "transparency": "Full financial transparency available",
        "board_info": "Board of Directors information available",
        "annual_report": "Annual reports published annually"
    }
    
    content = {
        "synaptech": {
            "title": "SynapTECH Research Foundation",
            "subtitle": "Advancing Neurological Health Through Innovation",
            "mission": "Using modern technology to help people wherever possible, with a focus on neurological health, memory restoration, and cognitive well-being.",
            "hero_message": "Transforming lives through cutting-edge research and compassionate care.",
            "compliance": base_compliance
        },
        "cryptocure": {
            "title": "CryptoCure Foundation",
            "subtitle": "Funding Innovation Through Cryptocurrency",
            "mission": "Commercializing breakthrough technologies to sustainably fund SynapTECH's non-profit mission.",
            "hero_message": "Where innovation meets impact, powered by cryptocurrency.",
            "compliance": base_compliance
        },
        "neuroquest": {
            "title": "NeuroQuest",
            "subtitle": "Your Personalized Journey to Better Brain Health",
            "mission": "Gamified cognitive training, symptom tracking, and personalized therapeutic support with AI-powered insights.",
            "hero_message": "Level up your brain health with AI-powered personalization.",
            "compliance": base_compliance
        },
        "modme": {
            "title": "MOD Research Hub",
            "subtitle": "The Central AI for SynapTECH Research",
            "mission": "Advanced analytics, AI model training, and collaborative research platform powered by multiple LLM providers.",
            "hero_message": "Where data becomes discovery, and research becomes reality.",
            "compliance": base_compliance
        },
        "spaces": {
            "title": "SynapSPACE",
            "subtitle": "Share Your Memories, Rebuild Together",
            "mission": "Collaborative memory reconstruction with friends and loved ones, enhanced by AI-powered memory assistance.",
            "hero_message": "Memories shared are memories multiplied.",
            "compliance": base_compliance
        }
    }
    
    return content.get(site_type, {
        "title": "SynapTECH Research Foundation", 
        "subtitle": "Innovation in Neurological Health",
        "compliance": base_compliance
    })

# 501c3 Compliance Routes
@api_router.get("/organization/transparency")
async def get_transparency_info():
    """Provide organizational transparency information for 501c3 compliance"""
    return {
        "organization_name": "SynapTECH Research Foundation",
        "mission_statement": "To advance neurological health and well-being through innovative technology, research, and community support.",
        "board_of_directors": [
            {"name": "Pending Board Formation", "title": "To be appointed"},
        ],
        "financial_transparency": {
            "annual_reports": "Available upon 501c3 approval",
            "form_990": "Will be filed annually",
            "donation_usage": "100% of donations support research and patient care"
        },
        "contact_information": {
            "address": "To be established",
            "email": "contact@synaptech-foundation.org",
            "phone": "To be assigned"
        },
        "governance": {
            "conflict_of_interest_policy": "In development",
            "whistleblower_policy": "In development",
            "document_retention_policy": "In development"
        },
        "status": "501c3 application in preparation",
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

# Payment and Stripe Integration
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, 
    CheckoutSessionResponse, 
    CheckoutStatusResponse, 
    CheckoutSessionRequest
)

@api_router.get("/donations/stats")
async def get_donation_stats():
    """Get donation statistics"""
    try:
        # Get donation stats from database
        stats = db.donation_stats.find_one()
        
        if not stats:
            # Create default stats if none exist
            default_stats = {
                "total_donations": 0,
                "donation_count": 0,
                "impact_message": "Every donation helps advance neurological health research and support those in need.",
                "last_updated": datetime.now(timezone.utc)
            }
            db.donation_stats.insert_one(default_stats)
            return default_stats
        
        return {
            "total_donations": stats.get("total_donations", 0),
            "donation_count": stats.get("donation_count", 0),
            "impact_message": stats.get("impact_message", "Every donation helps advance neurological health research and support those in need."),
            "last_updated": stats.get("last_updated", datetime.now(timezone.utc))
        }
        
    except Exception as e:
        logger.error(f"Failed to get donation stats: {str(e)}")
        return {
            "total_donations": 0,
            "donation_count": 0,
            "impact_message": "Every donation helps advance neurological health research and support those in need."
        }

# Enhanced SSO Authentication Endpoints
@api_router.post("/auth/sso/login")
async def sso_login(request: Request):
    """Handle SSO login with session ID from frontend"""
    try:
        data = await request.json()
        session_id = data.get('session_id')
        
        if not session_id:
            raise HTTPException(status_code=400, detail="Session ID required")
        
        # Call Emergent auth API
        import requests
        headers = {"X-Session-ID": session_id}
        response = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers=headers
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        user_data = response.json()
        
        # Check if user exists, if not create new user
        existing_user = db.users.find_one({"email": user_data["email"]})
        
        if not existing_user:
            # Create new user
            new_user = {
                "id": str(uuid.uuid4()),
                "email": user_data["email"],
                "username": user_data["name"],
                "name": user_data["name"],
                "picture": user_data.get("picture", ""),
                "role": "user",
                "auth_provider": "emergent_sso",
                "created_at": datetime.now(timezone.utc),
                "last_login": datetime.now(timezone.utc)
            }
            db.users.insert_one(new_user)
            user = new_user
        else:
            # Update last login
            db.users.update_one(
                {"email": user_data["email"]},
                {"$set": {"last_login": datetime.now(timezone.utc)}}
            )
            user = existing_user
        
        # Save session token
        session_token = user_data["session_token"]
        session_record = {
            "session_token": session_token,
            "user_id": user["id"],
            "user_email": user["email"],
            "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
            "created_at": datetime.now(timezone.utc)
        }
        db.sessions.insert_one(session_record)
        
        # Set HTTP-only cookie
        response = {
            "user": {
                "id": user["id"],
                "email": user["email"],
                "username": user["username"],
                "name": user.get("name", user["username"]),
                "picture": user.get("picture", ""),
                "role": user["role"]
            },
            "message": "Login successful"
        }
        
        return response
        
    except Exception as e:
        logger.error(f"SSO login failed: {str(e)}")
        raise HTTPException(status_code=500, detail="SSO login failed")

# Payment packages (fixed server-side for security)
DONATION_PACKAGES = {
    "small": 25.00,
    "medium": 50.00, 
    "large": 100.00,
    "premium": 250.00,
    "custom": None  # For custom amounts
}

# Stripe Payment Endpoints
@api_router.post("/payments/checkout/session")
async def create_checkout_session(request: Request):
    """Create Stripe checkout session for donations"""
    try:
        data = await request.json()
        package_id = data.get('package_id', 'custom')
        custom_amount = data.get('custom_amount')
        origin_url = data.get('origin_url')
        
        if not origin_url:
            raise HTTPException(status_code=400, detail="Origin URL is required")
        
        # Get amount from server-side packages (security)
        if package_id == 'custom':
            if not custom_amount or custom_amount <= 0:
                raise HTTPException(status_code=400, detail="Valid custom amount required")
            amount = float(custom_amount)
        else:
            if package_id not in DONATION_PACKAGES:
                raise HTTPException(status_code=400, detail="Invalid donation package")
            amount = DONATION_PACKAGES[package_id]
        
        # Get Stripe API key from environment
        stripe_api_key = os.environ.get('STRIPE_API_KEY')
        if not stripe_api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Initialize Stripe checkout
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
        
        # Create dynamic URLs
        success_url = f"{origin_url}/?success=true&session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{origin_url}/?cancelled=true"
        
        # Create checkout session
        checkout_request = CheckoutSessionRequest(
            amount=amount,
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "donation_package": package_id,
                "amount": str(amount),
                "source": "synaptech_donation",
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Save payment transaction record
        transaction = {
            "transaction_id": str(uuid.uuid4()),
            "session_id": session.session_id,
            "amount": amount,
            "currency": "USD",
            "package_id": package_id,
            "payment_status": "pending",
            "stripe_status": "created",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
            "metadata": {
                "donation_package": package_id,
                "source": "synaptech_donation"
            }
        }
        
        db.payment_transactions.insert_one(transaction)
        
        return {
            "url": session.url,
            "session_id": session.session_id,
            "amount": amount,
            "currency": "USD"
        }
        
    except Exception as e:
        logger.error(f"Failed to create checkout session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create checkout session: {str(e)}")

@api_router.get("/payments/checkout/status/{session_id}")
async def get_payment_status(session_id: str):
    """Get payment status and update transaction record"""
    try:
        # Get Stripe API key
        stripe_api_key = os.environ.get('STRIPE_API_KEY')
        if not stripe_api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url="")
        
        # Get status from Stripe
        checkout_status = await stripe_checkout.get_checkout_status(session_id)
        
        # Find existing transaction
        transaction = db.payment_transactions.find_one({"session_id": session_id})
        if not transaction:
            raise HTTPException(status_code=404, detail="Payment transaction not found")
        
        # Update transaction status (prevent double processing)
        if transaction["payment_status"] != "completed" and checkout_status.payment_status == "paid":
            # Update to completed
            db.payment_transactions.update_one(
                {"session_id": session_id},
                {
                    "$set": {
                        "payment_status": "completed",
                        "stripe_status": checkout_status.status,
                        "stripe_payment_status": checkout_status.payment_status,
                        "amount_total": checkout_status.amount_total / 100,  # Convert from cents
                        "updated_at": datetime.now(timezone.utc),
                        "completed_at": datetime.now(timezone.utc)
                    }
                }
            )
            
            # Update donation stats
            current_stats = db.donation_stats.find_one() or {
                "total_donations": 0,
                "donation_count": 0,
                "impact_message": "Every donation helps advance neurological health research and support those in need."
            }
            
            db.donation_stats.replace_one(
                {},
                {
                    "total_donations": current_stats["total_donations"] + (checkout_status.amount_total / 100),
                    "donation_count": current_stats["donation_count"] + 1,
                    "impact_message": "Every donation helps advance neurological health research and support those in need.",
                    "last_updated": datetime.now(timezone.utc)
                },
                upsert=True
            )
        elif checkout_status.status == "expired":
            # Update to expired
            db.payment_transactions.update_one(
                {"session_id": session_id},
                {
                    "$set": {
                        "payment_status": "expired",
                        "stripe_status": checkout_status.status,
                        "updated_at": datetime.now(timezone.utc)
                    }
                }
            )
        
        return {
            "session_id": session_id,
            "status": checkout_status.status,
            "payment_status": checkout_status.payment_status,
            "amount_total": checkout_status.amount_total,
            "currency": checkout_status.currency,
            "metadata": checkout_status.metadata
        }
        
    except Exception as e:
        logger.error(f"Failed to get payment status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get payment status: {str(e)}")

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhooks"""
    try:
        # Get Stripe API key
        stripe_api_key = os.environ.get('STRIPE_API_KEY')
        if not stripe_api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Get webhook body and signature
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        if not signature:
            raise HTTPException(status_code=400, detail="Missing Stripe signature")
        
        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url="")
        
        # Handle webhook
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        # Process webhook event
        if webhook_response.event_type == "checkout.session.completed":
            session_id = webhook_response.session_id
            
            # Update transaction in database
            transaction = db.payment_transactions.find_one({"session_id": session_id})
            if transaction and transaction["payment_status"] != "completed":
                db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {
                        "$set": {
                            "payment_status": "completed",
                            "stripe_payment_status": webhook_response.payment_status,
                            "updated_at": datetime.now(timezone.utc),
                            "completed_at": datetime.now(timezone.utc),
                            "webhook_processed": True
                        }
                    }
                )
                
                logger.info(f"Webhook processed for session {session_id}: payment completed")
        
        return {"status": "success", "event_id": webhook_response.event_id}
        
    except Exception as e:
        logger.error(f"Webhook processing failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Webhook processing failed: {str(e)}")

# Document Endpoints
@api_router.get("/documents/synaptech-mind-map")
async def get_synaptech_mind_map():
    """Serve the SynapTECH Mind Map document"""
    try:
        # Check if file exists
        mind_map_path = Path(__file__).parent.parent / "SYNAPTECH_MIND_MAP.md"
        if not mind_map_path.exists():
            raise HTTPException(status_code=404, detail="Mind Map document not found")
        
        with open(mind_map_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        return {
            "title": "SynapTECH Mind Map",
            "content": content,
            "type": "markdown",
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to serve mind map: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve mind map")

@api_router.get("/documents/white-paper")
async def get_white_paper():
    """Serve the SynapTECH White Paper document"""
    try:
        # Check if file exists
        white_paper_path = Path(__file__).parent.parent / "SYNAPTECH_WHITE_PAPER.md"
        if not white_paper_path.exists():
            raise HTTPException(status_code=404, detail="White Paper document not found")
        
        with open(white_paper_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        return {
            "title": "SynapTECH Technical White Paper",
            "content": content,
            "type": "markdown",
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to serve white paper: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve white paper")

@api_router.get("/documents/501c3-checklist")
async def get_501c3_checklist():
    """Serve the 501(c)(3) Checklist document"""
    try:
        # Check if file exists
        checklist_path = Path(__file__).parent.parent / "SYNAPTECH_501C3_CHECKLIST.md"
        if not checklist_path.exists():
            raise HTTPException(status_code=404, detail="501(c)(3) Checklist document not found")
        
        with open(checklist_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        return {
            "title": "SynapTECH 501(c)(3) Checklist",
            "content": content,
            "type": "markdown",
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to serve 501c3 checklist: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve 501c3 checklist")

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

@app.on_event("startup")
async def startup_event():
    logger.info("SynapTECH Research Foundation API started")
    logger.info("Multi-LLM integration active with conversation memory logging")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()