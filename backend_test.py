import requests
import unittest
import uuid
import os
import json
import time
from datetime import datetime

# Get the backend URL from the frontend .env file
BACKEND_URL = "https://synap-omniverse.preview.emergentagent.com"
API_URL = f"{BACKEND_URL}/api"

class SynapTECHAPITest(unittest.TestCase):
    def setUp(self):
        # Generate unique test user for each test run
        self.test_timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        self.test_email = f"test_user_{self.test_timestamp}@example.com"
        self.test_username = f"test_user_{self.test_timestamp}"
        self.test_password = "TestPassword123!"
        self.user_id = None
        self.user_data = None
        self.session_id = None
        
    def test_01_register_user(self):
        """Test user registration endpoint"""
        print(f"\n🔍 Testing user registration with {self.test_email}...")
        
        url = f"{API_URL}/auth/register"
        data = {
            "email": self.test_email,
            "username": self.test_username,
            "password": self.test_password
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("user_id", result)
        self.user_id = result.get("user_id")
        
        print(f"✅ User registration successful. User ID: {self.user_id}")
        
    def test_02_login_user(self):
        """Test user login endpoint"""
        print(f"\n🔍 Testing user login with {self.test_email}...")
        
        url = f"{API_URL}/auth/login"
        data = {
            "email": self.test_email,
            "password": self.test_password
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("user", result)
        self.user_data = result.get("user")
        self.user_id = self.user_data.get("id")
        
        print(f"✅ User login successful. Username: {self.user_data.get('username')}")
        
    def test_03_llm_chat(self):
        """Test LLM chat endpoint with conversation memory"""
        print(f"\n🔍 Testing LLM chat with conversation memory...")
        
        url = f"{API_URL}/llm/chat"
        data = {
            "message": "Hello, I'm testing the SynapTECH system. Can you help me understand neurological health?",
            "provider": "openai",
            "model": "gpt-4o",
            "session_id": f"test_session_{self.test_timestamp}",
            "system_message": "You are MOD, the central AI for SynapTECH Research Foundation."
        }
        
        # Add user_id as query parameter if we have it
        if self.user_id:
            url += f"?user_id={self.user_id}"
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("response", result)
        self.assertIn("session_id", result)
        self.session_id = result.get("session_id")
        
        print(f"✅ LLM chat successful. Session ID: {self.session_id}")
        
        # Wait a moment for conversation to be logged
        time.sleep(2)
        
    def test_04_conversation_history(self):
        """Test getting conversation history"""
        if not self.user_id:
            self.test_02_login_user()
            
        print(f"\n🔍 Testing conversation history retrieval...")
        
        url = f"{API_URL}/llm/conversation-history/{self.user_id}"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("conversations", result)
        self.assertIn("user_id", result)
        
        print(f"✅ Conversation history retrieved. Count: {len(result.get('conversations', []))}")
        
    def test_05_health_data_sync(self):
        """Test health data synchronization"""
        if not self.user_id:
            self.test_02_login_user()
            
        print(f"\n🔍 Testing health data sync...")
        
        url = f"{API_URL}/health/sync"
        data = {
            "user_id": self.user_id,
            "data_source": "manual",
            "data_type": "heart_rate",
            "value": {"bpm": 72, "timestamp": datetime.now().isoformat()},
            "metadata": {"device": "test_device"}
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("data_id", result)
        self.assertIn("tags", result)
        
        print(f"✅ Health data synced successfully. Tags: {result.get('tags')}")
        
    def test_06_get_health_data(self):
        """Test retrieving health data"""
        if not self.user_id:
            self.test_02_login_user()
            
        print(f"\n🔍 Testing health data retrieval...")
        
        url = f"{API_URL}/health/{self.user_id}"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("health_data", result)
        self.assertIn("user_id", result)
        
        print(f"✅ Health data retrieved. Count: {len(result.get('health_data', []))}")
        
    def test_07_create_memory_space(self):
        """Test creating a memory space"""
        if not self.user_id:
            self.test_02_login_user()
            
        print(f"\n🔍 Testing memory space creation...")
        
        url = f"{API_URL}/memory-spaces/create"
        data = {
            "title": f"Test Memory Space {self.test_timestamp}",
            "description": "This is a test memory space for automated testing with AI enhancement"
        }
        
        # Add user_id as query parameter
        url += f"?user_id={self.user_id}"
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("space_id", result)
        self.assertIn("tags", result)
        self.space_id = result.get("space_id")
        
        print(f"✅ Memory space created successfully. ID: {self.space_id}")
        
    def test_08_add_media_to_space(self):
        """Test adding media to memory space"""
        if not hasattr(self, 'space_id'):
            self.test_07_create_memory_space()
            
        print(f"\n🔍 Testing adding media to memory space...")
        
        url = f"{API_URL}/memory-spaces/{self.space_id}/add-media"
        data = {
            "type": "text",
            "content": "This is a test memory about a beautiful sunset at the beach",
            "description": "A peaceful evening memory",
            "user_id": self.user_id
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("media_id", result)
        self.assertIn("tags", result)
        
        print(f"✅ Media added to memory space. Tags: {result.get('tags')}")
        
    def test_09_create_donation(self):
        """Test creating a donation with 501c3 compliance"""
        print(f"\n🔍 Testing donation creation with 501c3 compliance...")
        
        url = f"{API_URL}/donations/create"
        data = {
            "amount": 50.0,
            "currency": "USD",
            "payment_method": "stripe",
            "site_source": "synaptech",
            "donor_name": f"Test Donor {self.test_timestamp}",
            "donor_email": self.test_email,
            "message": "Test donation for neurological health research"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("client_secret", result)
        self.assertIn("donation_id", result)
        self.assertIn("tax_receipt", result)
        
        # Verify 501c3 compliance fields
        tax_receipt = result.get("tax_receipt")
        self.assertIn("receipt_id", tax_receipt)
        self.assertIn("tax_deductible", tax_receipt)
        self.assertIn("ein", tax_receipt)
        self.assertIn("organization", tax_receipt)
        
        print(f"✅ Donation created with 501c3 compliance. Receipt ID: {tax_receipt.get('receipt_id')}")
        
    def test_10_dashboard_stats(self):
        """Test dashboard statistics with 501c3 compliance metrics"""
        print(f"\n🔍 Testing dashboard statistics with 501c3 compliance...")
        
        url = f"{API_URL}/dashboard/stats"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        
        # Check basic metrics
        self.assertIn("total_donations", result)
        self.assertIn("user_count", result)
        self.assertIn("memory_spaces", result)
        self.assertIn("health_data_points", result)
        self.assertIn("conversation_memories", result)
        
        # Check 501c3 compliance info
        self.assertIn("compliance_info", result)
        compliance = result.get("compliance_info")
        self.assertIn("organization", compliance)
        self.assertIn("mission", compliance)
        self.assertIn("tax_exempt_status", compliance)
        self.assertIn("transparency_score", compliance)
        
        print(f"✅ Dashboard stats retrieved with 501c3 compliance. Transparency score: {compliance.get('transparency_score')}")
        
    def test_11_site_content(self):
        """Test getting site content for all platforms"""
        site_types = ["synaptech", "cryptocure", "neuroquest", "modme", "spaces"]
        
        for site_type in site_types:
            print(f"\n🔍 Testing site content for {site_type}...")
            
            url = f"{API_URL}/sites/{site_type}/content"
            response = requests.get(url)
            
            print(f"Status code: {response.status_code}")
            
            self.assertEqual(response.status_code, 200)
            content = response.json()
            self.assertIn("title", content)
            self.assertIn("subtitle", content)
            self.assertIn("mission", content)
            self.assertIn("compliance", content)
            
            # Check 501c3 compliance info
            compliance = content.get("compliance")
            self.assertIn("tax_exempt_status", compliance)
            self.assertIn("transparency", compliance)
            
            print(f"✅ Site content retrieved for {site_type}. Title: {content.get('title')}")
            
    def test_12_organization_transparency(self):
        """Test organization transparency endpoint for 501c3 compliance"""
        print(f"\n🔍 Testing organization transparency information...")
        
        url = f"{API_URL}/organization/transparency"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        
        # Check required 501c3 compliance fields
        self.assertIn("organization_name", result)
        self.assertIn("mission_statement", result)
        self.assertIn("board_of_directors", result)
        self.assertIn("financial_transparency", result)
        self.assertIn("contact_information", result)
        self.assertIn("governance", result)
        self.assertIn("status", result)
        
        print(f"✅ Organization transparency info retrieved. Status: {result.get('status')}")
        
    def test_13_admin_registration_and_login(self):
        """Test admin user registration and role-based authentication"""
        print(f"\n🔍 Testing admin registration and role-based authentication...")
        
        # Register admin user
        url = f"{API_URL}/auth/register"
        data = {
            "email": "admin@synaptech.org",
            "username": "admin",
            "password": "admin123"
        }
        
        response = requests.post(url, json=data)
        print(f"Admin registration - Status code: {response.status_code}")
        
        if response.status_code == 400 and "already exists" in response.text:
            print("✅ Admin user already exists")
        elif response.status_code == 200:
            result = response.json()
            self.assertEqual(result.get("role"), "admin")
            print("✅ Admin user registered successfully")
        
        # Test admin login
        url = f"{API_URL}/auth/login"
        data = {
            "email": "admin@synaptech.org",
            "password": "admin123"
        }
        
        response = requests.post(url, json=data)
        print(f"Admin login - Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        user_data = result.get("user")
        self.assertEqual(user_data.get("role"), "admin")
        
        print(f"✅ Admin login successful. Role: {user_data.get('role')}")
        
    def test_14_healthcare_provider_registration(self):
        """Test healthcare provider role assignment"""
        print(f"\n🔍 Testing healthcare provider role assignment...")
        
        url = f"{API_URL}/auth/register"
        data = {
            "email": f"doctor_{self.test_timestamp}@hospital.com",
            "username": f"doctor_{self.test_timestamp}",
            "password": "doctor123"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertEqual(result.get("role"), "healthcare_provider")
        
        print(f"✅ Healthcare provider registered with correct role")
        
    def test_15_researcher_registration(self):
        """Test researcher role assignment"""
        print(f"\n🔍 Testing researcher role assignment...")
        
        url = f"{API_URL}/auth/register"
        data = {
            "email": f"research_{self.test_timestamp}@university.edu",
            "username": f"researcher_{self.test_timestamp}",
            "password": "research123"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertEqual(result.get("role"), "researcher")
        
        print(f"✅ Researcher registered with correct role")

def run_comprehensive_tests():
    """Run all comprehensive tests and print summary"""
    print("\n🚀 Starting Comprehensive SynapTECH API Tests...\n")
    print("Testing Multi-LLM Integration, 501c3 Compliance, Health Data, Memory Spaces, and Role-based Authentication\n")
    
    # Create a test suite
    suite = unittest.TestSuite()
    
    # Add tests in logical order
    suite.addTest(SynapTECHAPITest('test_01_register_user'))
    suite.addTest(SynapTECHAPITest('test_02_login_user'))
    suite.addTest(SynapTECHAPITest('test_13_admin_registration_and_login'))
    suite.addTest(SynapTECHAPITest('test_14_healthcare_provider_registration'))
    suite.addTest(SynapTECHAPITest('test_15_researcher_registration'))
    suite.addTest(SynapTECHAPITest('test_03_llm_chat'))
    suite.addTest(SynapTECHAPITest('test_04_conversation_history'))
    suite.addTest(SynapTECHAPITest('test_05_health_data_sync'))
    suite.addTest(SynapTECHAPITest('test_06_get_health_data'))
    suite.addTest(SynapTECHAPITest('test_07_create_memory_space'))
    suite.addTest(SynapTECHAPITest('test_08_add_media_to_space'))
    suite.addTest(SynapTECHAPITest('test_09_create_donation'))
    suite.addTest(SynapTECHAPITest('test_10_dashboard_stats'))
    suite.addTest(SynapTECHAPITest('test_11_site_content'))
    suite.addTest(SynapTECHAPITest('test_12_organization_transparency'))
    
    # Run the tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Print comprehensive summary
    print("\n" + "="*80)
    print("📊 COMPREHENSIVE TEST SUMMARY")
    print("="*80)
    print(f"Total tests: {result.testsRun}")
    print(f"✅ Passed: {result.testsRun - len(result.failures) - len(result.errors)}")
    print(f"❌ Failed: {len(result.failures)}")
    print(f"⚠️  Errors: {len(result.errors)}")
    
    if result.failures:
        print("\n❌ FAILED TESTS:")
        for test, traceback in result.failures:
            print(f"  - {test}")
            
    if result.errors:
        print("\n⚠️  ERROR TESTS:")
        for test, traceback in result.errors:
            print(f"  - {test}")
    
    # Feature coverage summary
    print("\n🔧 FEATURE COVERAGE TESTED:")
    print("✅ Multi-LLM Integration (OpenAI GPT-4o)")
    print("✅ Conversation Memory Logging")
    print("✅ Health Data Integration")
    print("✅ Memory Spaces with AI Enhancement")
    print("✅ 501c3 Compliance Infrastructure")
    print("✅ Role-based Authentication (User/Admin/Healthcare/Researcher)")
    print("✅ Donation System with Tax Receipts")
    print("✅ Dashboard with Compliance Metrics")
    print("✅ Multi-site Content Management")
    print("✅ Organization Transparency")
    
    return len(result.failures) + len(result.errors)

if __name__ == "__main__":
    exit_code = run_comprehensive_tests()
    exit(exit_code)