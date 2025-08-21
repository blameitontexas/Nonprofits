import requests
import unittest
import uuid
import os
import json
import time
from datetime import datetime

# Get the backend URL from the frontend .env file
BACKEND_URL = "https://brain-nexus.preview.emergentagent.com"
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
        self.assertIn("user_id", response.json())
        self.user_id = response.json().get("user_id")
        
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
        self.assertIn("user", response.json())
        self.user_data = response.json().get("user")
        
        print(f"✅ User login successful. Username: {self.user_data.get('username')}")
        
    def test_03_get_site_content(self):
        """Test getting site content for different sites"""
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
            
            print(f"✅ Site content retrieved for {site_type}. Title: {content.get('title')}")
            
    def test_04_get_donation_stats(self):
        """Test getting donation statistics"""
        print(f"\n🔍 Testing donation statistics...")
        
        url = f"{API_URL}/donations/stats"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        stats = response.json()
        self.assertIn("total_donations", stats)
        self.assertIn("donation_count", stats)
        
        print(f"✅ Donation stats retrieved. Total: ${stats.get('total_donations')}, Count: {stats.get('donation_count')}")
        
    def test_05_create_donation(self):
        """Test creating a donation"""
        print(f"\n🔍 Testing donation creation...")
        
        url = f"{API_URL}/donations/create"
        data = {
            "amount": 25.0,
            "currency": "USD",
            "payment_method": "stripe",
            "site_source": "synaptech",
            "donor_name": f"Test Donor {self.test_timestamp}",
            "donor_email": self.test_email,
            "message": "Test donation message"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("client_secret", result)
        self.assertIn("donation_id", result)
        
        print(f"✅ Donation created successfully. ID: {result.get('donation_id')}")
        
    def test_06_generate_synaptag(self):
        """Test generating SynapTags using MOD AI"""
        print(f"\n🔍 Testing SynapTag generation...")
        
        url = f"{API_URL}/synaptag/generate"
        data = {
            "content": "Memory of my family vacation to the beach last summer. We built sandcastles and watched the sunset.",
            "media_type": "text",
            "context": "Family memory"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("tags", result)
        self.assertTrue(len(result.get("tags")) > 0)
        
        print(f"✅ SynapTags generated: {', '.join(result.get('tags'))}")
        
    def test_07_get_dashboard_stats(self):
        """Test getting dashboard statistics"""
        print(f"\n🔍 Testing dashboard statistics...")
        
        url = f"{API_URL}/dashboard/stats"
        response = requests.get(url)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        stats = response.json()
        self.assertIn("total_donations", stats)
        self.assertIn("user_count", stats)
        self.assertIn("memory_spaces", stats)
        self.assertIn("recent_activities", stats)
        
        print(f"✅ Dashboard stats retrieved successfully")
        
    def test_08_create_memory_space(self):
        """Test creating a memory space"""
        # This test requires authentication, so we'll need to login first
        if not self.user_data:
            self.test_02_login_user()
            
        print(f"\n🔍 Testing memory space creation...")
        
        url = f"{API_URL}/memory-spaces/create?user_id={self.user_data.get('id')}"
        data = {
            "title": f"Test Memory Space {self.test_timestamp}",
            "description": "This is a test memory space for automated testing"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn("space_id", result)
        
        print(f"✅ Memory space created successfully. ID: {result.get('space_id')}")

    def test_09_admin_login(self):
        """Test admin login with specific credentials"""
        print(f"\n🔍 Testing admin login with admin@synaptech.org...")
        
        url = f"{API_URL}/auth/login"
        data = {
            "email": "admin@synaptech.org",
            "password": "admin123"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            user_data = response.json().get("user")
            print(f"✅ Admin login successful. Username: {user_data.get('username')}, Role: {user_data.get('role')}")
            self.assertEqual(user_data.get('role'), 'admin')
        else:
            print(f"❌ Admin login failed. Need to register admin first.")
            # Try to register admin
            self.test_10_register_admin()
            # Then try login again
            response = requests.post(url, json=data)
            if response.status_code == 200:
                user_data = response.json().get("user")
                print(f"✅ Admin login successful after registration. Username: {user_data.get('username')}, Role: {user_data.get('role')}")
                self.assertEqual(user_data.get('role'), 'admin')
            else:
                self.fail("Admin login failed even after registration")
        
    def test_10_register_admin(self):
        """Register admin user if not exists"""
        print(f"\n🔍 Registering admin user...")
        
        url = f"{API_URL}/auth/register"
        data = {
            "email": "admin@synaptech.org",
            "username": "admin",
            "password": "admin123"
        }
        
        response = requests.post(url, json=data)
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            print(f"✅ Admin user registered successfully")
        elif response.status_code == 400 and "already exists" in response.text:
            print(f"✅ Admin user already exists")
        else:
            print(f"❌ Admin registration failed: {response.text}")

def run_tests():
    """Run all tests and print summary"""
    print("\n🚀 Starting SynapTECH API Tests...\n")
    
    # Create a test suite
    suite = unittest.TestSuite()
    
    # Add tests in order
    suite.addTest(SynapTECHAPITest('test_01_register_user'))
    suite.addTest(SynapTECHAPITest('test_02_login_user'))
    suite.addTest(SynapTECHAPITest('test_09_admin_login'))
    suite.addTest(SynapTECHAPITest('test_03_get_site_content'))
    suite.addTest(SynapTECHAPITest('test_04_get_donation_stats'))
    suite.addTest(SynapTECHAPITest('test_05_create_donation'))
    suite.addTest(SynapTECHAPITest('test_06_generate_synaptag'))
    suite.addTest(SynapTECHAPITest('test_07_get_dashboard_stats'))
    suite.addTest(SynapTECHAPITest('test_08_create_memory_space'))
    
    # Run the tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Print summary
    print("\n📊 Test Summary:")
    print(f"Total tests: {result.testsRun}")
    print(f"Passed: {result.testsRun - len(result.failures) - len(result.errors)}")
    print(f"Failed: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    
    return len(result.failures) + len(result.errors)

if __name__ == "__main__":
    exit_code = run_tests()
    exit(exit_code)