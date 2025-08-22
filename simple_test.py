#!/usr/bin/env python3

import requests
import json

BACKEND_URL = "https://synap-omniverse.preview.emergentagent.com"
API_URL = f"{BACKEND_URL}/api"

def test_basic_endpoints():
    print("🔍 Testing basic API connectivity...")
    
    # Test dashboard stats
    try:
        response = requests.get(f"{API_URL}/dashboard/stats", timeout=10)
        print(f"Dashboard stats: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Total donations: ${data.get('total_donations')}")
            print(f"✅ User count: {data.get('user_count')}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Dashboard stats failed: {e}")
    
    # Test site content
    try:
        response = requests.get(f"{API_URL}/sites/synaptech/content", timeout=10)
        print(f"Site content: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Site title: {data.get('title')}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Site content failed: {e}")
    
    # Test user registration
    try:
        test_data = {
            "email": "test_simple@example.com",
            "username": "test_simple",
            "password": "test123"
        }
        response = requests.post(f"{API_URL}/auth/register", json=test_data, timeout=10)
        print(f"User registration: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ User registered: {data.get('user_id')}")
        else:
            print(f"❌ Registration error: {response.text}")
    except Exception as e:
        print(f"❌ Registration failed: {e}")

if __name__ == "__main__":
    test_basic_endpoints()