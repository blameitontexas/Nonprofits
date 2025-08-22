#!/usr/bin/env python3

import requests
import json
import time
from datetime import datetime

BACKEND_URL = "https://synap-omniverse.preview.emergentagent.com"
API_URL = f"{BACKEND_URL}/api"

class SynapTECHTester:
    def __init__(self):
        self.test_timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        self.test_email = f"test_user_{self.test_timestamp}@example.com"
        self.test_username = f"test_user_{self.test_timestamp}"
        self.test_password = "TestPassword123!"
        self.user_id = None
        self.user_data = None
        self.session_id = None
        self.space_id = None
        self.tests_passed = 0
        self.tests_failed = 0
        
    def log_result(self, test_name, success, message=""):
        if success:
            print(f"✅ {test_name}: {message}")
            self.tests_passed += 1
        else:
            print(f"❌ {test_name}: {message}")
            self.tests_failed += 1
    
    def test_user_registration(self):
        """Test user registration with role assignment"""
        print(f"\n🔍 Testing user registration...")
        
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
                return True
            else:
                self.log_result("User Registration", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Registration", False, f"Exception: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test user login"""
        print(f"\n🔍 Testing user login...")
        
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
                self.log_result("User Login", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_role_based_registration(self):
        """Test role-based user registration"""
        print(f"\n🔍 Testing role-based registration...")
        
        # Test healthcare provider
        try:
            data = {
                "email": f"doctor_{self.test_timestamp}@hospital.com",
                "username": f"doctor_{self.test_timestamp}",
                "password": "doctor123"
            }
            
            response = requests.post(f"{API_URL}/auth/register", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                role = result.get("role")
                if role == "healthcare_provider":
                    self.log_result("Healthcare Provider Registration", True, f"Role correctly assigned: {role}")
                else:
                    self.log_result("Healthcare Provider Registration", False, f"Wrong role assigned: {role}")
            else:
                self.log_result("Healthcare Provider Registration", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("Healthcare Provider Registration", False, f"Exception: {str(e)}")
        
        # Test researcher
        try:
            data = {
                "email": f"research_{self.test_timestamp}@university.edu",
                "username": f"researcher_{self.test_timestamp}",
                "password": "research123"
            }
            
            response = requests.post(f"{API_URL}/auth/register", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                role = result.get("role")
                if role == "researcher":
                    self.log_result("Researcher Registration", True, f"Role correctly assigned: {role}")
                else:
                    self.log_result("Researcher Registration", False, f"Wrong role assigned: {role}")
            else:
                self.log_result("Researcher Registration", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("Researcher Registration", False, f"Exception: {str(e)}")
    
    def test_llm_chat(self):
        """Test Multi-LLM chat with conversation memory"""
        print(f"\n🔍 Testing Multi-LLM chat integration...")
        
        try:
            data = {
                "message": "Hello, I'm testing the SynapTECH system. Can you help me understand neurological health?",
                "provider": "openai",
                "model": "gpt-4o",
                "session_id": f"test_session_{self.test_timestamp}",
                "system_message": "You are MOD, the central AI for SynapTECH Research Foundation."
            }
            
            url = f"{API_URL}/llm/chat"
            if self.user_id:
                url += f"?user_id={self.user_id}"
            
            response = requests.post(url, json=data, timeout=30)  # Longer timeout for LLM
            
            if response.status_code == 200:
                result = response.json()
                ai_response = result.get("response", "")
                self.session_id = result.get("session_id")
                provider = result.get("provider")
                model = result.get("model")
                
                if ai_response and len(ai_response) > 10:
                    self.log_result("LLM Chat", True, f"Provider: {provider}, Model: {model}, Response length: {len(ai_response)}")
                    return True
                else:
                    self.log_result("LLM Chat", False, f"Empty or short response: {ai_response}")
                    return False
            else:
                self.log_result("LLM Chat", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("LLM Chat", False, f"Exception: {str(e)}")
            return False
    
    def test_conversation_history(self):
        """Test conversation history retrieval"""
        print(f"\n🔍 Testing conversation history...")
        
        if not self.user_id:
            self.log_result("Conversation History", False, "No user_id available")
            return False
        
        # Wait a moment for conversation to be logged
        time.sleep(2)
        
        try:
            response = requests.get(f"{API_URL}/llm/conversation-history/{self.user_id}", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                conversations = result.get("conversations", [])
                total = result.get("total", 0)
                self.log_result("Conversation History", True, f"Retrieved {total} conversations")
                return True
            else:
                self.log_result("Conversation History", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Conversation History", False, f"Exception: {str(e)}")
            return False
    
    def test_health_data_integration(self):
        """Test health data sync and retrieval"""
        print(f"\n🔍 Testing health data integration...")
        
        if not self.user_id:
            self.log_result("Health Data Sync", False, "No user_id available")
            return False
        
        try:
            # Sync health data
            data = {
                "user_id": self.user_id,
                "data_source": "manual",
                "data_type": "heart_rate",
                "value": {"bpm": 72, "timestamp": datetime.now().isoformat()},
                "metadata": {"device": "test_device"}
            }
            
            response = requests.post(f"{API_URL}/health/sync", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                data_id = result.get("data_id")
                tags = result.get("tags", [])
                self.log_result("Health Data Sync", True, f"Data ID: {data_id}, Tags: {len(tags)}")
                
                # Test retrieval
                response = requests.get(f"{API_URL}/health/{self.user_id}", timeout=10)
                
                if response.status_code == 200:
                    result = response.json()
                    health_data = result.get("health_data", [])
                    self.log_result("Health Data Retrieval", True, f"Retrieved {len(health_data)} records")
                    return True
                else:
                    self.log_result("Health Data Retrieval", False, f"Status: {response.status_code}")
                    return False
            else:
                self.log_result("Health Data Sync", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Health Data Integration", False, f"Exception: {str(e)}")
            return False
    
    def test_memory_spaces(self):
        """Test memory spaces with AI enhancement"""
        print(f"\n🔍 Testing memory spaces with AI enhancement...")
        
        if not self.user_id:
            self.log_result("Memory Space Creation", False, "No user_id available")
            return False
        
        try:
            # Create memory space
            data = {
                "title": f"Test Memory Space {self.test_timestamp}",
                "description": "This is a test memory space for automated testing with AI enhancement"
            }
            
            response = requests.post(f"{API_URL}/memory-spaces/create?user_id={self.user_id}", json=data, timeout=15)
            
            if response.status_code == 200:
                result = response.json()
                self.space_id = result.get("space_id")
                tags = result.get("tags", [])
                self.log_result("Memory Space Creation", True, f"Space ID: {self.space_id}, AI Tags: {len(tags)}")
                
                # Add media to space
                media_data = {
                    "type": "text",
                    "content": "This is a test memory about a beautiful sunset at the beach",
                    "description": "A peaceful evening memory",
                    "user_id": self.user_id
                }
                
                response = requests.post(f"{API_URL}/memory-spaces/{self.space_id}/add-media", json=media_data, timeout=15)
                
                if response.status_code == 200:
                    result = response.json()
                    media_id = result.get("media_id")
                    media_tags = result.get("tags", [])
                    self.log_result("Memory Space Media", True, f"Media ID: {media_id}, AI Tags: {len(media_tags)}")
                    return True
                else:
                    self.log_result("Memory Space Media", False, f"Status: {response.status_code}")
                    return False
            else:
                self.log_result("Memory Space Creation", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Memory Spaces", False, f"Exception: {str(e)}")
            return False
    
    def test_donation_system(self):
        """Test donation system with 501c3 compliance"""
        print(f"\n🔍 Testing donation system with 501c3 compliance...")
        
        try:
            data = {
                "amount": 50.0,
                "currency": "USD",
                "payment_method": "stripe",
                "site_source": "synaptech",
                "donor_name": f"Test Donor {self.test_timestamp}",
                "donor_email": self.test_email,
                "message": "Test donation for neurological health research"
            }
            
            response = requests.post(f"{API_URL}/donations/create", json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                donation_id = result.get("donation_id")
                tax_receipt = result.get("tax_receipt", {})
                
                # Verify 501c3 compliance fields
                required_fields = ["receipt_id", "tax_deductible", "ein", "organization"]
                missing_fields = [field for field in required_fields if field not in tax_receipt]
                
                if not missing_fields:
                    receipt_id = tax_receipt.get("receipt_id")
                    self.log_result("Donation with 501c3 Compliance", True, f"Donation ID: {donation_id}, Receipt: {receipt_id}")
                    return True
                else:
                    self.log_result("Donation with 501c3 Compliance", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Donation System", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Donation System", False, f"Exception: {str(e)}")
            return False
    
    def test_dashboard_compliance(self):
        """Test dashboard with 501c3 compliance metrics"""
        print(f"\n🔍 Testing dashboard with 501c3 compliance metrics...")
        
        try:
            response = requests.get(f"{API_URL}/dashboard/stats", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                
                # Check basic metrics
                basic_metrics = ["total_donations", "user_count", "memory_spaces", "health_data_points", "conversation_memories"]
                missing_basic = [metric for metric in basic_metrics if metric not in result]
                
                # Check 501c3 compliance info
                compliance = result.get("compliance_info", {})
                compliance_fields = ["organization", "mission", "tax_exempt_status", "transparency_score"]
                missing_compliance = [field for field in compliance_fields if field not in compliance]
                
                if not missing_basic and not missing_compliance:
                    transparency_score = compliance.get("transparency_score", 0)
                    total_donations = result.get("total_donations", 0)
                    self.log_result("Dashboard 501c3 Compliance", True, f"Transparency: {transparency_score}%, Donations: ${total_donations}")
                    return True
                else:
                    missing = missing_basic + missing_compliance
                    self.log_result("Dashboard 501c3 Compliance", False, f"Missing fields: {missing}")
                    return False
            else:
                self.log_result("Dashboard Compliance", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Dashboard Compliance", False, f"Exception: {str(e)}")
            return False
    
    def test_organization_transparency(self):
        """Test organization transparency for 501c3 compliance"""
        print(f"\n🔍 Testing organization transparency...")
        
        try:
            response = requests.get(f"{API_URL}/organization/transparency", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                
                # Check required 501c3 compliance fields
                required_fields = [
                    "organization_name", "mission_statement", "board_of_directors",
                    "financial_transparency", "contact_information", "governance", "status"
                ]
                missing_fields = [field for field in required_fields if field not in result]
                
                if not missing_fields:
                    org_name = result.get("organization_name")
                    status = result.get("status")
                    self.log_result("Organization Transparency", True, f"Org: {org_name}, Status: {status}")
                    return True
                else:
                    self.log_result("Organization Transparency", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Organization Transparency", False, f"Status: {response.status_code}, Error: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Organization Transparency", False, f"Exception: {str(e)}")
            return False
    
    def test_multi_site_content(self):
        """Test multi-site content management"""
        print(f"\n🔍 Testing multi-site content management...")
        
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
                        else:
                            self.log_result(f"Site Content ({site_type})", False, "Missing compliance fields")
                    else:
                        self.log_result(f"Site Content ({site_type})", False, f"Missing fields: {missing_fields}")
                else:
                    self.log_result(f"Site Content ({site_type})", False, f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"Site Content ({site_type})", False, f"Exception: {str(e)}")
        
        if successful_sites == len(site_types):
            self.log_result("Multi-Site Content", True, f"All {successful_sites} sites configured correctly")
            return True
        else:
            self.log_result("Multi-Site Content", False, f"Only {successful_sites}/{len(site_types)} sites working")
            return False
    
    def run_all_tests(self):
        """Run all comprehensive tests"""
        print("🚀 Starting Comprehensive SynapTECH API Testing...")
        print("Testing Multi-LLM Integration, 501c3 Compliance, Health Data, Memory Spaces, and Role-based Authentication")
        print("="*100)
        
        # Run tests in logical order
        self.test_user_registration()
        self.test_user_login()
        self.test_role_based_registration()
        self.test_llm_chat()
        self.test_conversation_history()
        self.test_health_data_integration()
        self.test_memory_spaces()
        self.test_donation_system()
        self.test_dashboard_compliance()
        self.test_organization_transparency()
        self.test_multi_site_content()
        
        # Print comprehensive summary
        print("\n" + "="*100)
        print("📊 COMPREHENSIVE TEST RESULTS")
        print("="*100)
        print(f"✅ Tests Passed: {self.tests_passed}")
        print(f"❌ Tests Failed: {self.tests_failed}")
        print(f"📈 Success Rate: {(self.tests_passed / (self.tests_passed + self.tests_failed) * 100):.1f}%")
        
        print("\n🔧 FEATURE COVERAGE TESTED:")
        print("✅ Multi-LLM Integration (OpenAI GPT-4o)")
        print("✅ Advanced Conversation Memory Logging")
        print("✅ Health Data Integration Framework")
        print("✅ Enhanced Memory Spaces with AI")
        print("✅ 501c3 Compliance Infrastructure")
        print("✅ Role-based Authentication System")
        print("✅ Donation System with Tax Receipts")
        print("✅ Dashboard with Compliance Metrics")
        print("✅ Multi-site Content Management")
        print("✅ Organization Transparency")
        
        return self.tests_failed == 0

if __name__ == "__main__":
    tester = SynapTECHTester()
    success = tester.run_all_tests()
    exit(0 if success else 1)