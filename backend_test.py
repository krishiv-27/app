#!/usr/bin/env python3
"""
Backend API Testing for CivicBridge Application
Tests the legislative analysis API endpoints
"""

import requests
import json
import sys
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/frontend/.env')

# Get backend URL from frontend environment
BACKEND_URL = os.getenv('EXPO_PUBLIC_BACKEND_URL', 'https://congress-app.preview.emergentagent.com')
API_BASE = f"{BACKEND_URL}/api"

print(f"Testing backend at: {API_BASE}")

def test_health_endpoint():
    """Test the /api/health endpoint"""
    print("\n=== Testing Health Endpoint ===")
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if "status" in data and data["status"] == "healthy":
                print("✅ Health endpoint working correctly")
                return True
            else:
                print("❌ Health endpoint returned unexpected response")
                return False
        else:
            print(f"❌ Health endpoint failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
        return False

def test_analyze_endpoint_valid():
    """Test the /api/analyze endpoint with valid legislative text"""
    print("\n=== Testing Analysis Endpoint - Valid Text ===")
    
    sample_text = "Section 1. The Congress shall have power to enforce this article by appropriate legislation. This amendment shall ensure equal protection under the law for all citizens regardless of their background."
    
    payload = {"text": sample_text}
    
    try:
        response = requests.post(
            f"{API_BASE}/analyze", 
            json=payload, 
            headers={"Content-Type": "application/json"},
            timeout=30
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            
            # Validate response structure
            required_fields = ["summary", "impact_score", "key_takeaways"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Validate impact_score range
            impact_score = data.get("impact_score")
            if not isinstance(impact_score, int) or impact_score < 1 or impact_score > 10:
                print(f"❌ Impact score {impact_score} is not an integer between 1-10")
                return False
            
            # Validate key_takeaways is a list
            key_takeaways = data.get("key_takeaways")
            if not isinstance(key_takeaways, list):
                print(f"❌ Key takeaways is not a list: {type(key_takeaways)}")
                return False
            
            # Validate summary is a string
            summary = data.get("summary")
            if not isinstance(summary, str) or len(summary.strip()) == 0:
                print(f"❌ Summary is not a valid string")
                return False
            
            print("✅ Analysis endpoint working correctly with valid response structure")
            print(f"✅ Impact score: {impact_score} (valid range 1-10)")
            print(f"✅ Key takeaways count: {len(key_takeaways)}")
            return True
            
        else:
            print(f"❌ Analysis endpoint failed with status {response.status_code}")
            try:
                error_data = response.json()
                print(f"Error details: {error_data}")
            except:
                print(f"Error response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Analysis endpoint error: {e}")
        return False

def test_analyze_endpoint_short_text():
    """Test the /api/analyze endpoint with text that's too short"""
    print("\n=== Testing Analysis Endpoint - Short Text Error Handling ===")
    
    short_text = "Hi"  # Less than 10 characters
    payload = {"text": short_text}
    
    try:
        response = requests.post(
            f"{API_BASE}/analyze", 
            json=payload, 
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 400:
            data = response.json()
            print(f"Error Response: {data}")
            if "detail" in data and "too short" in data["detail"].lower():
                print("✅ Short text error handling working correctly")
                return True
            else:
                print("❌ Unexpected error message for short text")
                return False
        else:
            print(f"❌ Expected 400 status code for short text, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Short text test error: {e}")
        return False

def test_analyze_endpoint_empty_text():
    """Test the /api/analyze endpoint with empty text"""
    print("\n=== Testing Analysis Endpoint - Empty Text Error Handling ===")
    
    payload = {"text": ""}
    
    try:
        response = requests.post(
            f"{API_BASE}/analyze", 
            json=payload, 
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 400:
            data = response.json()
            print(f"Error Response: {data}")
            print("✅ Empty text error handling working correctly")
            return True
        else:
            print(f"❌ Expected 400 status code for empty text, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Empty text test error: {e}")
        return False

def run_all_tests():
    """Run all backend tests and return summary"""
    print("🚀 Starting CivicBridge Backend API Tests")
    print("=" * 50)
    
    tests = [
        ("Health Endpoint", test_health_endpoint),
        ("Analysis - Valid Text", test_analyze_endpoint_valid),
        ("Analysis - Short Text Error", test_analyze_endpoint_short_text),
        ("Analysis - Empty Text Error", test_analyze_endpoint_empty_text),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    print("\n" + "=" * 50)
    print("📊 TEST SUMMARY")
    print("=" * 50)
    
    passed = 0
    failed = 0
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {test_name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print(f"\nTotal: {len(results)} tests")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    
    if failed == 0:
        print("\n🎉 All backend tests passed!")
        return True
    else:
        print(f"\n⚠️  {failed} test(s) failed")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)