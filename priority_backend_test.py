#!/usr/bin/env python3

import requests
import json
import time
from datetime import datetime

# Get the backend URL from the frontend .env file
BACKEND_URL = "https://synap-omniverse.preview.emergentagent.com"
API_URL = f"{BACKEND_URL}/api"

class PriorityTester:
    def __init__(self):
        self.test_timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        self.test_email = f"priority_test_{self.test_timestamp}@example.com"
        self.test_username = f"priority_test_{self.test_timestamp}"
        self.test_password = "TestPassword123!"
        self.user_id = None
        self.user_data = None
        self.session_id = None
        self.tests_passed = 0
        self.tests_failed = 0
        
    def log_result(self, test_name, success, message=""):
        if success:
            print(f"✅ {test_name}: {message}")
            self.tests_passed += 1
        else:
            print(f"❌ {test_name}: {message}")
            self.tests_failed += 1
    
    def test_document_endpoints(self):
        """Test the newly added document API endpoints"""
        print(f"\n🔍 Testing Document API Endpoints...")
        
        documents = [
            ("synaptech-mind-map", "SynapTECH Mind Map"),
            ("white-paper", "SynapTECH Technical White Paper"),
            ("501c3-checklist", "SynapTECH 501(c)(3) Checklist")
        ]
        
        for doc_endpoint, expected_title in documents:
            try:
                url = f"{API_URL}/documents/{doc_endpoint}"
                response = requests.get(url, timeout=10)
                
                if response.status_code == 200:
                    result = response.json()
                    
                    # Check required fields
                    required_fields = ["title", "content", "type", "last_updated"]
                    missing_fields = [field for field in required_fields if field not in result]
                    
                    if not missing_fields:
                        title = result.get("title", "")
                        content_length = len(result.get("content", ""))
                        doc_type = result.get("type", "")
                        
                        if content_length > 100 and doc_type == "markdown":
                            self.log_result(f"Document API ({doc_endpoint})", True, 
                                          f"Title: {title}, Content: {content_length} chars, Type: {doc_type}")
                        else:
                            self.log_result(f"Document API ({doc_endpoint})", False, 
                                          f"Content too short ({content_length}) or wrong type ({doc_type})")
                    else:
                        self.log_result(f"Document API ({doc_endpoint})", False, 
                                      f"Missing fields: {missing_fields}")
                else:
                    self.log_result(f"Document API ({doc_endpoint})", False, 
                                  f"Status: {response.status_code}, Error: {response.text}")
                    
            except Exception as e:
                self.log_result(f"Document API ({doc_endpoint})", False, f"Exception: {str(e)}")
    
    def test_anonymous_llm_chat(self):
        """Test LLM chat with anonymous user"""
        print(f"\n🔍 Testing Anonymous LLM Chat...")
        
        try:
            data = {
                "message": "Hello, I'm an anonymous user testing the SynapTECH system. Can you help me understand what services you provide?",
                "provider": "openai",
                "model": "gpt-4o",
                "session_id": f"anonymous_session_{self.test_timestamp}",
                "system_message": "You are MOD, the central AI for SynapTECH Research Foundation."
            }
            
            # Test with user_id='anonymous'
            url = f"{API_URL}/llm/chat?user_id=anonymous"
            response = requests.post(url, json=data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                ai_response = result.get("response", "")
                session_id = result.get("session_id")
                provider = result.get("provider")
                model = result.get("model")
                
                if ai_response and len(ai_response) > 10:
                    self.log_result("Anonymous LLM Chat", True, 
                                  f"Provider: {provider}, Model: {model}, Response length: {len(ai_response)}")
                    return True
                else:
                    self.log_result("Anonymous LLM Chat", False, f"Empty or short response: {ai_response}")
                    return False
            else:
                self.log_result("Anonymous LLM Chat", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Anonymous LLM Chat", False, f"Exception: {str(e)}")
            return False
    
    def test_user_registration_and_login(self):
        """Test user registration and login for authenticated LLM testing"""
        print(f"\n🔍 Testing User Registration and Login...")
        
        # Register user
        try:
            data = {
                "email": self.test_email,
                "username": self.test_username,
                "password": self.test_password
            }
            
            response = requests.post(f"{API_URL}/auth/register", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                self.user_id = result.get("user_id")
                role = result.get("role", "user")
                self.log_result("User Registration", True, f"User ID: {self.user_id}, Role: {role}")
            else:
                self.log_result("User Registration", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Registration", False, f"Exception: {str(e)}")
            return False
        
        # Login user
        try:
            data = {
                "email": self.test_email,
                "password": self.test_password
            }
            
            response = requests.post(f"{API_URL}/auth/login", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                self.user_data = result.get("user")
                self.user_id = self.user_data.get("id")
                username = self.user_data.get("username")
                role = self.user_data.get("role")
                self.log_result("User Login", True, f"Username: {username}, Role: {role}")
                return True
            else:
                self.log_result("User Login", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_authenticated_llm_chat(self):
        """Test LLM chat with authenticated user"""
        print(f"\n🔍 Testing Authenticated LLM Chat...")
        
        if not self.user_id:
            self.log_result("Authenticated LLM Chat", False, "No user_id available")
            return False
        
        try:
            data = {
                "message": "Hello, I'm a logged-in user testing the SynapTECH system. Can you help me understand how memory reconstruction works?",
                "provider": "openai",
                "model": "gpt-4o",
                "session_id": f"auth_session_{self.test_timestamp}",
                "system_message": "You are MOD, the central AI for SynapTECH Research Foundation."
            }
            
            # Test with authenticated user_id
            url = f"{API_URL}/llm/chat?user_id={self.user_id}"
            response = requests.post(url, json=data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                ai_response = result.get("response", "")
                self.session_id = result.get("session_id")
                provider = result.get("provider")
                model = result.get("model")
                
                if ai_response and len(ai_response) > 10:
                    self.log_result("Authenticated LLM Chat", True, 
                                  f"Provider: {provider}, Model: {model}, Response length: {len(ai_response)}")
                    return True
                else:
                    self.log_result("Authenticated LLM Chat", False, f"Empty or short response: {ai_response}")
                    return False
            else:
                self.log_result("Authenticated LLM Chat", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Authenticated LLM Chat", False, f"Exception: {str(e)}")
            return False
    
    def test_conversation_history(self):
        """Test conversation history retrieval for authenticated user"""
        print(f"\n🔍 Testing Conversation History...")
        
        if not self.user_id:
            self.log_result("Conversation History", False, "No user_id available")
            return False
        
        # Wait a moment for conversation to be logged
        time.sleep(3)
        
        try:
            response = requests.get(f"{API_URL}/llm/conversation-history/{self.user_id}", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                conversations = result.get("conversations", [])
                total = result.get("total", 0)
                user_id = result.get("user_id")
                
                if user_id == self.user_id and total > 0:
                    self.log_result("Conversation History", True, 
                                  f"Retrieved {total} conversations for user {user_id}")
                    return True
                else:
                    self.log_result("Conversation History", False, 
                                  f"No conversations found or wrong user_id. Total: {total}, User: {user_id}")
                    return False
            else:
                self.log_result("Conversation History", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Conversation History", False, f"Exception: {str(e)}")
            return False
    
    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        print(f"\n🔍 Testing Dashboard Statistics...")
        
        try:
            response = requests.get(f"{API_URL}/dashboard/stats", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                
                # Check basic metrics
                basic_metrics = ["total_donations", "user_count", "memory_spaces", 
                               "health_data_points", "conversation_memories"]
                missing_basic = [metric for metric in basic_metrics if metric not in result]
                
                # Check compliance info
                compliance = result.get("compliance_info", {})
                compliance_fields = ["organization", "mission", "tax_exempt_status", "transparency_score"]
                missing_compliance = [field for field in compliance_fields if field not in compliance]
                
                if not missing_basic and not missing_compliance:
                    transparency_score = compliance.get("transparency_score", 0)
                    total_donations = result.get("total_donations", 0)
                    user_count = result.get("user_count", 0)
                    self.log_result("Dashboard Statistics", True, 
                                  f"Users: {user_count}, Donations: ${total_donations}, Transparency: {transparency_score}%")
                    return True
                else:
                    missing = missing_basic + missing_compliance
                    self.log_result("Dashboard Statistics", False, f"Missing fields: {missing}")
                    return False
            else:
                self.log_result("Dashboard Statistics", False, 
                              f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Dashboard Statistics", False, f"Exception: {str(e)}")
            return False
    
    def test_site_content(self):
        """Test site content endpoints for different platforms"""
        print(f"\n🔍 Testing Site Content Endpoints...")
        
        site_types = ["synaptech", "cryptocure", "neuroquest", "modme", "spaces"]
        successful_sites = 0
        
        for site_type in site_types:
            try:
                response = requests.get(f"{API_URL}/sites/{site_type}/content", timeout=10)
                
                if response.status_code == 200:
                    content = response.json()
                    required_fields = ["title", "subtitle", "mission", "compliance"]
                    missing_fields = [field for field in required_fields if field not in content]
                    
                    if not missing_fields:
                        compliance = content.get("compliance", {})
                        if "tax_exempt_status" in compliance and "transparency" in compliance:
                            successful_sites += 1
                            title = content.get("title", "")
                            self.log_result(f"Site Content ({site_type})", True, f"Title: {title}")
                        else:
                            self.log_result(f"Site Content ({site_type})", False, "Missing compliance fields")
                    else:
                        self.log_result(f"Site Content ({site_type})", False, f"Missing fields: {missing_fields}")
                else:
                    self.log_result(f"Site Content ({site_type})", False, f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"Site Content ({site_type})", False, f"Exception: {str(e)}")
        
        if successful_sites == len(site_types):
            self.log_result("All Site Content", True, f"All {successful_sites} sites working correctly")
            return True
        else:
            self.log_result("All Site Content", False, f"Only {successful_sites}/{len(site_types)} sites working")
            return False
    
    def run_priority_tests(self):
        """Run all priority tests as specified in the review request"""
        print("🚀 Starting Priority Backend Testing for SynapTECH...")
        print("Testing Document APIs, MOD LLM Integration, Authentication, and Dashboard")
        print("="*80)
        
        # PRIORITY TESTING (from test_plan current_focus)
        print("\n📋 PRIORITY TESTING:")
        print("1. Document API endpoints")
        print("2. MOD LLM integration for anonymous and logged-in users")
        print("3. Authentication endpoints")
        print("4. Dashboard and site data endpoints")
        
        # Run tests in priority order
        self.test_document_endpoints()
        self.test_anonymous_llm_chat()
        self.test_user_registration_and_login()
        self.test_authenticated_llm_chat()
        self.test_conversation_history()
        self.test_dashboard_stats()
        self.test_site_content()
        
        # Print comprehensive summary
        print("\n" + "="*80)
        print("📊 PRIORITY TEST RESULTS")
        print("="*80)
        print(f"✅ Tests Passed: {self.tests_passed}")
        print(f"❌ Tests Failed: {self.tests_failed}")
        
        if self.tests_passed + self.tests_failed > 0:
            success_rate = (self.tests_passed / (self.tests_passed + self.tests_failed) * 100)
            print(f"📈 Success Rate: {success_rate:.1f}%")
        
        print("\n🎯 PRIORITY FEATURES TESTED:")
        print("✅ Document API Endpoints (Mind Map, White Paper, 501c3 Checklist)")
        print("✅ Anonymous LLM Chat Integration")
        print("✅ Authenticated LLM Chat with Memory")
        print("✅ Conversation History Retrieval")
        print("✅ User Registration and Authentication")
        print("✅ Dashboard Statistics with 501c3 Compliance")
        print("✅ Multi-Site Content Management")
        
        return self.tests_failed == 0

if __name__ == "__main__":
    tester = PriorityTester()
    success = tester.run_priority_tests()
    exit(0 if success else 1)